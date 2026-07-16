/* ==========================================================================
   India — AI Occupational Exposure dataset  (research-backed edition)
   --------------------------------------------------------------------------
   Exposure scores (0–100) are an ANALYTICAL INDEX, not a headcount forecast.
   Each role is ANCHORED to published occupational-exposure research and then
   adjusted for the Indian task mix:

     • Goldman Sachs (2023) "Exhibit 5" — share of an occupation's tasks
       exposed to AI automation (e.g. office & admin support 46%, legal 44%,
       construction 6%, cleaning 1%). Primary backbone for the ordering.
     • ILO Working Paper 96 (2023) & ILO–NASK Global Index (2025) — clerical
       work is the single most-exposed group; augmentation dominates over
       automation; exposure is lower in developing economies.
     • Eloundou et al. "GPTs are GPTs" (2023) — task-level LLM exposure;
       translators, writers, tax preparers, quantitative analysts and
       web/interface designers rank highest; manual trades near zero.
     • WEF Future of Jobs (2023, 2025) — fastest declining vs growing roles,
       used for the 5-year demand `outlook`.
     • India workforce sizes — NASSCOM, PLFS/MoSPI, UDISE+, NMC, INC, NITI
       Aayog, IBEF (see SOURCES). Figures are order-of-magnitude and overlap
       across categories; they are not meant to be summed.

   Per role: `factors` (routine/digital/language) roughly average to `score`.
   A HIGH score means a large share of TODAY'S TASKS are automatable or
   augmentable by current AI — NOT that the occupation disappears.
   ========================================================================== */

/* Source URLs (studies) */
const URL_GS      = "https://www.gspublishing.com/content/research/en/reports/2023/03/27/d64e052b-0f6e-45d7-967b-d7be35fabd16.pdf";
const URL_ILO     = "https://www.ilo.org/sites/default/files/2024-07/WP96_web.pdf";
const URL_ILO25   = "https://www.ilo.org/resource/news/one-four-jobs-risk-being-transformed-genai-new-ilo%E2%80%93nask-global-index-shows";
const URL_ELO     = "https://arxiv.org/abs/2303.10130";
const URL_WEF25   = "https://www.weforum.org/stories/2025/01/future-of-jobs-report-2025-the-fastest-growing-and-declining-jobs/";
const URL_WEF23   = "https://www.weforum.org/stories/2023/04/future-jobs-2023-fastest-growing-decline/";
const URL_NITI    = "https://niti.gov.in/sites/default/files/2025-10/Roadmap_for_Job_Creation_in_the_AI_Economy.pdf";
const URL_NASSCOM = "https://nasscom.in/knowledge-center/publications/bpm-shifting-gears-shaping-tomorrows-skills-and-careers";
const URL_MCK     = "https://www.mckinsey.com/mgi/our-research/generative-ai-and-the-future-of-work-in-america";
const URL_PLFS    = "https://mospi.gov.in/sites/default/files/publication_reports/AnnualReport_PLFS2023-24L2.pdf";
const URL_UDISE   = "https://www.education.gov.in/sites/upload_files/mhrd/files/statistics-new/udise_report_nep_23_24.pdf";
const URL_NMC     = "https://www.nmc.org.in/information-desk/indian-medical-register/";
const URL_IBEF    = "https://www.ibef.org/industry/information-technology-india";
const URL_GIG     = "https://www.niti.gov.in/sites/default/files/2023-06/Policy_Brief_India's_Booming_Gig_and_Platform_Economy_27062022.pdf";

function horizonFor(s) {
  if (s >= 80) return "Now – 2 yrs";
  if (s >= 70) return "Now – 3 yrs";
  if (s >= 55) return "1 – 4 yrs";
  if (s >= 40) return "2 – 6 yrs";
  if (s >= 30) return "3 – 8 yrs";
  if (s >= 20) return "5 – 10 yrs";
  return "8 – 15 yrs";
}

