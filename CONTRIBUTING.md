# Contribute

Thank you for helping the PlanktoScope. A contribution can be a word corrected in this documentation, a problem reported with a screenshot, or a change to the software or the hardware. Everyone can contribute, and a first contribution is welcome.

## Talk first

- Ask your questions on the [forum](https://www.fairscope.com/forum/1), and share your builds on the [PlanktoScope Slack](https://www.fairscope.com/slack).
- Report a bug or propose a change in the [issues](https://github.com/fairscope/PlanktoScope/issues) of the repository. Before you start work on something, find or open an issue for it and say there that you take it, so that two people do not do the same work.
- If you are looking for a first task, see the issues labelled [good first issue](https://github.com/fairscope/PlanktoScope/labels/good%20first%20issue).

## Propose a change

All changes go through a pull request on [fairscope/PlanktoScope](https://github.com/fairscope/PlanktoScope):

1. [Fork](https://docs.github.com/en/get-started/quickstart/fork-a-repo) the repository and create a branch with a descriptive name.
2. Make your change. Keep one subject per pull request.
3. Open a [pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request) to the `main` branch. Give it a title that says what it changes, because titles go into the release notes.
4. Wait for the checks and the review, described below.

Open the pull request as a draft while the work is in progress.

## How a change is accepted

A pull request needs two things:

- **The automatic checks pass.** Their result is shown at the foot of the pull request. The commands they run are in [`checks.yml`](https://github.com/fairscope/PlanktoScope/blob/main/.github/workflows/checks.yml), and you can run them on your computer first. For your first pull request, the checks wait until a maintainer starts them.
- **One maintainer approves it.** The maintainer then merges it.

We cannot promise how long the review will take.

## Commit messages

Write commit messages as a verb in the imperative that completes "This commit will…", with a capital letter and no final full stop. For example: `Fix the home page button`.

## Where the code is

| Folder | What it contains |
| --- | --- |
| `controller/` | Hardware controller (camera, pump, focus, light), in Python |
| `segmenter/` | Segmenter: finds and measures the objects in the images, in Python |
| `node-red/` | The dashboard, built with Node-RED. Its flows are in the [fairscope/dashboard](https://github.com/fairscope/dashboard) repository, included at `node-red/projects/dashboard` |
| `frontend/`, `backend/`, `lib/` | Other web pages of the PlanktoScope and their services, in JavaScript |
| `os/` | Scripts that build the PlanktoScope OS |
| `documentation/` | Source of the [documentation](https://docs.planktoscope.community) |

Each folder except `lib/` has a `README.md`. The parts talk to each other through MQTT messages, described in the [MQTT API](https://docs.planktoscope.community/reference/software/interfaces/mqtt/). [Developer tips](https://docs.planktoscope.community/community/contribute/tips-and-tricks/) explains how to work on a PlanktoScope from your computer.

## Improve the documentation

The pages are Markdown files in [`documentation/docs/`](https://github.com/fairscope/PlanktoScope/tree/main/documentation/docs), built with [MkDocs](https://www.mkdocs.org/) and [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/). [`documentation/README.md`](https://github.com/fairscope/PlanktoScope/blob/main/documentation/README.md) explains how to preview a change and check it.

For a small fix, open the page on GitHub and edit it there, with the link **View or suggest a change on GitHub** at the foot of the page on fairscope.com, or the pencil icon at the top of the page on [docs.planktoscope.community](https://docs.planktoscope.community).

Three pages are kept at the root of the repository. To change them, edit [`CONTRIBUTING.md`](https://github.com/fairscope/PlanktoScope/edit/main/CONTRIBUTING.md) (this page), [`CODE_OF_CONDUCT.md`](https://github.com/fairscope/PlanktoScope/edit/main/CODE_OF_CONDUCT.md) or [`LICENSE.md`](https://github.com/fairscope/PlanktoScope/edit/main/LICENSE.md).

## Hardware

[Hardware development](https://docs.planktoscope.community/community/contribute/hardware/) says where the design files are, and how to propose a change to them.
