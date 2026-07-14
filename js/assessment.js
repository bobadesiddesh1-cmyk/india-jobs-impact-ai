/* ==========================================================================
   assessment.js — AI Readiness Assessment engine
   --------------------------------------------------------------------------
   Scores the user's career across five dimensions (each 0–100, higher = more
   future-ready), blends them into an overall AI-Readiness score, and returns a
   tiered verdict + personalised recommendations targeting the weakest areas.

   Dimensions:
     taskDurability  — how resistant your core tasks are to automation
     aiFluency       — how actively you already use AI in your work
     humanEdge       — how much of your value is human-only (trust, presence, craft)
     adaptability    — your learning velocity and willingness to reskill
     trajectory      — the demand outlook for your specific skills / field
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Theme (shared) ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
  syncThemeIcon();
  document.getElementById("themeToggle").addEventListener("click", () => {
    const current = root.getAttribute("data-theme");
    const isDark = current === "dark" || (!current && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    syncThemeIcon();
  });
  function syncThemeIcon() {
    const current = root.getAttribute("data-theme");
    const isDark = current === "dark" || (!current && matchMedia("(prefers-color-scheme: dark)").matches);
    const icon = document.getElementById("themeIcon");
    if (!icon) return;
    icon.innerHTML = isDark
      ? '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  }

  /* ---------- Icons ---------- */
  const ICN = {
    check: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 6"/></svg>',
    arrow: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    clock: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    spark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
    lock: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };

  /* ==========================================================================
     QUESTIONS
     Each option carries per-dimension points (0–4). Dimension raw scores are
     summed and normalised against the max achievable for that dimension.
     ========================================================================== */
  const DIMS = ["taskDurability", "aiFluency", "humanEdge", "adaptability", "trajectory"];

  const QUESTIONS = [
    {
      id: "field",
      tag: "Your work",
      type: "radio",
      title: "Which best describes your field of work?",
      help: "This sets the baseline — different sectors face very different AI pressure.",
      options: [
        { emoji: "💻", t: "IT, software or BPO", d: "Development, support, back-office, data", s: { taskDurability: 1, humanEdge: 1, trajectory: 3 } },
        { emoji: "🏦", t: "Finance, accounting or insurance", d: "BFSI, bookkeeping, analysis", s: { taskDurability: 1, humanEdge: 1, trajectory: 2 } },
        { emoji: "✍️", t: "Media, content, design or marketing", d: "Writing, creative, campaigns", s: { taskDurability: 1, humanEdge: 2, trajectory: 2 } },
        { emoji: "🎓", t: "Education, healthcare or public service", d: "Teaching, care, government", s: { taskDurability: 3, humanEdge: 4, trajectory: 3 } },
        { emoji: "🔧", t: "Trades, manufacturing or field work", d: "On-ground, physical, technical", s: { taskDurability: 4, humanEdge: 4, trajectory: 3 } },
        { emoji: "🧑‍💼", t: "Management, sales or operations", d: "Leading, selling, running things", s: { taskDurability: 2, humanEdge: 3, trajectory: 3 } }
      ]
    },
    {
      id: "routine",
      tag: "Your tasks",
      type: "scale",
      title: "How repetitive and predictable is your typical work-day?",
      help: "Rule-based, repeatable tasks are the easiest for AI to automate.",
      minLabel: "Highly varied &amp; unpredictable",
      maxLabel: "Very repetitive &amp; routine",
      // 1 (varied) = durable, 5 (routine) = exposed
      map: (v) => ({ taskDurability: 5 - v }) // v1→4, v5→0
    },
    {
      id: "screen",
      tag: "Your tasks",
      type: "radio",
      title: "Where does most of your work actually happen?",
      help: "Work that lives entirely on a screen is far more exposed than physical or in-person work.",
      options: [
        { emoji: "⌨️", t: "Almost entirely on a computer", d: "Documents, code, spreadsheets, chat", s: { taskDurability: 0, humanEdge: 0 } },
        { emoji: "🔀", t: "A mix of screen and people/physical", d: "Some digital, some in-person", s: { taskDurability: 2, humanEdge: 2 } },
        { emoji: "🤝", t: "Mostly with people, face-to-face", d: "Meetings, clients, care, teaching", s: { taskDurability: 3, humanEdge: 3 } },
        { emoji: "🛠️", t: "Mostly physical / on-ground", d: "Hands-on, sites, machines, field", s: { taskDurability: 4, humanEdge: 4 } }
      ]
    },
    {
      id: "humanvalue",
      tag: "Your edge",
      type: "scale",
      title: "How much does your value depend on trust, relationships or physical presence?",
      help: "These are the things AI cannot replicate — your durable human edge.",
      minLabel: "Barely — it's mostly output",
      maxLabel: "Enormously — it's the core",
      map: (v) => ({ humanEdge: v - 1 }) // v1→0, v5→4
    },
    {
      id: "aiuse",
      tag: "AI fluency",
      type: "radio",
      title: "How often do you currently use AI tools in your work?",
      help: "The people who direct AI keep the leverage — fluency is protective.",
      options: [
        { emoji: "🚀", t: "Daily — it's woven into how I work", d: "Multiple tools, real workflows", s: { aiFluency: 4, adaptability: 2 } },
        { emoji: "📈", t: "Regularly, for specific tasks", d: "Weekly, for drafting or research", s: { aiFluency: 3, adaptability: 1 } },
        { emoji: "🌱", t: "Occasionally / experimenting", d: "Tried it, not yet habitual", s: { aiFluency: 2, adaptability: 1 } },
        { emoji: "🚪", t: "Rarely or never", d: "Haven't really started", s: { aiFluency: 0, adaptability: 0 } }
      ]
    },
    {
      id: "learn",
      tag: "Adaptability",
      type: "scale",
      title: "How comfortable are you picking up new tools and skills?",
      help: "Learning velocity is the single biggest predictor of staying ahead.",
      minLabel: "I find change hard",
      maxLabel: "I adapt fast &amp; enjoy it",
      map: (v) => ({ adaptability: v - 1 })
    },
    {
      id: "reskill",
      tag: "Adaptability",
      type: "radio",
      title: "In the last 12 months, have you learned a new work-relevant skill?",
      help: "Recent, deliberate reskilling is a strong signal of momentum.",
      options: [
        { emoji: "🎯", t: "Yes — something significant", d: "A course, certification or new tool mastered", s: { adaptability: 4, aiFluency: 1 } },
        { emoji: "📚", t: "Yes — small, informal learning", d: "Picked up bits here and there", s: { adaptability: 2 } },
        { emoji: "⏳", t: "I've meant to, but haven't", d: "Intent without action yet", s: { adaptability: 1 } },
        { emoji: "🛑", t: "No, not really", d: "Same skills as a year ago", s: { adaptability: 0 } }
      ]
    },
    {
      id: "demand",
      tag: "Outlook",
      type: "scale",
      title: "How do you rate demand for your specific skills over the next 5 years?",
      help: "Your honest read on where your role is heading.",
      minLabel: "Shrinking fast",
      maxLabel: "Growing strongly",
      map: (v) => ({ trajectory: v - 1 })
    }
  ];

  /* Max achievable per dimension (for normalisation) */
  const DIM_MAX = computeDimMax();
  function computeDimMax() {
    const max = {};
    DIMS.forEach((d) => (max[d] = 0));
    QUESTIONS.forEach((q) => {
      const perDim = {};
      DIMS.forEach((d) => (perDim[d] = 0));
      if (q.type === "radio") {
        q.options.forEach((o) => {
          DIMS.forEach((d) => {
            perDim[d] = Math.max(perDim[d], o.s[d] || 0);
          });
        });
      } else if (q.type === "scale") {
        for (let v = 1; v <= 5; v++) {
          const s = q.map(v);
          DIMS.forEach((d) => {
            perDim[d] = Math.max(perDim[d], s[d] || 0);
          });
        }
      }
      DIMS.forEach((d) => (max[d] += perDim[d]));
    });
    return max;
  }

  const DIM_META = {
    taskDurability: { name: "Task Durability", desc: "How resistant your core tasks are to automation", icon: ICN.lock },
    aiFluency: { name: "AI Fluency", desc: "How actively you already work with AI", icon: ICN.spark },
    humanEdge: { name: "Human Edge", desc: "Value only a person can deliver", icon: "🤝" },
    adaptability: { name: "Adaptability", desc: "Your learning velocity and reskilling momentum", icon: "📚" },
    trajectory: { name: "Skill Trajectory", desc: "Demand outlook for your field", icon: "📈" }
  };

  const DIM_WEIGHT = { taskDurability: 0.28, aiFluency: 0.22, humanEdge: 0.2, adaptability: 0.18, trajectory: 0.12 };

  /* ==========================================================================
     STATE
     ========================================================================== */
  const card = document.getElementById("assessCard");
  let step = -1; // -1 = intro
  const answers = {}; // id -> value (option index or scale 1-5)

  render();

  function render() {
    if (step === -1) return renderIntro();
    if (step >= QUESTIONS.length) return renderResults();
    return renderQuestion(QUESTIONS[step]);
  }

  /* ---------- Intro ---------- */
  function renderIntro() {
    card.innerHTML = `
      <div class="assess-intro fade-step">
        <span class="badge">${ICN.spark} Free · No sign-up</span>
        <h1 class="balance">How AI-ready is your career?</h1>
        <p>Answer 8 quick questions about your role, tasks and skills. Get a personalised readiness score across five dimensions — and a concrete plan for what to do next.</p>
        <div class="intro-meta">
          <div class="im">${ICN.clock} 2 minutes</div>
          <div class="im">${ICN.check} 8 questions</div>
          <div class="im">${ICN.spark} Instant results</div>
        </div>
        <button class="btn btn-primary btn-lg" id="startBtn">Begin assessment ${ICN.arrow}</button>
        <p style="font-size:.82rem;color:var(--text-muted);margin-top:22px">Your answers stay in your browser. Nothing is uploaded.</p>
      </div>`;
    document.getElementById("startBtn").addEventListener("click", () => {
      step = 0;
      render();
    });
  }

  /* ---------- Question ---------- */
  function renderQuestion(q) {
    const progress = (step / QUESTIONS.length) * 100;
    const current = answers[q.id];

    let body = "";
    if (q.type === "radio") {
      body = `<div class="opt-list">` + q.options.map((o, i) => `
        <button class="opt radio ${current === i ? "selected" : ""}" data-i="${i}">
          <span class="opt-emoji">${o.emoji}</span>
          <span class="opt-text"><span class="t">${o.t}</span><span class="d">${o.d}</span></span>
          <span class="opt-check">${ICN.check}</span>
        </button>`).join("") + `</div>`;
    } else if (q.type === "scale") {
      body = `
        <div class="scale-row">` +
        [1, 2, 3, 4, 5].map((v) => `
          <button class="scale-btn ${current === v ? "selected" : ""}" data-v="${v}">
            <div class="n">${v}</div>
          </button>`).join("") + `</div>
        <div class="scale-caption"><span>${q.minLabel}</span><span>${q.maxLabel}</span></div>`;
    }

    card.innerHTML = `
      <div class="assess-progress"><span style="right:${100 - progress}%"></span></div>
      <div class="assess-body fade-step">
        <div class="step-meta">
          <span class="step-count">Question ${step + 1} of ${QUESTIONS.length}</span>
          <span class="step-tag">${q.tag}</span>
        </div>
        <h2 class="q-title balance">${q.title}</h2>
        <p class="q-help">${q.help}</p>
        ${body}
        <div class="assess-foot">
          <button class="btn-back" id="backBtn" ${step === 0 ? "disabled" : ""}>${ICN.back} Back</button>
          <button class="btn btn-primary btn-next" id="nextBtn" ${current === undefined ? "disabled" : ""}>
            ${step === QUESTIONS.length - 1 ? "See my results" : "Next"} ${ICN.arrow}
          </button>
        </div>
      </div>`;

    // option selection
    card.querySelectorAll(".opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        answers[q.id] = parseInt(btn.dataset.i, 10);
        card.querySelectorAll(".opt").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        document.getElementById("nextBtn").disabled = false;
        setTimeout(next, 240); // auto-advance for snappy feel
      });
    });
    card.querySelectorAll(".scale-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        answers[q.id] = parseInt(btn.dataset.v, 10);
        card.querySelectorAll(".scale-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        document.getElementById("nextBtn").disabled = false;
        setTimeout(next, 240);
      });
    });

    document.getElementById("nextBtn").addEventListener("click", next);
    document.getElementById("backBtn").addEventListener("click", () => {
      if (step > 0) { step--; render(); }
    });

    function next() {
      if (answers[q.id] === undefined) return;
      step++;
      render();
    }
  }

  /* ---------- Scoring ---------- */
  function computeScores() {
    const raw = {};
    DIMS.forEach((d) => (raw[d] = 0));
    QUESTIONS.forEach((q) => {
      const a = answers[q.id];
      if (a === undefined) return;
      let contrib = {};
      if (q.type === "radio") contrib = q.options[a].s || {};
      else if (q.type === "scale") contrib = q.map(a) || {};
      DIMS.forEach((d) => (raw[d] += contrib[d] || 0));
    });
    const norm = {};
    DIMS.forEach((d) => {
      norm[d] = DIM_MAX[d] ? Math.round((raw[d] / DIM_MAX[d]) * 100) : 50;
    });
    let overall = 0;
    DIMS.forEach((d) => (overall += norm[d] * DIM_WEIGHT[d]));
    overall = Math.round(overall);
    return { norm, overall };
  }

  function verdictFor(score) {
    if (score >= 78) return { label: "Future-Ready Frontrunner", color: "var(--exp-low)", sub: "You're positioned ahead of the curve. AI is a force multiplier for you — your job now is to widen that lead and help others follow." };
    if (score >= 60) return { label: "Well-Positioned & Rising", color: "#7cb342", sub: "You have real strengths and a solid foundation. A few focused moves will turn you from resilient into genuinely AI-advantaged." };
    if (score >= 42) return { label: "Exposed but Adaptable", color: "var(--exp-mid)", sub: "Parts of your work are exposed, but you have room to move. The next 12 months of deliberate reskilling matter most." };
    return { label: "High Exposure — Act Now", color: "var(--exp-high)", sub: "Your current mix leans into what AI does well. That's not a verdict — it's a wake-up call. Small, consistent steps change this fast." };
  }

  /* Recommendation library keyed by weakest dimension */
  const RECOS = {
    taskDurability: [
      { h: "Shift from doing to directing", p: "Identify the 3 most repetitive tasks in your week and start using AI to do the first draft — then position yourself as the reviewer and decision-maker." },
      { h: "Move up the value stack", p: "Deliberately take on more judgement, strategy and stakeholder work — the parts of your role that need a human to be accountable." }
    ],
    aiFluency: [
      { h: "Build a daily AI habit", p: "Pick one AI tool relevant to your field and use it every day for two weeks. Fluency comes from reps, not reading about it." },
      { h: "Automate one workflow", p: "Choose a recurring task and rebuild it around AI end-to-end. Owning an AI-augmented workflow is a career asset." }
    ],
    humanEdge: [
      { h: "Double down on relationships", p: "Invest in the trust, mentoring and negotiation skills that compound over time and that AI cannot replicate." },
      { h: "Develop a signature judgement", p: "Become the person others come to for a call that needs taste and accountability — that's durable value." }
    ],
    adaptability: [
      { h: "Start one structured course", p: "Commit to a single credential or course this quarter. Momentum beats intensity — a finished small course outperforms an abandoned big one." },
      { h: "Join a learning community", p: "Surround yourself with people who are reskilling. Adaptability is social — it's easier to keep up when others are too." }
    ],
    trajectory: [
      { h: "Explore adjacent, growing roles", p: "Map roles one step from yours that AI is creating demand for — AI supervision, design, integration — and build a bridge skill toward them." },
      { h: "Reposition your expertise", p: "Reframe your domain knowledge as the context AI needs. Deep field expertise + AI fluency is one of the most defensible combinations." }
    ]
  };

  const STRENGTH_NOTE = {
    taskDurability: "Your tasks resist easy automation — a strong foundation.",
    aiFluency: "You already work with AI — you're compounding an advantage.",
    humanEdge: "Your human value is hard to replicate — protect and grow it.",
    adaptability: "You learn fast — the single best trait for this era.",
    trajectory: "Your field's outlook is favourable — ride the tailwind."
  };

  /* ---------- Results ---------- */
  function renderResults() {
    const { norm, overall } = computeScores();
    const verdict = verdictFor(overall);

    // sort dimensions weakest-first for recommendations
    const sorted = [...DIMS].sort((a, b) => norm[a] - norm[b]);
    const weakest = sorted.slice(0, 2);
    const strongest = sorted[sorted.length - 1];

    // build recos: top 2 from the 2 weakest dims (one each) + a strength framing
    const recos = [];
    weakest.forEach((d) => recos.push(RECOS[d][0]));
    recos.push(RECOS[weakest[0]][1]);

    const circ = 2 * Math.PI * 100; // r=100
    const dash = (overall / 100) * circ;

    card.innerHTML = `
      <div class="assess-progress"><span style="right:0%"></span></div>
      <div class="assess-body fade-step" style="padding-top:36px">
        <div class="result-hero">
          <div class="step-count" style="margin-bottom:14px">Your AI Readiness</div>
          <div class="gauge">
            <svg width="240" height="240" viewBox="0 0 240 240">
              <circle cx="120" cy="120" r="100" fill="none" stroke="var(--surface-3)" stroke-width="18"/>
              <circle cx="120" cy="120" r="100" fill="none" stroke="${verdict.color}" stroke-width="18"
                stroke-linecap="round" stroke-dasharray="${dash} ${circ}" id="gaugeArc"
                style="transition:stroke-dasharray 1.3s cubic-bezier(.22,1,.36,1)"/>
            </svg>
            <div class="gauge-center">
              <div class="gauge-score" style="color:${verdict.color}" id="gaugeNum">0</div>
              <div class="gauge-label">out of 100</div>
            </div>
          </div>
          <div class="result-verdict" style="color:${verdict.color}">${verdict.label}</div>
          <p class="result-sub">${verdict.sub}</p>
        </div>

        <div style="margin:36px 0 8px">
          <h3 style="font-family:var(--font-display);font-size:1.15rem;margin-bottom:6px">Your five dimensions</h3>
          <p style="color:var(--text-muted);font-size:.88rem;margin-bottom:20px">Higher is more future-ready. Your lowest scores are where the biggest gains are.</p>
          <div class="result-bars" id="resultBars"></div>
        </div>

        <div style="margin:34px 0 8px">
          <h3 style="font-family:var(--font-display);font-size:1.15rem;margin-bottom:6px">Your personalised next steps</h3>
          <p style="color:var(--text-muted);font-size:.88rem;margin-bottom:20px">Focused on <strong>${DIM_META[weakest[0]].name}</strong> and <strong>${DIM_META[weakest[1]].name}</strong> — your highest-leverage areas right now.</p>
          <div class="reco-list" id="recoList"></div>
        </div>

        <div class="card" style="background:var(--surface-2);margin-top:28px;display:flex;gap:14px;align-items:flex-start">
          <span style="font-size:1.5rem">💡</span>
          <p style="font-size:.92rem;color:var(--text-secondary)"><strong style="color:var(--text-primary)">Your biggest strength:</strong> ${DIM_META[strongest].name}. ${STRENGTH_NOTE[strongest]}</p>
        </div>

        <div class="result-actions" style="margin-top:32px">
          <button class="btn btn-primary btn-lg" id="restartBtn">Retake assessment</button>
          <a href="index.html#explorer" class="btn btn-ghost btn-lg">Explore the job data</a>
        </div>
        <p style="text-align:center;font-size:.8rem;color:var(--text-muted);margin-top:22px">This is a reflective tool, not a prediction. Use it to prioritise — the score you can change is the one that matters.</p>
      </div>`;

    // dimension bars
    const barsWrap = document.getElementById("resultBars");
    DIMS.forEach((d) => {
      const val = norm[d];
      const color = val >= 66 ? "var(--exp-low)" : val >= 40 ? "var(--exp-mid)" : "var(--exp-high)";
      const el = document.createElement("div");
      el.className = "rb";
      el.innerHTML = `
        <div class="rb-head">
          <span class="rb-name">${DIM_META[d].name}</span>
          <span class="rb-val" style="color:${color}">${val}</span>
        </div>
        <div class="rb-track"><span class="rb-fill" data-val="${val}" style="background:${color}"></span></div>
        <div class="rb-note">${DIM_META[d].desc}</div>`;
      barsWrap.appendChild(el);
    });

    // recos
    const recoWrap = document.getElementById("recoList");
    recos.forEach((r, i) => {
      const el = document.createElement("div");
      el.className = "reco";
      el.innerHTML = `<div class="reco-num">${i + 1}</div><div><h4>${r.h}</h4><p>${r.p}</p></div>`;
      recoWrap.appendChild(el);
    });

    document.getElementById("restartBtn").addEventListener("click", () => {
      step = -1;
      Object.keys(answers).forEach((k) => delete answers[k]);
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // animate
    requestAnimationFrame(() => {
      document.querySelectorAll(".rb-fill").forEach((b) => {
        b.style.right = 100 - parseFloat(b.dataset.val) + "%";
      });
      animateNumber(document.getElementById("gaugeNum"), overall, 1100);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function animateNumber(el, target, dur) {
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
