# Surfaces: code repo or open-source project

Each line: the surface, then the **tell**. Quick covers README, licence, commit history and three outside checks. Standard covers all core items. Deep adds the deep items.

## Core

- **README and docs**. Tell: benchmark numbers without a script to reproduce them; "production ready" with no tests or releases; features listed that have no matching code.
- **Licence**: the file itself, plus licence fields in package manifests. Tell: "open source" marketing over a source-available or non-commercial licence; licence changed in history.
- **Commit history and contributors**. Tell: one squashed import commit; activity that stops after a funding announcement; contributor count inflated by bots.
- **Stars and forks over time** (star-history or the GitHub stargazers API). Tell: vertical spikes of new accounts starring in one day.
- **Issues and pull requests**. Tell: open bugs contradicting README claims; maintainers closing criticism without answers.
- **Releases and packages**: registry pages (npm, PyPI, crates.io, Hugging Face). Tell: package published by a different owner than the repo; download counts out of line with stars; version on the registry not built from the repo.
- **Dependencies and upstream**. Tell: the "novel engine" is a thin wrapper over another project, credited or not.
- **Security**: advisories, `SECURITY.md`, CVE databases for the project and its key dependencies.

## Deep

- **Run it** (when the host can execute it safely in a sandbox): install, run the README quick-start, try one headline claim.
- **Diff against the claimed upstream**: how much of the code is original.
- **Maintainer footprint**: § People in SKILL.md; affiliated company and its funding.
- **Fork network**: is the active development elsewhere; is this a rebranded fork.
- **Archive.org** of the project site and README for removed claims.
