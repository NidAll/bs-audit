#!/usr/bin/env python3
"""Validate a bs-audit ledger, flag weak evidence, list contradiction candidates and compute the score.

Usage:
    python ledger_check.py audit/<slug>/ledger.jsonl [--json score.json]

Standard library only. The verdict penalties, weights, flags and bands below mirror
SKILL.md, section "Step 5: Judge". Change both together.
"""
import argparse
import json
import sys
from collections import defaultdict
from urllib.parse import urlparse

PENALTY = {"Holds": 0.0, "Inflated": 0.3, "Unsupported": 0.5, "Misleading": 0.75, "False": 1.0}
VERDICTS = set(PENALTY) | {"Unverified"}
FLAGS = {
    "identity_hidden": (1.0, 1.0),          # (each, cap)
    "terms_missing": (1.0, 1.0),
    "material_contradiction": (0.5, 1.0),
    "dependency_undisclosed": (0.5, 0.5),
    "regulatory_overreach": (1.0, 1.0),
    "credential_false": (1.5, 1.5),
    "fabricated_proof": (2.0, 2.0),
}
BANDS = [(2.0, "Clean"), (4.0, "Normal marketing"), (6.0, "Inflated"), (8.0, "Serious"), (10.01, "Deceptive")]
SOURCE_TYPES = {"self", "self_legal", "self_tech", "affiliate", "third_party", "press", "review",
                "registry", "social", "paper", "code", "archive"}
SELF_TYPES = {"self", "self_legal", "self_tech", "affiliate"}
REQUIRED = {
    "claim": ["id", "topic", "quote", "url", "retrieved", "source_type", "weight", "verdict"],
    "evidence": ["id", "topic", "quote", "url", "retrieved", "source_type", "about", "stance"],
    "flag": ["id", "flag", "evidence"],
}


def band(score):
    for upper, name in BANDS:
        if score < upper:
            return name
    return BANDS[-1][1]


def origin(url):
    host = urlparse(url or "").netloc.lower()
    return host[4:] if host.startswith("www.") else host


