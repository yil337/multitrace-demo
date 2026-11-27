// The demonstration case, Operation Greenbridge. Everything here is sample data written for the demonstration:
// the people, companies, contracts and figures are fictional. It is the same case as the original MultiTrace demo
// (twelve steps, seven specialists), in English.
window.CASE = { id: 'INV-2024-3891', name: 'Operation Greenbridge', subject: 'ProVance Industrial Group', matter: 'Procurement corruption and expense fraud', auditor: 'David Kellner', auditorRole: 'Chief Audit' };

// The seven AI specialists.
window.AGENTS = {
  lead:    { mark: 'A0', name: 'Lead Investigator',  does: 'Runs the pipeline, weighs the evidence, stops for sign-off' },
  docs:    { mark: 'A1', name: 'Document Analyst',   does: 'Seals, reads and cleans every file' },
  graph:   { mark: 'A2', name: 'Entity Mapper',      does: 'Resolves who is who and builds the graph' },
  stats:   { mark: 'A3', name: 'Statistician',       does: 'Tests prices against the market' },
  conduct: { mark: 'A4', name: 'Behaviour Profiler', does: 'Compares conduct with each person’s own baseline' },
  theory:  { mark: 'A5', name: 'Hypothesis Tester',  does: 'Argues every theory, including the innocent one' },
  report:  { mark: 'A6', name: 'Report Writer',      does: 'Prepares interviews, the report and the handover' },
};

// kind decides the icon and colour. x, y place the entity on the chart. from: the step at which it enters the case.
window.NODES = [
  { id: 'case',     kind: 'case',     x: 0,   y: 0,   label: 'Operation Greenbridge', sub: 'INV-2024-3891 · ProVance Industrial Group', from: 99 }, // the case itself: never drawn, only profiled
  { id: 'marcus',   kind: 'person',   x: 318, y: 268, label: 'Marcus Chen',     sub: 'Chief Procurement Officer', from: 1, lp: 't' },
  { id: 'oliver',   kind: 'person',   x: 318, y: 486, label: 'Oliver Hartmann', sub: 'Finance Director', from: 1 },
  { id: 'sofia',    kind: 'person',   x: 128, y: 372, label: 'Sofia Reyes',     sub: 'Legal', from: 1 },
  { id: 'emma',     kind: 'person',   x: 128, y: 162, label: 'Emma Park',       sub: 'Analyst · raised the alert', from: 1 },
  { id: 'david',    kind: 'person',   x: 128, y: 58,  label: 'David Kellner',   sub: 'Chief Audit', from: 1 },
  { id: 'c14',      kind: 'contract', x: 548, y: 469, label: 'MC-2024-021', sub: '€477K', from: 1 },
  { id: 'c15',      kind: 'contract', x: 548, y: 526, label: 'MC-2024-068', sub: '€441K', from: 1 },
  { id: 'c16',      kind: 'contract', x: 548, y: 583, label: 'MC-2024-089', sub: '€688K · in negotiation', from: 1 },
  { id: 'william',  kind: 'person',   x: 820, y: 96,  label: 'William Lee',     sub: 'Meridian, business development', from: 3 },
  { id: 'meridian', kind: 'company',  x: 790, y: 300, label: 'Meridian Components', sub: 'Ltd. · United Kingdom', from: 3 },
  { id: 'ev018',    kind: 'email',    x: 590, y: 92,  label: 'EV-A-018', sub: '“the price we agreed”', from: 3 },
  { id: 'derek',    kind: 'person',   x: 924, y: 396, label: 'Derek Chen',      sub: 'Beneficial owner', from: 5 },
  { id: 'ana',      kind: 'person',   x: 906, y: 626, label: 'Ana Kovač',       sub: 'Cascade, director', from: 5 },
  { id: 'cascade',  kind: 'company',  x: 790, y: 524, label: 'Cascade Industrial', sub: 'GmbH · Germany', from: 5 },
  { id: 'longview', kind: 'company',  x: 924, y: 206, label: 'Longview Holdings', sub: 'Ltd. · Cayman Islands', from: 5 },
  { id: 'nordic',   kind: 'company',  x: 318, y: 58,  label: 'Nordic Tech AB',  sub: 'Sweden · cleared', from: 5, clear: true },
  { id: 'atlas',    kind: 'company',  x: 448, y: 58,  label: 'Atlas Mfg. Co.',  sub: 'United States · cleared', from: 5, clear: true },
  { id: 'c9',       kind: 'contract', x: 548, y: 184, label: 'MC-2022-041', sub: '€221K', from: 6 },
  { id: 'c10',      kind: 'contract', x: 548, y: 241, label: 'MC-2022-089', sub: '€297K', from: 6 },
  { id: 'c11',      kind: 'contract', x: 548, y: 298, label: 'MC-2023-017', sub: '€316K', from: 6 },
  { id: 'c12',      kind: 'contract', x: 548, y: 355, label: 'MC-2023-058', sub: '€270K', from: 6 },
  { id: 'c13',      kind: 'contract', x: 548, y: 412, label: 'MC-2023-094', sub: '€444K', from: 6 },
  { id: 'e17',      kind: 'expense',  x: 140, y: 548, label: 'OR-2022-847', sub: '€8.2K', from: 6 },
  { id: 'e18',      kind: 'expense',  x: 140, y: 602, label: 'OR-2023-531', sub: '€12.4K', from: 6 },
  { id: 'e19',      kind: 'expense',  x: 140, y: 656, label: 'OR-2024-219', sub: '€17.8K', from: 6 },
  { id: 'vpn',      kind: 'log',      x: 196, y: 268, label: 'VPN sessions', sub: 'after midnight', from: 7 },
];