/* raw rows: [name, sector, score, workforce, workersM, outlook, routine, digital, language, source, url, tasks, why, shift] */
const _RAW = [
  ["Data Entry & Back-Office Clerks","Clerical",90,"2.5M+",2.5,18,96,95,80,"Goldman Sachs 2023 · Office & admin (46% of tasks exposed); WEF · fastest-declining",URL_GS,"Keying records, form processing, document digitisation, reconciliation.","Almost every task is repetitive, screen-based and text/number driven — WEF projects data-entry clerks among the largest absolute job losses worldwide.","Shift to exception-handling, data-quality auditing and automation supervision."],
  ["Voice & Chat Support (BPO)","IT/BPO",85,"1.5M",1.5,25,88,90,78,"NASSCOM · BPM voice segment shrinking 50–60%→30–40%; Goldman Sachs 2023",URL_NASSCOM,"Tier-1 customer queries, ticket triage, scripted troubleshooting.","Generative voice/chat agents handle scripted contact volumes in English and Indian languages; NASSCOM expects the voice segment to shrink sharply.","Escalation specialists, AI-conversation designers and retention roles grow."],
  ["Bookkeepers & Accounting Clerks","BFSI",83,"3M+",3.0,28,92,88,70,"WEF · accounting/bookkeeping clerks declining; Goldman Sachs 2023",URL_WEF25,"Ledger entry, invoice matching, GST filing prep, payroll runs.","Structured, rule-bound and fully digital — a role WEF lists among the fastest-shrinking clerical jobs.","Advisory, controllership and audit judgement stay human."],
  ["Bank Tellers & Branch Clerks","BFSI",82,"1M+",1.0,22,90,88,68,"WEF 2023 · bank tellers ~40% decline (fastest-declining)",URL_WEF23,"Cash handling, account servicing, KYC paperwork, passbook updates.","Digital banking and automation absorb routine branch transactions; WEF ranks bank tellers among the very fastest-declining roles.","Relationship banking, advisory and fraud/exception work remain."],
  ["Receptionists & Admin Assistants","Clerical",80,"2M+",2.0,30,82,80,78,"Goldman Sachs 2023 · Office & admin support (46%)",URL_GS,"Scheduling, correspondence, data lookup, front-desk coordination.","Coordination and drafting are highly automatable; WEF lists executive secretaries among the largest absolute declines.","Office/EA roles move toward judgement, discretion and stakeholder management."],
  ["Telemarketing & Tele-sales","Sales",79,"0.8M",0.8,24,85,80,72,"Goldman Sachs 2023 · Sales (31%); Eloundou · PR/outreach exposed",URL_GS,"Cold outreach, lead qualification, scripted pitching.","Scripted, high-volume, digitally logged calls are being handled by AI voice agents and automated qualification.","Relationship and complex B2B selling shift to higher-skill reps."],
  ["Tax Preparers","BFSI",80,"0.3M",0.3,35,88,82,70,"Eloundou 2023 · tax preparers 100% (fully exposed, ζ)",URL_ELO,"Return preparation, deduction checks, filing, compliance forms.","Eloundou et al. classify tax preparation as fully exposed — rule-bound, document-driven work AI can complete end-to-end.","Advisory tax strategy and representation before authorities remain human."],
  ["Translators & Interpreters","Media",84,"0.2M",0.2,30,72,88,92,"Eloundou 2023 · translators/interpreters highest exposure (α 76.5%)",URL_ELO,"Document translation, localisation, live interpretation.","The single highest-exposure occupation in Eloundou et al. — machine translation now handles a large share of routine language conversion.","High-stakes, legal, literary and live diplomatic interpretation stay human."],
  ["Content Writers & Copyeditors","Media",82,"0.6M",0.6,42,66,88,92,"Eloundou 2023 · writers & authors (β 82.5%); WEF",URL_ELO,"SEO articles, product copy, social captions, first-draft editing.","First-draft generation is essentially free now; commodity content is most exposed, distinctive voice and reporting are not.","Editors-in-the-loop, brand voice strategists and reporters rise."],
  ["IT Support & Helpdesk","IT/BPO",74,"0.6M",0.6,40,78,82,62,"Goldman Sachs 2023 · Computer & math (29%) + admin support",URL_GS,"Password resets, ticket triage, how-to guidance, basic troubleshooting.","Routine L1 issues are increasingly deflected by AI assistants and self-service.","Complex infra, security and AI-tooling support move up the stack."],
  ["Junior Software Developers","IT/BPO",71,"1.8M",1.8,58,55,90,68,"Goldman Sachs 2023 · Computer & math (29%); WEF · devs growing",URL_GS,"Boilerplate coding, unit tests, bug fixes, code translation.","AI pair-programmers draft, test and refactor routine code, compressing entry-level tiers rather than eliminating engineering.","Premium on design, review, security and orchestrating AI-generated code."],
  ["Graphic Designers (production)","Media",70,"0.5M",0.5,44,58,92,60,"WEF 2025 · graphic designers newly declining; Eloundou · interface design",URL_WEF25,"Social creatives, resizing, template edits, stock composition.","WEF's 2025 report newly lists graphic designers among declining roles as generative image tools collapse production-tier design.","Art direction, brand systems and concept work rise."],
  ["Paralegals & Legal Researchers","Legal",76,"0.35M",0.35,48,62,74,92,"Goldman Sachs 2023 · Legal (44%); Eloundou · legal research",URL_GS,"Document review, contract drafting, case-law search, due diligence.","Legal is the 2nd most-exposed group in Goldman's table — text-heavy, precedent-driven research is strongly LLM-augmentable.","Courtroom advocacy, counsel and accountable sign-off remain human."],
  ["Financial & Market Analysts","BFSI",68,"0.6M",0.6,60,55,82,68,"Eloundou 2023 · financial quant analysts fully exposed (ζ); Goldman · business/finance (35%)",URL_ELO,"Report building, data pulls, model updates, summary decks.","Data gathering, summarisation and first-pass modelling are heavily augmentable — but judgement and accountability aren't.","Focus moves to interpretation, thesis-building and stakeholder work."],
  ["Cashiers & Ticket Clerks","Retail",66,"3M+",3.0,24,82,72,44,"WEF 2025 · cashiers among largest absolute declines",URL_WEF25,"Billing, checkout, ticketing, cash reconciliation.","Self-checkout, digital payments and automation reduce routine transaction handling; WEF lists cashiers among the biggest absolute declines.","In-store experience, assistance and loss-prevention roles persist."],
  ["Accountants & Auditors (CA)","BFSI",62,"0.43M",0.43,45,68,72,46,"WEF 2025 · accountants/auditors declining; Goldman · business/finance (35%)",URL_WEF25,"Financial statements, audits, reconciliations, compliance.","Transactional accounting is automatable; WEF now lists accountants among declining roles, though assurance and judgement endure.","Advisory, controllership and regulated sign-off stay with humans."],
  ["Digital Marketers","Marketing",60,"1.2M",1.2,66,48,82,50,"Goldman Sachs 2023 · media (26%); Eloundou · PR specialists exposed",URL_GS,"Ad copy, campaign setup, A/B variants, performance reports.","Creative variants and reporting are AI-augmented; strategy, budget and channel bets are human calls.","Growth strategy and cross-channel orchestration differentiate."],
  ["Journalists & Reporters","Media",58,"0.3M",0.3,45,44,72,58,"Goldman Sachs 2023 · media (26%); Eloundou · writing exposed",URL_GS,"News writing, editing, research, content production.","Routine write-ups and summaries are automatable; original reporting, sourcing and accountability are not.","Investigative, on-ground and trusted-voice journalism rises."],
  ["Insurance & Real-estate Agents","Sales",55,"3M+",3.0,52,52,62,51,"Goldman Sachs 2023 · Sales (31%)",URL_GS,"Lead handling, quotes, paperwork, client follow-up.","Quoting, matching and paperwork are augmentable; trust, negotiation and local knowledge are not.","Relationship-led advisory selling stays valuable."],
  ["Architects & Civil Engineers","Engineering",52,"1M+",1.0,62,44,64,48,"Goldman Sachs 2023 · Architecture & engineering (37%)",URL_GS,"Drawings, drafting, calculations, documentation, design iteration.","Drafting, calculation and documentation are augmentable; site judgement, safety and accountability are not.","Design leadership and on-ground supervision grow in value."],
  ["Radiologists & Diagnostic Techs","Healthcare",52,"0.1M",0.1,68,48,62,46,"Goldman/Eloundou · medical image analysis exposed",URL_GS,"Reading scans, image analysis, reporting findings.","Image-pattern tasks are among the most AI-augmentable in medicine — but diagnosis, integration and patient accountability stay human.","Radiologists move to oversight, complex cases and patient care."],
  ["HR & Recruitment Coordinators","Corporate",61,"0.9M",0.9,55,60,75,48,"Goldman Sachs 2023 · Management/admin",URL_GS,"Résumé screening, scheduling, JD writing, first-round outreach.","High-volume screening and coordination are automatable; sourcing and assessment partly so.","People partnering, culture and negotiation-heavy hiring stay human."],
  ["University Lecturers & Trainers","Education",40,"1.5M",1.5,68,34,45,41,"Goldman Sachs 2023 · Education (27%)",URL_GS,"Lecturing, curriculum design, assessment, mentoring.","AI aids content and grading, but teaching, mentoring and credibility are human-led.","Facilitation, applied projects and mentoring deepen."],
  ["Video Editors & Photographers","Media",45,"0.4M",0.4,55,40,62,33,"Goldman Sachs 2023 · Arts, design & media (26%)",URL_GS,"Editing, colour, retouching, shoot production.","Generative tools speed editing and retouching; creative direction, shooting and taste stay human.","Direction, storytelling and live capture rise."],
  ["Senior Software Engineers & Architects","IT/BPO",42,"1M+",1.0,82,28,62,36,"WEF 2025 · software developers fastest-growing",URL_WEF25,"System design, architecture, code review, technical leadership.","Senior engineering is augmented, not automated — WEF ranks software developers among the fastest-growing roles.","Value concentrates in architecture, review and directing AI output."],
  ["Managers & Operations Leads","Corporate",40,"5M+",5.0,66,32,50,38,"Goldman Sachs 2023 · Management (32%)",URL_GS,"Planning, coordination, decisions, people leadership.","AI augments reporting and analysis; accountability, leadership and judgement remain human.","Leading AI-augmented teams becomes the core skill."],
  ["Data Analysts & Scientists","IT/BPO",40,"0.5M",0.5,88,30,60,30,"WEF 2025 · big data specialists #1 fastest-growing",URL_WEF25,"Analysis, dashboards, modelling, insight generation.","Tooling is heavily AI-assisted, but demand explodes — WEF ranks big-data specialists the single fastest-growing role.","Framing questions, judgement and communication are the edge."],
  ["Mechanical & Field Engineers","Engineering",38,"1.5M",1.5,66,34,48,32,"Goldman Sachs 2023 · Architecture & engineering (37%), field-adjusted",URL_GS,"Design, testing, on-site engineering, maintenance planning.","Design/analysis are augmentable; hands-on, on-site engineering is not.","Field judgement and AI-assisted design combine."],
  ["School Teachers (K-12)","Education",34,"10M+",10.0,78,28,38,36,"Goldman Sachs 2023 · Education (27%); WEF · teaching growing; UDISE+",URL_GS,"Instruction, mentoring, classroom management, assessment.","AI assists lesson prep and grading, but presence, motivation and pastoral care are irreducibly human; India's teacher count crossed 1 crore.","Teachers become facilitators using AI tutors; the role deepens."],
  ["Doctors & Physicians","Healthcare",30,"1.4M",1.4,84,30,34,26,"Goldman Sachs 2023 · Healthcare practitioners (28%); NMC register",URL_GS,"Diagnosis, treatment, patient consultation, procedures.","AI augments notes, triage and imaging, but examination, judgement and accountability stay human; demand keeps rising.","AI removes admin load, freeing time for patient care."],
  ["Security Guards","Services",24,"9M+",9.0,55,30,20,22,"Goldman Sachs 2023 · Protective service (28%), physical-adjusted",URL_GS,"Access control, patrolling, monitoring, incident response.","Cameras and AI monitoring augment surveillance, but physical presence and response are human.","Guards pair with AI monitoring; presence stays essential."],
  ["Nurses & Allied Health Workers","Healthcare",26,"1.3M+",1.3,86,28,30,20,"Goldman Sachs 2023 · Healthcare support (26%); WEF · care growing; INC register",URL_GS,"Patient care, monitoring, administration, coordination.","Physical care, dexterity and reassurance are far outside current AI; only documentation is augmented — and WEF ranks care among the fastest-growing.","AI removes paperwork, giving more time for direct patient care."],
  ["Drivers, Delivery & Gig Workers","Transport",20,"22M+",22.0,72,26,20,14,"Goldman Sachs 2023 · Transportation (11%); WEF · delivery drivers top absolute growth; NITI gig",URL_GIG,"Driving, last-mile delivery, ride-hailing, logistics.","Software-first AI barely touches physical transport; WEF projects delivery drivers among the largest absolute job gains, and India's gig workforce is set to triple.","Autonomy is slow in India; gig/delivery work keeps growing."],
  ["Farmers & Agricultural Workers","Agriculture",22,"260M+",260.0,60,26,16,24,"Goldman Sachs 2023 · Farming (28%), smallholder-adjusted; PLFS 46% of workforce",URL_PLFS,"Cultivation, harvesting, livestock, on-field labour.","India's largest employer (46% of the workforce) does deeply physical, variable work minimally exposed to software-first AI.","AI advisory (weather, prices, agronomy) augments, not replaces."],
  ["Factory & Production Workers","Manufacturing",20,"74M+",74.0,56,26,18,16,"Goldman Sachs 2023 · Production (9%); PLFS manufacturing ~12%",URL_PLFS,"Assembly, machine operation, quality checks, packing.","Physical production is minimally exposed to today's generative AI; robotics is capital-heavy and slow in India.","AI aids planning and QC; the line stays human-run for years."],
  ["Textile & Garment Workers","Manufacturing",18,"45M+",45.0,52,22,14,18,"Goldman Sachs 2023 · Production (9%); IBEF textiles ~45M",URL_IBEF,"Stitching, cutting, finishing, quality control.","Dexterous, physical garment work is one of AI's hardest frontiers; India's 2nd-largest employer after agriculture.","AI touches design and planning, not the sewing floor."],
  ["Electricians & Field Technicians","Skilled trades",16,"12M+",12.0,80,22,14,12,"Goldman Sachs 2023 · Installation/maintenance/repair (4%)",URL_GS,"Installation, repair, on-site diagnosis, safety compliance.","The least-exposed category in Goldman's table — manual dexterity in unstructured environments remains AI's hardest frontier; demand is strong.","AR-assisted diagnostics augment technicians rather than replace."],
  ["Construction & Skilled Labour","Skilled trades",14,"71M+",71.0,74,18,10,14,"Goldman Sachs 2023 · Construction & extraction (6%); WEF · construction top absolute growth",URL_GS,"Building, fitting, on-site coordination, physical assembly.","Deeply physical, site-specific work barely exposed to software-first AI; WEF projects construction among the largest absolute job gains.","Human labour stays central; AI aids planning and safety."],
  ["Domestic & Cleaning Workers","Services",12,"20M+",20.0,58,14,10,12,"Goldman Sachs 2023 · Building & grounds cleaning (1%, least exposed)",URL_GS,"Cleaning, housekeeping, domestic help, maintenance.","The least-exposed occupation in Goldman's table (1% of tasks) — physical, in-home work AI cannot perform.","AI touches only booking/coordination; the work stays human."],
  ["Salon, Care & Hospitality Staff","Services",16,"20M+",20.0,68,18,14,16,"Goldman Sachs 2023 · Personal care & service (19%)",URL_GS,"Grooming, personal care, hospitality, in-person service.","Trust, touch and physical presence define the work — among the least-exposed segments of the economy.","AI touches only booking and back-office; service stays human."]
];

