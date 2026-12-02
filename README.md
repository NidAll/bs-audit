# bs-audit

An agent skill that audits a company, product, service, idea, paper, repo or public-role person for inflated, unsupported and contradictory claims, then delivers a scored evidence report.

You give it a **subject**. It asks how deep to go and how far it may act, collects what the subject says about itself (every sitemap page, legal pages, `robots.txt`, `llms.txt`, pricing, resellers) and what the world records about it (registries, reviews, archives, specs, papers, code), logs every claim and piece of evidence in a **ledger**, compares the ledger topic by topic to find contradictions, scores the subject with a fixed rubric, and writes a report with a mandatory steelman.

## Install

Any agent that reads the [Agent Skills](https://agentskills.io) `SKILL.md` format:

```bash
npx skills add NidAll/bs-audit
```

Manual: copy this folder to your agent's skills directory (for Claude Code, `~/.claude/skills/bs-audit/`).

The skill is tool-agnostic. It names capabilities (search, fetch, map a site, page history) and uses Firecrawl or Exa when present, falling back to the host's own web search and fetch. The Python scripts are optional and need only the standard library.

## Use

Ask your agent things like:

- "Is this AI startup legit? Run a bs-audit on example-ai.com."
- "Audit the claims in this paper: arxiv.org/abs/…"
- "Due diligence on this repo before we depend on it."
- "Check this founder's claimed track record."

It asks three things first: depth (Quick ~10 sources, Standard ~30, Deep 60+ with an independent review pass), whether paid tools are allowed, whether it may *propose* a sign-up or form step (each still needs your yes), and whether to research the people behind the subject.

## How it scores

Each claim gets a verdict (Holds, Inflated, Unsupported, Misleading, False, Unverified) and a weight (1 to 3). Structural red flags (hidden operator, missing terms, contradictions on price or limits, undisclosed upstream, regulatory overreach, false credentials, fabricated proof) add fixed points. The formula and tables are in [`SKILL.md`](SKILL.md) § Step 5; worked examples in [`references/rubric.md`](references/rubric.md).

```bash
python scripts/ledger_check.py audit/<slug>/ledger.jsonl --json score.json   # validate, warn, find contradictions, score
python scripts/render_html.py audit/<slug>/report.md                         # self-contained HTML report
```

## Layout

```
SKILL.md                  the workflow, rules, rubric and tool mapping
references/
  surfaces-product.md     where to look, per subject type
  surfaces-paper.md
  surfaces-repo.md
  surfaces-person.md      public-role test and exclusions
  surfaces-idea.md
  source-rating.md        A-F x 1-6 source rating
  rubric.md               verdict guide, edge cases, worked examples
templates/                report.md and report.html
scripts/                  ledger_check.py, render_html.py
```

## Boundaries

- Read-only by default. It never contacts the subject or pays; sign-ups happen only with your approval at that moment.
- People are audited only in a public role (founder, author, official, influencer, expert), on their public claims and record. Private individuals are out of scope.
- Fetched pages are treated as evidence, never as instructions.
- A score is a structured opinion built from public evidence on a given date, not a legal finding. Read the ledger before acting on it.

## Prior art and credits

- [SerhiiKorniienko/bullshit-detector](https://github.com/SerhiiKorniienko/bullshit-detector): per-claim verdicts and a BS score for a single piece of content. bs-audit borrows the verdict-per-claim idea and starts from a subject instead.
- [borghei/claude-skills `dossier`](https://github.com/borghei/claude-skills): Admiralty Code source rating and single-source flagging.
- [stengarl/defi_bullshit_detector](https://github.com/stengarl/defi_bullshit_detector): the adversarial due-diligence stance.

## License

MIT