// tone: plain (a recorded relationship) | soft (inferred by the system, drawn dashed in red).
const sign = (c, from) => ({ a: 'marcus', b: c, rel: 'signed', from });
const appr = (c, from) => ({ a: 'oliver', b: c, rel: 'approved', from });
const sup = (co, c, from) => ({ a: co, b: c, rel: 'supplier', from });
window.LINKS = [
  sign('c14', 1), sign('c15', 1), sign('c16', 1), appr('c14', 1), appr('c15', 1), appr('c16', 1),
  { a: 'sofia', b: 'c14', rel: 'legal review', from: 1 }, { a: 'sofia', b: 'c15', rel: 'legal review', from: 1 },
  { a: 'emma', b: 'david', rel: 'reported to', from: 1 },
  { a: 'william', b: 'meridian', rel: 'represents', from: 3 }, sup('meridian', 'c14', 3), sup('meridian', 'c16', 3),
  { a: 'william', b: 'ev018', rel: 'sent', from: 3 }, { a: 'ev018', b: 'marcus', rel: 'received', from: 3 },
  sup('cascade', 'c15', 5), { a: 'ana', b: 'cascade', rel: 'represents', from: 5 },
  { a: 'derek', b: 'meridian', rel: 'beneficial owner', from: 5 }, { a: 'derek', b: 'longview', rel: 'controls', from: 5 },
  { a: 'derek', b: 'ana', rel: 'personal link', from: 5, tone: 'soft' },
  sign('c9', 6), sign('c10', 6), sign('c11', 6), sign('c12', 6), sign('c13', 6), appr('c9', 6), appr('c10', 6), appr('c11', 6), appr('c12', 6), appr('c13', 6),
  sup('meridian', 'c9', 6), sup('meridian', 'c10', 6), sup('meridian', 'c11', 6), sup('meridian', 'c13', 6), sup('cascade', 'c12', 6),
  { a: 'sofia', b: 'c11', rel: 'legal review', from: 6 },
  { a: 'oliver', b: 'e17', rel: 'submitted', from: 6 }, { a: 'oliver', b: 'e18', rel: 'submitted', from: 6 }, { a: 'oliver', b: 'e19', rel: 'submitted', from: 6 },
  { a: 'marcus', b: 'oliver', rel: 'coordinated', from: 6, tone: 'soft' },
  { a: 'marcus', b: 'derek', rel: 'family interest', from: 6, tone: 'soft', bend: -360 },
  { a: 'marcus', b: 'vpn', rel: 'logged in', from: 7 },
];

