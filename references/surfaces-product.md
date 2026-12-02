# Surfaces: company, product, service

Each line: the surface, then the **tell** to look for there. Quick covers the first five core items plus three outside checks. Standard covers all core items. Deep adds the deep items.

## Core

### The subject's own site

- **Site map**: `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`. Tell: routes that exist but are not marketed (robots `Disallow` lines name internal apps and unreleased features); SEO guide pages that state limits the homepage hides. `llms-full.txt` often holds every guide in one file: fetch it first.
- **Every sitemap page**. Tell: the same topic stated differently on two pages (plan inclusions, limits, availability "on request" vs "included").
- **Pricing**. Tell: "price on request" for self-serve tiers, units that hide cost (tokens, credits), limits in the comparison table that contradict feature pages.
- **Legal**: privacy policy, terms, imprint, cookie policy, DPA, acceptable use, refund policy. Tell: the operator's legal name, sub-processors (hosting, model providers, payment), jurisdiction, placeholder or missing terms. The privacy policy's processor list is usually the fastest way to learn what the product is built on.
- **About, team, contact**. Tell: no names, no address, only a form; team photos found elsewhere (reverse image search when Deep).
- **Download and install pages**. Tell: unsigned binaries, "Run anyway" instructions, platforms promised in legal text but "coming soon" here.
- **Page metadata**: `og:` tags, `hreflang`, alternate locales, theme strings. Tell: locales that reveal the real market (`ar_DZ`, `pt_BR`).

### Money trail

- **Resellers, affiliates, partner and "official distributor" pages** (search `"<product>" reseller`, `"<product>" price` in each market language). Tell: real prices, different plan contents, louder claims than the official site.
- **Payment and checkout surface** (where allowed without buying). Tell: merchant name on the processor differing from the brand.

### Outside the subject

- **Company registries** for the operator's legal name and jurisdiction (OpenCorporates, national registers, US state SOS for LLCs). Tell: shell entities, formation date after the claimed founding, a registered agent address only.
- **Independent reviews and community threads** (Reddit, Hacker News, Trustpilot, app stores, G2, local forums). Tell: review bursts, identical phrasing, complaints about billing or cancellation.
- **Press**: separate original reporting from rewritten press releases (one origin reprinted many times counts once).
- **Founder and operator footprint**: their posts announcing the product, prior ventures. Apply § People in SKILL.md.

## Deep

- **archive.org history** of the homepage, pricing and legal pages: earliest snapshot, one per quarter since. Tell: claims quietly removed, prices raised, a different product under the same domain.
- **Domain and infrastructure**: domain age and registrar (RDAP), DNS and hosting, VirusTotal or similar reputation. Tell: domain registered weeks before "years of experience".
- **Tech fingerprint**: response headers, JS bundle names, status pages, public API docs. Match stated hardware or capability numbers against the upstream vendor's published specs (a "private machine" that equals a cloud instance or sandbox tier).
- **Trademark search** in the main markets. Tell: name collisions, someone else's mark.
- **Job posts**: stack and team size the company admits when hiring.
- **Social accounts**: follower-to-engagement ratio, account creation date, bought-follower patterns.
- **Sign-up or trial** (only if preflight allowed proposing it and the user approves this specific step): test two or three of the weight-3 claims directly.
