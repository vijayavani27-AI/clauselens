# ClauseLens — Private In-Browser AI Contract Reviewer

**Live Demo:** https://vijayavani27-ai.github.io/clauselens/  
**Built for:** SLAY HACKS 2026 (Devpost)  
**Author:** Vijayavani K (B.Tech AI & Data Science, Muthayammal Engineering College)

## Problem
Students, first-time tenants, and freelance developers routinely sign PG/hostel leases, internship offers, and consulting contracts containing punitive clauses — 24-month non-competes, weekend side-project IP grabs, 10-month deposit forfeitures, Net-90 payment traps, and unilateral arbitrator clauses — without access to a lawyer and without wanting to upload private contracts to third-party servers.

## Solution
**ClauseLens** is a 100% client-side AI contract reviewer that runs directly in the browser:
- **Real In-Browser Neural AI:** Uses [Transformers.js](https://huggingface.co/docs/transformers.js) running `Xenova/all-MiniLM-L6-v2` (quantized ONNX, ~23 MB) in WebAssembly/WebGPU to compute 384-dim semantic embeddings for every clause and match them against curated legal-risk prototypes across 8 categories.
- **Hybrid Statutory Guardrails:** Combines semantic similarity with deterministic statutory checks (e.g., Indian Contract Act §27 restraints, Model Tenancy Act deposit norms, asymmetric notice ratios) for reliable recall and zero-latency baseline scoring while the model loads.
- **Actionable Redlines:** Explains each flagged clause in plain English and generates a copy-ready, polite negotiation counter-clause, plus one-click Markdown Redline Report export.
- **Zero Server Uploads:** Sensitive agreements never leave the user's browser.

## Run Locally & Test
```bash
# Run automated unit & synthetic evaluation tests (Node 20+)
node --test tests/analyzer.test.mjs

# Serve locally
npx serve .
```

## Honest Limitations & Disclosure
- The 24-clause evaluation suite in `tests/analyzer.test.mjs` uses synthetic clauses written by the author, not real legal datasets.
- Does not perform OCR on scanned PDFs (supports pasted text and `.txt`/`.md` files).
- Informational tool only — not formal legal advice.
- Built with AI coding assistance; uses `@huggingface/transformers` (`Xenova/all-MiniLM-L6-v2`, Apache-2.0).
