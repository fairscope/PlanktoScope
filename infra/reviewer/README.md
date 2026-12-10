# Pull request reviewer

Every 2 minutes, `review-prs.mjs` looks for open pull requests to `main` whose
checks (`.github/workflows/checks.yml`) are green on the head commit and that
have no `agent-review` verdict for that commit yet. It reviews one at a time
with a Claude model that is not the one writing the code, following
[`reviewer.md`](reviewer.md), then posts:

- a comment with the five-line verdict (Door, What changes, Risk, How I checked, To undo) and the findings,
- the `agent-review` check run: success for APPROVE, failure for REQUEST CHANGES.

Door 1 is a pull request from the Team bot touching ordinary files. Everything
else (sensitive paths, external authors, maintainers' own accounts) is door 2
and always waits for a maintainer's click. The script only reports the door; it
never merges.

## Safety

- The model runs read-only (`Read`, `Grep`, `Glob`): no shell, no network, no
  MCP servers, no GitHub credentials. Pull request code is never executed.
- Only the script holds the GitHub App key, and it only writes a comment and a
  check run.
- A verdict is dropped if the pull request moved while it was being reviewed.

## Install (on the machine running the agents)

```sh
git clone https://github.com/fairscope/PlanktoScope.git ~/PlanktoScope-reviewer
mkdir -p ~/.config/planktoscope-reviewer && chmod 700 ~/.config/planktoscope-reviewer
cp ~/PlanktoScope-reviewer/infra/reviewer/reviewer.env.example ~/.config/planktoscope-reviewer/reviewer.env
# fill REVIEW_APP_ID, put the app private key next to it, chmod 600 both
mkdir -p ~/.config/systemd/user
cp ~/PlanktoScope-reviewer/infra/reviewer/planktoscope-reviewer.{service,timer} ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now planktoscope-reviewer.timer
journalctl --user -u planktoscope-reviewer -f
```

Start with `REVIEW_DRY_RUN=1` to read verdicts in the journal without posting.
