"""Point search engines to the copy of each page on fairscope.com.

The software documentation is published twice: on this site and on
https://www.fairscope.com/docs/software/. To keep a single address in search
results, every page that also exists on fairscope.com declares that address as
its canonical URL. Pages that are only published here keep their own URL.
"""

BASE = "https://www.fairscope.com/docs/software/"

# Source pages (relative to documentation/docs/) that are also published on
# fairscope.com. Keep in sync with the article list of the documentation site.
ON_FAIRSCOPE = {
    "community/acknowledgements.md",
    "community/code-of-conduct.md",
    "community/contribute/hardware.md",
    "community/contribute/index.md",
    "community/contribute/tips-and-tricks.md",
    "community/index.md",
    "community/license.md",
    "community/trainings.md",
    "faq.md",
    "operation/calibration.md",
    "operation/clone-sd.md",
    "operation/connect.md",
    "operation/first-acquisition.md",
    "operation/image-a-plankton-sample.md",
    "operation/index.md",
    "operation/quality-control.md",
    "operation/sample-collection.md",
    "operation/software-upgrades.md",
    "operation/user-interface.md",
    "operation/your-data.md",
    "reference/index.md",
    "reference/software/architecture.md",
    "reference/software/changelog.md",
    "reference/software/functionalities/camera-settings.md",
    "reference/software/functionalities/sample-imaging.md",
    "reference/software/functionalities/segmentation.md",
    "reference/software/interfaces/exported-metadata.md",
    "reference/software/interfaces/mqtt.md",
    "reference/software/product-specs.md",
    "reference/software/release-files.md",
    "reference/software/release-process.md",
    "setup/index.md",
    "setup/software/standard-install.md",
    "troubleshooting/index.md",
}


def fairscope_url(src_uri: str) -> str | None:
    if src_uri not in ON_FAIRSCOPE:
        return None
    path = src_uri[: -len(".md")]
    if path.endswith("/index"):
        path = path[: -len("/index")]
    return BASE + path


def on_page_context(context, page, config, nav):
    url = fairscope_url(page.file.src_uri)
    if url:
        page.canonical_url = url
    return context