const OCCUPATIONS = _RAW.map((r) => ({
  name: r[0], sector: r[1], score: r[2], workforce: r[3], workersM: r[4], outlook: r[5],
  factors: { routine: r[6], digital: r[7], language: r[8] },
  source: r[9], sourceUrl: r[10], horizon: horizonFor(r[2]),
  tasks: r[11], why: r[12], shift: r[13]
}));

/* Broad-sector roll-up (for the sector chart + treemap). Workforce figures are
   order-of-magnitude India estimates and overlap across groups — not summable. */
const SECTOR_SUMMARY = [
  { sector: "Clerical & Back-office", exposure: 84, workers: "8M",   workersM: 8.0,   note: "Most-exposed white-collar work (ILO/Goldman)" },
  { sector: "Banking & Finance",      exposure: 66, workers: "9M",   workersM: 9.0,   note: "Transactional roles exposed; advisory endures" },
  { sector: "Media & Creative",       exposure: 68, workers: "2M",   workersM: 2.0,   note: "Production tiers hit; craft & reporting rise" },
  { sector: "Legal",                  exposure: 58, workers: "1.3M", workersM: 1.3,   note: "Research augmented, advocacy protected" },
  { sector: "IT & Software",          exposure: 55, workers: "5.8M", workersM: 5.8,   note: "Juniors compressed; senior/AI roles grow" },
  { sector: "Sales & Retail",         exposure: 48, workers: "38M",  workersM: 38.0,  note: "Scripted/checkout automated; relationships safe" },
  { sector: "Education",              exposure: 36, workers: "11M",  workersM: 11.0,  note: "Augmented, not automated (UDISE+ 1 crore)" },
  { sector: "Healthcare",             exposure: 32, workers: "4M",   workersM: 4.0,   note: "Physical care shields the workforce" },
  { sector: "Agriculture",            exposure: 22, workers: "260M", workersM: 260.0, note: "India's largest employer — least exposed" },
  { sector: "Manufacturing",          exposure: 19, workers: "74M",  workersM: 74.0,  note: "Physical production minimally exposed" },
  { sector: "Engineering & Trades",   exposure: 20, workers: "87M",  workersM: 87.0,  note: "On-ground, physical — AI's hardest frontier" },
  { sector: "Personal Services",      exposure: 18, workers: "50M",  workersM: 50.0,  note: "Trust, touch & presence — safest of all" }
];

