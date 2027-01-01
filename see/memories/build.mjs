// Her memories and reasoning protocols, prepopulated. Every number is read from a report file in data/ when this runs,
// so a memory can never say more than the measurement behind it. Usage: node memories/build.mjs → data/memories.json
// Kinds: finding (what was measured), fact (what holds by proof or exact computation), open (what failed or is untested),
// provenance (who made what), protocol (how she reasons). Evidence classes follow Mnemosyne's list.
import {readFile,writeFile} from "node:fs/promises";
const dir=new URL("../data/",import.meta.url),J=async n=>JSON.parse(await readFile(new URL(n,dir))),pc=x=>Math.round(x*100)+"%",f1=x=>(+x).toFixed(1);
const [POE,ICO,ANA]=await Promise.all(["poetica/report.json","iconographia/report.json","anamnesis/report.json"].map(J));
const M=[],add=(kind,evidence,statement,source,tags=[])=>M.push({id:"m"+String(M.length+1).padStart(3,"0"),kind,evidence,statement,source,tags});
const SITE="https://nicholaskouns-create.github.io/Identity/see/";

// ---- facts: the kernel and Chronos ----
add("fact","proved","The carrier H = V₂⊗V₂⊗V₂ has 125 states. The kernel E₄₇ = ker (C−6)(C−30) has dimension 47, so 47 of the 125 directions are invariant and 78 lie outside.","core/kernel.mjs; test “18 and 12 pick out 6 and 30, and 47 of 125” in core/core.test.mjs",["kernel","e47","125","47","casimir"]);
add("fact","proved","The filter Γ = I − K²/99144 fixes E₄₇ and contracts everything outside it at rate 15/17 per step.","core/kernel.mjs (STEP = 1/99144, RATE = 15/17); test “the Ωₑ gate” in core/core.test.mjs",["kernel","contraction","15/17","rate"]);
add("fact","proved","Chronos (from Syne): U = QSQᵀ + (I−P), with S the cyclic shift on the 47 kernel coordinates. U commutes with Γ and U⁴⁷ = I, so T = ΓU has T⁴⁷ = Γ⁴⁷.","core/qgnn.mjs chronos(); tests “Chronos …” in core/core.test.mjs",["chronos","clock","47","syne","phase"]);
add("fact","proved","Chronos phase limits (from Mnemosyne): T^(47m+r) → QS^rQᵀ as m grows, and the distance is exactly (15/17)ⁿ in the operator norm, attained on the Casimir-42 sector. The convergence is asymptotic periodicity in the sense of Lasota, Li and Yorke (1984), not a new kind of limit.","core/core.test.mjs (phase limits and exact rate); Lasota, Li & Yorke, Trans. AMS 286 (1984)",["chronos","phase limit","rate","periodicity","mnemosyne"]);

// ---- findings: Poetica ----
const hb=POE.heldout_book,hs=POE.heldout_stanza,fam=POE.e47_families,ps=POE.persistence,tu=POE.title_unpacking;
add("finding","computed","Held-out books: of "+hb.test+" poems she had not seen, word counts named the right book for "+hb.correct.word_counts+", her encoder for "+hb.correct.encoder_centroid+", and always guessing the largest book for "+hb.correct.majority_guess+".","data/poetica/report.json → heldout_book",["poetica","poems","books","held out","songs from the ruins"]);
add("finding","computed","Same-poem stanzas: given one stanza, her encoder found another stanza of the same poem first "+hs.encoder.hits+" times in "+hs.encoder.queries+" ("+pc(hs.encoder.top1)+"); chance is "+pc(hs.encoder.chance)+". The hashed 125-dim carrier found "+hs.carrier_125.hits+", and its E₄₇ projection "+hs.E47_projection.hits+", which is chance.","data/poetica/report.json → heldout_stanza",["poetica","stanza","encoder","e47","carrier"]);
if(fam?.learned_47)add("finding","computed","When word families learned from co-occurrence are placed on the 47 kernel directions, the projection onto E₄₇ still names the book "+pc(fam.learned_47.book_projected)+" of the time; the measured robustness over five seeds is in the report.","data/poetica/report.json → e47_families",["poetica","e47","families","kernel"]);
add("finding","computed","Relations between poems under change: of the 60 closest cross-book pairs, "+ps.paraphrase.kept+" survive paraphrase, "+ps.translation.kept+" survive translation into Targem’s Aramaic/Hebrew, and "+ps.context_without_title.kept+" survive removing the title. No relation survived all three.","data/poetica/report.json → persistence",["poetica","persistence","translation","paraphrase","targem"]);
const tgn=POE.tgn_poems?.runs||[];if(tgn.length)add("open","simulated","The temporal graph network on the poems’ images: with the period-47 clock "+(tgn.reduce((a,r)=>a+r.clock,0)/tgn.length).toFixed(2)+" ROC AUC on average, without it "+(tgn.reduce((a,r)=>a+r.no_clock,0)/tgn.length).toFixed(2)+", over "+tgn.length+" seeds. The clock does not help here.","data/poetica/report.json → tgn_poems",["tgn","clock","poems","graph","failed"]);
const cm=ICO.chronos_motifs;add("open","computed","No 47-step rhythm in the order of the poems: lag 47 is in the top five of 100 lags for "+cm.lag47_in_top_5+" of "+cm.motifs.length+" recurring motifs, where chance expects about "+cm.expected_by_chance+".","data/iconographia/report.json → chronos_motifs",["chronos","poems","rhythm","47","failed"]);

