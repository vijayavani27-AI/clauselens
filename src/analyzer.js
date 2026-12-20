// Clause splitter, deterministic statutory engine, and hybrid neural + rule fusion.
import { RISK_CATEGORIES } from "./taxonomy.js";

export function splitClauses(rawText) {
  const cleaned = (rawText || "").replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];

  // Split by blank lines or numbered headings
  const blocks = cleaned
    .split(/\n\s*\n+/)
    .map(b => b.replace(/\s+/g, " ").trim())
    .filter(b => b.length >= 18);

  if (blocks.length > 1) {
    return blocks.map((text, idx) => ({ index: idx + 1, text }));
  }

  // Fallback: split single dense paragraph on sentence boundaries (grouping 1-2 sentences)
  const sentences = cleaned.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter(s => s.trim().length >= 15);
  return sentences.map((text, idx) => ({ index: idx + 1, text: text.trim() }));
}

export function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export function matchPatterns(clauseText, category) {
  const hits = [];
  for (const rx of category.patterns) {
    const m = clauseText.match(rx);
    if (m) hits.push(m[0]);
  }
  return hits;
}

/**
 * Analyze a list of clauses using optional neural embeddings + deterministic statutory guardrails.
 * @param {Array<{index: number, text: string}>} clauses
 * @param {Object|null} neuralScores - Optional map: clauseIndex -> Array<{categoryId, sim}>
 */
export function analyzeClauses(clauses, neuralScores = null) {
  const results = [];

  for (const clause of clauses) {
    let best = null;

    for (const cat of RISK_CATEGORIES) {
      const patternHits = matchPatterns(clause.text, cat);
      const ruleScore = patternHits.length > 0 ? Math.min(0.95, 0.58 + 0.16 * patternHits.length) : 0;

      let semScore = 0;
      if (neuralScores && neuralScores[clause.index]) {
        const found = neuralScores[clause.index].find(s => s.categoryId === cat.id);
        if (found) semScore = found.sim;
      }

      // Hybrid fusion: neural semantic similarity catches paraphrased risks that regex misses,
      // while statutory patterns prevent false negatives on explicit legal traps.
      let combined = 0;
      let source = "none";

      if (neuralScores) {
        if (ruleScore > 0 && semScore >= 0.36) {
          combined = Math.min(0.99, Math.max(ruleScore, semScore * 1.15) + 0.08);
          source = "neural+statutory";
        } else if (semScore >= 0.49) {
          combined = Math.min(0.94, semScore * 1.18);
          source = "neural";
        } else if (ruleScore > 0) {
          combined = ruleScore;
          source = "statutory";
        }
      } else if (ruleScore > 0) {
        combined = ruleScore;
        source = "statutory";
      }

      if (combined > 0 && (!best || combined > best.score)) {
        best = {
          category: cat,
          score: combined,
          semScore,
          ruleScore,
          patternHits,
          source,
        };
      }
    }

    if (best && best.score >= 0.52) {
      const level = best.category.severity === "HIGH" && best.score >= 0.60 ? "HIGH" : "MEDIUM";
      results.push({
        index: clause.index,
        text: clause.text,
        level,
        confidence: Math.round(best.score * 100),
        semanticSimilarity: neuralScores ? Math.round(best.semScore * 100) : null,
        source: best.source,
        categoryId: best.category.id,
        categoryLabel: best.category.label,
        statute: best.category.statute,
        explanation: best.category.explanation,
        counterClause: best.category.counterClause,
        highlights: best.patternHits,
      });
    } else {
      results.push({
        index: clause.index,
        text: clause.text,
        level: "SAFE",
        confidence: neuralScores ? 86 : 75,
        semanticSimilarity: null,
        source: neuralScores ? "neural+statutory" : "statutory",
        categoryId: "standard",
        categoryLabel: "Standard / Low Risk",
        statute: "",
        explanation: "No unfair lock-in, asymmetric termination, or overbroad IP/liability trap detected in this clause.",
        counterClause: "",
        highlights: [],
      });
    }
  }

  const highCount = results.filter(r => r.level === "HIGH").length;
  const medCount = results.filter(r => r.level === "MEDIUM").length;
  const safeCount = results.filter(r => r.level === "SAFE").length;

  // Transparent risk score (0 = safest, 100 = highest risk)
  const rawRisk = results.length === 0 ? 0 : Math.min(100, Math.round((highCount * 24 + medCount * 12)));
  const verdict =
    rawRisk >= 60 ? "High Risk — Negotiate Before Signing" :
    rawRisk >= 25 ? "Moderate Risk — Review Flagged Clauses" :
    "Low Risk — Standard Terms Detected";

  return {
    clauses: results,
    summary: {
      total: results.length,
      high: highCount,
      medium: medCount,
      safe: safeCount,
      riskScore: rawRisk,
      verdict,
    },
  };
}

export function generateRedlineMarkdown(docTitle, analysis, engineLabel) {
  const lines = [
    `# ClauseLens Redline Report — ${docTitle || "Contract Review"}`,
    `- **Engine:** ${engineLabel}`,
    `- **Overall Risk Score:** ${analysis.summary.riskScore}/100 (${analysis.summary.verdict})`,
    `- **Breakdown:** ${analysis.summary.high} High Risk · ${analysis.summary.medium} Medium Risk · ${analysis.summary.safe} Standard`,
    "",
    "> *Note: Generated client-side by ClauseLens for informational review only. Not formal legal advice.*",
    "",
    "## Flagged Clauses & Suggested Revisions",
    ""
  ];

  const flagged = analysis.clauses.filter(c => c.level !== "SAFE");
  if (flagged.length === 0) {
    lines.push("No high or medium risk clauses were detected.");
  } else {
    for (const c of flagged) {
      lines.push(`### Clause ${c.index} — [${c.level}] ${c.categoryLabel} (${c.confidence}% confidence)`);
      lines.push(`> ${c.text}`);
      lines.push("");
      lines.push(`**Why it matters:** ${c.explanation}`);
      if (c.statute) lines.push(`**Context:** ${c.statute}`);
      lines.push(`**Suggested Counter-Clause:** ${c.counterClause}`);
      lines.push("");
    }
  }
  return lines.join("\n");
}
