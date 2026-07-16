# AI · Bharat Work — AI & The Indian Workforce

An interactive, India-focused look at how artificial intelligence is reshaping the job
market — sector by sector, role by role — inspired by projects mapping AI's impact on the
US workforce. It ships with a polished **AI Readiness Assessment** that scores your career
across five dimensions and returns a personalised action plan.

**Three experiences, one static site:**

1. **Job Explorer** (`index.html`) — an exposure index for 16 Indian occupations and 8
   sectors, with search, filtering, expandable detail, and animated data visualisations.
2. **Data Studio** (`visualize.html`) — the *same* dataset in four switchable formats so any
   reader can grasp it their way: a big-picture **bubble map** (exposure × outlook × workforce,
   split into four strategic quadrants), a **ranking**, a workforce **treemap** (squarified,
   sized by people affected), and a driver **heatmap** (each role × routineness/digital/language).
   Every mark has a hover tooltip; each view carries its own takeaways.
3. **AI Readiness Assessment** (`assessment.html`) — an 8-question, multi-step quiz with a
   live gauge, five-dimension breakdown, and tailored recommendations.

## Highlights

- **Zero dependencies, zero build step.** Pure HTML/CSS/vanilla JS. Just open or host it.
- **Light + dark mode** with a persistent toggle.
- **Fully responsive**, accessible colour choices, and smooth reveal/animation.
- **Honest by design** — a dedicated methodology section makes clear the scores are an
  *illustrative analytical index*, not a prediction of job losses or official data.

## Run locally

No build required. Any static server works:

```bash
# Python
python3 -m http.server 8000

# or Node
npx serve .
```

Then open <http://localhost:8000>.

## Deploy

The site is 100% static, so it deploys anywhere:

- **Vercel** — `vercel deploy` (config in `vercel.json`)
- **Netlify** — drag-and-drop the folder, or connect the repo (`netlify.toml`)
- **GitHub Pages** — enable Pages on the repo, serve from root

## Project structure

```
.
├── index.html          # Landing page + Job Explorer
├── visualize.html      # Data Studio (4 chart formats)
├── assessment.html     # AI Readiness Assessment
├── css/styles.css      # Design system (light/dark, responsive)
└── js/
    ├── data.js         # Occupation & sector dataset + methodology
    ├── main.js         # Landing-page interactions & charts
    ├── visualize.js    # Data Studio: bubble / rank / treemap / heatmap
    └── assessment.js   # Quiz engine, scoring & results
```

## Methodology & sources

Exposure scores (0–100) for **40 occupations across 12 sectors** are **anchored to published
research** and adjusted for the Indian task mix:

- **Goldman Sachs (2023)** — per-occupation share of tasks exposed to AI automation
  (Exhibit 5); the "300 million jobs" figure. Primary anchor for the ordering.
- **ILO** Working Paper 96 (2023) & **ILO–NASK** Global Index (2025) — clerical work most
  exposed; augmentation dominates; lower exposure in developing economies.
- **Eloundou et al., "GPTs are GPTs" (2023)** — task-level LLM exposure by occupation.
- **WEF Future of Jobs (2023, 2025)** — fastest declining/growing roles → the 5-year outlook.
- **India workforce sizes** — NASSCOM, PLFS/MoSPI, UDISE+, NMC, INC, NITI Aayog, IBEF.

Every source is linked on the site's **Sources** section and per-role in the Job Explorer.
A **high score means a large share of *today's tasks* are automatable or augmentable by
current AI — not that the occupation disappears.** Workforce figures are order-of-magnitude
and overlap across categories (not summable). This is an independent educational project
meant to inform reflection and reskilling, not to be cited as precise statistics.

## License

MIT — see `LICENSE`. Data figures are illustrative estimates, not official statistics.
