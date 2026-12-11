"""Keep the README entry points aligned with the maintained Pages project."""

import os
import re
from pathlib import Path

README = Path(__file__).resolve().parents[1] / "README.md"


def test_readme_uses_canonical_atlas_and_release_paths():
    # Forks still link to the upstream research atlas. On the owner's CI,
    # GITHUB_REPOSITORY catches future renames without changing this test.
    slug = os.environ.get("GITHUB_REPOSITORY", "Aneesh495/aftershock")
    owner, repo = slug.split("/", 1)
    if owner.casefold() != "aneesh495":
        owner, repo = "Aneesh495", "aftershock"
    links = dict(re.findall(r"\[(Open the live atlas|Preview releases)\]\(([^)]+)\)", README.read_text()))
    assert links["Open the live atlas"] == f"https://{owner.lower()}.github.io/{repo}/"
    assert links["Preview releases"] == f"https://github.com/{owner}/{repo}/releases"