// tier 1: the pipeline stops until a person signs.  tier 2: a person reviews afterwards.  tier 3: automatic, logged.
// select: the entity the chart opens on at this step.  notes: what the specialists put on file at this step.
// A note has a headline, a line of detail, the source it rests on, tags, and the entities it is about.
// Tags name the kind of source; the ones in RISK name what it points to, and are drawn in pink.
const N = (by, title, text, source, tags, about) => ({ by, title, text, source, tags, about });
window.RISK = ['COLLUSION', 'CONFLICT OF INTEREST', 'PRICE ANOMALY', 'EXPENSE FRAUD', 'UNUSUAL ACCESS', 'KICKBACK'];
window.STEPS = [
  { n: 1, name: 'Open the case', by: ['lead'], tier: 1, select: 'marcus', ask: 'Authorise the investigation',
    lede: 'An analyst flags three supply contracts priced at least 38% above market, all through one approval chain.',
    notes: [
      N('lead', 'Three contracts, one approval chain', 'MC-2024-021, -068 and -089 were each signed by Marcus Chen, approved by Oliver Hartmann and reviewed by Sofia Reyes.', 'Whistle-blower report, Emma Park', ['TIP-OFF', 'CONTRACT'], ['marcus', 'oliver', 'sofia', 'c14', 'c15', 'c16', 'emma']),
      N('lead', 'The tip meets the predication standard', 'It is specific and it can be measured: unit prices at least 38% above benchmark.', 'ACFE Fraud Examiners Manual, rule 1', ['METHOD'], ['case', 'c14', 'c15', 'c16']),
    ] },
  { n: 2, name: 'Seal the evidence', by: ['docs'], tier: 3, select: 'case',
    lede: 'Every original file is hashed and logged before anyone reads it.',
    notes: [
      N('docs', '75 files sealed with SHA-256', '20 emails, 14 contracts, 30 system logs and 11 goods receipts. Any later change shows as a hash mismatch.', 'Chain-of-custody log, seven fields per file', ['CUSTODY'], ['case', 'c14', 'c15', 'c16']),
    ] },
  { n: 3, name: 'Read the files', by: ['docs'], tier: 3, select: 'ev018',
    lede: 'One email stands out: “at the price we agreed”, sent five days before the contract was signed.',
    notes: [
      N('docs', 'William Lee to Marcus Chen: “at the price we agreed”', 'Sent five days before MC-2024-021 was signed. The supplier and the buyer had settled the price outside the tender.', 'Email EV-A-018, sealed in step 2', ['EMAIL', 'COLLUSION'], ['ev018', 'william', 'marcus', 'meridian', 'c14']),
      N('docs', 'Files parsed into numbered evidence', 'Every item carries an evidence number and its hash, so each later claim points back to a source.', 'Emails, contracts, ERP logs', ['EXTRACTION'], ['case']),
    ] },
  { n: 4, name: 'Clean the record', by: ['docs'], tier: 3, select: 'case',
    lede: 'Duplicates removed, dates and amounts standardised, weak extractions sent to a person.',
    notes: [
      N('docs', '98 evidence items kept', 'Forwarded and replied copies collapse to the earliest version. Dates to ISO 8601, amounts to one currency.', 'Cleaning log', ['CLEANING'], ['case']),
      N('docs', '3 items sent for human labelling', 'Anything extracted with less than 0.8 confidence leaves the automatic path.', 'Confidence threshold 0.8', ['HUMAN REVIEW'], ['case']),
    ] },
  { n: 5, name: 'Resolve who is who', by: ['graph'], tier: 3, select: 'derek',
    lede: 'Two suppliers lead back to the same person.',
    notes: [
      N('graph', 'Derek Chen stands behind both suppliers', 'Beneficial owner of Meridian, controller of Longview Holdings, and personally linked to Cascade’s director.', 'Company registries, UK, Germany and Cayman', ['REGISTRY', 'CONFLICT OF INTEREST'], ['derek', 'meridian', 'longview', 'cascade', 'ana']),
      N('graph', 'Three spellings, one legal entity', '“Meridian”, “Meridian Components Ltd.” and “ABC Electronics” resolve to the same company.', 'Edit-distance match, confirmed on meaning', ['ENTITY RESOLUTION'], ['meridian']),
      N('graph', 'Ordinary suppliers set apart', 'Nordic Tech and Atlas share no people, accounts or addresses with the flagged group.', 'Entity comparison', ['CLEARED'], ['nordic', 'atlas']),
    ] },
  { n: 6, name: 'Build the graph', by: ['graph'], tier: 3, select: 'marcus',
    lede: 'The whole picture: two tight circles of risk, and no overlap with ordinary purchasing.',
    notes: [
      N('graph', 'Eight contracts carry the same two signatures', 'Marcus Chen signed and Oliver Hartmann approved every flagged contract from 2022 to 2024.', 'Contract register', ['CONTRACT', 'APPROVAL CHAIN'], ['marcus', 'oliver', 'c9', 'c10', 'c11', 'c12', 'c13', 'c14', 'c15', 'c16']),
      N('graph', 'Two risk communities, Q = 0.74', 'A kickback circle around Marcus Chen and Meridian; an expense circle around Oliver Hartmann.', 'Louvain community detection', ['NETWORK', 'KICKBACK', 'EXPENSE FRAUD'], ['marcus', 'oliver', 'meridian', 'cascade', 'derek']),
      N('graph', 'A family interest links buyer and owner', 'Marcus Chen and Derek Chen are connected outside the company.', 'Inferred from registry and HR records', ['REGISTRY', 'HR RECORD', 'CONFLICT OF INTEREST'], ['marcus', 'derek']),
      N('graph', 'Three expense claims on the same pattern', 'Submitted by Oliver Hartmann in 2022, 2023 and 2024.', 'Expense system', ['EXPENSE SYSTEM', 'EXPENSE FRAUD'], ['oliver', 'e17', 'e18', 'e19']),
    ] },
  { n: 7, name: 'Test the numbers', by: ['stats', 'conduct'], tier: 3, select: 'c14',
    lede: 'The prices are not high. They are statistically impossible.',
    notes: [
      N('stats', 'MC-2024-021: 12.12σ above market', 'Unit price €468 against a benchmark of €285. No goods receipt on file.', 'Quarterly market price data, 2024', ['MARKET DATA', 'PRICE ANOMALY'], ['c14', 'meridian', 'marcus']),
      N('stats', 'MC-2024-089: 12.60σ above market', 'Unit price €748 against €520. Still in negotiation: €688K can be stopped.', 'Quarterly market price data, 2024', ['MARKET DATA', 'PRICE ANOMALY'], ['c16', 'meridian', 'marcus']),
      N('stats', 'MC-2024-068: 6.83σ above market', 'Unit price €138 against €95.', 'Quarterly market price data, 2024', ['MARKET DATA', 'PRICE ANOMALY'], ['c15', 'cascade']),
      N('conduct', 'Late-night VPN sessions: 18σ from his own baseline', 'Never seen in the prior year, and no matching travel or overtime request.', 'VPN and office-system logs', ['VPN LOG', 'UNUSUAL ACCESS'], ['vpn', 'marcus']),
    ] },
  { n: 8, name: 'Weigh the evidence', by: ['lead'], tier: 1, select: 'case', ask: 'Authorise hypothesis testing',
    lede: 'Three independent lines of evidence agree. The system stops and asks.',
    notes: [
      N('lead', 'Combined confidence: 92%', 'Communications 0.90 × 0.35, contract finance 0.95 × 0.40, IT logs 0.88 × 0.25.', 'Weighted from three evidence lines', ['CONFIDENCE'], ['case', 'marcus', 'oliver', 'meridian', 'derek']),
      N('lead', 'Above 90% the pipeline suspends itself', 'The Chief Audit reads the three summaries and decides: test the theory further, or close and seal the file.', 'Human oversight rule, tier 1', ['HUMAN SIGN-OFF'], ['case', 'david']),
    ] },
  { n: 9, name: 'Argue the theory', by: ['theory'], tier: 2, select: 'meridian',
    lede: 'The innocent explanation is argued as hard as the guilty one. It does not survive.',
    notes: [
      N('theory', 'Kickbacks through inflated contracts: 92%', 'Confidence rose from 65% to 82% to 92% over three rounds. A devil’s-advocate pass failed to break it.', 'Fraud theory approach, three iterations', ['HYPOTHESIS', 'KICKBACK'], ['marcus', 'derek', 'meridian', 'cascade']),
      N('theory', 'The market explanation is refuted', 'Benchmark prices rose 4.2% in the period. The contracts are 44% to 64% over.', 'Market price data, same quarters', ['HYPOTHESIS', 'MARKET DATA'], ['meridian', 'cascade', 'c14', 'c15', 'c16']),
    ] },
  { n: 10, name: 'Prepare the interviews', by: ['report'], tier: 2, select: 'oliver',
    lede: 'Three rounds of questions, from open background to direct confrontation.',
    notes: [
      N('report', 'Interview pack, three rounds', 'Background first, then each anomaly, then the email and 23 late-night calls. No leading questions.', 'Built from steps 1 to 9', ['INTERVIEW'], ['marcus', 'oliver', 'case']),
    ] },
  { n: 11, name: 'Write the report', by: ['report'], tier: 2, select: 'case',
    lede: 'A report a court could follow: every sentence traceable to a sealed file.',
    notes: [
      N('report', 'Report drafted to forensic standard', 'Summary, method, 78 cited evidence items with hashes, statistics, the graph and the custody log.', 'AICPA SSFS No. 1', ['REPORT'], ['case']),
      N('report', 'Legal review within 24 hours', 'Counsel and a certified examiner annotate the draft before it goes further.', 'Review rule, tier 2', ['HUMAN REVIEW'], ['case', 'sofia']),
    ] },
  { n: 12, name: 'Hand over', by: ['lead', 'report'], tier: 1, select: 'c16', ask: 'Authorise the handover',
    lede: 'The system can recommend. Only a person can refer the case.',
    notes: [
      N('lead', 'Suspend MC-2024-089 now', '€688K still in negotiation with Meridian.', 'Recommendation 1 of 4', ['RECOMMENDATION'], ['c16', 'meridian']),
      N('lead', 'Open a disciplinary review of Marcus Chen', 'And review Oliver Hartmann’s approval authority.', 'Recommendations 2 and 3', ['RECOMMENDATION'], ['marcus', 'oliver']),
      N('report', 'Handover pack: 105 sealed files', 'Report, evidence manifest and hash records. It leaves only with the Chief Audit’s written authorisation.', 'Recommendation 4: re-audit Meridian as a supplier', ['HANDOVER', 'HUMAN SIGN-OFF'], ['case', 'meridian', 'david']),
    ] },
];
