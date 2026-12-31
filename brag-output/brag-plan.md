# bs-audit: brag plan

**Mode:** brag-slim, no voiceover. **Format:** 1920x1080, 30 fps, 57.0 s (1710 frames).
The house default is 15 to 25 s. This one runs longer because the brief asks for an introduction, the use cases and how it works, and each needs time to be read.

## Angle

**The Museum of Inflated Claims.** Every big claim is an exhibit in a gallery, and every exhibit is full of air. One steel pin walks through the show. The pin is the audit, the mouse cursor and the hyphen in the logo.

## Hook (first 2 s)

A colossal glossy inflatable bull fills a museum hall. Wall lettering: "Every claim looks solid from a distance."

## Highlights

1. What you can point it at: a startup, a paper, a repo, a founder, a product, an idea.
2. How it works, in the skill's own steps: Preflight, Ledger, Contradictions, Judge, Steelman.
3. A real scored report, rendered by the skill's own scripts: 7.5 / 10, Serious.

## Punchline

The skin comes off the last plinth and there is a small bull underneath, in solid steel. The audit argues the other side too. "See what holds."

## Tone

Deadpan museum. The film never winks; the balloons do.

## Visual identity

| Thing | Choice |
| --- | --- |
| Palette | from `templates/report.html`: paper #f6f5f1, ink #1c1b19, line #e3e0d8, verdict colours as shipped |
| Red | cherry PVC, about #c8141e, reserved for air |
| Steel | reserved for what holds |
| Voice | Anybody (variable). Width and weight act as air pressure: lines inflate in, deflate out |
| Evidence | Martian Mono |
| Report UI | the real `report.html`, set in Instrument Sans |
| Transition | the pop: the outgoing frame tears open from the point the pin touched |

## Demo subject

"Acme AI" is fictional (`acme-ai.example`). Its ledger was scored by the real `scripts/ledger_check.py` (claim score 10 x 8.35 / 14 = 5.96, +1.00 hidden operator, +0.50 material contradiction, 7.5 / 10) and rendered by the real `scripts/render_html.py`. No number on screen is invented.

## Tempo

120 BPM. One beat = 15 frames, one bar = 60 frames = 2 s. Every cut lands on a beat. D minor under the claims, D major once the steel appears.

## Storyboard

| # | Frames | Sec | Picture | Words |
| --- | --- | --- | --- | --- |
| 1 | 0 to 90 | 3.0 | The hall, slow push in, bull breathing | Every claim looks solid from a distance. |
| 2 | 90 to 180 | 3.0 | Macro: steel pin dents red vinyl. Last beat is silent | Get closer. |
| 3 | 180 to 360 | 6.0 | POP. The bull bursts and collapses. Logo inflates on the wall | bs-audit / An agent skill that audits inflated and contradictory claims. |
| 4 | 360 to 660 | 10.0 | Six inflated exhibits, one colour each, popped on the beat (4, 3, 3, 3, 3, 4 beats) | Is this startup / paper / repo / founder / product / idea for real? Before you sign up / cite it / depend on it / fund them / buy it / build it. |
| 5 | 660 to 810 | 5.0 | A prompt is typed. Three balloons rise. The pin picks the big one | Is Acme AI legit? Run a bs-audit on acme-ai.example. / Pick a depth: 10, 30 or 60+ sources. |
| 6 | 810 to 990 | 6.0 | The skin on an examination table, tagged. Threads run from tags to ledger rows | Every claim goes on the table. / Opened, quoted, dated. |
| 7 | 990 to 1140 | 5.0 | Match cut on the pin. A red thread runs from the pricing card to the FAQ card | Unlimited agent runs. / Fair use applies above 500 runs a month. / Then it hunts for contradictions. |
| 8a | 1140 to 1260 | 4.0 | The real report in perspective, one verdict stamped per beat | A verdict on every claim. |
| 8b | 1260 to 1380 | 4.0 | Match cut from the dial to orange balloon digits | The score shows its working. / 7.5 / 10 Serious, with the arithmetic |
| 9 | 1380 to 1560 | 6.0 | Music breaks. The red skin slides off a plinth: a steel bull | Then it argues the other side. / The steelman: the strongest honest case. |
| 10 | 1560 to 1710 | 5.0 | Same shot, closer. Logo, install line. The pin tests the "bs" once more | See what holds. / npx skills add NidAll/bs-audit |

3 + 3 + 6 + 10 + 5 + 6 + 5 + 4 + 4 + 6 + 5 = 57 s.

## Sound

Upright bass pizzicato, finger snaps on 2 and 4, air-hiss hats, vibraphone motif. Balloon squeaks and pops are tuned to the key and sit on the grid. Silence before the first pop. The band drops out for the unveiling and returns in major.

## Poster

The hall with its wall lettering already set. It is the opening frame of the film itself, so `brag.jpg` and frame 0 of `brag.mp4` are the same picture.

## Source

`work/web/` holds the film (`film.js` is a pure function of the frame number), `work/audio/score.py` synthesises the soundtrack, `work/render.js` and `work/encode.py` turn them into `brag.mp4`. The generated image plates and clips are too heavy for git and stay out of the repo.
