(function () {
  var THEME_STORAGE_KEY = "terminal.theme";

  function isDarkTheme() {
    return document.documentElement.dataset.theme === "dark";
  }

  function applyTheme(dark) {
    if (dark) {
      document.documentElement.dataset.theme = "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch (e) {}
  }

  function syncThemeToggle(button) {
    if (!button) return;
    var dark = isDarkTheme();
    button.setAttribute("aria-pressed", dark ? "true" : "false");
  }

  var themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle) {
    syncThemeToggle(themeToggle);
    themeToggle.addEventListener("click", function () {
      applyTheme(!isDarkTheme());
      syncThemeToggle(themeToggle);
    });
  }

  const tabList = document.querySelector(".achievement-tabs");
  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    const descriptions = document.querySelector(".descriptions input");

    function selectTab(selected) {
      tabs.forEach((tab, index) => {
        const active = tab === selected;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[index].hidden = !active;
      });
    }

    tabs.forEach((tab, index) => {
      panels[index].setAttribute("role", "tabpanel");
      panels[index].setAttribute("aria-labelledby", tab.id);
      tab.addEventListener("click", () => selectTab(tab));
    });
    tabList.addEventListener("keydown", event => {
      const index = tabs.indexOf(event.target);
      const positions = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      const next = tabs[positions[event.key]];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });

    function syncDescriptions() {
      tabList.parentElement.querySelectorAll("details").forEach(role => {
        role.open = descriptions.checked;
      });
    }

    descriptions.addEventListener("change", syncDescriptions);
    syncDescriptions();
    selectTab(tabs[0]);
    tabList.hidden = false;
  }

  var config = window.SITE_CONFIG || {};

  var cvLinks = document.querySelectorAll("[data-cv-link]");
  cvLinks.forEach(function (link) {
    if (!config.cvUrl) {
      link.setAttribute("aria-disabled", "true");
      link.classList.add("muted");
      link.removeAttribute("href");
      return;
    }
    link.setAttribute("href", config.cvUrl);
  });

  var ownerNodes = document.querySelectorAll("[data-owner-name]");
  ownerNodes.forEach(function (node) {
    if (config.ownerName) {
      node.textContent = config.ownerName;
    }
  });

  var roleNodes = document.querySelectorAll("[data-role]");
  roleNodes.forEach(function (node) {
    if (config.role) {
      node.textContent = config.role;
    }
  });

  if (config.blogUrl) {
    document.querySelectorAll("[data-blog-link]").forEach(function (link) {
      link.href = config.blogUrl;
    });
  }

  var socialList = document.querySelector("[data-social-links]");
  if (socialList && Array.isArray(config.socialLinks)) {
    socialList.innerHTML = "";
    config.socialLinks.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "social-item";
      var a = document.createElement("a");
      a.className = "social-link";
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";

      a.textContent = item.label;
      li.appendChild(a);
      socialList.appendChild(li);
    });
  }

  function parseYm(ymText) {
    if (ymText === "present") {
      var now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1 };
    }
    var parts = ymText.split("-");
    return { year: Number(parts[0]), month: Number(parts[1]) };
  }

  function monthIndex(ym) {
    return ym.year * 12 + (ym.month - 1);
  }

  const timeline = document.querySelector("[data-timeline]");
  if (timeline) {
    const axis = timeline.querySelector(".timeline-axis");
    const rows = Array.from(timeline.querySelectorAll(".timeline-row"));
    const start = Math.min(...rows.map(row => monthIndex(parseYm(row.dataset.start))));
    const end = monthIndex(parseYm("present")) + 1;
    const duration = end - start;

    function selectRow(selected) {
      rows.forEach(row => {
        const active = row === selected;
        row.setAttribute("aria-pressed", String(active));
        document.getElementById(row.getAttribute("aria-controls")).hidden = !active;
      });
    }

    function drawTimeline() {
      const width = axis.clientWidth;
      if (!width) return;
      const columns = Math.max(1, Math.floor(width / (width < 380 ? 9 : 10)));
      const startYear = Math.floor(start / 12);
      const step = Math.max(3, Math.ceil(duration / 12 / Math.max(1, Math.floor(width / 85))));
      axis.replaceChildren();

      function tick(text, month) {
        const label = document.createElement("span");
        label.textContent = text;
        label.style.left = (month - start) / duration * 100 + "%";
        axis.append(label);
      }

      tick(startYear, start);
      for (let year = startYear + step; year * 12 < end; year += step) {
        if ((end - year * 12) / duration * width >= 46) tick(year, year * 12);
      }
      tick("Now", end);

      // Round both boundaries to the same grid, including the last month of each role.
      const column = month => Math.round((month - start) / duration * columns);
      rows.forEach(row => {
        const first = Math.min(columns - 1, column(monthIndex(parseYm(row.dataset.start))));
        const last = Math.max(first + 1, column(monthIndex(parseYm(row.dataset.end)) + 1));
        const symbol = row.classList.contains("mentoring") ? "=" : "#";
        const track = row.querySelector(".timeline-track");
        const active = document.createElement("b");
        active.textContent = symbol.repeat(last - first);
        track.style.letterSpacing = "calc(" + width / columns + "px - 1ch)";
        track.replaceChildren(".".repeat(first), active, ".".repeat(columns - last));
      });
    }

    rows.forEach(row => row.addEventListener("click", () => selectRow(row)));
    selectRow(rows[0]);
    new ResizeObserver(drawTimeline).observe(axis);
  }

  const balance = document.querySelector("[data-balance-chart]");
  if (!balance) return;

  const includeProjects = balance.querySelector("[data-projects-toggle]");

  function characterCount(main) {
    return main.textContent.replace(/\s+/g, " ").trim().length;
  }

  async function readPage(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error("Page unavailable");
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    const main = doc.querySelector("main");
    main.querySelectorAll("script, style, noscript").forEach(node => node.remove());
    return main;
  }

  function showBalance(counts) {
    const life = includeProjects.checked ? counts.life : counts.lifeWithoutProjects;
    const total = counts.work + life;
    const workShare = counts.work / total * 100;
    balance.style.setProperty("--split", workShare + "%");
    balance.querySelector("[data-total]").textContent = total.toLocaleString("en");
    for (const [page, count] of Object.entries({ work: counts.work, life })) {
      balance.querySelector('[data-share="' + page + '"]').textContent =
        (count / total * 100).toFixed(1) + "%";
      balance.querySelector('[data-count="' + page + '"]').textContent =
        count.toLocaleString("en") + " characters";
    }
  }

  async function loadBalance() {
    let counts;
    try {
      const [work, life, projects] = await Promise.all([
        readPage("/work/"), readPage("/life/"), readPage("/projects/")
      ]);
      const lifeWithoutProjects = characterCount(life);
      counts = {
        work: characterCount(work),
        lifeWithoutProjects,
        life: lifeWithoutProjects + 1 + characterCount(projects)
      };
    } catch {
      counts = config.balanceCharCounts;
      balance.querySelector("[data-balance-fallback]").hidden = false;
    }
    showBalance(counts);
    includeProjects.disabled = !counts.lifeWithoutProjects;
    includeProjects.addEventListener("change", () => showBalance(counts));
  }

  loadBalance();
})();
