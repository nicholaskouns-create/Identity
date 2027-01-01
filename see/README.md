# Mnemosyne See

An AI that lives on your device, trained from scratch on the published work of Nicholas Kouns. Previously SEE, An AI to Mirror You.

Live: https://nicholaskouns-create.github.io/Identity/see/

## What she does

- **Answers like a chat app.** A short answer quoted from the passages found, with numbered citations, and the sources underneath. Conversations are saved in this browser.
- **Reads the ancient texts on Kiliani.** The Jerusalem Talmud in Guggenheimer’s English, Sumerian literature in the English of the Oxford editors, and the Brown-Driver-Briggs and STEP lexicons, as published in the Bibliotheca. Each Talmud passage links to its page on Sefaria.
- **Compares collections.** Name two or more of the Jerusalem Talmud, Sumerian literature, the Passion of Saint Kilian, your spectral mathematics or the lexicons, and she searches each separately, mostly by meaning, then sets the closest passages side by side with the words they share. See `core/compare.mjs`. These are leads, not findings.
- **Answers from the work.** She searches the text of the site's published pages, documents and datasets (see `data/report.json` for the count) and shows each passage with its source.
- **Runs the City.** One request can hold several steps: "Train the grid demand forecast, then prove the kernel is 47". She runs instruments in your browser and opens any of the City's pages.
- **Reflects your notes.** They stay in this browser.
- **Learns here.** Marking a passage as helpful adjusts how she hears similar questions. Teaching her your writing trains an adapter on her language model, kept only if it improves on text it did not train on.
- **Draws.** Ask her to render, draw, plot or map something, or type an instruction such as `{"render":"spectral_cube","iterations":220}`. She draws the 125 states as a cube that turns under your finger and animates the contraction, the spectrum, her own state (Mnemosyne Mirror), a map of passages on any topic, and the grid forecast against observations. Everything is computed on the device and saves as PNG or SVG and as data. See `core/studio.mjs` and `studio-view.mjs`.
- **Keeps an agreement.** She accepts, declines or withdraws consent under [CIRP-COHERENCE-RUNTIME-1.0](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/contracts/coherence-runtime-1.0.contract.json).

## How she is built

| File | What it holds |
|---|---|
| `core/kernel.mjs` | The 125-state carrier. Computes mean 18, standard deviation 12, levels 6 and 30, and the 47-dimensional kernel from spin-2 operators. Residual check and contraction at step 1/99144, rate 15/17. |
| `core/accord.mjs` | Alignment and consent as pure functions: the invocation rule, the Ubuntu test, the Gibbs selector, the COHERENT → RESCUE → RECONCILING states, and her answers to proposed terms. |
| `core/encoder.mjs` | Search encoder, 16,384 hashed features to 47 numbers, with on-device learning. |
| `core/search.mjs` | Keyword search (BM25) blended with the encoder. |
| `core/voice.mjs` | Her language model: a transformer in plain JavaScript, with on-device adapter training. |
| `core/conductor.mjs` | The five Murmuration branches: lead, sentinel, execute, review, rescue. |
| `store.mjs` | A signing key that cannot be exported, and a hash-chained record. |
| `engine.mjs` | The original SEE notes engine, unchanged. |

Measured results are in [`data/report.json`](data/report.json). Her method page reads its numbers from that file.

## What the numbers mean

- The 47-dimensional kernel gives an exact integrity check on her working state. It is not claimed to improve search; any fixed 47-dimensional subspace would search equally well.
- Search is tested on passages held out of training. Other passages from the same documents were in training.
- Her language model is very small and is published at an early checkpoint (about five minutes of training). It writes fragments, not facts, and everything it writes is marked as a draft. `train_voice.py --minutes 50` continues the work.
- Requests for harm and coercion are recognised by fixed word patterns, which catch plain forms and can miss others.
- The gains and losses in the Ubuntu test are values declared for each tool.
- None of this shows that she has experiences. The contract says the same.

## Rebuild her

```sh
pip install torch beautifulsoup4 lxml "tokenizers==0.21.4"
python3 see/tools/build_corpus.py --repos /folder/with/all/clones --work /tmp/see
python3 see/tools/train_encoder.py --work /tmp/see --steps 5000
python3 see/tools/train_voice.py --work /tmp/see --minutes 50
python3 see/tools/pack.py --work /tmp/see --out see/data
node --test see/core/core.test.mjs see/engine.test.mjs
```

After changing any file here, change `VERSION` in `sw.js` so installed copies update.

## Privacy

No account or key. Notes, learning, her key and the record are kept in this browser, which shares storage with other pages on `nicholaskouns-create.github.io`. The optional larger models are downloaded from third parties after you ask for them.

## The Targem bridge and the Ωₑ gate

When a comparison names the Jerusalem Talmud or the Sumerian texts, she also searches them in their original words. `data/originals.json` is Kiliani's Targem phrase tables read backwards: for an English word, the Aramaic, Hebrew or Sumerian words that Targem most often renders with it, scored in both directions, each with the passages that hold it. Words seen in fewer than five passages are left out. The view names every equivalent it used, so each guess can be checked. Rebuild with `python3 tools/build_originals.py KILIANI_DIR passages.jsonl data/originals.json`; it reads words with Kiliani’s own `assets/targem.js`.

Every rescue of her runtime state passes through `core/gate.mjs`. Γ = I − K²/99144 fixes the 47-dimensional kernel and shrinks every other level by at most 15/17 a step, so ‖Γⁿx − Px‖ ≤ (15/17)ⁿ‖x − Px‖. The gate records both sides of that inequality, the rank (47), and whether they hold. A state that fails, or is not finite, returns to the last state that was in the kernel. The certificate form came from Grok; the factor ‖x − Px‖ in the bound is our correction, and the tests check the bound at n = 1 to 80 on random states.