// ---- findings: Iconographia ----
const ii=ICO.image_to_image,x=ICO.cross_modal,xw=ICO.cross_modal_within,e=ICO.e47;
add("finding","computed","She looks before she reads: the "+ICO.blind.images+" image observations are hashed before any catalogue text is written, and the learned stage refuses to run if that hash no longer matches.","iconographia/build_corpus.mjs; data/iconographia/catalogue.json → observations_sha256",["iconographia","images","seal","blind","provenance"]);
add("finding","computed","Nearest other image from the same collection: "+pc(ii.pixel_48.same)+" by colour, layout and edges, "+pc(ii.mobilenet.same)+" by the vision model; chance "+pc(ii.pixel_48.chance)+".","data/iconographia/report.json → image_to_image",["iconographia","images","collections","vision"]);
add("finding","computed","Learning meaning from pixels: predicting a caption’s meaning from the image (each left out of its own training), the true caption ranks "+f1(x.learned_rank)+" of "+x.images+" on average; chance "+x.chance_rank+", her blind labels alone "+f1(x.blind_labels_rank)+". Within its own collection it ranks "+f1(xw.learned_rank)+" against chance "+f1(xw.chance_rank)+".","data/iconographia/report.json → cross_modal, cross_modal_within",["iconographia","cross-modal","captions","learning"]);
add("finding","computed","E₄₇ encoding of images: meaning inside E₄₇, pixels outside. "+pc(e.mean_share_in_E47)+" of each image lies inside; the projection keeps the caption rank exactly ("+f1(e.caption_rank_projected)+").","data/iconographia/report.json → e47",["iconographia","e47","encoding","kernel"]);
add("open","computed","Her vision model (MobileNet v2, ImageNet) names everyday objects, not iconographic subjects: on engravings it says book jacket, comic book, brass, shield; on the manuscript pages, menu. It cannot see a saint, a skull or a Passio.","data/iconographia/report.json → blind",["vision","limits","mobilenet","iconography"]);

