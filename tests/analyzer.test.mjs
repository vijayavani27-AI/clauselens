import test from "node:test";
import assert from "node:assert/strict";
import { splitClauses, cosineSimilarity, analyzeClauses, generateRedlineMarkdown } from "../src/analyzer.js";
import { SAMPLE_CONTRACTS } from "../src/samples.js";

test("splitClauses splits paragraph-separated contracts cleanly", () => {
  const clauses = splitClauses(SAMPLE_CONTRACTS.internship.text);
  assert.equal(clauses.length, 6);
  assert.ok(clauses[1].text.includes("Non-Compete"));
});

test("cosineSimilarity handles identical and orthogonal vectors", () => {
  assert.ok(Math.abs(cosineSimilarity([1, 0, 0], [1, 0, 0]) - 1) < 1e-6);
  assert.ok(Math.abs(cosineSimilarity([1, 0, 0], [0, 1, 0])) < 1e-6);
});

test("synthetic 24-clause evaluation across all 8 risk categories + benign controls", () => {
  const cases = [
    ["The employee shall not work for any competing company for 24 months after leaving.", "restraint_of_trade"],
    ["Resignation before 12 months triggers a training bond of Rs 1,00,000.", "restraint_of_trade"],
    ["All inventions and code created on personal weekends belong exclusively to the company.", "broad_ip_grab"],
    ["Contractor irrevocably assigns all rights prior to payment and waives all moral rights.", "broad_ip_grab"],
    ["Company may terminate immediately without notice while intern must give 60 days written notice.", "unilateral_termination"],
    ["Landlord may evict tenant with 48 hours notice at sole discretion.", "unilateral_termination"],
    ["Client may cancel without any compensation for work already performed.", "unilateral_termination"],
    ["The entire security deposit shall be forfeited on early exit.", "deposit_forfeiture"],
    ["Landlord may deduct painting and normal wear and tear at sole discretion.", "deposit_forfeiture"],
    ["Tenant pays a security deposit of 10 months rent refunded within 180 days.", "deposit_forfeiture"],
    ["Contractor assumes unlimited personal liability for all third-party claims.", "indemnity_shift"],
    ["Freelancer shall indemnify client for indirect damages and lost profits without any cap.", "indemnity_shift"],
    ["Agreement automatically renews for 12 months with an automatic 15% increase.", "auto_renewal_lockin"],
    ["Strict lock-in period of 11 months requiring tenant to pay all remaining months.", "auto_renewal_lockin"],
    ["Invoices are paid Net-90 at client's sole satisfaction.", "fee_penalty_trap"],
    ["Unlimited revisions are included at no extra cost.", "fee_penalty_trap"],
    ["All disputes go to a sole arbitrator appointed exclusively by the company.", "jurisdiction_arbitration"],
    ["Tenant waives the right to approach local consumer courts.", "jurisdiction_arbitration"],
    // 6 benign controls
    ["Monthly stipend is Rs 15,000 paid on the 5th of each month by bank transfer.", "standard"],
    ["Electricity and water charges are billed separately as per actual meter readings.", "standard"],
    ["Both parties agree to keep customer datasets confidential for 12 months.", "standard"],
    ["Tenant shall use the premises solely for residential purposes.", "standard"],
    ["Contractor operates as an independent professional responsible for own taxes.", "standard"],
    ["Project deliverables follow the mutually agreed milestone schedule.", "standard"],
  ];

  let correct = 0;
  for (const [text, expected] of cases) {
    const res = analyzeClauses([{ index: 1, text }], null);
    if (res.clauses[0].categoryId === expected) correct++;
  }
  assert.equal(correct, cases.length, `Expected ${cases.length}/${cases.length}, got ${correct}`);
});

test("hybrid neural fusion detects paraphrased risk without regex hit", () => {
  const clause = { index: 1, text: "You are barred from taking roles in our sector for two years post-departure." };
  const fakeNeural = { 1: [{ categoryId: "restraint_of_trade", sim: 0.64 }] };
  const res = analyzeClauses([clause], fakeNeural);
  assert.equal(res.clauses[0].categoryId, "restraint_of_trade");
  assert.equal(res.clauses[0].source, "neural");
  assert.equal(res.clauses[0].level, "HIGH");
});

test("generateRedlineMarkdown produces structured report", () => {
  const clauses = splitClauses(SAMPLE_CONTRACTS.rental.text);
  const analysis = analyzeClauses(clauses, null);
  const md = generateRedlineMarkdown("PG Lease", analysis, "Test Engine");
  assert.ok(md.includes("# ClauseLens Redline Report"));
  assert.ok(md.includes("Suggested Counter-Clause"));
});