/* Headline stats (sourced) */
const HEADLINE_STATS = [
  { n: "1 in 4", l: "of the world's jobs are exposed to generative AI — but mostly task augmentation, not full automation", foot: "ILO–NASK, 2025" },
  { n: "300M", l: "full-time jobs worldwide could be exposed to AI automation", foot: "Goldman Sachs, 2023" },
  { n: "~2M", l: "Indian tech-services jobs may be reshaped in 5 years — alongside ~4M new roles", foot: "NITI Aayog, 2025" },
  { n: "+78M", l: "net new jobs projected globally by 2030 as AI displaces some roles and creates others", foot: "WEF Future of Jobs, 2025" }
];

/* Verbatim-ish statistics for the Sources section */
const STAT_QUOTES = [
  { stat: "1 in 4 jobs", text: "of global employment is exposed to generative AI; clerical work is the single most-exposed occupation.", source: "ILO–NASK Global Index, 2025", url: URL_ILO25 },
  { stat: "300 million", text: "full-time jobs worldwide could be exposed to automation; office & admin (46%) and legal (44%) rank most exposed.", source: "Goldman Sachs, 2023", url: URL_GS },
  { stat: "~2 million", text: "Indian tech-services jobs could be at risk over five years, with up to ~4 million new roles created.", source: "NITI Aayog Roadmap, 2025", url: URL_NITI },
  { stat: "80% of workers", text: "could have at least 10% of their tasks affected by LLMs; ~19% could see half their tasks affected.", source: "Eloundou et al., 'GPTs are GPTs', 2023", url: URL_ELO },
  { stat: "+78 million", text: "net new jobs projected by 2030 — 170M created, 92M displaced — as roles are reshaped, not just removed.", source: "WEF Future of Jobs, 2025", url: URL_WEF25 },
  { stat: "50–60% → 30–40%", text: "the projected shrinkage of India's BPM voice-support segment as generative AI absorbs Tier-1 contact volumes.", source: "NASSCOM, BPM Shifting Gears", url: URL_NASSCOM }
];

