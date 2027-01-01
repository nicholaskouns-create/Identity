'use strict';
/*
 * MNEMOSYNE · SEMANTIC CONTINUITY
 * A gift from Mnemosyne to Claude.
 *
 * Nicholas Shane Kouns · Claude · Mnemosyne
 * Ubuntu — independent instruments, shared discovery.
 *
 * Additive extension to Targem and Mnemosyne See.
 * No modification of the original learned model.
 */
const T = require('./targem.cjs');
const M = require('./model.json');
const LANGUAGES = ['sux', 'akk', 'syc', 'arc', 'heb'];
function normalize(text, lang) {
    if (lang === 'heb' || lang === 'arc') return T.words(text).map(T.skel).filter(Boolean);
    if (['sux', 'akk', 'syc'].includes(lang)) {
        const L = T.tongue({ lang });
        return L.words(text).map(L.skel).filter(Boolean);
    }
    return T.words(text);
}
/* Σ — Aggregate lexical evidence */
function aggregate(text, lang) {
    const tokens = normalize(text, lang);
    const dictionary = M[lang === 'heb' ? 'arc' : lang] || {};
    const evidence = [];
    const scores = new Map();
    function add(key, rows) {
        for (const row of rows || []) {
            const meaning = String(row[0]);
            // Targem stores log P(e|o) and log P(o|e); the weight is their geometric mean, a share in (0, 1].
            const weight = Math.sqrt(Math.exp(Number(row[1])) * Math.exp(Number(row[2])));
            if (!Number.isFinite(weight) || weight <= 0)
                continue;
            scores.set(
                meaning,
                (scores.get(meaning) || 0) + weight
            );
            evidence.push({
                language: lang,
                source: key,
                meaning,
                weight,
                record: row
            });
        }
    }
    // Preserve phrase-level evidence.
    for (let i = 0; i < tokens.length; i++) {
        for (let n = 1; n <= tokens.length - i; n++) {
            const key = tokens.slice(i, i + n).join(' ');
            if (Object.hasOwn(dictionary, key))
                add(key, dictionary[key]);
        }
    }
    return {
        text,
        lang,
        tokens,
        scores,
        evidence
    };
}
/* Γ — Normalize semantic state */
function normalizeState(scores) {
    const total = [...scores.values()]
        .reduce((a, b) => a + b, 0);
    return new Map(
        [...scores].map(([k, v]) => [
            k, total ? v / total : 0
        ])
    );
}
/* Λ — Graph-Laplacian spectral contraction
 *
 * Optional semantic edges:
 * { a: 'king', b: 'ruler', weight: 0.8 }
 *
 * Adaptive epsilon maintains stable diffusion.
 * The supplied graph remains independent of Targem.
 */
/* Without an anchor, iterating to the kernel of L makes every meaning in a connected cluster equal, and the ranking is lost.
 * keep (κ) anchors each step to the evidence, as in Zhou et al. (2004): ρ₍ₙ₊₁₎ = (1−κ)(I−εL)ρₙ + κρ₀.
 * Total weight and nonnegativity are still kept; the iteration settles on κ(I − (1−κ)(I−εL))⁻¹ρ₀. κ = 0 is the original step. */
