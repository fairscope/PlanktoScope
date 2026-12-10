#!/usr/bin/env node
// Reviewer gate for fairscope/PlanktoScope pull requests.
//
// Run every few minutes (see reviewer.timer). For each open pull request to
// main whose required checks are green on its head commit and that has no
// `agent-review` verdict yet for that commit, it:
//   1. checks the head out in a throwaway worktree,
//   2. asks a Claude model, read-only and without network or GitHub access, to
//      review the diff following reviewer.md,
//   3. posts the verdict as a comment and as the `agent-review` check run,
//      authenticated as the "PlanktoScope Team Review" GitHub App.
//
// The model never sees the GitHub App key: only this script holds it, and the
// only things it can write are a PR comment and a check run.
//
// Node >= 20, no dependencies. Configuration through environment variables,
// see reviewer.env.example.

import { createSign } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

const env = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Missing environment variable ${name}`);
  return value;
};

const config = {
  repo: env("REVIEW_REPO", "fairscope/PlanktoScope"),
  base: env("REVIEW_BASE", "main"),
  appId: env("REVIEW_APP_ID"),
  installationId: env("REVIEW_INSTALLATION_ID"),
  keyPath: env("REVIEW_APP_KEY"),
  model: env("REVIEW_MODEL", "claude-sonnet-5-5"),
  claude: env("REVIEW_CLAUDE_BIN", "claude"),
  stateDir: env("REVIEW_STATE_DIR", path.join(process.env.HOME, ".local/state/planktoscope-reviewer")),
  maxPerRun: Number(env("REVIEW_MAX_PER_RUN", "1")),
  timeoutMin: Number(env("REVIEW_TIMEOUT_MIN", "20")),
  retryAfterMin: Number(env("REVIEW_RETRY_AFTER_MIN", "60")),
  teamBotLogin: env("REVIEW_TEAM_BOT_LOGIN", "planktoscope-team[bot]"),
  dryRun: env("REVIEW_DRY_RUN", "0") === "1",
  checkName: "agent-review",
  requiredChecks: env(
    "REVIEW_REQUIRED_CHECKS",
    "JavaScript,Python (controller),Python (segmenter),Python (reporter),Shell, config files and workflows",
  )
    // "Shell, config files and workflows" contains a comma: split on "," only
    // when followed by a capital letter that starts a check name.
    .split(/,(?=[A-Z])/)
    .map((s) => s.trim()),
};

// Paths that always need Thibaut's click (door 2), whoever the author is.
const SENSITIVE = [
  /^\.github\//,
  /^os\/rauc\//,
  /^os\/pkos\//,
  /^os\/image\//,
  /^infra\//,
  /(^|\/)justfile$/,
  /release|update|signing|secret|auth/i,
];

const log = (...args) => console.log(new Date().toISOString(), ...args);

// ---------- GitHub App authentication ----------

const b64url = (data) => Buffer.from(data).toString("base64url");

function appJwt() {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ iat: now - 60, exp: now + 540, iss: config.appId }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${payload}`);
  const signature = signer.sign(fs.readFileSync(config.keyPath), "base64url");
  return `${header}.${payload}.${signature}`;
}

