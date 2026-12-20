// In-browser semantic embedding engine using Transformers.js (Xenova/all-MiniLM-L6-v2).
// Runs 100% client-side in WebAssembly/WebGPU — contracts never leave the user's browser.
import { RISK_CATEGORIES } from "./taxonomy.js";
import { cosineSimilarity } from "./analyzer.js";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

let extractor = null;
let exemplarEmbeddings = null;
let loadPromise = null;

async function embedText(text) {
  const out = await extractor(text, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}

export async function initNeuralEngine(onProgress = () => {}) {
  if (extractor && exemplarEmbeddings) return true;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    onProgress({ stage: "loading", text: "Loading Transformers.js & all-MiniLM-L6-v2 (~23 MB, cached locally)..." });
    const { pipeline, env } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0");
    env.allowLocalModels = false;

    extractor = await pipeline("feature-extraction", MODEL_ID, {
      dtype: "q8",
      progress_callback: (p) => {
        if (p && typeof p.progress === "number") {
          onProgress({ stage: "loading", text: `Downloading ${MODEL_ID} (${Math.round(p.progress)}%)...` });
        }
      }
    });

    onProgress({ stage: "indexing", text: "Embedding legal risk taxonomy prototypes..." });
    exemplarEmbeddings = {};
    for (const cat of RISK_CATEGORIES) {
      const vecs = [];
      for (const ex of cat.exemplars) {
        vecs.push(await embedText(ex));
      }
      exemplarEmbeddings[cat.id] = vecs;
    }

    onProgress({ stage: "ready", text: `AI Ready: ${MODEL_ID} (100% in-browser)` });
    return true;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    onProgress({ stage: "error", text: "Neural model unavailable offline — using statutory baseline." });
    throw err;
  }
}

export function isNeuralReady() {
  return Boolean(extractor && exemplarEmbeddings);
}

export async function scoreClausesNeural(clauses) {
  if (!isNeuralReady()) return null;
  const scores = {};

  for (const clause of clauses) {
    const vec = await embedText(clause.text);
    const catScores = [];
    for (const cat of RISK_CATEGORIES) {
      const protoVecs = exemplarEmbeddings[cat.id] || [];
      let maxSim = 0;
      for (const pv of protoVecs) {
        const s = cosineSimilarity(vec, pv);
        if (s > maxSim) maxSim = s;
      }
      catScores.push({ categoryId: cat.id, sim: maxSim });
    }
    scores[clause.index] = catScores;
  }
  return scores;
}
