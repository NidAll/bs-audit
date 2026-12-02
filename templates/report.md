---
subject: <Subject name>
type: <company | product | service | paper | repo | person | idea>
identifiers: <domain, legal name, DOI, repo slug>
markets: <countries / languages searched>
date: <YYYY-MM-DD>
depth: <Quick | Standard | Deep>
limits: <paid tools yes/no; sign-up proposals yes/no; people research yes/no>
score: <0.0-10.0, or "x to y" when low confidence>
band: <Clean | Normal marketing | Inflated | Serious | Deceptive>
coverage: <0.00-1.00>
---

# <Subject>: bs-audit

## Verdict

**<Score> / 10, <band>** (coverage <coverage>). <Three sentences: what the subject is, where the marketing departs from the evidence, what the reader should do.>

## Who is behind it

<Operator legal name and where it was found, people in public roles, how and where it is actually sold and priced.>

## Under the hood

| Marketing term | What it is | Evidence |
| --- | --- | --- |
| <term> | <underlying component, vendor or method> | [source](<url>) |

## Claim audit

| Claim | Where | Verdict | Weight | Why |
| --- | --- | --- | --- | --- |
| "<quote>" | [page](<url>) | <Holds/Inflated/Unsupported/Misleading/False/Unverified> | <1-3> | <claims X; evidence shows Y> |

## Contradictions

| Topic | Version A | Version B | Kind |
| --- | --- | --- | --- |
| <topic> | "<quote>" ([source](<url>)) | "<quote>" ([source](<url>)) | <internal/external/temporal/spec/omission> |

## Red flags

| Flag | Points | Evidence |
| --- | --- | --- |
| <flag> | <+n> | <one line> ([source](<url>)) |

## Steelman

<The strongest honest case for the subject. Name at least one claim that holds and why it matters.>

## Ask before you trust it

- [ ] <One question per red flag, plus any that would move a major verdict>

## Method and sources

Depth <depth>; limits <limits>. Surfaces opened: <count and list or grouping>. Unreachable: <surface, reason>. Score arithmetic: claim_score = 10 x <sum> / <weight> = <n>; flags +<n>; total <score>.

- [<title>](<url>), retrieved <date>
