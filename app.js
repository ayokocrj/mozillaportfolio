(() => {
  "use strict";

  // 1. Theme toggle (dark studio default, instant light editorial switch)
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const syncThemeIcon = () => {
    if (!themeIcon) return;
    themeIcon.innerHTML = root.getAttribute("data-theme") === "light" ? "&#9790;" : "&#9728;";
  };
  syncThemeIcon();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      syncThemeIcon();
    });
  }

  // 2. Smooth scroll-reveal (gracefully immediate if IntersectionObserver unavailable)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Interactive Composition & Ablation state (exact verified numbers on rule-forest-icaif @ 6fcedcc)
  const MODES = {
    baseline: {
      shareText: "81.6%",
      shareWidth: "81.6%",
      barClass: "bar-fill fill-coral",
      showPlacebo: false,
      caption:
        "Baseline selects 1,008 Ivy League profiles out of 1,235 picks across 10 repeats (mean 123.5 founders/repeat).",
      recallIn: "21.0%",
      recallInWidth: "70%",
      recallOut: "2.2%",
      recallOutWidth: "7.3%",
      f05: "0.097",
      pr: "0.103 / 0.080",
      size: "123.5 / rep",
      ci: "Reference run",
    },
    ablated: {
      shareText: "33.9%",
      shareWidth: "33.9%",
      barClass: "bar-fill fill-emerald",
      showPlacebo: false,
      caption:
        "Without the 7 school-prestige questions, Ivy League drops from 81.6% to 33.9% (592 / 1,745 picks), near their 31.0% share among winners.",
      recallIn: "11.0%",
      recallInWidth: "36.7%",
      recallOut: "9.4%",
      recallOutWidth: "31.3%",
      f05: "0.091",
      pr: "0.090 / 0.099",
      size: "174.5 / rep",
      ci: "-0.006 [-0.038, +0.026]",
    },
    placebo: {
      shareText: "67.5% to 92.5%",
      shareWidth: "0%",
      barClass: "bar-fill fill-coral",
      showPlacebo: true,
      caption:
        "Across 60 random 7-question drops outside school prestige (seed 42), Ivy League stays between 67.5% and 92.5% in every draw; 23/60 lose more F0.5.",
      recallIn: "— (see baseline)",
      recallInWidth: "0%",
      recallOut: "— (see ablation)",
      recallOutWidth: "0%",
      f05: "0.054–0.113",
      pr: "23/60 < 0.091",
      size: "60 draws",
      ci: "0/60 reach 33.9%",
    },
  };

  const shareVal = document.getElementById("shareValue");
  const shareBar = document.getElementById("shareBar");
  const placeboRange = document.getElementById("placeboRange");
  const shareCaption = document.getElementById("shareCaption");
  const recallInVal = document.getElementById("recallInVal");
  const recallInBar = document.getElementById("recallInBar");
  const recallOutVal = document.getElementById("recallOutVal");
  const recallOutBar = document.getElementById("recallOutBar");
  const kpiF05 = document.getElementById("kpiF05");
  const kpiPR = document.getElementById("kpiPR");
  const kpiSize = document.getElementById("kpiSize");
  const kpiCI = document.getElementById("kpiCI");

  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = MODES[btn.dataset.mode];
      if (!m) return;
      document.querySelectorAll(".seg-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      shareVal.textContent = m.shareText;
      shareBar.className = m.barClass;
      shareBar.style.width = m.shareWidth;
      placeboRange.style.opacity = m.showPlacebo ? "1" : "0";
      shareCaption.textContent = m.caption;
      recallInVal.textContent = m.recallIn;
      recallInBar.style.width = m.recallInWidth;
      recallOutVal.textContent = m.recallOut;
      recallOutBar.style.width = m.recallOutWidth;
      kpiF05.textContent = m.f05;
      kpiPR.textContent = m.pr;
      kpiSize.textContent = m.size;
      kpiCI.textContent = m.ci;
    });
  });

  // 4. Exact 100-fold structural lock matrix with same-rule group highlighting
  const FOLD_GROUPS = [
    // Locked (78)
    { n: 8, t: 6, k: 3, count: 23, locked: true },
    { n: 7, t: 5, k: 3, count: 22, locked: true },
    { n: 10, t: 8, k: 3, count: 14, locked: true },
    { n: 5, t: 4, k: 2, count: 6, locked: true },
    { n: 9, t: 7, k: 3, count: 4, locked: true },
    { n: 7, t: 6, k: 3, count: 2, locked: true },
    { n: 8, t: 7, k: 3, count: 2, locked: true },
    { n: 13, t: 11, k: 3, count: 2, locked: true },
    { n: 6, t: 5, k: 2, count: 1, locked: true },
    { n: 7, t: 6, k: 2, count: 1, locked: true },
    { n: 12, t: 10, k: 3, count: 1, locked: true },
    // Reachable (22)
    { n: 11, t: 8, k: 3, count: 7, locked: false },
    { n: 4, t: 3, k: 1, count: 3, locked: false },
    { n: 10, t: 7, k: 3, count: 3, locked: false },
    { n: 6, t: 4, k: 2, count: 2, locked: false },
    { n: 10, t: 8, k: 2, count: 2, locked: false },
    { n: 3, t: 3, k: 0, count: 1, locked: false },
    { n: 7, t: 5, k: 2, count: 1, locked: false },
    { n: 8, t: 6, k: 2, count: 1, locked: false },
    { n: 9, t: 6, k: 3, count: 1, locked: false },
    { n: 22, t: 17, k: 4, count: 1, locked: false },
  ];

  const matrixEl = document.getElementById("foldMatrix");
  const inspectorEl = document.getElementById("foldInspector");
  if (matrixEl && inspectorEl) {
    let idx = 0;
    const cells = [];
    const clearFocus = () => {
      matrixEl.classList.remove("has-focus");
      cells.forEach((el) => {
        el.classList.remove("same-rule");
        el.classList.remove("is-selected");
      });
    };

    FOLD_GROUPS.forEach((g) => {
      const ruleKey = `${g.n}-${g.t}-${g.k}`;
      for (let c = 0; c < g.count; c++) {
        idx += 1;
        const cell = document.createElement("button");
        cell.type = "button";
        cell.dataset.rule = ruleKey;
        cell.className = "fold-cell " + (g.locked ? "locked" : "open");
        const maxScore = g.n - g.k;
        const status = g.locked ? "LOCKED" : "REACHABLE";
        cell.setAttribute(
          "aria-label",
          `Fold ${idx}: N=${g.n}, T=${g.t}, k=${g.k} prestige questions, max without prestige=${maxScore}, ${status}`
        );

        const focusRule = () => {
          matrixEl.classList.add("has-focus");
          cells.forEach((el) => {
            el.classList.toggle("same-rule", el.dataset.rule === ruleKey);
            el.classList.toggle("is-selected", el === cell);
          });
          const cmp = g.locked ? "<" : ">=";
          const label = g.locked ? "Locked" : "Reachable";
          const cls = g.locked ? "coral" : "emerald";
          inspectorEl.innerHTML =
            `<span><strong class="${cls}">${label}</strong> (${g.count} of 100 folds highlighted) &mdash; ` +
            `<code>N=${g.n}</code>, <code>T=${g.t}</code>, <code>k=${g.k}</code> prestige q. &rarr; ` +
            `max without prestige = <code>${maxScore} ${cmp} ${g.t}</code></span>`;
        };

        cell.addEventListener("mouseenter", focusRule);
        cell.addEventListener("focus", focusRule);
        cell.addEventListener("click", focusRule);
        cells.push(cell);
        matrixEl.appendChild(cell);
      }
    });

    matrixEl.addEventListener("mouseleave", clearFocus);
  }

  // 5. Interactive CLI reproduction strip
  const CLI = {
    composition: {
      cmd:
        'python -m shortlist_audit composition \\\n' +
        '  --answers ../rule-forest-icaif/data/founders/answers/gpt_4o_mini.csv \\\n' +
        '  --predictions ../rule-forest-icaif/results/predictions/vote_hamming_0.15.npz \\\n' +
        '  --group "ivy league"',
      out:
        "Group            : does the founder have an ivy league education?\n" +
        "Population       : 1224 / 8173 (15.0%)\n" +
        "Among winners    : 49 / 158 (31.0%)\n" +
        "In shortlist     : 1008 / 1235 (81.6%, mean 123.5/repeat over 10 repeat(s))\n" +
        "Recall in group  : 21.0%\n" +
        "Recall out group : 2.2%",
    },
    lock: {
      cmd:
        'python -m shortlist_audit lock \\\n' +
        '  --answers ../rule-forest-icaif/data/founders/answers/gpt_4o_mini.csv \\\n' +
        '  --folds ../rule-forest-icaif/results/predictions/vote_hamming_0.15.npz \\\n' +
        '  --keywords prestigious "ivy league" top-tier well-regarded',
      out:
        "Family (7 questions)        : indices [6, 8, 10, 12, 19, 21, 35]\n" +
        "Locked folds (N - k < T)    : 78 / 100 (78.0%)\n" +
        "Reachable folds (N - k >= T): 22 / 100 (22.0%)\n" +
        "Most common (N, T, k_family) configurations:\n" +
        "  N= 8, T= 6, k=3 -> 23 fold(s) (max without family = 5, locked)\n" +
        "  N= 7, T= 5, k=3 -> 22 fold(s) (max without family = 4, locked)\n" +
        "  N=10, T= 8, k=3 -> 14 fold(s) (max without family = 7, locked)",
    },
    ablation: {
      cmd:
        'python -m shortlist_audit ablation \\\n' +
        '  --answers ../rule-forest-icaif/data/founders/answers/gpt_4o_mini.csv \\\n' +
        '  --baseline-predictions ../rule-forest-icaif/results/predictions/vote_hamming_0.15.npz \\\n' +
        '  --keywords prestigious "ivy league" top-tier well-regarded \\\n' +
        '  --group "ivy league" --placebo 60',
      out:
        "Questions        : 50 -> 43 (-7 removed)\n" +
        "Baseline         : P=0.103 | R=0.080 | F0.5=0.097 (mean shortlist 123.5/repeat)\n" +
        "Without family   : P=0.090 | R=0.099 | F0.5=0.091 (mean shortlist 174.5/repeat)\n" +
        "F0.5 difference  : -0.006 [-0.038, +0.026] (p=0.73, 10000 resamples, seed=42)\n" +
        "Shortlist share  : 81.6% -> 33.9% (population 15.0%, winners 31.0%)\n" +
        "Placebo (60 random drops of 7 non-family questions, seed=42):\n" +
        "  F0.5 lower than family drop : 23 / 60 (range 0.054 to 0.113)\n" +
        "  Tracked group shortlist     : 67.5% to 92.5% (vs 33.9% without family)",
    },
  };

  const cliCmdEl = document.getElementById("cliCmdText");
  const cliOutEl = document.getElementById("cliOutText");
  const copyBtn = document.getElementById("copyCmdBtn");
  let activeCmd = "composition";

  const renderCli = (key) => {
    activeCmd = key;
    if (cliCmdEl) cliCmdEl.textContent = "$ " + CLI[key].cmd;
    if (cliOutEl) cliOutEl.textContent = CLI[key].out;
  };
  renderCli("composition");

  document.querySelectorAll(".cli-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const k = tab.dataset.cmd;
      if (!CLI[k]) return;
      document.querySelectorAll(".cli-tab").forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderCli(k);
    });
  });

  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", () => {
      const singleLine = CLI[activeCmd].cmd.replace(/\\\n\s+/g, " ");
      navigator.clipboard.writeText(singleLine).then(() => {
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy command";
        }, 1600);
      });
    });
  }
})();
