# Source rating (Admiralty scale)

Each source gets a letter for the **source** and a digit for the **information**, written together (`B2`). Rate when the source enters the ledger.

## Source reliability

| Letter | Meaning | Typical examples |
| --- | --- | --- |
| A | Completely reliable | Official registries, court records, standards bodies, the issuer of a credential |
| B | Usually reliable | Established press with original reporting, peer-reviewed venues, the subject's own legal documents |
| C | Fairly reliable | Trade press, reputable review sites, maintained documentation, vendor spec pages |
| D | Not usually reliable | The subject's marketing, press releases, affiliates and resellers, sponsored content |
| E | Unreliable | Anonymous forums, SEO content farms, review sites with paid placement |
| F | Cannot be judged | Unknown origin, first encounter, no track record |

The subject's own marketing is **D by default**: it is the claim, not proof of it. Its legal documents rate **B**: companies are bound by them and they tend to be precise.

## Information credibility

| Digit | Meaning |
| --- | --- |
| 1 | Confirmed by other independent sources |
| 2 | Probably true: consistent with other information, not independently confirmed |
| 3 | Possibly true: plausible, no confirmation |
| 4 | Doubtful: inconsistent with other information |
| 5 | Improbable: contradicted by other information |
| 6 | Cannot be judged |

## Use in the audit

- A weight-3 claim rated only from one source of D or worse cannot be judged **Holds**; it is **Unsupported** or **Unverified** until an independent source confirms it.
- A verdict of **False** needs at least one A or B source, or two independent C sources.
- **Independent** means a different origin. Ten articles rewriting one press release are one source; rate it once.