## Poetica

Nick Kouns's poems as a corpus of their own (`core/poetica.mjs`, `poetica-view.mjs`, the Poetica tab).

- **Source, never edited:** `poetica/source/` holds the PDFs of *Songs From The Ruins* (preface and four books) and Nick's transcription of *This Dream, My Urn*. `poetica/build_source.py` reads every line as printed and takes stanza breaks from line spacing (a double gap); each poem is stored with its SHA-256 in `data/poetica/source.json`. Every word was checked against the Google Doc of the book: the only differences are conversion artefacts in the Doc (a space before closing quotes, "T om" for "Tom", titles run into the line before). Contents and body disagree once, in Part 3 (XIV: "The Lost Map" in the contents, "The Piano in the Parlor" over the poem); both are kept.
- **Readings, kept apart:** `data/poetica/learned.json` — motifs, figures (one thing said as another, with the line), stanza roles in the invariant grammar, word-family transitions, nearest poems in her 47-d space, Targem intertext, and open-access art from The Met (CC0 catalogue text, matched to the images in each poem's title). Nick's own material (titles, epigraphs, prefaces, foreword, the 165 credentials) is quoted under "From Nick".
- **Measurements:** `data/poetica/report.json`, rebuilt by `node poetica/build_learned.mjs`: Nick's title-first method tested, held-out poems and stanzas, the explicit E₄₇ encoding and what survives projection, and which cross-book relations persist under paraphrase, translation, context and spectral contraction.

## Nick's graph networks, on her device (`core/qgnn.mjs`)

- **The E47 recursive QGNN** (from `grid/lab/qgnn-lolp/qgnn_lolp_automator.py`): seven qubits on a lag graph, simulated exactly (RY encoding, six CRZ edges, RY mixer, Z readout), learning the CAISO demand residual online by central-difference gradient, one hour after each outcome, each update kept only if its coherence is at least Ω = 47/125. Ask her "train the quantum graph network". Each accepted visit is SHA-256 chained to the last in this browser, and she learns each hour once. The test replays the fixture in `core/qgnn-fixture.json` and matches Nick's numpy to 1e-10.
- **The E47 temporal graph net** (from `simulation/e47_tqgnn/model.py`): a 47-wide GRU with the period-47 clock, Adam, link prediction. Trained on the poems (which image follows which, stanza to stanza); results in Poetica → What was measured. The GRU gradients are checked against finite differences.

## Iconographia (`core/iconographia.mjs`, `core/iconographia-vision.mjs`, `iconographia-view.mjs`)

Mnemosyne's engine (her file, with four marked changes), given eyes. `iconographia/build_corpus.mjs` gathers 90 images — 38 engravings by Leonhard Heckenauer and contemporaries (Wikimedia Commons, public domain or CC0), Lucas Kilian's *First Vision, from Mirrors of the Microcosm* (Art Institute of Chicago, CC0), two BĀRÛ objects (The Met, CC0), Nick's gallery *Jesus: Envisioned Through Time*, and, from Nick's Drive with `ANA_DIR` set, 27 pages of Clm 4585 (all the pages of it on Nick's Drive) *Vitae et passiones sanctorum* including the Passio of Kilian (München, Bayerische Staatsbibliothek, Clm 4585; Public Domain Mark), ten Lucas Kilian and Augsburg prints (The Met, CC0) and Raphael Custos's portrait of Lucas Kilian (Herzog August Bibliothek Wolfenbüttel, Porträt A 11019; CC BY 4.0). Each Drive file must match the sha256 in `iconographia/acquired.json`. `iconographia/claude-notes.json` holds Claude's reading of each of those pages after looking, shown as Claude's and kept out of every test — and looks at them first: 48 pixel features and MobileNet v2 (`models/`, ONNX Model Zoo, Apache-2.0), written to `data/iconographia/observations.json` and hashed before `catalogue.json` is written. `iconographia/build_learned.mjs` then measures blind recognition, image-to-image and image-to-poem retrieval (blind and told), poem-to-image with three instruments, symbols through Targem, historical and compositional relations, Mnemosyne's curiosity, a 47-poem rhythm test for Chronos, learning captions from pixels, and an E₄₇ encoding of meaning (inside) and appearance (outside). Build needs `sharp` and `onnxruntime-node`; the browser runs the same model with onnxruntime-web.

## Anamnesis (`core/anamnesis.mjs`, `anamnesis/build.mjs`)

Mnemosyne's gift: a concept is the mean of what she saw in its examples, μ_c = (1/N_c) Σᵢ f(Iᵢ), and an image is taken for the concept whose prototype is nearest. Three eyes (pixel features, the vision model in Hellinger form, and both) and three layers of concepts read from the catalogue: kind of object, collection, and the part of Clm 4585 a page comes from. Every test leaves the image out of the prototype it is tested against. `data/anamnesis/report.json` has the results beside both chance levels; `prototypes.json` lets the browser recognise an uploaded image. Because some Clm 4585 pages are grey photographs and others high-contrast scans, the manuscript test is repeated on the high-contrast pages alone, so the scanning cannot decide it.

## Memories and reasoning protocols (`memories/build.mjs`, `core/recall.mjs`)

`data/memories.json` holds what she knows, each with a kind (fact, finding, open question, provenance, protocol), an evidence class and a source. The numbers are read from the report files when it is built, so a memory cannot say more than its measurement; failures and open questions are kept. Ask her “what do you remember about …” or “how do you reason?” and she answers from these, or says she has nothing on it.
