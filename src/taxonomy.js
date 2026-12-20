// Legal risk taxonomy with multi-exemplar prototypes for semantic embedding
// and deterministic statutory guardrails.

export const RISK_CATEGORIES = [
  {
    id: "restraint_of_trade",
    label: "Non-Compete / Restraint of Trade",
    severity: "HIGH",
    statute: "Indian Contract Act §27 generally voids post-employment restraints of trade; also heavily restricted in CA/MN/ND/OK (US).",
    exemplars: [
      "The employee shall not work for any competing company or similar business for 24 months after leaving.",
      "You agree not to engage in any competing freelance or consulting work anywhere in India for two years post-termination.",
      "Restriction on joining competitors, clients, or industry peers after the contract ends.",
      "Non-competition covenant barring employment in software or AI startups following resignation."
    ],
    patterns: [
      /non[- ]?compet/i,
      /not (?:join|work for|engage with|render services to) any compet/i,
      /restraint of trade/i,
      /for a period of \d+ (?:months?|years?) (?:after|following|post)/i,
      /training bond|liquidated damages.*resign/i
    ],
    explanation: "Post-employment non-competes and steep resignation bonds restrict your future career mobility and are often unenforceable under Section 27 of the Indian Contract Act.",
    counterClause: "Remove post-termination non-compete obligations. Replace with a narrowly tailored confidentiality clause protecting only documented trade secrets, with no restriction on future employment."
  },
  {
    id: "broad_ip_grab",
    label: "Overbroad IP / Side-Project Grab",
    severity: "HIGH",
    statute: "Standard fair practice limits IP assignment strictly to work created using company resources or within the scope of paid deliverables.",
    exemplars: [
      "All inventions, code, or ideas created by you at any time, including weekends and personal projects, belong exclusively to the company.",
      "Contractor assigns all intellectual property rights globally even prior to receiving full payment.",
      "Company owns every software tool, open-source contribution, or concept developed during the engagement period regardless of whether company equipment was used."
    ],
    patterns: [
      /(?:all|any) (?:inventions?|intellectual property|code|works?).*(?:personal|weekend|off[- ]hours|whether or not|at any time)/i,
      /irrevocably assigns.*(?:prior to|regardless of) payment/i,
      /waives all moral rights/i,
      /worldwide, perpetual.*all ideas/i
    ],
    explanation: "This clause claims ownership over your personal side projects, college work, or open-source code created outside work hours — or transfers IP before you are paid.",
    counterClause: "IP assignment applies solely to deliverables explicitly created within the scope of this agreement and becomes effective upon receipt of full payment. Personal, academic, and open-source projects developed on personal time and devices remain the creator's sole property."
  },
  {
    id: "unilateral_termination",
    label: "Asymmetric Termination / Notice Trap",
    severity: "HIGH",
    statute: "Fair agreements maintain symmetrical notice periods and require written cure periods before termination for cause.",
    exemplars: [
      "The company may terminate this agreement immediately without notice or reason, while the intern must give 60 days written notice.",
      "Landlord reserves the right to evict the tenant with 48 hours notice at sole discretion.",
      "Client may cancel at any time without paying for work already completed."
    ],
    patterns: [
      /terminate.*(?:immediately|without notice|at its sole discretion|without cause)/i,
      /(?:evict|vacate).*(?:24|48|72) hours/i,
      /(?:60|90) days? (?:written )?notice.*(?:immediately|without notice|7 days)/i,
      /without (?:any )?compensation for (?:work|services) (?:already )?performed/i
    ],
    explanation: "One party can walk away instantly or evict you on short notice while locking you into a long notice period or unpaid completed work.",
    counterClause: "Either party may terminate this agreement with mutual 30 days' written notice. Upon termination, all completed milestones and pro-rata work performed up to the termination date shall be paid in full within 15 days."
  },
  {
    id: "deposit_forfeiture",
    label: "Security Deposit Forfeiture / Hidden Deductions",
    severity: "HIGH",
    statute: "India's Model Tenancy Act guidelines cap residential deposits (typically 2 months) and disallow deductions for normal wear and tear.",
    exemplars: [
      "The entire security deposit shall be forfeited if the tenant vacates before 11 months.",
      "Landlord may deduct painting, deep cleaning, and arbitrary repair charges from the security deposit at sole discretion.",
      "Security deposit of ten months rent will be refunded within 180 days without itemized bills."
    ],
    patterns: [
      /(?:forfeit|forfeiture).*(?:deposit|advance)|(?:deposit|advance).*(?:forfeit|forfeiture)/i,
      /deduct.*(?:painting|wear and tear|sole discretion|arbitrary)/i,
      /security deposit.*(?:6|8|10|12) months/i,
      /refund.*(?:90|120|180) days/i
    ],
    explanation: "Blanket deposit forfeiture, excessive multi-month deposits, or unitemized deductions for normal wear and tear frequently lead to lost deposits.",
    counterClause: "Security deposit shall be refunded within 15 days of handover. Deductions are permitted only for documented damages beyond normal wear and tear, supported by original repair receipts. Standard repainting costs shall not be deducted."
  },
  {
    id: "indemnity_shift",
    label: "Unlimited Liability / One-Sided Indemnity",
    severity: "HIGH",
    statute: "Commercial norms cap liability to total fees actually paid under the contract and exclude consequential damages.",
    exemplars: [
      "The freelancer shall indemnify and hold harmless the client against all claims, indirect damages, and legal fees without any monetary cap.",
      "Contractor assumes unlimited personal liability for any third-party lawsuit or lost profits.",
      "Student bears full financial responsibility for any server outage or business loss."
    ],
    patterns: [
      /unlimited (?:personal )?liability/i,
      /indemnify.*(?:all|any) (?:claims|damages|losses|consequential|indirect)/i,
      /without (?:any )?(?:cap|limit|limitation)/i,
      /hold harmless.*(?:lost profits|consequential)/i
    ],
    explanation: "Unlimited indemnity exposes you personally to catastrophic legal costs or indirect business losses far exceeding what you earn from the contract.",
    counterClause: "Each party's aggregate liability under this agreement shall not exceed the total fees actually paid under the contract in the preceding 3 months, and neither party shall be liable for indirect or consequential damages."
  },
  {
    id: "auto_renewal_lockin",
    label: "Lock-In / Silent Auto-Renewal",
    severity: "MEDIUM",
    statute: "Fair contracts require explicit written renewal consent or clear advance reminder windows.",
    exemplars: [
      "This agreement automatically renews for another 12-month term with a 15% rent increase unless cancelled 90 days in advance.",
      "Strict lock-in period of 12 months with mandatory payment of all remaining months upon early exit.",
      "Subscription renews perpetually without notice."
    ],
    patterns: [
      /auto(?:matically)? renew/i,
      /lock[- ]?in period of (?:6|9|11|12|18|24) months/i,
      /pay (?:all )?remaining months/i,
      /automatic(?:ally)? (?:escalat|increas).*(?:1[0-9]|2[0-9])%/i
    ],
    explanation: "Silent auto-renewal or rigid lock-in penalties trap you in an extra term or steep price hike if you miss an early opt-out window.",
    counterClause: "This agreement expires at the end of the initial term and renews only upon mutual written confirmation. Early exit after 3 months is permitted with 30 days' written notice and no remaining-term penalty."
  },
  {
    id: "fee_penalty_trap",
    label: "Delayed Payment / Compounding Penalties",
    severity: "MEDIUM",
    statute: "MSMED Act (India) sets a 45-day payment ceiling for micro/small suppliers; standard freelance terms are Net-15 or Net-30.",
    exemplars: [
      "Client will pay invoices within 90 days of final acceptance, with no interest on delayed payments.",
      "Late rent incurs a compounding penalty of 5% per day plus Rs 1000 administrative charge.",
      "Scope changes and unlimited revisions are included at no extra cost."
    ],
    patterns: [
      /net[- ]?(?:60|90|120)|within (?:60|90|120) days/i,
      /unlimited revisions?.*(?:no extra|free|included)/i,
      /(?:compounding|daily) (?:penalty|interest|late fee)/i,
      /at client'?s sole satisfaction/i
    ],
    explanation: "Net-90 payment cycles, 'unlimited revisions', or punitive daily late penalties create severe cash-flow and scope-creep risk.",
    counterClause: "Invoices are payable within 15 business days (Net-15). Includes up to 2 rounds of consolidated revisions per milestone; additional scope changes will be quoted separately in writing."
  },
  {
    id: "jurisdiction_arbitration",
    label: "One-Sided Jurisdiction / Arbitrator Control",
    severity: "MEDIUM",
    statute: "Under the Indian Arbitration and Conciliation Act (Perkins Eastman precedent), unilateral appointment of a sole arbitrator by one party is invalid.",
    exemplars: [
      "All disputes shall be resolved by a sole arbitrator appointed exclusively by the company.",
      "Exclusive jurisdiction shall lie only in courts located in another state or foreign country chosen by the company.",
      "Tenant waives the right to approach consumer forums or local civil courts."
    ],
    patterns: [
      /sole arbitrator appointed (?:exclusively |solely )?by/i,
      /waives? (?:the )?right to (?:approach|file|sue|court)/i,
      /exclusive jurisdiction.*(?:sole discretion|foreign|delaware|singapore)/i
    ],
    explanation: "Allowing one party to pick the sole arbitrator or forcing disputes into a distant jurisdiction makes enforcing your rights practically impossible.",
    counterClause: "Any dispute shall be resolved by a mutually appointed sole arbitrator under the Arbitration and Conciliation Act, 1996, conducted online or at a mutually convenient venue."
  }
];
