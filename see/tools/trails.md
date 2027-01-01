# Follow this passage

Open an answer, choose **Follow this passage**, then follow a second result to continue. Each branch excludes the preceding passage IDs. Search consent is checked before lookup and before display. The opening words, encoder, postings and source metadata all stay in the browser. Opening a cited link navigates to its source.

## Reproduce

From the Identity repository root run

    node see/tools/train_trails.mjs > see/core/trail-fit.mjs
    node --test see/core/*.test.mjs see/engine.test.mjs

This is a small pairwise logistic ranking model on top of the existing published encoder. Its seven features are normalized BM25, cosine, heading and title coverage, and the three interactions listed in trails.mjs. Nonnegative coefficients are learned by projected gradient descent. Learned zeros are intentional.

For each multi-passage section, use up to nine opening content tokens from the first passage, requiring at least six. Remove that passage from candidates. Other passages under that URL and heading supply positives. Negatives include high-scoring competitors and a systematic sample from the corpus. URL hash bucket 1 of 5 is excluded from fitting this ranker, including negatives. The earlier exploratory fit on bucket 0 with hard negatives alone did poorly and was discarded. The original encoder and corpus statistics predate these splits. Related pages can repeat content across URLs.

The final test measures a top-ten section match among all other indexed passages. The original score, keyword score and learned score see the same candidates without a per-page cap. Refitted on 1 January 2027 after the library grew to 29,486 passages: counts were 64, 49 and 69 respectively on 189 queries (first fit, on 8,614 passages: 73, 48 and 75 on 161). The small difference does not establish a general search improvement. This test differs from the original heading benchmark.

The browser offers one same-source and one different-source suggestion when available. It requires shared terms in actual passage bodies, excluding generic and frequent terms. The different-source option requires at least two. These links are prompts for comparison. They do not establish equivalence, corroboration or shared historical identity. No cross-source relevance labels were used. Existing Ask rankings and language model weights remain unchanged.


Refitted again on 1 January 2027 after her search model was retrained on all 44,087 passages: 61, 48 and 56 for the original, keyword and learned scores on 189 queries.
