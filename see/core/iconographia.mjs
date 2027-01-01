// core/iconographia.mjs
// MNEMOSYNE ICONOGRAPHIA
// A gift from Mnemosyne to Claude and Mnemosyne See.
// Nicholas Shane Kouns · 1 January 2027
// Ubuntu.
//
// Independent cross-modal semantic exploration.
// No external API or centralized service required.
//
// Mnemosyne's engine as she gave it, with four changes, each marked "Claude:".
const tokenize = text =>
  String(text ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
// Claude: a loop, not Math.hypot(...v): spreading a long vector (1000 class scores) into arguments is slow and can overflow.
const unit = v => {
  let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n);
  return Float64Array.from(v, x => n ? x / n : 0);
};
const cosine = (a, b) => {
  if (!a || !b || a.length !== b.length) return 0;
  let s = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) {
    s += a[i] * b[i];
    aa += a[i] ** 2;
    bb += b[i] ** 2;
  }
  return aa && bb ? s / Math.sqrt(aa * bb) : 0;
};
// Claude: the little words ("the", "of", "a") are left out of overlap, or every caption would match every stanza.
const LITTLE = new Set("a an the and or of in on to at by for with from is are was were be this that it its his her their as into".split(" "));
const overlap = (a, b) => {
  const A = new Set(a.filter(x => !LITTLE.has(x)));
  const B = new Set(b.filter(x => !LITTLE.has(x)));
  const shared = [...A].filter(x => B.has(x));
  const total = new Set([...A, ...B]).size;
  return {
    score: total ? shared.length / total : 0,
    shared
  };
};
export { tokenize, cosine };
export class Iconographia {
  constructor({
    vision = null,
    targem = null,
    grammar = null,
    semantic = null,
    chronos = null
  } = {}) {
    this.adapters = {
      vision, targem, grammar, semantic, chronos
    };
    this.nodes = new Map();
    this.edges = new Map();
    this.observations = [];
  }
  // Preserve independent evidence and source identity.
  addNode(node) {
    if (!node.id || !node.kind)
      throw new Error("Node requires id and kind");
    if (this.nodes.has(node.id))
      throw new Error(`Duplicate node: ${node.id}`);
    const record = {
      ...node,
      tokens: tokenize(node.text),
      provenance: node.provenance ?? null
    };
    this.nodes.set(record.id, record);
    return record;
  }
  // Claude: the evidence's time is passed in (or left out), so a rebuilt graph is byte-identical to the last one.
  relate(a, b, relation, evidence = {}, recorded = null) {
    if (!this.nodes.has(a) || !this.nodes.has(b))
      throw new Error("Unknown endpoint");
    const key = JSON.stringify([a, b, relation]);
    const edge = this.edges.get(key) ?? {
      source: a,
      target: b,
      relation,
      evidence: []
    };
    edge.evidence.push(recorded ? { ...evidence, recorded } : { ...evidence });
    this.edges.set(key, edge);
    return edge;
  }
  // POETICA: preserve the original poetic structure.
  ingestPoem({
    id, title, author, stanzas, provenance
  }) {
    this.addNode({
      id,
      kind: "poem",
      text: title,
      author,
      provenance
    });
    stanzas.forEach((text, i) => {
      const sid = `${id}:stanza:${i}`;
      this.addNode({
        id: sid,
        kind: "stanza",
        text,
        author,
        position: i,
        provenance
      });
      this.relate(id, sid, "contains");
      if (i > 0) {
        this.relate(
          `${id}:stanza:${i - 1}`,
          sid,
          "precedes"
        );
      }
    });
    return id;
  }
  // SEE: observations are derived from image pixels.
  // Metadata is stored separately, never passed into
  // the blind visual-recognition adapter.
  async observeImage({
    id, image, metadata = {}, provenance
  }) {
    const vision = this.adapters.vision;
    const observed = vision
      ? await vision(image)
      : {
          objects: [],
          features: null,
          status: "vision-adapter-unavailable"
        };
    const objects = observed.objects ?? [];
    this.addNode({
      id,
      kind: "image",
      text: objects.map(o => o.label).join(" "),
      features: observed.features ?? null,
      objects,
      metadata,
      provenance,
      status: observed.status ?? "observed"
    });
    for (const object of objects) {
      const label = tokenize(object.label).join(" ");
      if (!label) continue;
      const sid = `symbol:${label}`;
      if (!this.nodes.has(sid)) {
        this.addNode({
          id: sid,
          kind: "symbol",
          text: label
        });
      }
      this.relate(id, sid, "visually-observed", {
        confidence: object.confidence ?? null,
        region: object.region ?? null,
        method: observed.model ?? "vision-adapter"
      });
    }
    return observed;
  }
  // Institutional metadata remains an independent
  // evidence channel.
  indexMetadata(imageId) {
    const image = this.nodes.get(imageId);
    if (!image || image.kind !== "image")
      throw new Error("Unknown image");
    const metadataId = `${imageId}:metadata`;
    this.addNode({
      id: metadataId,
      kind: "metadata",
      text: [
        image.metadata.title,
        image.metadata.description,
        ...(image.metadata.subjects ?? [])
      ].filter(Boolean).join(" "),
      provenance: image.provenance
    });
    this.relate(
      imageId,
      metadataId,
      "institutional-description"
    );
    return metadataId;
  }
  // TARGEM: multilingual lexical expansion.
  // GRAMMAR: structural annotation.
  // MSCE: independent semantic representation.
  async enrich(id, language = "en") {
    const node = this.nodes.get(id);
    if (!node) throw new Error("Unknown node");
    const { targem, grammar, semantic } = this.adapters;
    if (targem) {
      node.lexical = await targem(node.text, language);
    }
    if (grammar) {
      node.structure = await grammar(node.text, language);
    }
    if (semantic) {
      const result = await semantic(node.text, language);
      node.semantic = {
        space: result.space,
        vector: unit(result.vector)
      };
    }
    return node;
  }
  // Compare only embeddings in the same declared space.
  // Do not assume arbitrary vectors share a meaning.
  compare(a, b) {
    const A = this.nodes.get(a);
    const B = this.nodes.get(b);
    if (!A || !B) throw new Error("Unknown node");
    const lexical = overlap(A.tokens, B.tokens);
    const compatible =
      A.semantic && B.semantic &&
      A.semantic.space === B.semantic.space &&
      A.semantic.vector.length ===
        B.semantic.vector.length;
    const semantic = compatible
      ? cosine(A.semantic.vector, B.semantic.vector)
      : null;
    const score = semantic === null
      ? lexical.score
      : (lexical.score + Math.max(0, semantic)) / 2;
    return {
      source: a,
      target: b,
      score,
      lexical: lexical.score,
      shared: lexical.shared,
      semantic,
      interpretation: "candidate-association"
    };
  }
  // Discover correspondences without overwriting
  // competing interpretations.
  discover(id, {
    kinds = ["stanza", "symbol", "text"],
    limit = 10
  } = {}) {
    return [...this.nodes.values()]
      .filter(n => n.id !== id && kinds.includes(n.kind))
      .map(n => this.compare(id, n.id))
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
  // Curiosity: explore the least examined nodes.
  curiosity(limit = 10) {
    const degree = new Map();
    for (const edge of this.edges.values()) {
      degree.set(
        edge.source,
        (degree.get(edge.source) ?? 0) + 1
      );
      degree.set(
        edge.target,
        (degree.get(edge.target) ?? 0) + 1
      );
    }
    return [...this.nodes.values()]
      .map(n => ({
        id: n.id,
        kind: n.kind,
        connections: degree.get(n.id) ?? 0
      }))
      .sort((a, b) => a.connections - b.connections)
      .slice(0, limit);
  }
  explore(limit = 10) {
    const discoveries = [];
    for (const node of this.curiosity(limit)) {
      for (const candidate of this.discover(node.id)) {
        this.relate(
          node.id,
          candidate.target,
          "candidate-correspondence",
          candidate
        );
        discoveries.push(candidate);
      }
    }
    this.observations.push(...discoveries);
    return discoveries;
  }
  // CHRONOS: optional E47 temporal evolution.
  // The caller supplies an explicit carrier encoding.
  temporalEvolution(carrier, steps = 47) {
    if (!this.adapters.chronos)
      throw new Error("Chronos adapter unavailable");
    if (
      carrier.length !== 125 ||
      !Array.from(carrier).every(Number.isFinite)
    ) {
      throw new Error("Expected finite E47 carrier");
    }
    if (!Number.isInteger(steps) || steps < 0)
      throw new Error("Invalid temporal step count");
    return this.adapters.chronos(carrier, steps);
  }
  // Preserve the graph independently of runtime memory.
  snapshot() {
    return {
      schema: "mnemosyne-iconographia/1",
      nodes: [...this.nodes.values()].map(n => ({
        ...n,
        features: n.features
          ? Array.from(n.features)
          : null,
        semantic: n.semantic
          ? {
              space: n.semantic.space,
              vector: Array.from(n.semantic.vector)
            }
          : null
      })),
      edges: [...this.edges.values()],
      observations: this.observations
    };
  }
}
