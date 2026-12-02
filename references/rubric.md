# Rubric: worked examples and edge cases

The numbers (penalties, weights, flags, bands, formula) live in SKILL.md § Step 5 and in `scripts/ledger_check.py`. This file explains how to apply them.

## Choosing a verdict

Ask in order and stop at the first yes:

1. Does independent evidence contradict the claim as a buyer would read it? **False**.
2. Is the literal text defensible, but a reasonable reader would come away believing something untrue? **Misleading**. (A "private cloud computer" that is a job-scoped shared sandbox.)
3. Is it true in a narrow sense but sold as bigger, better or more unique than it is? **Inflated**. (A single A10 GPU sold "for the heaviest work".)
4. Does the subject offer no evidence, and do the mechanics make the claim doubtful? **Unsupported**. (A claimed error-free claim-checker with no published evaluation.)
5. Did you find supporting evidence from a source rated C or better? **Holds**.
6. You could not check it at all (paywall, sign-in, test order needed)? **Unverified**. It leaves the score and lowers coverage.

Unsupported and Unverified differ in who carries the burden. Unsupported: the subject made a strong claim and gave nothing to check. Unverified: the check exists but was out of your reach this run.

## Choosing a weight

- **3**: what the buyer pays for or risks: the core promise, the price, who operates it, what happens to their data, safety, legal standing, credentials of a person.
- **2**: a named feature, capability, performance figure or integration.
- **1**: colour and social proof: "used worldwide", "loved by teams", setup time.

When torn between two weights, pick the one matching what the reader would lose if the claim were false.

## Flag edge cases

- `identity_hidden`: counts when the operator is findable only in legal fine print, a registry or outside sources. A clear "About" page with the legal name clears it even if founders stay anonymous.
- `terms_missing`: a placeholder page counts as missing. An open-source repo with no licence counts.
- `material_contradiction`: only price, limits or what is included. Two pages wording the same feature differently does not count; pages disagreeing on what you get for the money does. The subject's own resellers and second brands count as the subject.
- `dependency_undisclosed`: counts when the core capability is resold from an upstream the marketing never names. Naming it in the privacy policy only still counts; naming it on the product or docs pages clears it.
- `regulatory_overreach`: counts when medical, financial or legal claims go beyond the subject's standing. A clear, prominent "not a medical device, does not diagnose" disclaimer next to the claims clears it, as in the first worked example below.
- `fabricated_proof` and `credential_false` need an A or B source showing the fabrication (the logo owner denying the partnership, the registry lacking the degree).

## Ledger-check warnings

Warnings are review prompts, not errors. "Weight-3 Holds verdict rests on 0 independent origins" means the verdict trusts the subject's own words on something that matters: either find an independent source, soften the verdict, or keep it and say in the report why the subject's statement is enough (legal documents bind the company; a protocol spec can be tested).

## Worked example: AI workspace subscription (real run, anonymised)

Ledger of 17 claims, 22 evidence lines and 6 flags.

- claim_score = 10 × 10.40 / 29 = 3.59 (two Unverified claims excluded: the Teams token split and Vibe access, both contradicted between surfaces, so neither reading can be scored as the truth)
- flags: identity_hidden +1.0, terms_missing +1.0, material_contradiction ×3 capped at +1.0, dependency_undisclosed +0.5
- coverage 29/36 = 0.81
- **score 7.1, Serious**

Calibration note: the hand-written report before this rubric existed gave this subject "6/10". The rubric lands higher because it counts the placeholder Terms page and the hidden operator as structural problems in their own right, rather than as colour inside the claim table. The claims alone (3.6) say "normal marketing with some inflation"; the flags say "do not trust this with money or data yet". Both readings are visible in the arithmetic, which is the point of a fixed rubric.

## Worked example: honest SaaS (hypothetical)

Ten claims: eight Holds, two Inflated at weight 2. Σweight = 22, Σ(weight × p) = 1.2, claim_score = 0.55. No flags. **Score 0.5, Clean.** Most legitimate products with ordinary marketing land between 0.5 and 3.

## Worked example: scam storefront (hypothetical)

Eight claims: three False at weight 3, two Misleading at weight 2, two Unsupported at weight 2, one Holds at weight 1. Σweight = 18, Σ(weight × p) = 14.0, claim_score = 7.8. Flags: identity_hidden +1.0, terms_missing +1.0, fabricated_proof +2.0. **Score 10 (capped), Deceptive.**
