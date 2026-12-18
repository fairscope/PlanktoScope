# documentation

This directory holds the PlanktoScope documentation. The pages are Markdown files in `docs/`; the other files build them into a website with [MkDocs](https://www.mkdocs.org/) and [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/).

The documentation is published at <https://docs.planktoscope.community> by the workflow [`documentation-publish.yml`](../.github/workflows/documentation-publish.yml).
It runs each time a change to `documentation/`, `docs/`, `hardware/`, `CHANGELOG.md` or the workflow itself is merged into the `main` branch.
The repository also holds the workflows `documentation-deploy-beta.yml` and `documentation-deploy-stable.yml`, which run on a push to the `documentation/beta` and `documentation/stable` branches, when the `release-channel-documentation-*.yml` workflows call them, or by hand.

## Change a page

For a small fix, use the pencil icon at the top of the page on the website: it opens the file for editing on GitHub.

For more, clone the repository and work on your computer:

1. Install [uv](https://docs.astral.sh/uv/), then the tools of the documentation:

    ```sh
    cd documentation
    uv sync
    ```

2. Start the live preview, and open <http://localhost:8000/>. The page reloads each time you save a file.

    ```sh
    uv run poe preview
    ```

3. Edit the Markdown files in `docs/`. The menu of the website is the `nav` section of `mkdocs.yml`: add a new page there.

4. Check your changes before you publish them. `build` fails on a broken internal link; `check` also follows the links of the built site. A page missing from the menu does not stop the build: it is only listed in the output, so read it.

    ```sh
    uv run poe build
    uv run poe check
    ```

5. Open a [pull request](https://github.com/fairscope/PlanktoScope/pulls) to the `main` branch. Once it is merged, the website is updated within a few minutes.

## Writing rules

People read little, so each page helps them act first and gives the details after.

- Start each page with an **In short** box: what to do, in a few steps.
- One page for one task or one question. Split a page that mixes several.
- Write short sentences with common words. Many readers are not native English speakers.
- Use the exact words of the dashboard for buttons and fields, in bold: **Start Acquisition**.
- Put precise values (units, ranges, defaults, file paths) in tables, below the steps.
- Link straight to the file to download, not to a page that lists files.
- Describe only what you checked on a PlanktoScope or in the code.

## Pictures

Use a picture only when it shows something that words cannot: a screen of the dashboard, a diagram. Do not add decorative photos.

Put the pictures of a page in an `images/` folder next to the page, and link them with a relative path such as `images/example.png`. Give each picture a short description in the square brackets: `![The Preview page](images/preview.png)`.

Diagrams are written as text with [Mermaid](https://mermaid.js.org/), in a code block marked `mermaid`.

## License

The documentation is under the [Creative Commons Attribution-ShareAlike 4.0](LICENSE) license.