async function gh(method, url, token, body) {
  const response = await fetch(url.startsWith("http") ? url : `https://api.github.com${url}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "planktoscope-reviewer",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`${method} ${url}: ${response.status} ${await response.text()}`);
  }
  return response.status === 204 ? null : response.json();
}

async function installationToken() {
  const { token } = await gh("POST", `/app/installations/${config.installationId}/access_tokens`, appJwt());
  return token;
}

async function paged(url, token, key) {
  const items = [];
  for (let page = 1; ; page++) {
    const sep = url.includes("?") ? "&" : "?";
    const data = await gh("GET", `${url}${sep}per_page=100&page=${page}`, token);
    const batch = key ? data[key] : data;
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

// ---------- state ----------

const statePath = () => path.join(config.stateDir, "state.json");
const loadState = () => {
  try {
    return JSON.parse(fs.readFileSync(statePath(), "utf8"));
  } catch {
    return {};
  }
};
const saveState = (state) => fs.writeFileSync(statePath(), JSON.stringify(state, null, 2));

function acquireLock() {
  const lock = path.join(config.stateDir, "lock");
  try {
    const age = Date.now() - fs.statSync(lock).mtimeMs;
    if (age > (config.timeoutMin + 10) * 60_000) fs.rmSync(lock);
  } catch {
    /* no lock */
  }
  try {
    fs.writeFileSync(lock, String(process.pid), { flag: "wx" });
    return () => fs.rmSync(lock, { force: true });
  } catch {
    return null;
  }
}

// ---------- git ----------

const git = (args, opts = {}) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts }).trim();

function prepareWorktree(number, sha) {
  const mirror = path.join(config.stateDir, "repo");
  if (!fs.existsSync(mirror)) {
    git(["clone", "--quiet", "--no-checkout", `https://github.com/${config.repo}.git`, mirror]);
  }
  git(["-C", mirror, "fetch", "--quiet", "origin", `+refs/heads/${config.base}:refs/remotes/origin/${config.base}`]);
  git(["-C", mirror, "fetch", "--quiet", "origin", `+refs/pull/${number}/head:refs/pr/${number}`]);
  const work = path.join(config.stateDir, "work", `pr-${number}`);
  fs.rmSync(work, { recursive: true, force: true });
  git(["-C", mirror, "worktree", "prune"]);
  git(["-C", mirror, "worktree", "add", "--quiet", "--detach", work, sha]);
  const mergeBase = git(["-C", mirror, "merge-base", `origin/${config.base}`, sha]);
  const files = git(["-C", mirror, "diff", "--name-only", mergeBase, sha]).split("\n").filter(Boolean);
  const diff = git(["-C", mirror, "diff", "--stat", "--patch", mergeBase, sha]);
  const cleanup = () => {
    fs.rmSync(work, { recursive: true, force: true });
    git(["-C", mirror, "worktree", "prune"]);
  };
  return { work, files, diff, cleanup };
}

// ---------- review ----------

function doorFor(pr, files) {
  const reasons = [];
  if (pr.user.login !== config.teamBotLogin) reasons.push(`author ${pr.user.login} is not the Team bot`);
  const sensitive = files.filter((f) => SENSITIVE.some((re) => re.test(f)));
  if (sensitive.length) reasons.push(`sensitive files: ${sensitive.slice(0, 5).join(", ")}`);
  return reasons.length ? `2 (${reasons.join("; ")})` : "1 (Team bot, ordinary files)";
}

function buildPrompt(pr, door, files, diff) {
  const MAX = 300_000;
  const shownDiff = diff.length > MAX ? `${diff.slice(0, MAX)}\n\n[diff truncated, read the files directly]` : diff;
  return [
    `Review pull request #${pr.number} of ${config.repo}.`,
    `Door computed by the gate: ${door}`,
    `Author: ${pr.user.login}`,
    `Head commit: ${pr.head.sha}`,
    "",
    "<pr_title>",
    pr.title,
    "</pr_title>",
    "<pr_description>",
    pr.body || "(empty)",
    "</pr_description>",
    "",
    `Changed files (${files.length}):`,
    ...files.map((f) => `- ${f}`),
    "",
    "<diff>",
    shownDiff,
    "</diff>",
  ].join("\n");
}

function runClaude(cwd, prompt) {
  const emptyGh = path.join(config.stateDir, "empty-gh");
  fs.mkdirSync(emptyGh, { recursive: true });
  const childEnv = { ...process.env, GH_CONFIG_DIR: emptyGh, GIT_TERMINAL_PROMPT: "0" };
  for (const key of ["GH_TOKEN", "GITHUB_TOKEN", "REVIEW_APP_KEY", "REVIEW_APP_ID", "REVIEW_INSTALLATION_ID"]) {
    delete childEnv[key];
  }
  const args = [
    "-p",
    "--model", config.model,
    "--tools", "Read,Grep,Glob",
    "--allowedTools", "Read,Grep,Glob",
    "--strict-mcp-config",
    "--no-session-persistence",
    "--output-format", "text",
    "--append-system-prompt-file", path.join(HERE, "reviewer.md"),
  ];
  return new Promise((resolve, reject) => {
    const child = spawn(config.claude, args, { cwd, env: childEnv, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    const timer = setTimeout(() => child.kill("SIGTERM"), config.timeoutMin * 60_000);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(out);
      else reject(new Error(`claude exited ${code}: ${(err || out).slice(-2000)}`));
    });
    child.stdin.end(prompt);
  });
}

const FIELDS = ["Door", "What changes", "Risk", "How I checked", "To undo", "Verdict"];

