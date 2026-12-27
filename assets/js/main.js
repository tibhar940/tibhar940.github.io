(function () {
  var THEME_STORAGE_KEY = "theme";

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

  var achievementsCarousel = document.querySelector("[data-achievements-carousel]");
  if (achievementsCarousel) {
    var track = achievementsCarousel.querySelector("[data-carousel-track]");
    var carouselViewport = achievementsCarousel.querySelector(".carousel-viewport");
    var slides = achievementsCarousel.querySelectorAll("[data-carousel-slide]");
    var prevBtn = achievementsCarousel.querySelector("[data-carousel-prev]");
    var nextBtn = achievementsCarousel.querySelector("[data-carousel-next]");
    var dotButtons = achievementsCarousel.querySelectorAll("[data-carousel-dot]");
    var liveRegion = achievementsCarousel.querySelector("[data-carousel-live]");
    var total = slides.length;
    var index = 0;

    function slideTitle(slideEl) {
      var heading = slideEl.querySelector("h3");
      return heading ? heading.textContent.trim() : "Slide";
    }

    function go(to) {
      index = ((to % total) + total) % total;
      if (track) {
        track.style.transform = "translateX(-" + index * 100 + "%)";
      }
      if (carouselViewport) {
        carouselViewport.scrollTop = 0;
      }
      slides.forEach(function (slideEl, i) {
        var hidden = i !== index;
        slideEl.inert = hidden;
        slideEl.setAttribute("aria-hidden", hidden ? "true" : "false");
        slideEl.setAttribute(
          "aria-label",
          slideTitle(slideEl) + ", slide " + (i + 1) + " of " + total
        );
      });
      dotButtons.forEach(function (dot) {
        var dotIdx = Number(dot.getAttribute("data-carousel-index"));
        var on = dotIdx === index;
        dot.setAttribute("aria-selected", on ? "true" : "false");
        if (on) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
      if (liveRegion) {
        liveRegion.textContent =
          "Slide " + (index + 1) + " of " + total + ": " + slideTitle(slides[index]);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        go(index - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        go(index + 1);
      });
    }
    dotButtons.forEach(function (dot) {
      dot.addEventListener("click", function () {
        go(Number(dot.getAttribute("data-carousel-index")));
      });
    });
    achievementsCarousel.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(index + 1);
      }
    });
    go(0);
  }

  var config = window.SITE_CONFIG || {};

  var yearNode = document.querySelector("[data-current-year]");
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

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
      const surname = node.querySelector("em");
      const split = config.ownerName.lastIndexOf(" ");
      if (surname && split > 0) {
        surname.textContent = config.ownerName.slice(split + 1);
        node.replaceChildren(config.ownerName.slice(0, split + 1), surname);
      } else {
        node.textContent = config.ownerName;
      }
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

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  var gantt = document.querySelector("[data-gantt]");
  if (gantt) {
    var start = parseYm(gantt.getAttribute("data-range-start"));
    var end = parseYm(gantt.getAttribute("data-range-end"));
    var startIdx = monthIndex(start);
    var endIdx = monthIndex(end);
    var total = Math.max(1, endIdx - startIdx + 1);

    var bars = gantt.querySelectorAll(".gantt-bar");
    bars.forEach(function (bar) {
      var barStart = parseYm(bar.getAttribute("data-start"));
      var barEnd = parseYm(bar.getAttribute("data-end"));
      var barStartIdx = Math.max(startIdx, monthIndex(barStart));
      var barEndIdx = Math.min(endIdx, monthIndex(barEnd));
      var leftPct = ((barStartIdx - startIdx) / total) * 100;
      var widthPct = ((barEndIdx - barStartIdx + 1) / total) * 100;
      bar.style.left = leftPct + "%";
      bar.style.width = Math.max(widthPct, 1.6) + "%";
    });

    var axis = gantt.querySelector("[data-gantt-axis]");
    if (axis) {
      axis.innerHTML = "";
      var yearStart = start.year;
      var yearEnd = end.year;
      for (var year = yearStart; year <= yearEnd; year++) {
        if (year !== yearStart && year !== yearEnd && (year % 2 !== 0 || yearEnd - year < 2)) {
          continue;
        }
        var label = document.createElement("span");
        label.className = "gantt-year";
        label.textContent = String(year);
        var leftPct;
        if (year === yearStart) {
          leftPct = 0;
          label.classList.add("gantt-year--start");
        } else if (year === yearEnd) {
          leftPct = 100;
          label.classList.add("gantt-year--end");
        } else {
          var idx = monthIndex({ year: year, month: 1 });
          leftPct = ((idx - startIdx) / total) * 100;
        }
        label.style.left = clamp(leftPct, 0, 100) + "%";
        axis.appendChild(label);
      }
    }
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
      // Count only the gallery section, excluding the repeated navigation and footer.
      counts = {
        work: characterCount(work),
        lifeWithoutProjects,
        life: lifeWithoutProjects + 1 + characterCount(projects.querySelector("#projects"))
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