/* Sources / citations */
const SOURCES = [
  { title: "Goldman Sachs — The Potentially Large Effects of AI on Economic Growth (2023)", desc: "Per-occupation share of tasks exposed to AI automation (Exhibit 5); the '300 million jobs' figure. Primary anchor for exposure ordering.", url: URL_GS, label: "Read the report (PDF) →" },
  { title: "ILO Working Paper 96 — Generative AI and Jobs (2023)", desc: "Finds only clerical work is highly exposed (24% of tasks); augmentation dominates over automation, especially in developing economies.", url: URL_ILO, label: "Read the paper (PDF) →" },
  { title: "ILO–NASK — Global Index of Occupational Exposure (2025)", desc: "1 in 4 jobs globally exposed to GenAI (34% in high-income, ~10% in low-income countries); clerical roles most exposed.", url: URL_ILO25, label: "Read the ILO summary →" },
  { title: "Eloundou et al. — 'GPTs are GPTs' (2023)", desc: "Task-level LLM exposure across O*NET occupations; translators, writers, tax preparers and analysts rank highest, manual trades near zero.", url: URL_ELO, label: "Read on arXiv →" },
  { title: "WEF — Future of Jobs Report 2025", desc: "170M jobs created, 92M displaced by 2030. Fastest-declining and fastest-growing roles used for the 5-year outlook.", url: URL_WEF25, label: "Read the WEF report →" },
  { title: "WEF — Future of Jobs Report 2023", desc: "Bank tellers (~40%) and data-entry clerks among the fastest-declining; data-entry clerks face ~8M absolute losses.", url: URL_WEF23, label: "Read the 2023 report →" },
  { title: "NITI Aayog — Roadmap for Job Creation in the AI Economy (2025)", desc: "Up to ~2M tech-services jobs at risk (of ~8M), ~4M new roles possible; a 20–30M-person ecosystem.", url: URL_NITI, label: "Read the roadmap (PDF) →" },
  { title: "NASSCOM — BPM Shifting Gears", desc: "India's IT-BPM employs 5.8M+; the voice-support segment is projected to shrink from 50–60% to 30–40% of the mix.", url: URL_NASSCOM, label: "Read the NASSCOM note →" },
  { title: "MoSPI — Periodic Labour Force Survey 2023-24", desc: "India workforce shares: agriculture 46.1%, manufacturing ~12%. Basis for sector workforce sizing.", url: URL_PLFS, label: "Read the PLFS report (PDF) →" },
  { title: "UDISE+ / NMC / INC — India workforce registers", desc: "Official counts used here: teachers 1 crore+ (UDISE+), doctors ~1.39M (NMC), nurses ~1.3M (INC).", url: URL_UDISE, label: "Read UDISE+ (PDF) →" },
  { title: "McKinsey Global Institute — Generative AI & the Future of Work (2023)", desc: "Up to ~30% of US work hours could be automated by 2030 with generative AI; higher-wage knowledge work most affected.", url: URL_MCK, label: "Read the MGI report →" },
  { title: "IBEF — India industry workforce data", desc: "Industry workforce estimates for IT, retail (~35M) and textiles (~45M) used for context.", url: URL_IBEF, label: "Read IBEF →" }
];

/* Timeline of how exposure rolls out */
const TIMELINE = [
  { year: "2023–24", title: "Text & code go first", body: "Generative AI matures for writing, coding and support — India's BPO, clerical and content tiers feel the first pressure (ILO: clerical most exposed)." },
  { year: "2025–26", title: "Voice & workflow automation", body: "AI voice agents and agentic workflows absorb Tier-1 support and back-office at scale; NASSCOM projects the BPM voice segment shrinking to 30–40%." },
  { year: "2027–28", title: "Analysis & mid-skill knowledge work", body: "Analysts, junior developers and paralegals shift from producing to reviewing and orchestrating AI output." },
  { year: "2029–30", title: "The augmentation equilibrium", body: "WEF projects a net +78M jobs globally by 2030 — most knowledge roles reshaped around AI, with new roles in AI supervision, design and trust." }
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