def load(path):
    rows, errors = [], []
    with open(path, encoding="utf-8") as fh:
        for n, line in enumerate(fh, 1):
            line = line.strip()
            if not line:
                continue
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError as exc:
                errors.append(f"line {n}: not valid JSON ({exc.msg})")
    return rows, errors


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("ledger")
    ap.add_argument("--json", help="write the score breakdown to this file")
    args = ap.parse_args()

    rows, errors = load(args.ledger)
    warnings = []
    by_id = {}
    for r in rows:
        kind = r.get("kind")
        rid = r.get("id", "?")
        if kind not in REQUIRED:
            errors.append(f"{rid}: unknown kind {kind!r}")
            continue
        if rid in by_id:
            errors.append(f"{rid}: duplicate id")
        by_id[rid] = r
        for field in REQUIRED[kind]:
            if field not in r:
                errors.append(f"{rid}: missing field '{field}'")
        if kind != "flag" and r.get("source_type") not in SOURCE_TYPES:
            errors.append(f"{rid}: source_type {r.get('source_type')!r} not in {sorted(SOURCE_TYPES)}")
        if kind == "claim":
            if r.get("weight") not in (1, 2, 3):
                errors.append(f"{rid}: weight must be 1, 2 or 3")
            if r.get("verdict") not in VERDICTS:
                errors.append(f"{rid}: verdict {r.get('verdict')!r} not in {sorted(VERDICTS)}")
        if kind == "flag" and r.get("flag") not in FLAGS:
            errors.append(f"{rid}: flag {r.get('flag')!r} not in {sorted(FLAGS)}")

    claims = [r for r in rows if r.get("kind") == "claim"]
    evidence = [r for r in rows if r.get("kind") == "evidence"]
    flags = [r for r in rows if r.get("kind") == "flag"]

    ev_for = defaultdict(list)
    for e in evidence:
        for cid in e.get("about", []):
            if cid not in by_id or by_id[cid].get("kind") != "claim":
                errors.append(f"{e.get('id')}: 'about' names unknown claim {cid}")
            ev_for[cid].append(e)
    for c in claims:
        for eid in c.get("evidence", []):
            if eid not in by_id:
                errors.append(f"{c['id']}: 'evidence' names unknown id {eid}")
            elif by_id[eid] not in ev_for[c["id"]]:
                ev_for[c["id"]].append(by_id[eid])
    for f in flags:
        for eid in f.get("evidence", []):
            if eid not in by_id:
                errors.append(f"{f['id']}: 'evidence' names unknown id {eid}")

    # Evidence-strength warnings (references/source-rating.md, "Use in the audit").
    for c in claims:
        cid, verdict, weight = c["id"], c.get("verdict"), c.get("weight")
        evs = ev_for[cid]
        if not evs and verdict != "Unverified":
            warnings.append(f"{cid}: verdict {verdict} with no evidence lines (mark Unverified or add evidence)")
        outside = {origin(e["url"]) for e in evs if e.get("source_type") not in SELF_TYPES}
        if weight == 3 and verdict in ("Holds", "Misleading", "False") and len(outside) < 2:
            warnings.append(f"{cid}: weight-3 {verdict} verdict rests on {len(outside)} independent origin(s); confirm or soften")
        letters = [str(e.get("source_rating", "F6"))[:1] for e in evs]
        if verdict == "Holds" and weight == 3 and letters and all(l in "DEF" for l in letters):
            warnings.append(f"{cid}: Holds on a weight-3 claim with only D-F sources")
        if verdict == "False":
            strong = sum(l in "AB" for l in letters)
            mid = len({origin(e["url"]) for e in evs if str(e.get("source_rating", "F"))[:1] == "C"})
            if strong < 1 and mid < 2:
                warnings.append(f"{cid}: False needs one A/B source or two independent C sources")

    # Contradiction candidates: topics with two or more distinct URLs.
    topics = defaultdict(list)
    for r in claims + evidence:
        topics[r.get("topic", "?")].append(r)
    candidates = []
    for topic, items in sorted(topics.items()):
        urls = {i.get("url") for i in items}
        if len(urls) >= 2:
            contra = any(i.get("stance") == "contradicts" for i in items)
            candidates.append((topic, contra, items))

    # Score.
    rated = [c for c in claims if c.get("verdict") in PENALTY and c.get("weight") in (1, 2, 3)]
    all_weight = sum(c.get("weight", 0) for c in claims if c.get("weight") in (1, 2, 3))
    rated_weight = sum(c["weight"] for c in rated)
    penalty_sum = sum(c["weight"] * PENALTY[c["verdict"]] for c in rated)
    claim_score = 10 * penalty_sum / rated_weight if rated_weight else 0.0
    flag_counts = defaultdict(int)
    for f in flags:
        if f.get("flag") in FLAGS:
            flag_counts[f["flag"]] += 1
    flag_points = {name: min(FLAGS[name][0] * n, FLAGS[name][1]) for name, n in flag_counts.items()}
    score = round(min(10.0, claim_score + sum(flag_points.values())), 1)
    coverage = rated_weight / all_weight if all_weight else 0.0
    low_conf = coverage < 0.6

    out = []
    out.append(f"# Ledger check: {args.ledger}\n")
    out.append(f"{len(claims)} claims, {len(evidence)} evidence lines, {len(flags)} flags\n")
    out.append("## Errors\n" + ("\n".join(f"- {e}" for e in errors) if errors else "- none") + "\n")
    out.append("## Warnings\n" + ("\n".join(f"- {w}" for w in warnings) if warnings else "- none") + "\n")
    out.append("## Contradiction candidates\n")
    if not candidates:
        out.append("- none (no topic has two or more sources)\n")
    for topic, contra, items in candidates:
        mark = " **(contradicts)**" if contra else ""
        out.append(f"### {topic}{mark}")
        for i in items:
            out.append(f"- {i.get('id')} [{i.get('source_type')}] \"{i.get('quote', '')[:160]}\" <{i.get('url')}>")
        out.append("")
    out.append("## Score\n")
    out.append(f"- claim_score = 10 x {penalty_sum:.2f} / {rated_weight} = {claim_score:.2f}")
    for name, pts in sorted(flag_points.items()):
        out.append(f"- flag {name} x{flag_counts[name]}: +{pts:.2f}")
    out.append(f"- coverage = {rated_weight}/{all_weight} = {coverage:.2f}" + (" (LOW CONFIDENCE)" if low_conf else ""))
    shown = f"{score}" if not low_conf else f"{score} to {min(10.0, score + 2):.1f}"
    out.append(f"- **score = {shown} / 10, band: {band(score)}**")
    print("\n".join(out))

    if args.json:
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump({
                "score": score, "band": band(score), "coverage": round(coverage, 2),
                "low_confidence": low_conf, "claim_score": round(claim_score, 2),
                "flags": flag_points, "errors": errors, "warnings": warnings,
            }, fh, indent=2)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
