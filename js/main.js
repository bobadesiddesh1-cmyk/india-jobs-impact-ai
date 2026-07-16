/* ==========================================================================
   main.js — landing page interactions
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
  updateThemeIcon();

  document.getElementById("themeToggle").addEventListener("click", () => {
    const current = root.getAttribute("data-theme");
    const isDark = current === "dark" || (!current && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateThemeIcon();
    repaintBars();
  });

  function updateThemeIcon() {
    const current = root.getAttribute("data-theme");
    const isDark = current === "dark" || (!current && matchMedia("(prefers-color-scheme: dark)").matches);
    const icon = document.getElementById("themeIcon");
    if (!icon) return;
    icon.innerHTML = isDark
      ? '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  }

  /* ---------- Hero stats ---------- */
  const heroStats = document.getElementById("heroStats");
  HEADLINE_STATS.slice(0, 3).forEach((s) => {
    const el = document.createElement("div");
    el.className = "hero-stat";
    el.innerHTML = `<div class="n gradient-text">${s.n}</div><div class="l">${s.l}</div>`;
    heroStats.appendChild(el);
  });

  /* ---------- Stat tiles ---------- */
  const statTiles = document.getElementById("statTiles");
  HEADLINE_STATS.forEach((s) => {
    const el = document.createElement("div");
    el.className = "card stat-tile reveal";
    el.innerHTML = `<div class="big gradient-text">${s.n}</div><div class="label">${s.l}</div><div class="foot">${s.foot}</div>`;
    statTiles.appendChild(el);
  });

  /* ---------- Hero dial (top exposed roles) ---------- */
  const dialRows = document.getElementById("dialRows");
  const topFive = [...OCCUPATIONS].sort((a, b) => b.score - a.score).slice(0, 5);
  topFive.forEach((o) => {
    const el = document.createElement("div");
    el.className = "dial-row";
    el.innerHTML = `
      <div style="min-width:0;flex:1">
        <div class="job">${shorten(o.name)}</div>
        <div class="sub">${o.sector}</div>
      </div>
      <div class="dial-bar"><span data-score="${o.score}" style="background:${exposureColor(o.score)}"></span></div>
      <div class="dial-pct">${o.score}</div>`;
    dialRows.appendChild(el);
  });

  function shorten(name) {
    return name.length > 26 ? name.split("(")[0].split("&")[0].trim() : name;
  }

  /* ---------- Sector chart ---------- */
  const sectorChart = document.getElementById("sectorChart");
  const maxExp = Math.max(...SECTOR_SUMMARY.map((s) => s.exposure));
  SECTOR_SUMMARY.forEach((s) => {
    const el = document.createElement("div");
    el.className = "bc-row";
    el.innerHTML = `
      <div class="bc-label">${s.sector}</div>
      <div class="bc-track"><span class="bc-fill" data-score="${s.exposure}" data-max="${maxExp}" style="background:${exposureColor(s.exposure)}"></span></div>
      <div class="bc-val">${s.exposure}</div>`;
    el.title = `${s.workers} workers · ${s.note}`;
    sectorChart.appendChild(el);
  });

  /* ---------- Timeline ---------- */
  const tl = document.getElementById("timelineList");
  TIMELINE.forEach((t) => {
    const el = document.createElement("div");
    el.className = "tl-item";
    el.innerHTML = `<div class="tl-dot"></div><div class="tl-year">${t.year}</div><h4>${t.title}</h4><p>${t.body}</p>`;
    tl.appendChild(el);
  });

  /* ---------- Stat quotes (Sources section) ---------- */
  const sq = document.getElementById("statQuotes");
  if (sq && typeof STAT_QUOTES !== "undefined") {
    STAT_QUOTES.forEach((s) => {
      const el = document.createElement("div");
      el.className = "card stat-quote";
      el.innerHTML = `<div class="q gradient-text">${s.stat}</div><p style="font-size:.9rem;color:var(--text-secondary);margin-top:8px">${s.text}</p><div class="c">— <a href="${s.url}" target="_blank" rel="noopener" style="color:var(--text-muted)">${s.source}</a></div>`;
      sq.appendChild(el);
    });
  }

  /* ---------- Sources list ---------- */
  const sl = document.getElementById("sourcesList");
  if (sl && typeof SOURCES !== "undefined") {
    SOURCES.forEach((s, i) => {
      const el = document.createElement("div");
      el.className = "source-card";
      el.innerHTML = `<div class="source-num">${i + 1}</div><div style="min-width:0"><h4>${s.title}</h4><p>${s.desc}</p><a href="${s.url}" target="_blank" rel="noopener">${s.label || "Read the source →"}</a></div>`;
      sl.appendChild(el);
    });
  }

  /* ---------- Sector chips ---------- */
  const sectors = ["All", ...new Set(OCCUPATIONS.map((o) => o.sector))];
  const chipsWrap = document.getElementById("sectorChips");
  let activeSector = "All";
  sectors.forEach((sec) => {
    const c = document.createElement("button");
    c.className = "chip" + (sec === "All" ? " active" : "");
    c.textContent = sec;
    c.addEventListener("click", () => {
      activeSector = sec;
      chipsWrap.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
      renderList();
    });
    chipsWrap.appendChild(c);
  });

  /* ---------- Job explorer list ---------- */
  const expList = document.getElementById("expList");
  const searchInput = document.getElementById("jobSearch");
  searchInput.addEventListener("input", renderList);

  function renderList() {
    const q = searchInput.value.trim().toLowerCase();
    const items = OCCUPATIONS
      .filter((o) => activeSector === "All" || o.sector === activeSector)
      .filter((o) => !q || o.name.toLowerCase().includes(q) || o.sector.toLowerCase().includes(q) || o.tasks.toLowerCase().includes(q))
      .sort((a, b) => b.score - a.score);

    expList.innerHTML = "";
    if (!items.length) {
      expList.innerHTML = `<p class="muted" style="padding:30px;text-align:center">No roles match "${searchInput.value}". Try another term.</p>`;
      return;
    }
    items.forEach((o) => {
      const item = document.createElement("div");
      item.className = "exp-item";
      item.innerHTML = `
        <div class="exp-main">
          <div class="exp-top">
            <span class="exp-name">${o.name}</span>
            <span class="exp-sector">${o.sector}</span>
          </div>
          <div class="exp-track"><span class="exp-fill" data-score="${o.score}" style="background:${exposureColor(o.score)}"></span></div>
        </div>
        <div class="exp-score"><span class="val" style="color:${exposureColor(o.score)}">${o.score}</span><span class="max">/100</span></div>
        <div class="exp-detail">
          <div class="exp-detail-inner">
            <div>
              <p style="margin-bottom:12px"><strong style="color:var(--text-primary)">Core tasks:</strong> ${o.tasks}</p>
              <p style="margin-bottom:12px"><strong style="color:var(--text-primary)">Why this score:</strong> ${o.why}</p>
              <p><strong style="color:var(--text-primary)">Where it's heading:</strong> ${o.shift}</p>
              ${o.source ? `<div class="exp-source"><span class="src-badge">Source</span> ${o.sourceUrl ? `<a href="${o.sourceUrl}" target="_blank" rel="noopener">${o.source}</a>` : o.source}</div>` : ""}
            </div>
            <div class="exp-facts">
              <div class="exp-fact"><span class="k">Exposure</span><span class="v" style="color:${exposureColor(o.score)}">${o.score}/100</span></div>
              <div class="exp-fact"><span class="k">Sector</span><span class="v">${o.sector}</span></div>
              <div class="exp-fact"><span class="k">India workforce</span><span class="v">${o.workforce}</span></div>
              <div class="exp-fact"><span class="k">Reshape horizon</span><span class="v">${o.horizon}</span></div>
              ${o.factors ? `<div style="margin-top:8px"><div class="k" style="font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">Exposure drivers</div>
                <div class="driver-mini">
                  <div class="dm-row"><span class="dm-k">Routine</span><span class="dm-track"><span class="dm-fill" data-score="${o.factors.routine}"></span></span><span class="dm-v">${o.factors.routine}</span></div>
                  <div class="dm-row"><span class="dm-k">Digital</span><span class="dm-track"><span class="dm-fill" data-score="${o.factors.digital}"></span></span><span class="dm-v">${o.factors.digital}</span></div>
                  <div class="dm-row"><span class="dm-k">Language</span><span class="dm-track"><span class="dm-fill" data-score="${o.factors.language}"></span></span><span class="dm-v">${o.factors.language}</span></div>
                </div></div>` : ""}
            </div>
          </div>
        </div>`;
      item.addEventListener("click", () => {
        const wasOpen = item.classList.contains("open");
        expList.querySelectorAll(".exp-item.open").forEach((x) => x.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
      expList.appendChild(item);
    });
    requestAnimationFrame(fillBars);
  }

  /* ---------- Bar fill animation ---------- */
  function fillBars() {
    document.querySelectorAll(".exp-fill, .bc-fill, .dial-bar > span, .dm-fill").forEach((bar) => {
      const score = parseFloat(bar.dataset.score);
      const max = parseFloat(bar.dataset.max) || 100;
      const pct = Math.min(100, (score / max) * 100);
      bar.style.right = 100 - pct + "%";
    });
  }
  function repaintBars() {
    document.querySelectorAll(".exp-fill, .bc-fill, .dial-bar > span, .exp-score .val").forEach((bar) => {
      const score = parseFloat(bar.dataset.score);
      if (!isNaN(score)) {
        const c = exposureColor(score);
        if (bar.classList.contains("val")) bar.style.color = c;
        else bar.style.background = c;
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Init ---------- */
  renderList();
  // Kick off hero/sector bar fills once painted
  requestAnimationFrame(() => requestAnimationFrame(fillBars));
  setTimeout(fillBars, 300);
})();
