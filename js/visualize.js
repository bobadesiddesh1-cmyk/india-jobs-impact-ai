/* ==========================================================================
   visualize.js — Data Studio: one dataset, four formats
   Pure SVG/HTML/vanilla JS. Follows the project data-viz conventions:
   one axis, thin marks, legend always present, values shown (never colour
   alone), light/dark aware, hover tooltips on every mark.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
  syncThemeIcon();
  document.getElementById("themeToggle").addEventListener("click", () => {
    const cur = root.getAttribute("data-theme");
    const isDark = cur === "dark" || (!cur && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    syncThemeIcon();
    draw(currentView); // repaint with theme colours
  });
  function syncThemeIcon() {
    const cur = root.getAttribute("data-theme");
    const isDark = cur === "dark" || (!cur && matchMedia("(prefers-color-scheme: dark)").matches);
    const icon = document.getElementById("themeIcon");
    if (!icon) return;
    icon.innerHTML = isDark
      ? '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  }

  const stage = document.getElementById("stage");
  const tooltip = document.getElementById("tooltip");
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- Tooltip helpers ---------- */
  function showTip(html, evt) {
    tooltip.innerHTML = html;
    tooltip.classList.add("show");
    moveTip(evt);
  }
  function moveTip(evt) {
    tooltip.style.left = evt.clientX + "px";
    tooltip.style.top = evt.clientY + "px";
  }
  function hideTip() { tooltip.classList.remove("show"); }
  function tipFor(o) {
    return `<span class="tt-name">${o.name}</span>
      <div class="tt-row"><span class="k">AI exposure</span><span>${o.score}/100 · ${exposureBand(o.score)}</span></div>
      <div class="tt-row"><span class="k">5-yr outlook</span><span>${o.outlook}/100</span></div>
      <div class="tt-row"><span class="k">Workforce</span><span>${o.workforce}</span></div>
      <div class="tt-row"><span class="k">Sector</span><span>${o.sector}</span></div>`;
  }
  function bindTip(el, o) {
    el.addEventListener("mouseenter", (e) => showTip(tipFor(o), e));
    el.addEventListener("mousemove", moveTip);
    el.addEventListener("mouseleave", hideTip);
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  /* ==========================================================================
     VIEW 1 — BUBBLE (the big picture): exposure × outlook × workforce
     ========================================================================== */
  function drawBubble() {
    const W = 920, H = 540, pad = { l: 62, r: 26, t: 28, b: 54 };
    const plotW = W - pad.l - pad.r, plotH = H - pad.t - pad.b;
    const xOf = (v) => pad.l + (v / 100) * plotW;
    const yOf = (v) => pad.t + (1 - v / 100) * plotH;
    const maxR = Math.sqrt(Math.max(...OCCUPATIONS.map((o) => o.workersM)));
    const rOf = (m) => 6 + (Math.sqrt(m) / maxR) * 34;

    const svg = svgEl("svg", { class: "viz-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Bubble chart of exposure versus outlook" });

    // quadrant split
    const xSplit = 55, ySplit = 55;
    svg.appendChild(svgEl("line", { class: "viz-grid-line", x1: xOf(xSplit), y1: pad.t, x2: xOf(xSplit), y2: pad.t + plotH }));
    svg.appendChild(svgEl("line", { class: "viz-grid-line", x1: pad.l, y1: yOf(ySplit), x2: pad.l + plotW, y2: yOf(ySplit) }));

    // axes
    svg.appendChild(svgEl("line", { class: "viz-axis-line", x1: pad.l, y1: pad.t + plotH, x2: pad.l + plotW, y2: pad.t + plotH }));
    svg.appendChild(svgEl("line", { class: "viz-axis-line", x1: pad.l, y1: pad.t, x2: pad.l, y2: pad.t + plotH }));
    [0, 25, 50, 75, 100].forEach((t) => {
      const tx = txt(xOf(t), pad.t + plotH + 20, t, "viz-axis-label"); tx.setAttribute("text-anchor", "middle"); svg.appendChild(tx);
      const ty = txt(pad.l - 12, yOf(t) + 4, t, "viz-axis-label"); ty.setAttribute("text-anchor", "end"); svg.appendChild(ty);
    });
    const axX = txt(pad.l + plotW / 2, H - 10, "AI exposure today  →  (more of today's tasks automatable)", "viz-axis-title"); axX.setAttribute("text-anchor", "middle"); svg.appendChild(axX);
    const axY = txt(0, 0, "5-year demand outlook  →", "viz-axis-title");
    axY.setAttribute("text-anchor", "middle");
    axY.setAttribute("transform", `translate(16 ${pad.t + plotH / 2}) rotate(-90)`);
    svg.appendChild(axY);

    // quadrant labels
    const quad = [
      { x: xOf(27), y: yOf(92), t: "Safe & growing" },
      { x: xOf(83), y: yOf(92), t: "Transform to thrive" },
      { x: xOf(27), y: yOf(18), t: "Stable, slow" },
      { x: xOf(83), y: yOf(18), t: "Act now" }
    ];
    quad.forEach((q) => { const e = txt(q.x, q.y, q.t, "viz-quad-label"); e.setAttribute("text-anchor", "middle"); svg.appendChild(e); });

    // bubbles (draw large first so small sit on top)
    const sorted = [...OCCUPATIONS].sort((a, b) => b.workersM - a.workersM);
    sorted.forEach((o) => {
      const cx = xOf(o.score), cy = yOf(o.outlook), r = rOf(o.workersM);
      const g = svgEl("g", { class: "viz-bubble" });
      g.appendChild(svgEl("circle", { cx, cy, r, fill: exposureColor(o.score), "fill-opacity": 0.82 }));
      g.appendChild(svgEl("circle", { class: "viz-bubble-ring", cx, cy, r }));
      // direct-label the big workforces
      if (o.workersM >= 9) {
        const lbl = txt(cx, cy - r - 5, shortName(o.name), "viz-bubble-label");
        lbl.setAttribute("text-anchor", "middle");
        svg.appendChild(lbl);
      }
      bindTip(g, o);
      svg.appendChild(g);
    });

    stage.appendChild(svg);
    // grow-in animation
    requestAnimationFrame(() => {
      svg.querySelectorAll(".viz-bubble circle").forEach((c, i) => {
        const rr = c.getAttribute("r"); if (rr === null) return;
        c.style.transformOrigin = `${c.getAttribute("cx")}px ${c.getAttribute("cy")}px`;
        c.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 600, delay: i * 22, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
      });
    });
  }

  /* ==========================================================================
     VIEW 2 — RANKING bars
     ========================================================================== */
  function drawRank() {
    const wrap = document.createElement("div");
    wrap.className = "rank-list";
    [...OCCUPATIONS].sort((a, b) => b.score - a.score).forEach((o) => {
      const row = document.createElement("div");
      row.className = "rank-row";
      row.innerHTML = `
        <div class="rank-label" title="${o.name}">${o.name}</div>
        <div class="rank-track"><span class="rank-fill" data-score="${o.score}" style="background:${exposureColor(o.score)}"></span></div>
        <div class="rank-val" style="color:${exposureColor(o.score)}">${o.score}</div>`;
      bindTip(row, o);
      wrap.appendChild(row);
    });
    stage.appendChild(wrap);
    requestAnimationFrame(() => wrap.querySelectorAll(".rank-fill").forEach((b) => { b.style.right = 100 - parseFloat(b.dataset.score) + "%"; }));
  }

  /* ==========================================================================
     VIEW 3 — TREEMAP (squarified), sized by workforce, shaded by exposure
     ========================================================================== */
  function drawTreemap() {
    const wrap = document.createElement("div");
    wrap.className = "treemap";
    const width = stage.clientWidth || 900;
    const height = Math.max(440, Math.min(600, width * 0.62));
    wrap.style.height = height + "px";

    // By broad sector, sized by workforce (agriculture dominates — that's the point)
    const items = [...SECTOR_SUMMARY].sort((a, b) => b.workersM - a.workersM).map((s) => ({ value: s.workersM, s }));
    const cells = squarify(items, 0, 0, width, height);

    cells.forEach((c) => {
      const s = c.s;
      const el = document.createElement("div");
      el.className = "tm-cell";
      el.style.left = c.x + "px"; el.style.top = c.y + "px";
      el.style.width = c.w + "px"; el.style.height = c.h + "px";
      el.style.background = exposureColor(s.exposure);
      const small = c.w < 130 || c.h < 60;
      el.innerHTML = `
        <div class="tm-score">${s.exposure}</div>
        <div class="tm-name" style="${small ? "font-size:.82rem" : ""}">${s.sector}</div>
        ${c.h > 70 ? `<div class="tm-sub">${s.workers} workers · ${exposureBand(s.exposure)} exposure</div>` : ""}`;
      const tip = `<span class="tt-name">${s.sector}</span>
        <div class="tt-row"><span class="k">Avg exposure</span><span>${s.exposure}/100 · ${exposureBand(s.exposure)}</span></div>
        <div class="tt-row"><span class="k">Workforce</span><span>~${s.workers}</span></div>
        <div class="tt-row" style="margin-top:4px"><span>${s.note}</span></div>`;
      el.addEventListener("mouseenter", (e) => showTip(tip, e));
      el.addEventListener("mousemove", moveTip);
      el.addEventListener("mouseleave", hideTip);
      wrap.appendChild(el);
      el.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "scale(1)" }], { duration: 420, easing: "ease", fill: "backwards" });
    });
    stage.appendChild(wrap);
  }

  // Squarified treemap (Bruls, Huizing, van Wijk)
  function squarify(items, x, y, w, h) {
    const total = items.reduce((s, i) => s + i.value, 0);
    const scale = (w * h) / total;
    let remaining = items.map((i) => ({ ...i, area: i.value * scale }));
    const result = [];
    let rect = { x, y, w, h };

    const worst = (row, len) => {
      const s = row.reduce((a, b) => a + b.area, 0);
      const mx = Math.max(...row.map((r) => r.area));
      const mn = Math.min(...row.map((r) => r.area));
      return Math.max((len * len * mx) / (s * s), (s * s) / (len * len * mn));
    };
    const layout = (row, rect, horiz) => {
      const s = row.reduce((a, b) => a + b.area, 0);
      if (horiz) {
        const rowH = s / rect.w; let cx = rect.x;
        row.forEach((r) => { const cw = r.area / rowH; result.push({ ...r, x: cx, y: rect.y, w: cw, h: rowH }); cx += cw; });
        rect.y += rowH; rect.h -= rowH;
      } else {
        const rowW = s / rect.h; let cy = rect.y;
        row.forEach((r) => { const ch = r.area / rowW; result.push({ ...r, x: rect.x, y: cy, w: rowW, h: ch }); cy += ch; });
        rect.x += rowW; rect.w -= rowW;
      }
    };

    while (remaining.length) {
      const horiz = rect.w >= rect.h;
      const len = horiz ? rect.w : rect.h;
      let row = [];
      let i = 0;
      while (i < remaining.length) {
        const cand = row.concat([remaining[i]]);
        if (row.length === 0 || worst(cand, len) <= worst(row, len)) { row = cand; i++; }
        else break;
      }
      layout(row, rect, horiz);
      remaining = remaining.slice(row.length);
      if (rect.w < 0.5 || rect.h < 0.5) break;
    }
    return result;
  }

  /* ==========================================================================
     VIEW 4 — HEATMAP: occupation × three drivers (+ score)
     ========================================================================== */
  function drawHeatmap() {
    const wrap = document.createElement("div");
    wrap.className = "heat";
    const grid = document.createElement("div");
    grid.className = "heat-grid";

    grid.appendChild(head("Occupation", "left"));
    grid.appendChild(head("Routineness"));
    grid.appendChild(head("Digital"));
    grid.appendChild(head("Language"));
    grid.appendChild(head("Score"));

    [...OCCUPATIONS].sort((a, b) => b.score - a.score).forEach((o) => {
      const lbl = document.createElement("div");
      lbl.className = "heat-rowlabel"; lbl.title = o.name; lbl.textContent = o.name;
      grid.appendChild(lbl);
      [["routine", o.factors.routine], ["digital", o.factors.digital], ["language", o.factors.language]].forEach(([k, v]) => {
        const c = document.createElement("div");
        c.className = "heat-cell";
        c.style.background = heatColor(v);
        c.textContent = v;
        c.addEventListener("mouseenter", (e) => showTip(`<span class="tt-name">${o.name}</span><div class="tt-row"><span class="k">${driverName(k)}</span><span>${v}/100</span></div>`, e));
        c.addEventListener("mousemove", moveTip);
        c.addEventListener("mouseleave", hideTip);
        grid.appendChild(c);
      });
      const sc = document.createElement("div");
      sc.className = "heat-cell score-cell";
      sc.innerHTML = `<span style="color:${exposureColor(o.score)}">${o.score}</span>`;
      bindTip(sc, o);
      grid.appendChild(sc);
    });
    wrap.appendChild(grid);

    // legend footnote for the heat scale
    const foot = document.createElement("div");
    foot.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:16px;font-size:.8rem;color:var(--text-muted)";
    foot.innerHTML = `<span>Low</span>
      <span style="display:inline-block;width:150px;height:10px;border-radius:6px;background:linear-gradient(90deg,${heatColor(10)},${heatColor(45)},${heatColor(70)},${heatColor(95)})"></span>
      <span>High</span><span style="margin-left:10px">— darker = the driver contributes more to AI exposure</span>`;
    wrap.appendChild(foot);

    stage.appendChild(wrap);
    function head(t, cls) { const d = document.createElement("div"); d.className = "heat-head" + (cls ? " " + cls : ""); d.textContent = t; return d; }
  }

  function driverName(k) { return k === "routine" ? "Routineness" : k === "digital" ? "Digital-native" : "Language & analysis"; }
  // single-hue sequential ramp (blue) for the driver magnitude
  function heatColor(v) {
    // interpolate light→dark blue by value 0..100
    const stops = [
      [0, [205, 226, 251]], [25, [134, 182, 239]], [50, [57, 135, 229]], [75, [28, 92, 171]], [100, [16, 66, 129]]
    ];
    let a = stops[0], b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) { if (v >= stops[i][0] && v <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; } }
    const t = (v - a[0]) / (b[0] - a[0] || 1);
    const c = a[1].map((ch, i) => Math.round(ch + (b[1][i] - ch) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  /* ---------- shared small helpers ---------- */
  function txt(x, y, s, cls) { const t = svgEl("text", { x, y, class: cls }); t.textContent = s; return t; }
  function shortName(n) {
    const map = {
      "Farmers & Agricultural Workers": "Farmers",
      "Factory & Production Workers": "Factory",
      "Textile & Garment Workers": "Textile",
      "Construction & Skilled Labour": "Construction",
      "Drivers, Delivery & Gig Workers": "Drivers & Gig",
      "Salon, Care & Hospitality Staff": "Care & Salon",
      "Domestic & Cleaning Workers": "Domestic",
      "Electricians & Field Technicians": "Electricians",
      "School Teachers (K-12)": "Teachers",
      "Security Guards": "Security",
      "Managers & Operations Leads": "Managers",
      "Cashiers & Ticket Clerks": "Cashiers",
      "Insurance & Real-estate Agents": "Agents",
      "Data Entry & Back-Office Clerks": "Data Entry",
      "Nurses & Allied Health Workers": "Nurses",
      "Doctors & Physicians": "Doctors"
    };
    return map[n] || n.split("&")[0].split("(")[0].trim();
  }

  /* ---------- View config: title, sub, legend, insights ---------- */
  const VIEWS = {
    bubble: {
      title: "The big picture",
      sub: "Every role placed by how exposed it is today (→) and how its demand looks over five years (↑). Bubble size = India workforce.",
      legend: () => expLegend() + `<span class="li"><span class="dot" style="width:8px;height:8px;background:var(--text-muted)"></span><span class="dot" style="width:15px;height:15px;background:var(--text-muted)"></span> workforce</span>`,
      draw: drawBubble,
      insights: [
        { i: "⚠️", h: "The 'Act now' corner", p: "Data entry, BPO support, bookkeeping and tele-sales sit high-exposure with softening demand. Millions of jobs — the clearest reskilling priority." },
        { i: "🛡️", h: "The safe & growing zone", p: "Nurses, teachers, electricians and care workers combine low exposure with strong outlook. India's physical majority is resilient." },
        { i: "🔄", h: "Transform to thrive", p: "Junior developers and analysts are exposed but sit in growing fields — the payoff is moving from producing to directing AI." }
      ]
    },
    rank: {
      title: "Exposure ranking",
      sub: "The straight answer to 'who's most exposed?' — all 16 roles ordered by AI-exposure score.",
      legend: expLegend,
      draw: drawRank,
      insights: [
        { i: "📉", h: "Top of the list is digital & routine", p: "The five most exposed roles are all screen-based and repetitive — the exact profile current AI automates first." },
        { i: "📊", h: "A wide spread", p: "Scores run from 89 down to 15. Exposure isn't all-or-nothing — it's a spectrum every worker sits somewhere on." },
        { i: "🧭", h: "Your title isn't your destiny", p: "Two people with the same job title differ by task mix. Use the ranking as a prompt, not a verdict." }
      ]
    },
    treemap: {
      title: "Sized by people affected",
      sub: "Each rectangle is a broad sector, sized by India's workforce in it (PLFS/NASSCOM/IBEF) and shaded by average exposure. It reframes risk by human scale.",
      legend: expLegend,
      draw: drawTreemap,
      insights: [
        { i: "🌾", h: "Agriculture dwarfs everything", p: "At ~46% of the workforce (PLFS), farming is India's largest employer by far — and among the least exposed. Most Indians work far from AI's reach." },
        { i: "🏗️", h: "The big blocks are low-exposure", p: "Agriculture, construction, manufacturing and personal services dominate by headcount and sit low on exposure. India's physical majority is insulated." },
        { i: "⚖️", h: "Scale changes the story", p: "Ranking says 'clerical work is most exposed'. Sizing by people says 'but vastly more Indians work in resilient physical roles'. Both are true." }
      ]
    },
    heatmap: {
      title: "What creates the score",
      sub: "Each role's exposure is built from three drivers — routineness, how digital it is, and its language/analysis load. Darker = stronger contribution.",
      legend: () => `<span class="li">Driver strength: <span style="display:inline-block;width:90px;height:10px;border-radius:6px;margin-left:6px;background:linear-gradient(90deg,#cde2fb,#1c5cab)"></span></span>`,
      draw: drawHeatmap,
      insights: [
        { i: "🔁", h: "Routineness drives the top", p: "The most exposed roles score highest on routineness — predictable, rule-based work is what automation handles best." },
        { i: "💻", h: "Digital is necessary, not sufficient", p: "A job must be digital to be exposed — but digital-and-creative roles (design, marketing) still keep a human edge." },
        { i: "🗣️", h: "Language load is the new axis", p: "The generative-AI era added text, code and images as an automation surface — roles heavy in these moved up fast." }
      ]
    }
  };

  function expLegend() {
    return `<span class="li"><span class="sw" style="background:var(--exp-low)"></span>Low</span>
      <span class="li"><span class="sw" style="background:var(--exp-mid)"></span>Moderate</span>
      <span class="li"><span class="sw" style="background:var(--exp-high)"></span>High</span>
      <span class="li"><span class="sw" style="background:var(--exp-critical)"></span>Very high</span>`;
  }

  /* ---------- Switcher ---------- */
  let currentView = "bubble";
  function draw(view) {
    currentView = view;
    const cfg = VIEWS[view];
    document.getElementById("viewTitle").textContent = cfg.title;
    document.getElementById("viewSub").textContent = cfg.sub;
    document.getElementById("legendInline").innerHTML = typeof cfg.legend === "function" ? cfg.legend() : cfg.legend;
    stage.innerHTML = "";
    hideTip();
    cfg.draw();
    // insight cards
    const cards = document.getElementById("insightCards");
    cards.innerHTML = "";
    cfg.insights.forEach((c) => {
      const el = document.createElement("div");
      el.className = "card";
      el.innerHTML = `<div class="icon">${c.i}</div><h3 style="font-size:1.05rem">${c.h}</h3><p style="font-size:.92rem">${c.p}</p>`;
      cards.appendChild(el);
    });
  }

  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      draw(btn.dataset.view);
      window.scrollTo({ top: document.querySelector(".stage-card").offsetTop - 90, behavior: "smooth" });
    });
  });

  // re-render treemap on resize (pixel-based layout)
  let rz;
  window.addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (currentView === "treemap" || currentView === "bubble") draw(currentView); }, 200);
  });

  draw("bubble");
})();
