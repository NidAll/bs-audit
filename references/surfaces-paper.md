# Surfaces: paper or study

Each line: the surface, then the **tell**. Quick covers the paper itself plus three outside checks. Standard covers all core items. Deep adds the deep items.

## Core

- **The paper**: abstract, methods, results tables, limitations, funding and conflict statements. Tell: abstract claims stronger than the results table; effect sizes without confidence intervals; outcomes in the abstract that are secondary in methods.
- **Every version**: arXiv v1 vs latest, preprint vs published. Tell: numbers that changed, claims dropped after review.
- **Venue**: is it peer reviewed, which venue, its standing. Tell: predatory journals, "accepted at" claims with no proceedings entry.
- **Code and data availability**: linked repo, dataset licence. Tell: "code available upon request", repo empty or different from the described method.
- **Benchmarks and baselines**: are baselines current and tuned; is the test set public and uncontaminated. Tell: comparisons against outdated or untuned baselines, cherry-picked subsets.
- **Citations and replications**: who cites it and how (supporting, contrasting); independent reproductions. Tell: citations only from the same group; failed replications.
- **Retractions and corrections**: Retraction Watch database (via Crossref), PubPeer comments, journal notices.
- **Press release vs paper**: the university or company announcement. Tell: claims in the release that the paper does not make.

## Deep

- **Statistical sanity**: sample size vs claimed effect, number of comparisons, preregistration vs reported outcomes, p-values clustered just under 0.05.
- **Author footprint**: affiliations claimed vs institution pages; prior retractions; commercial interests (patents, startups selling the method).
- **Reviews**: OpenReview or published peer reviews, if public.
- **Run the code** (when the host can execute and it is small): does the headline number reproduce on the released checkpoint.
