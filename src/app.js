import { SAMPLE_CONTRACTS } from "./samples.js";
import { splitClauses, analyzeClauses, generateRedlineMarkdown } from "./analyzer.js";
import { initNeuralEngine, isNeuralReady, scoreClausesNeural } from "./ai-engine.js";

const inputEl = document.getElementById("contractInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const exportBtn = document.getElementById("exportBtn");
const fileInput = document.getElementById("fileInput");
const summaryCard = document.getElementById("summaryCard");
const clausesList = document.getElementById("clausesList");
const engineStatus = document.getElementById("engineStatus");
const engineStatusText = document.getElementById("engineStatusText");

let currentTitle = SAMPLE_CONTRACTS.internship.title;
let lastAnalysis = null;
let lastEngineLabel = "Deterministic Statutory Baseline";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderAnalysis(analysis, engineLabel) {
  lastAnalysis = analysis;
  lastEngineLabel = engineLabel;
  exportBtn.disabled = analysis.clauses.length === 0;

  if (analysis.clauses.length === 0) {
    summaryCard.classList.add("hidden");
    clausesList.innerHTML = '<div class="empty-state">No clauses found. Paste a contract with at least one sentence.</div>';
    return;
  }

  summaryCard.classList.remove("hidden");
  const { riskScore, verdict, high, medium, safe } = analysis.summary;
  document.getElementById("riskScoreNum").textContent = String(riskScore);
  document.getElementById("verdictText").textContent = verdict;
  document.getElementById("engineUsedNote").textContent = `Analyzed with: ${engineLabel}`;

  const arc = document.getElementById("gaugeArc");
  const circ = 251.2;
  arc.style.strokeDashoffset = String(circ - (circ * riskScore) / 100);
  arc.style.stroke = riskScore >= 60 ? "#b91c1c" : riskScore >= 25 ? "#b45309" : "#15803d";

  document.getElementById("countsRow").innerHTML = `
    <span class="badge HIGH">${high} High Risk</span>
    <span class="badge MEDIUM">${medium} Medium Risk</span>
    <span class="badge SAFE">${safe} Standard</span>
  `;

  clausesList.innerHTML = analysis.clauses.map(c => {
    const simNote = c.semanticSimilarity !== null ? ` · semantic ${c.semanticSimilarity}%` : "";
    const counterHtml = c.counterClause ? `
      <div class="counter-box">
        <div class="counter-head">
          <strong>Suggested Negotiation Counter-Clause</strong>
          <button class="copy-btn" data-copy="${escapeHtml(c.counterClause)}">Copy</button>
        </div>
        <div>${escapeHtml(c.counterClause)}</div>
      </div>
    ` : "";
    return `
      <article class="clause-card ${c.level}">
        <div class="clause-head">
          <div class="clause-title">
            <span class="badge ${c.level}">${c.level}</span>
            <span>Clause ${c.index}: ${escapeHtml(c.categoryLabel)}</span>
          </div>
          <span class="conf-pill">${c.confidence}% conf${simNote} (${c.source})</span>
        </div>
        <p class="clause-quote">${escapeHtml(c.text)}</p>
        <p class="clause-explain">${escapeHtml(c.explanation)}</p>
        ${c.statute ? `<p class="clause-statute"><strong>Context:</strong> ${escapeHtml(c.statute)}</p>` : ""}
        ${counterHtml}
      </article>
    `;
  }).join("");

  clausesList.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = "Copy"; }, 1400);
      } catch {
        btn.textContent = "Select & Copy";
      }
    });
  });
}

async function runAnalysis() {
  const clauses = splitClauses(inputEl.value);
  let neuralScores = null;
  let engineLabel = "Deterministic Statutory Baseline";

  if (isNeuralReady() && clauses.length > 0) {
    neuralScores = await scoreClausesNeural(clauses);
    engineLabel = "Hybrid Neural AI (Xenova/all-MiniLM-L6-v2) + Statutory Guardrails";
  }

  const analysis = analyzeClauses(clauses, neuralScores);
  renderAnalysis(analysis, engineLabel);
}

// Tabs
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
  });
});

// Sample buttons
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    const sample = SAMPLE_CONTRACTS[chip.dataset.sample];
    if (sample) {
      currentTitle = sample.title;
      inputEl.value = sample.text;
      runAnalysis();
    }
  });
});

analyzeBtn.addEventListener("click", runAnalysis);
clearBtn.addEventListener("click", () => {
  inputEl.value = "";
  currentTitle = "Custom Contract";
  runAnalysis();
});

fileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  currentTitle = file.name;
  inputEl.value = await file.text();
  runAnalysis();
});

exportBtn.addEventListener("click", () => {
  if (!lastAnalysis) return;
  const md = generateRedlineMarkdown(currentTitle, lastAnalysis, lastEngineLabel);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "clauselens-redline-report.md";
  a.click();
  URL.revokeObjectURL(a.href);
});

// Load default sample immediately
inputEl.value = SAMPLE_CONTRACTS.internship.text;
runAnalysis();

// Initialize real in-browser neural model in background and re-run once ready
initNeuralEngine(({ stage, text }) => {
  engineStatus.dataset.state = stage;
  engineStatusText.textContent = text;
}).then(() => {
  runAnalysis();
}).catch(() => {
  // Fallback already rendered cleanly
});
