# Curiositas

Ask “Discover connections about moment selection”, “Curiositas Saint Kilian”, “Explore the museum from Lucas Kilian”, “Curiositas barley” or “Curiositas seal”. Choose either source to begin another walk. Save the journal from the current conversation before reopening it as a static history entry.

## Evidence

This edition walks through publications. Its three museum starting points are the local Ars Sacra visual essay containing Lucas Kilian’s First Vision and two BĀRÛ catalogue records for Met objects 327384 and 329081. Images come from the existing site on demand. The viewer measures the mean and population standard deviation of weighted RGB brightness after resizing to 64 × 64. Image measurements are independent of the text model. No museum API account, third-party inference, personal notes or image training are involved.

The graph contains 6,349 directed comparison candidates across 1,282 starting sources. The builder found 79 distinct pairs joined by full, resolvable URLs in indexed text. It excludes these pairs, obvious duplicates and some full-title mentions. Extraction misses relative links, prior discussions, stripped markup and outside publications. A candidate can be familiar, coincidental or wrong. Dates are not inferred. Questions are generated from five reusable templates.

## Training

The base encoder and indexed passages come from the published library. Split each substantial document into alternating passages, partition documents by seeded shuffle and fit word and character TF-IDF vocabularies plus a 47-component truncated SVD on the training group. Train a pairwise logistic ranking model on 14,707 comparisons using difficult and randomly selected competitors. The four inputs are word similarity, character similarity, latent topic similarity and the original See encoder similarity. The SVD coordinates are independent of the spin-2 kernel.

The evaluation holds 146 sources out of this fit. The base See encoder already knew parts of this corpus. Results are matching second halves ranked among the 146 held-out candidates. The last column checks how often either end of a known URL pair retrieves the other among ten results over the whole corpus. This diagnostic uses published documents, not independent relevance labels.

| Method | First | Top ten | URL pairs out of 79 |
| --- | ---: | ---: | ---: |
| Random | 1 | 7 | 3 |
| Words | 114 | 139 | 48 |
| Characters | 104 | 134 | 42 |
| SVD topics | 108 | 140 | 29 |
| See encoder | 128 | 143 | 44 |
| Learned combination | 125 | 143 | 38 |

The graph combines reciprocal ranks of words, See and the fitted model with offset 10. This recovered 46 URL pairs before exclusions. It looks within the top 36 candidates, considers up to 42 substantive passages per source, then keeps up to five neighbors with at least two distinctive shared terms. Ranks shown in chat include the source itself in the lexical and encoder lists. No one model won both benchmarks.

## Walking the graph

Each walk starts at the selected publication. The frontier contains links from visited sources to unseen ones. Score each candidate using 20% local vector dissimilarity, 20% rank disagreement, 40% relevance and 20% new collection coverage. Relevance averages rank proximity and affinity to the query. Disagreement serves as a heuristic for uncertainty. The browser samples at temperature 0.22 with seed 47 and stops at 100 sources or an empty frontier. Controls use the same frontier rule, selecting by word rank, encoder rank or uniform edge sampling. The collection count groups repository names and first site path segments, not academic disciplines. Comparisons favor topical matches and short routes. The journal includes the route, terms, individual ranks, source URLs, scores and model metrics. The controls measure breadth, not new knowledge.

## Rebuild of 1 January 2027

Rebuilt by Claude after the library grew to 44,087 passages with the Bibliotheca's Talmud, Sumerian literature and lexicons. Talmud passages are grouped as one source per chapter. The script and method are unchanged. Held-out sources: 205. First and top ten out of 205: words 175 and 198, characters 168 and 194, SVD topics 158 and 199, See encoder 175 and 201, learned combination 181 and 203, random 1 and 6. URL pairs out of 79: words 47, characters 41, SVD topics 29, See encoder 44, learned combination 40, fusion 48, random 1. The table above is the first build, on 29,486 passages.

Rebuilt a second time the same day after her search model was retrained on the full library: See encoder 187 first and 200 in the top ten, learned combination 181 and 201, words 175 and 198, random 1 and 6, out of 205 held-out sources. URL pairs: words 47, See encoder 43, learned combination 39, fusion 45, random 1.

## Reproduce

From the Identity root, with NumPy and scikit-learn installed, run

    OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python see/tools/train_discovery.py
    node --test see/core/*.test.mjs see/engine.test.mjs

Rebuild after changing the corpus or encoder and refresh the service worker version. The browser checks source ordering and count before displaying comparisons. The index is loaded on first use. New passages and images require connectivity until cached.
