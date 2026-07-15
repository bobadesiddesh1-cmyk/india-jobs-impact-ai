/* ==========================================================================
   India — AI Occupational Exposure dataset
   --------------------------------------------------------------------------
   These exposure scores are an ANALYTICAL INDEX (0–100), not a prediction of
   job losses. Each score is modelled from three task-level factors, following
   the approach used in occupational-exposure research (Eloundou et al. 2023;
   ILO 2023 generative-AI exposure study; NASSCOM sectoral notes):

     • routine   — how repetitive / rule-based the core tasks are
     • digital   — how much of the work already happens on a screen
     • language  — how much is text, code, numbers or images that generative
                   AI can now draft or check

   The three factors roughly average to the headline `score`. A HIGH score
   means a large share of today's tasks are technically automatable or
   augmentable by current AI — NOT that the occupation disappears.

   Extra numeric fields power the Data Studio visualisations:
     • workersM  — India workforce in millions (order-of-magnitude estimate)
     • outlook   — modelled 5-year demand outlook for the skills (0–100)

   Workforce figures are order-of-magnitude estimates for India drawn from
   NASSCOM, PLFS, and industry bodies, provided for context only.
   ========================================================================== */

const OCCUPATIONS = [
  {
    name: "Data Entry & Back-Office Operators",
    sector: "IT/BPO", score: 89, workforce: "2.5M+", workersM: 2.5, outlook: 25,
    horizon: "Now – 2 yrs", factors: { routine: 95, digital: 95, language: 78 },
    tasks: "Keying records, form processing, document digitisation, reconciliation.",
    why: "Almost every core task is repetitive, screen-based and text/number driven — precisely what OCR + LLM pipelines now do end-to-end with human spot-checks.",
    shift: "Move toward exception-handling, data-quality auditing, and process-automation supervision."
  },
  {
    name: "Voice & Chat Support (BPO)",
    sector: "IT/BPO", score: 85, workforce: "1.4M+", workersM: 1.4, outlook: 30,
    horizon: "Now – 3 yrs", factors: { routine: 88, digital: 90, language: 78 },
    tasks: "Tier-1 customer queries, ticket triage, scripted troubleshooting.",
    why: "Generative voice/chat agents handle routine, scripted contact volumes in English and Indian languages, deflecting a large share of Tier-1 tickets.",
    shift: "Escalation specialists, AI-conversation designers, and empathy-led retention roles grow."
  },
  {
    name: "Content Writers & Copyeditors",
    sector: "Media", score: 80, workforce: "600K+", workersM: 0.6, outlook: 45,
    horizon: "Now – 3 yrs", factors: { routine: 66, digital: 85, language: 90 },
    tasks: "SEO articles, product copy, social captions, first-draft editing.",
    why: "First-draft generation is essentially free now; volume commodity content is most exposed. Distinctive voice, reporting and fact-ownership are not.",
    shift: "Editors-in-the-loop, brand voice strategists and original reporters become more valuable."
  },
  {
    name: "Bookkeepers & Accounts Clerks",
    sector: "BFSI", score: 78, workforce: "3M+", workersM: 3.0, outlook: 35,
    horizon: "Now – 4 yrs", factors: { routine: 90, digital: 85, language: 60 },
    tasks: "Ledger entry, invoice matching, GST filing prep, payroll runs.",
    why: "Structured, rule-bound and fully digital — automation software plus AI extraction covers most transactional work.",
    shift: "Advisory, controllership and audit-judgement work stays human; compliance interpretation grows."
  },
  {
    name: "Junior Software Developers",
    sector: "IT/BPO", score: 72, workforce: "1.8M+", workersM: 1.8, outlook: 60,
    horizon: "1 – 4 yrs", factors: { routine: 55, digital: 90, language: 72 },
    tasks: "Boilerplate coding, unit tests, bug fixes, code translation.",
    why: "AI pair-programmers draft, test and refactor routine code, compressing the work of entry-level tiers rather than eliminating engineering.",
    shift: "Premium on system design, review, security, and orchestrating AI-generated code."
  },
  {
    name: "Paralegals & Legal Researchers",
    sector: "Legal", score: 71, workforce: "350K+", workersM: 0.35, outlook: 45,
    horizon: "1 – 4 yrs", factors: { routine: 58, digital: 70, language: 86 },
    tasks: "Document review, contract drafting, case-law search, due diligence.",
    why: "Text-heavy, precedent-driven research and first-draft contracts are strongly LLM-augmentable.",
    shift: "Courtroom advocacy, client counsel and accountable sign-off remain firmly human."
  },
  {
    name: "Telemarketing & Tele-sales",
    sector: "Sales", score: 74, workforce: "800K+", workersM: 0.8, outlook: 25,
    horizon: "Now – 3 yrs", factors: { routine: 85, digital: 80, language: 58 },
    tasks: "Cold outreach, lead qualification, scripted pitching.",
    why: "Scripted, high-volume, digitally logged calls are being handled by AI voice agents and automated qualification.",
    shift: "Relationship selling and complex B2B closing shift toward higher-skill human reps."
  },
  {
    name: "Graphic Designers (production)",
    sector: "Media", score: 68, workforce: "700K+", workersM: 0.7, outlook: 50,
    horizon: "1 – 4 yrs", factors: { routine: 55, digital: 90, language: 60 },
    tasks: "Social creatives, resizing, template edits, stock composition.",
    why: "Generative image tools collapse production-tier design; commodity asset creation is most exposed.",
    shift: "Art direction, brand systems and concept work rise; button-pushing production falls."
  },
  {
    name: "Financial & Market Analysts",
    sector: "BFSI", score: 63, workforce: "500K+", workersM: 0.5, outlook: 62,
    horizon: "1 – 5 yrs", factors: { routine: 50, digital: 82, language: 58 },
    tasks: "Report building, data pulls, model updates, summary decks.",
    why: "Data gathering, summarisation and first-pass modelling are heavily augmentable — but judgement and accountability aren't.",
    shift: "Focus moves to interpretation, thesis-building and stakeholder communication."
  },
  {
    name: "HR & Recruitment Coordinators",
    sector: "Corporate", score: 61, workforce: "900K+", workersM: 0.9, outlook: 55,
    horizon: "1 – 4 yrs", factors: { routine: 60, digital: 75, language: 50 },
    tasks: "Résumé screening, scheduling, JD writing, first-round outreach.",
    why: "High-volume screening and coordination are automatable; sourcing and candidate assessment partly so.",
    shift: "People partnering, culture and negotiation-heavy hiring stay human."
  },
  {
    name: "Digital Marketers",
    sector: "Sales", score: 59, workforce: "1.2M+", workersM: 1.2, outlook: 65,
    horizon: "1 – 4 yrs", factors: { routine: 48, digital: 82, language: 48 },
    tasks: "Ad copy, campaign setup, A/B variants, performance reports.",
    why: "Creative variants and reporting are AI-augmented; strategy, budget and channel bets are human calls.",
    shift: "Growth strategy and cross-channel orchestration become the differentiators."
  },
  {
    name: "School Teachers (K-12)",
    sector: "Education", score: 38, workforce: "9M+", workersM: 9.0, outlook: 78,
    horizon: "3 – 8 yrs", factors: { routine: 30, digital: 40, language: 45 },
    tasks: "Instruction, mentoring, classroom management, assessment.",
    why: "AI assists lesson prep and grading, but presence, motivation and pastoral care are irreducibly human.",
    shift: "Teachers become facilitators using AI tutors; the human role deepens, not disappears."
  },
  {
    name: "Nurses & Allied Health Workers",
    sector: "Healthcare", score: 29, workforce: "3.3M+", workersM: 3.3, outlook: 85,
    horizon: "5 – 10 yrs", factors: { routine: 30, digital: 32, language: 26 },
    tasks: "Patient care, monitoring, administration, coordination.",
    why: "Physical care, dexterity and human reassurance are far outside current AI; only documentation is augmented.",
    shift: "AI removes paperwork, giving more time for direct patient care."
  },
  {
    name: "Electricians & Field Technicians",
    sector: "Skilled trades", score: 22, workforce: "12M+", workersM: 12.0, outlook: 80,
    horizon: "7 – 12 yrs", factors: { routine: 28, digital: 18, language: 20 },
    tasks: "Installation, repair, on-site diagnosis, safety compliance.",
    why: "Manual dexterity in unstructured physical environments remains one of AI's hardest frontiers.",
    shift: "AR-assisted diagnostics augment technicians rather than replace them."
  },
  {
    name: "Construction & Skilled Labour",
    sector: "Skilled trades", score: 18, workforce: "55M+", workersM: 55.0, outlook: 72,
    horizon: "8 – 15 yrs", factors: { routine: 22, digital: 12, language: 20 },
    tasks: "Building, fitting, on-site coordination, physical assembly.",
    why: "Deeply physical, variable and site-specific work is minimally exposed to today's software-first AI.",
    shift: "Robotics is slow and capital-heavy in India; human labour stays central for years."
  },
  {
    name: "Salon, Care & Hospitality Staff",
    sector: "Services", score: 15, workforce: "20M+", workersM: 20.0, outlook: 70,
    horizon: "8 – 15 yrs", factors: { routine: 18, digital: 12, language: 16 },
    tasks: "Grooming, personal care, hospitality, in-person service.",
    why: "Trust, touch and physical presence define the work — the least exposed segment of the economy.",
    shift: "AI touches only booking and back-office; the core service is human by nature."
  }
];