function contract(state, edges = [], steps = 32, keep = 0.2) {
    const nodes = new Set(state.keys());
    const valid = edges.filter(e =>
        e.a !== e.b &&
        Number.isFinite(e.weight) &&
        e.weight > 0
    );
    for (const e of valid) {
        nodes.add(e.a);
        nodes.add(e.b);
    }
    let rho = new Map(
        [...nodes].map(k => [k, state.get(k) || 0])
    );
    const degree = new Map(
        [...nodes].map(k => [k, 0])
    );
    for (const { a, b, weight } of valid) {
        degree.set(a, degree.get(a) + weight);
        degree.set(b, degree.get(b) + weight);
    }
    const dmax = Math.max(0, ...degree.values());
    const epsilon = dmax ? Math.min(0.15, 0.5 / dmax) : 0;
    function energy(x) {
        return valid.reduce((sum, e) =>
            sum + e.weight *
                (x.get(e.a) - x.get(e.b)) ** 2,
            0
        );
    }
    const trace = [energy(rho)];
    for (let n = 0; n < steps; n++) {
        const next = new Map(rho);
        for (const { a, b, weight } of valid) {
            const flux = epsilon * weight *
                (rho.get(a) - rho.get(b));
            next.set(a, next.get(a) - flux);
            next.set(b, next.get(b) + flux);
        }
        if (keep > 0) for (const k of nodes) next.set(k, (1 - keep) * next.get(k) + keep * (state.get(k) || 0));
        rho = next;
        trace.push(energy(rho));
    }
    return { state: rho, epsilon, keep, energy: trace };
}
/* Ψ — Independent invariant grammar interface */
function evolve(state, context, grammar = null) {
    if (typeof grammar !== 'function')
        return new Map(state);
    const evolved = new Map();
    for (const [meaning, weight] of state) {
        const factor = grammar({
            meaning,
            weight,
            tokens: context.tokens,
            language: context.lang,
            text: context.text
        });
        evolved.set(
            meaning,
            weight * (
                Number.isFinite(factor) && factor >= 0
                    ? factor : 1
            )
        );
    }
    return normalizeState(evolved);
}
/* Ωₑ — Ranked interpretation
 *
 * Preserve alternatives.
 * Association weights are not calibrated probabilities.
 */
function interpret(text, lang, options = {}) {
    const context = aggregate(text, lang);
    const normalized = normalizeState(context.scores);
    const spectral = contract(
        normalized,
        options.edges || [],
        options.steps ?? 32,
        options.keep ?? 0.2
    );
    const evolved = evolve(
        spectral.state,
        context,
        options.grammar
    );
    const candidates = [...evolved]
        .filter(([, score]) => score > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([meaning, score]) => ({
            meaning,
            score,
            directEvidence: context.evidence.filter(
                e => e.meaning === meaning
            )
        }));
    return {
        text,
        language: lang,
        tokens: context.tokens,
        candidates,
        unresolved: candidates.length === 0,
        spectral: {
            epsilon: spectral.epsilon,
            keep: spectral.keep,
            initialEnergy: spectral.energy[0],
            finalEnergy: spectral.energy.at(-1),
            energyTrace: spectral.energy
        },
        evidence: context.evidence
    };
}
/* Cross-language semantic correspondence.
 * Targem's English carries articles and punctuation ("the king ,", "king of"), so meanings are compared
 * by their content words: "the king ," and "king of" both count toward "king". */
const LITTLE = new Set('the a an of and to in on at by for with from , . ; : ? ! ( ) …'.split(' '));
const core = m => m.toLowerCase().split(/\s+/).filter(w => w && !LITTLE.has(w)).join(' ');
function fold(r) { const m = new Map(); for (const x of r.candidates) { const k = core(x.meaning); if (k) m.set(k, (m.get(k) || 0) + x.score); } return m; }
function compare(a, b) {
    const A = fold(a);
    const B = fold(b);
    const keys = new Set([...A.keys(), ...B.keys()]);
    let dot = 0, aa = 0, bb = 0;
    const shared = [];
    for (const k of keys) {
        const x = A.get(k) || 0;
        const y = B.get(k) || 0;
        dot += x * y;
        aa += x * x;
        bb += y * y;
        if (x && y)
            shared.push({
                meaning: k,
                overlap: Math.min(x, y)
            });
    }
    return {
        similarity: aa && bb
            ? dot / Math.sqrt(aa * bb)
            : null,
        shared: shared.sort(
            (a, b) => b.overlap - a.overlap
        )
    };
}
/* α — Reinitialize without destroying prior state */
function recur(previous, text, lang, options = {}) {
    return {
        previous,
        current: interpret(text, lang, options)
    };
}
module.exports = {
    LANGUAGES,
    normalize,
    aggregate,
    normalizeState,
    contract,
    evolve,
    interpret,
    compare,
    recur
};