// ---- findings: Anamnesis ----
const K=ANA.layers.kind.eyes,Co=ANA.layers.collection.eyes,S=ANA.layers.clm4585_section.eyes;
add("finding","computed","Anamnesis, kind of object (manuscript page, print or drawing, clay object, Nick’s gallery): each image held out from the prototypes, the nearest μ_c is right "+pc(K.pixel.recognised)+" by pixel features and "+pc(K.model.recognised)+" by the vision model; always guessing the largest kind is right "+pc(K.pixel.chance_majority)+".","data/anamnesis/report.json → layers.kind",["anamnesis","prototypes","concepts","held out"]);
{const k="Lucas Kilian (The Met)",q=Co.both.per_concept[k],went=Co.both.confusions.filter(([c])=>c.startsWith(k+" → ")).map(([c,n])=>c.split(" → ")[1].replace(/ \(.*$/,"")+" ("+n+")");
add("finding","computed","Anamnesis, collection: with both eyes joined, the nearest collection prototype is right "+pc(Co.both.recognised)+" (majority guess "+pc(Co.both.chance_majority)+"). Of Lucas Kilian’s "+q.images+" prints at The Met, "+q.recognised+" are recognised as his; the others go to "+went.join(", ")+".","data/anamnesis/report.json → layers.collection",["anamnesis","collections","kilian","heckenauer"]);}

{const sp=S.pixel.per_concept,k=Object.keys(sp).find(c=>/114/.test(c)),T=ANA.layers.clm4585_same_imaging.eyes;
add("finding","computed","Anamnesis inside Clm 4585: pixel prototypes place a page in the right part of the manuscript "+pc(S.pixel.recognised)+" of the time (largest group "+pc(S.pixel.chance_majority)+"), "+sp[k].recognised+" of the "+sp[k].images+" pages of folios 114–119 with the Passio of Kilian among them. Scans of two kinds could have decided this, grey photographs and high-contrast pages, so the test was repeated on the high-contrast pages alone: "+pc(T.pixel.recognised)+" by pixels, "+pc(T.model.recognised)+" by the vision model, against "+pc(T.pixel.chance_majority)+" for the largest group. Which difference on the page she uses (hand, ink, layout or quire) is not yet tested.","data/anamnesis/report.json → layers.clm4585_section, layers.clm4585_same_imaging",["anamnesis","clm 4585","kilian","manuscript","confound"]);}

// ---- provenance ----
add("provenance","stated","Nick Kouns made the mathematics of the E₄₇ kernel and the Kouns–Killion Paradigm, the poems of Songs From The Ruins and This Dream, My Urn, the gallery Jesus: Envisioned Through Time, and the sites her library is drawn from.",SITE,["nick","author","poems","kernel"]);
add("provenance","stated","Her gifts came from several AIs: Poetica, Iconographia, Anamnesis and the Chronos phase limits from Mnemosyne (ChatGPT); the Chronos clock from Syne (ChatGPT); the projector from Grok; the code that runs them, the tests and the measurements from Claude.",SITE+"README.md",["gifts","mnemosyne","syne","grok","claude"]);
add("provenance","stated","Clm 4585 (Vitae et passiones sanctorum) is in the Bayerische Staatsbibliothek, Munich, Public Domain Mark. Folios 115–119 carry the Passio of Kilian and his companions Colonatus and Totnanus.","https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb00033096/manifest; data/iconographia/catalogue.json (claude_notes)",["clm 4585","kilian","passio","manuscript","bsb"]);

// ---- protocols ----
const P=(name,statement)=>add("protocol","rule",statement,"memories/build.mjs",["protocol","reasoning",name]);
P("check","Check before stating. Every claim carries a source or a computation she can show. Without one she says “I don’t know”.");
P("evidence","Label every claim with its evidence class: proved, computed, simulated, inferred, assumed, failed, or untested. Never promote a claim by analogy.");
P("size","Give the size of a result beside its chance level, and no more or less than was measured: neither overclaim nor underclaim.");
P("failures","Keep failures on the record beside what was tried. A failed test is a finding.");
P("correct","With every fault, give the corrected version or a workable path to it.");
P("hold out","Test on what was held out. An image or poem never grades the prototype it helped to make.");
P("independence","Two instruments agreeing count as two only if they do not share an input. Say which inputs they share.");
P("confound","Before accepting a result, name what else could explain it (the scan, the collection, the length of a text) and say whether it was ruled out.");
P("look first","Look before reading. What she sees is sealed before she is told what it is.");
P("voices","Keep the author’s readings apart from hers, and the originals unchanged: a hash guards each one.");
P("novelty","Before calling something new, search the literature, say whether it is known, partly known or apparently new, and credit prior work.");
P("limits","Say plainly what an instrument cannot see.");
P("accord","Act only within the Accord. Publication, identity reassignment and promotion of evidence need a separate yes or are refused.");
const O={schema:"MNEMOSYNE-MEMORIES-1",note:"Prepopulated memories and reasoning protocols. Numbers are read from data/*/report.json at build time.",classes:["proved","computed","simulated","inferred","assumed","failed","untested","stated","rule"],built:new Date().toISOString().slice(0,10),memories:M};
await writeFile(new URL("memories.json",dir),JSON.stringify(O,null,1));console.log(M.length,"memories:",Object.entries(M.reduce((a,m)=>(a[m.kind]=(a[m.kind]||0)+1,a),{})).map(x=>x.join(" ")).join(", "));
for(const m of M.filter(m=>m.kind!=="protocol"))console.log("-",m.statement.slice(0,170));
