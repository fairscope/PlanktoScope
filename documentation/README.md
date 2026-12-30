# documentation

This directory holds the PlanktoScope documentation. The pages are Markdown files in `docs/`; the other files build them into a website with [MkDocs](https://www.mkdocs.org/) and [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/).

The documentation is published at <https://docs.planktoscope.community> by the workflow [`documentation-publish.yml`](../.github/workflows/documentation-publish.yml).
It runs each time a change to `documentation/`, `hardware/`, `CHANGELOG.md` or the workflow itself is merged into the `main` branch.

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

- Open the page with two or three sentences on something that the reader has at hand, such as the water, the tubing or the dashboard, and say where the page leads. When there is something to do, an **In short** box then gives it in a few steps.
- One page for one task or one question. Split a page that mixes several.
- Write whole sentences that follow from each other, with common words. Many readers are not native English speakers.
- Say why as well as how: "Rinse after each acquisition, before the line has time to dry".
- Keep the exact word, and explain it at once the first time: "biofilm, the thin layer that bacteria leave on the glass".
- Give a number something to picture: "one drop of water, about 50 µL, fills 24 images".
- Write "organism" for what lives in the sample, and "object" for what the software finds in the images.
- Keep each step short, and begin it with its verb.
- Use the exact words of the dashboard for buttons and fields, in bold: **Start Acquisition**.
- Put precise values (units, ranges, defaults, file paths) in tables, below the steps.
- Link straight to the file to download, not to a page that lists files.
- Describe only what you checked on a PlanktoScope or in the code.
- Start a new line in the file when a paragraph gets longer than 500 characters. It stays one paragraph on the page.

## Pictures

Use a picture only when it shows something that words cannot: a screen of the dashboard, a diagram. Do not add decorative photos.

Put the pictures of a page in an `images/` folder next to the page, and link them with a relative path such as `images/example.png`. Give each picture a short description in the square brackets: `![The Preview page](images/preview.png)`.

Diagrams are written as text with [Mermaid](https://mermaid.js.org/), in a code block marked `mermaid`.

## License

The documentation is under the [Creative Commons Attribution-ShareAlike 4.0](LICENSE) license, except the files marked "Copyright FairScope" on the [license page](../LICENSE.md).
