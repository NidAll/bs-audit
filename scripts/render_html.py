#!/usr/bin/env python3
"""Render a bs-audit report.md into a self-contained HTML page.

Usage:
    python render_html.py audit/<slug>/report.md [-o report.html] [--template ../templates/report.html]

Standard library only. Handles the markdown the report template uses: front matter,
headings, paragraphs, pipe tables, bullet / numbered / task lists, links, bold, italic,
inline code and fenced code blocks. Verdict words in table cells become coloured badges.
"""
import argparse
import html
import os
import re
import sys

VERDICTS = {"Holds", "Inflated", "Unsupported", "Misleading", "False", "Unverified"}
BAND_COLORS = {
    "Clean": "#2f7d4f", "Normal marketing": "#5b8a3a", "Inflated": "#b7791f",
    "Serious": "#c0562f", "Deceptive": "#a32020",
}


def front_matter(text):
    meta = {}
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            for line in text[4:end].splitlines():
                if ":" in line:
                    key, value = line.split(":", 1)
                    meta[key.strip()] = value.strip()
            text = text[end + 4:].lstrip("\n")
    return meta, text


def inline(text):
    codes = []

    def keep_code(m):
        codes.append(html.escape(m.group(1)))
        return f"\x00{len(codes) - 1}\x00"

    text = re.sub(r"`([^`]+)`", keep_code, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)",
                  lambda m: f'<a href="{html.escape(m.group(2))}" rel="noopener" target="_blank">{m.group(1)}</a>', text)
    text = re.sub(r"&lt;(https?://[^&\s]+)&gt;", r'<a href="\1" rel="noopener" target="_blank">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    return re.sub(r"\x00(\d+)\x00", lambda m: f"<code>{codes[int(m.group(1))]}</code>", text)


def cell(text):
    stripped = text.strip()
    if stripped in VERDICTS:
        return f'<span class="v v-{stripped.lower()}">{stripped}</span>'
    return inline(stripped)


def split_row(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c for c in re.split(r"(?<!\\)\|", line)]


def render(body):
    lines = body.splitlines()
    out, i = [], 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        if not stripped:
            i += 1
            continue
        if stripped.startswith("```"):
            block = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            out.append(f"<pre><code>{html.escape(chr(10).join(block))}</code></pre>")
            i += 1
            continue
        m = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if m:
            level = len(m.group(1))
            if level == 1:  # the hero already shows the title
                i += 1
                continue
            out.append(f"<h{level}>{inline(m.group(2))}</h{level}>")
            i += 1
            continue
        if stripped.startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|?\s*:?-{3,}", lines[i + 1]):
            head = split_row(stripped)
            i += 2
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            thead = "".join(f"<th>{inline(h.strip())}</th>" for h in head)
            tbody = "".join("<tr>" + "".join(f"<td>{cell(c)}</td>" for c in r) + "</tr>" for r in rows)
            out.append(f'<div class="table-wrap"><table><thead><tr>{thead}</tr></thead><tbody>{tbody}</tbody></table></div>')
            continue
        if re.match(r"^([-*]|\d+\.)\s+", stripped):
            ordered = bool(re.match(r"^\d+\.", stripped))
            tag = "ol" if ordered else "ul"
            items = []
            while i < len(lines) and re.match(r"^\s*([-*]|\d+\.)\s+", lines[i]):
                item = re.sub(r"^\s*([-*]|\d+\.)\s+", "", lines[i])
                box = re.match(r"^\[( |x|X)\]\s+(.*)$", item)
                if box:
                    checked = " checked" if box.group(1).lower() == "x" else ""
                    items.append(f'<li><input type="checkbox" disabled{checked}> {inline(box.group(2))}</li>')
                else:
                    items.append(f"<li>{inline(item)}</li>")
                i += 1
            out.append(f"<{tag}>{''.join(items)}</{tag}>")
            continue
        para = [stripped]
        i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||```|[-*]\s|\d+\.\s)", lines[i].strip()):
            para.append(lines[i].strip())
            i += 1
        out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n".join(out)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("report")
    ap.add_argument("-o", "--output")
    ap.add_argument("--template", default=os.path.join(here, "..", "templates", "report.html"))
    args = ap.parse_args()

    with open(args.report, encoding="utf-8") as fh:
        meta, body = front_matter(fh.read())
    with open(args.template, encoding="utf-8") as fh:
        page = fh.read()

    score_text = meta.get("score", "?")
    first = re.search(r"\d+(\.\d+)?", score_text)
    score_pct = min(100.0, float(first.group()) * 10) if first else 0
    band_name = meta.get("band", "")
    fields = {
        "subject": meta.get("subject", "Subject"), "type": meta.get("type", ""),
        "date": meta.get("date", ""), "depth": meta.get("depth", ""),
        "coverage": meta.get("coverage", ""), "limits": meta.get("limits", ""),
        "score": score_text, "band": band_name, "score_pct": f"{score_pct:.0f}",
        "band_color": BAND_COLORS.get(band_name, "#6b6860"),
    }
    for key, value in fields.items():
        safe = value if key in ("score_pct", "band_color") else html.escape(value)
        page = page.replace("{{" + key + "}}", safe)
    page = page.replace("{{content}}", render(body))

    output = args.output or os.path.splitext(args.report)[0] + ".html"
    with open(output, "w", encoding="utf-8") as fh:
        fh.write(page)
    print(output)
    return 0


if __name__ == "__main__":
    sys.exit(main())
