# documentation

This directory contains the PlanktoScope's documentation site. The pages are in the `docs` subdirectory; the other files are used to build them into a website.

## The site

There is one site: <https://docs.planktoscope.community>. It shows the documentation of the `main` branch of <https://github.com/fairscope/PlanktoScope> and is published with this repository's GitHub Pages; <https://fairscope.github.io/PlanktoScope/> redirects to it.

### What publishes it

The workflow [`publish-documentation`](../.github/workflows/documentation-publish.yml) builds the site and publishes it with this repository's GitHub Pages:

- on each merge into `main` that changes `documentation/`, `hardware/`, the top-level `docs/` folder or `CHANGELOG.md`;
- by hand: anyone with write access to the repository can start it from the Actions tab ("publish-documentation", then "Run workflow"). It publishes only `main`.

The pages of the top-level `docs/` folder (`/image/` and `/internet-connection-sharing/`, where <https://fairscope.com/ics> points) are built with Jekyll and added to the site at the same addresses. Edit them in `docs/`, not in `documentation/docs/`.

## Develop the documentation

First, clone the PlanktoScope repository to your computer with your favorite Git client (such as [GitHub Desktop](https://desktop.github.com/) or, if you already have some experience with Git, [GitKraken](https://www.gitkraken.com/)). The commands below are run from the repository's `documentation` directory.

### Installing development tools

You need Python 3.13.5 or a more recent 3.x version (as `pyproject.toml` requires) and [uv](https://docs.astral.sh/uv/). uv can install the right Python version for you:

```sh
cd documentation
uv python install
uv sync
```

### Making changes

Edit the files in the `docs` subdirectory with a text editor such as [Kate](https://kate-editor.org/), a Markdown editor such as [MarkText](https://github.com/marktext/marktext), or an IDE such as [Visual Studio Code](https://code.visualstudio.com/), while you preview the site (see "Previewing changes").

A new page appears in the site only once it is in the menu (`nav` in `mkdocs.yml`). Pages not ready to be published are listed in `exclude_docs` in `mkdocs.yml`.

### Adding pictures

Put the pictures of a page in an `images/` folder next to the page, as the hardware guides do (for example `docs/setup/hardware/v2.5/kit/images/`), and link them with a relative path such as `images/example.jpg`. Give each picture a short descriptive name, use JPEG or PNG, and keep its resolution to what is needed for it to be clear on screen.

### Previewing changes

Start the preview server:

```sh
uv run poe preview
```

Then open <http://localhost:8000/> in your web browser. Each time you save a page, the preview shows the change within a few seconds.

### Checking for errors

Before you open a pull request, build the site in strict mode and check its links:

```sh
uv run poe check
```

No workflow runs this check on pull requests yet, so run it yourself.

### Building the website

You rarely need to, since the workflow builds the site, but you can build it into the `site` folder:

```sh
uv run poe build
```

### Publishing your changes

Open a [pull request](https://github.com/fairscope/PlanktoScope/pulls) into `main`. Once it is merged, the workflow publishes the site within a few minutes.