/* Sector roll-up for the overview chart (avg exposure) */
const SECTOR_SUMMARY = [
  { sector: "IT / BPO",        exposure: 79, workers: "5.5M", workersM: 5.5,  note: "India's most exposed white-collar engine" },
  { sector: "BFSI",            exposure: 68, workers: "7M",   workersM: 7.0,  note: "Transactional back-office highly exposed" },
  { sector: "Media & Content", exposure: 74, workers: "2M",   workersM: 2.0,  note: "Production tiers hit; craft tiers rise" },
  { sector: "Sales & Mktg",    exposure: 62, workers: "3M",   workersM: 3.0,  note: "Scripted volume automated, strategy safe" },
  { sector: "Legal",           exposure: 58, workers: "1.5M", workersM: 1.5,  note: "Research augmented, advocacy protected" },
  { sector: "Education",       exposure: 36, workers: "9M",   workersM: 9.0,  note: "Augmented, not automated" },
  { sector: "Healthcare",      exposure: 27, workers: "6M",   workersM: 6.0,  note: "Physical care shields the workforce" },
  { sector: "Skilled Trades",  exposure: 20, workers: "70M",  workersM: 70.0, note: "Least exposed — physical & on-ground" }
];

/* Headline stats for hero + overview */
const HEADLINE_STATS = [
  { n: "~40%", l: "of Indian work-hours involve tasks with meaningful AI exposure", foot: "modelled task-level index" },
  { n: "5.5M", l: "IT & BPO workers in the highest-exposure white-collar segment", foot: "NASSCOM-scale estimate" },
  { n: "70M+", l: "in skilled trades remain the least exposed to today's AI", foot: "physical & on-ground work" },
  { n: "2030", l: "the horizon by which most exposed tasks are reshaped, not erased", foot: "augmentation over elimination" }
];

/* Timeline of how exposure rolls out */
const TIMELINE = [
  { year: "2023–24", title: "Text & code go first", body: "Generative AI matures for writing, coding and support — India's BPO and content tiers feel the first pressure." },
  { year: "2025–26", title: "Voice & workflow automation", body: "AI voice agents and agentic workflows absorb Tier-1 support, data entry and routine back-office at scale." },
  { year: "2027–28", title: "Analysis & mid-skill knowledge work", body: "Analysts, junior developers and paralegals shift from producing to reviewing and orchestrating AI output." },
  { year: "2029–30", title: "The augmentation equilibrium", body: "Most knowledge roles are re-shaped around AI; new roles in AI supervision, design and trust emerge net-positive for the adaptable." }
];

/* Colour helper: exposure → colour (risk ramp, always paired with a visible value/label) */
function exposureColor(score) {
  if (score >= 75) return getCSS('--exp-critical');
  if (score >= 55) return getCSS('--exp-high');
  if (score >= 38) return getCSS('--exp-mid');
  return getCSS('--exp-low');
}
function exposureBand(score) {
  if (score >= 75) return "Very high";
  if (score >= 55) return "High";
  if (score >= 38) return "Moderate";
  return "Low";
}
function getCSS(v) {
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888';
}