function parseVerdict(text) {
  const lines = {};
  for (const field of FIELDS) {
    const matches = [...text.matchAll(new RegExp(`^\\s*${field}:\\s*(.+)$`, "gm"))];
    if (!matches.length) return null;
    lines[field] = matches.at(-1)[1].trim();
  }
  const verdict = lines.Verdict.toUpperCase().startsWith("APPROVE")
    ? "APPROVE"
    : lines.Verdict.toUpperCase().startsWith("REQUEST CHANGES")
      ? "REQUEST CHANGES"
      : null;
  if (!verdict) return null;
  const blockStart = text.search(new RegExp(`^\\s*(\`\`\`\\s*\\n\\s*)?Door:`, "m"));
  const findings = (blockStart > 0 ? text.slice(0, blockStart) : "").replace(/```\s*$/, "").trim();
  const block = FIELDS.map((f) => `${f}: ${f === "Verdict" ? verdict : lines[f]}`).join("\n");
  return { verdict, block, findings };
}

// ---------- main loop ----------

async function main() {
  fs.mkdirSync(path.join(config.stateDir, "work"), { recursive: true });
  const release = acquireLock();
  if (!release) return log("another run is in progress");
  try {
    const token = await installationToken();
    const state = loadState();
    const pulls = await paged(`/repos/${config.repo}/pulls?state=open&base=${config.base}`, token);
    let reviewed = 0;

    for (const pr of pulls) {
      if (reviewed >= config.maxPerRun) break;
      if (pr.draft) continue;
      const sha = pr.head.sha;
      const tried = state[sha];
      if (tried && Date.now() - tried.at < config.retryAfterMin * 60_000) continue;

      const runs = await paged(`/repos/${config.repo}/commits/${sha}/check-runs`, token, "check_runs");
      if (runs.some((r) => r.name === config.checkName && String(r.app?.id) === String(config.appId))) continue;
      const green = config.requiredChecks.every((name) =>
        runs.some((r) => r.name === name && r.status === "completed" && r.conclusion === "success"),
      );
      if (!green) continue;

      reviewed++;
      log(`reviewing #${pr.number} at ${sha.slice(0, 7)}`);
      state[sha] = { at: Date.now(), pr: pr.number };
      saveState(state);

      const { work, files, diff, cleanup } = prepareWorktree(pr.number, sha);
      try {
        const door = doorFor(pr, files);
        const output = await runClaude(work, buildPrompt(pr, door, files, diff));
        const parsed = parseVerdict(output);
        if (!parsed) {
          log(`#${pr.number}: no verdict block in the answer, will retry later`);
          fs.writeFileSync(path.join(config.stateDir, `unparsed-${sha}.txt`), output);
          continue;
        }

        const fresh = await gh("GET", `/repos/${config.repo}/pulls/${pr.number}`, token);
        if (fresh.head.sha !== sha) {
          log(`#${pr.number}: head moved during review, dropping verdict`);
          continue;
        }

        const comment = [
          `### Reviewer verdict for ${sha.slice(0, 7)}`,
          "",
          "```",
          parsed.block,
          "```",
          "",
          parsed.findings || "_No findings._",
          "",
          `<sub>Independent review by ${config.model}, read-only, never the author. Door 2 always waits for Thibaut.</sub>`,
        ].join("\n");

        if (config.dryRun) {
          log(`DRY RUN #${pr.number}\n${comment}`);
          continue;
        }
        await gh("POST", `/repos/${config.repo}/issues/${pr.number}/comments`, token, { body: comment });
        await gh("POST", `/repos/${config.repo}/check-runs`, token, {
          name: config.checkName,
          head_sha: sha,
          status: "completed",
          conclusion: parsed.verdict === "APPROVE" ? "success" : "failure",
          output: {
            title: `${parsed.verdict} — door ${door.slice(0, 1)}`,
            summary: "```\n" + parsed.block + "\n```",
            text: parsed.findings.slice(0, 60_000) || "No findings.",
          },
        });
        state[sha].verdict = parsed.verdict;
        saveState(state);
        log(`#${pr.number}: ${parsed.verdict}`);
      } catch (error) {
        log(`#${pr.number}: ${error.message}`);
      } finally {
        cleanup();
      }
    }
  } finally {
    release();
  }
}

main().catch((error) => {
  log(error.stack || error.message);
  process.exitCode = 1;
});
