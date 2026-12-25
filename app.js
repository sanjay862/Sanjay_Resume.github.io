(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === "className") {
          node.className = value;
        } else if (key === "dataset") {
          for (const [dKey, dVal] of Object.entries(value)) {
            node.dataset[dKey] = dVal;
          }
        } else if (key === "text") {
          node.textContent = value;
        } else if (key === "download" && value === true) {
          node.setAttribute("download", "");
        } else {
          node.setAttribute(key, String(value));
        }
      }
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(
        typeof child === "string" || typeof child === "number"
          ? document.createTextNode(String(child))
          : child
      );
    }
    return node;
  }

  function parseYearMonth(ymStr) {
    const parts = String(ymStr).split("-");
    const year = Number(parts[0]);
    const month = Number(parts[1] || 1);
    return year * 12 + (month - 1);
  }

  function formatYearMonth(ymStr) {
    if (!ymStr) return "Present";
    const [year, month] = ymStr.split("-");
    const monthIndex = Number(month) - 1;
    const monthName = MONTHS[monthIndex] || "";
    return monthName ? `${monthName} ${year}` : year;
  }

  function calculateTotalExperience(items, referenceDate = new Date()) {
    if (!Array.isArray(items) || items.length === 0) return "0 months";

    const currentMonthIdx =
      referenceDate.getFullYear() * 12 + referenceDate.getMonth();

    const intervals = items
      .map((item) => {
        const startIdx = parseYearMonth(item.start);
        const rawEnd = item.end ? parseYearMonth(item.end) : currentMonthIdx;
        const endIdx = rawEnd <= startIdx ? startIdx + 1 : rawEnd;
        return [startIdx, endIdx];
      })
      .sort((a, b) => a[0] - b[0]);

    const merged = [];
    for (const interval of intervals) {
      if (merged.length === 0 || interval[0] > merged[merged.length - 1][1]) {
        merged.push([interval[0], interval[1]]);
      } else {
        merged[merged.length - 1][1] = Math.max(
          merged[merged.length - 1][1],
          interval[1]
        );
      }
    }

    const totalMonths = merged.reduce(
      (sum, [start, end]) => sum + Math.max(0, end - start),
      0
    );

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const parts = [];
    if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
    if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
    return parts.length > 0 ? parts.join(" ") : "0 months";
  }

  function interpolateTotalExperience(text, totalExperience) {
    return String(text).replace(/\{\{totalExperience\}\}/g, totalExperience);
  }

  /**
   * Extract only existing verified metrics from card text without inventing anything.
   */
  function extractExistingMetrics(text) {
    const metrics = [];
    const patterns = [
      { regex: /\b(4M\+)\s+(records)\b/i, label: "records", num: 4, suffix: "M+" },
      { regex: /\bwithin\s+(5\s+seconds)\b/i, label: "alerts", num: 5, suffix: " seconds" },
      { regex: /\b(95%)\s+(accuracy)\b/i, label: "accuracy", num: 95, suffix: "%" },
      { regex: /\b(92%)\s+(recall)\b/i, label: "recall", num: 92, suffix: "%" }
    ];

    patterns.forEach(({ regex, label, num, suffix }) => {
      const match = text.match(regex);
      if (match) {
        metrics.push({ value: match[1], label, num, suffix });
      }
    });

    return metrics;
  }

  function renderMetricsStrip(metrics) {
    if (!metrics || metrics.length === 0) return null;
    return el(
      "div",
      { className: "metric-highlights", "aria-label": "Key metrics" },
      metrics.map((m) =>
        el(
          "div",
          { className: "metric-tile" },
          el("span", {
            className: "metric-value",
            dataset: {
              countTarget: String(m.num),
              countSuffix: m.suffix,
              finalText: m.value
            },
            text: m.value
          }),
          el("span", { className: "metric-label", text: m.label })
        )
      )
    );
  }

  function createSectionShell(id, code, title) {
    const header = el(
      "div",
      { className: "section-header reveal-target" },
      el("span", { className: "section-index", text: code }),
      el("h2", { id: `${id}-heading`, className: "section-title", text: title })
    );

    const body = el("div", { className: "section-body" });
    const layout = el("div", { className: "section-layout" }, header, body);

    return { layout, body };
  }

  function getInitials(name) {
    return String(name)
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase())
      .join("")
      .slice(0, 2);
  }

  function renderHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const brand = el(
      "a",
      { className: "brand-link", href: "#hero" },
      el("span", {
        className: "brand-mark",
        "aria-hidden": "true",
        text: getInitials(data.profile.name)
      }),
      el(
        "span",
        { className: "brand-meta" },
        el("span", { text: data.profile.name }),
        el("span", { className: "brand-status-dot", "aria-hidden": "true" })
      )
    );

    const indicator = el("span", {
      className: "nav-indicator",
      id: "nav-indicator",
      "aria-hidden": "true"
    });

    const nav = el(
      "nav",
      { className: "site-nav", id: "desktop-nav", "aria-label": "Primary navigation" },
      indicator,
      data.navigation.map((item) => {
        const link = el("a", {
          className: "nav-link",
          href: `#${item.id}`,
          dataset: { navTarget: item.id },
          text: item.label
        });
        link.addEventListener("click", () => {
          const targetSection = document.getElementById(item.id);
          if (targetSection && targetSection.hidden) {
            applyQuestionFilter(null);
          }
        });
        return link;
      })
    );

    const resumeCta = data.profile.ctas.find((c) => c.download);
    const navResume = resumeCta
      ? el("a", {
          className: "nav-resume-btn",
          href: resumeCta.href,
          download: true,
          text: "Resume"
        })
      : null;

    const drawer = el("div", {
      className: "mobile-drawer",
      id: "mobile-drawer",
      hidden: true
    });

    const menuBtn = el("button", {
      type: "button",
      className: "mobile-menu-btn",
      id: "mobile-menu-btn",
      "aria-expanded": "false",
      "aria-controls": "mobile-drawer",
      text: "Menu"
    });

    function toggleDrawer(forceClose = false) {
      const open = forceClose ? false : menuBtn.getAttribute("aria-expanded") !== "true";
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "Close" : "Menu";
      drawer.hidden = !open;
      drawer.classList.toggle("is-open", open);
    }

    menuBtn.addEventListener("click", () => toggleDrawer(false));

    const drawerNav = el(
      "nav",
      { className: "mobile-drawer-nav", "aria-label": "Mobile navigation" },
      data.navigation.map((item) => {
        const link = el(
          "a",
          {
            className: "mobile-nav-link",
            href: `#${item.id}`,
            dataset: { navTarget: item.id }
          },
          el("span", { text: item.label }),
          el("span", { "aria-hidden": "true", text: item.code })
        );
        link.addEventListener("click", () => {
          const targetSection = document.getElementById(item.id);
          if (targetSection && targetSection.hidden) {
            applyQuestionFilter(null);
          }
          toggleDrawer(true);
        });
        return link;
      })
    );
    drawer.appendChild(drawerNav);

    const progressBar = el("div", {
      className: "scroll-progress-bar",
      id: "scroll-progress-bar",
      "aria-hidden": "true"
    });

    header.replaceChildren(
      el(
        "div",
        { className: "header-inner" },
        brand,
        nav,
        el("div", { className: "header-actions" }, navResume, menuBtn)
      ),
      drawer,
      progressBar
    );
  }

  let activePresetId = null;

  function renderHero(totalExperience) {
    const section = document.getElementById("hero");
    if (!section) return;

    const { profile, queryPresets } = data;

    const identityCol = el(
      "div",
      { className: "hero-identity" },
      el(
        "div",
        { className: "hero-kicker-row hero-animate hero-delay-1" },
        el(
          "span",
          { className: "exp-pill" },
          el("span", { className: "exp-pill-dot", "aria-hidden": "true" }),
          el("span", { text: `${totalExperience} experience` })
        ),
        el("span", { className: "stack-pill", text: profile.stackSummary })
      ),
      el("h1", {
        id: "hero-heading",
        className: "hero-title hero-animate hero-delay-2",
        text: profile.name
      }),
      el("p", {
        className: "hero-role hero-animate hero-delay-3",
        text: profile.role
      }),
      el("p", {
        className: "hero-summary hero-animate hero-delay-3",
        text: interpolateTotalExperience(data.about.summary, totalExperience)
      }),
      el(
        "div",
        { className: "hero-actions hero-animate hero-delay-4" },
        profile.ctas.map((cta) => {
          const isResume = Boolean(cta.download);
          const btn = el("a", {
            className: `btn ${isResume ? "btn-primary" : "btn-secondary"}`,
            href: cta.href,
            download: isResume,
            text: cta.label
          });
          if (!isResume && cta.href && cta.href.startsWith("#")) {
            btn.addEventListener("click", () => {
              const target = document.getElementById(cta.href.slice(1));
              if (target && target.hidden) {
                applyQuestionFilter(null);
              }
            });
          }
          return btn;
        })
      )
    );

    const mediaCol =
      profile.photo && profile.photo.src
        ? el(
            "div",
            { className: "hero-media hero-animate hero-delay-3" },
            el(
              "div",
              { className: "hero-photo-frame" },
              el(
                "div",
                { className: "hero-photo-mask" },
                el("img", {
                  className: "hero-photo",
                  src: profile.photo.src,
                  alt: profile.photo.alt || profile.name,
                  width: "248",
                  height: "282",
                  decoding: "async",
                  fetchpriority: "high"
                })
              )
            )
          )
        : null;

    const topGrid = el("div", { className: "hero-top-grid" }, identityCol, mediaCol);

    const showAllHeaderBtn = el("button", {
      type: "button",
      className: "show-all-btn",
      id: "hero-show-all-btn",
      "aria-pressed": "true",
      text: "Show All"
    });
    showAllHeaderBtn.addEventListener("click", () => applyQuestionFilter(null));

    const questionList = el(
      "div",
      { className: "query-list", role: "group", "aria-label": queryPresets.title },
      queryPresets.items.map((preset) => {
        const btn = el(
          "button",
          {
            type: "button",
            className: "query-btn",
            dataset: { presetId: preset.id },
            "aria-pressed": "false"
          },
          el("span", { text: preset.question }),
          el("span", { className: "query-btn-arrow", "aria-hidden": "true", text: "->" })
        );
        btn.addEventListener("click", () => {
          applyQuestionFilter(activePresetId === preset.id ? null : preset.id, true);
        });
        return btn;
      })
    );

    const queryPanel = el(
      "aside",
      { className: "query-panel hero-animate hero-delay-5", "aria-label": queryPresets.title },
      el(
        "div",
        { className: "query-panel-head" },
        el(
          "div",
          { className: "query-panel-title-wrap" },
          el("h2", { className: "query-panel-title", text: queryPresets.title }),
          el("p", { className: "query-panel-sub", text: queryPresets.subtitle })
        ),
        showAllHeaderBtn
      ),
      questionList,
      el(
        "div",
        { className: "query-panel-foot" },
        el("span", { id: "query-panel-status", text: "Showing all entries" })
      )
    );

    section.replaceChildren(
      el("div", { className: "hero-layout" }, topGrid, queryPanel)
    );
  }

  function renderAbout(totalExperience) {
    const section = document.getElementById("about");
    if (!section) return;

    const { about } = data;
    const { layout, body } = createSectionShell("about", "01", about.title);

    body.appendChild(
      el("p", {
        className: "about-headline reveal-target",
        text: interpolateTotalExperience(about.headline, totalExperience)
      })
    );
    body.appendChild(
      el("p", {
        className: "about-summary reveal-target",
        text: interpolateTotalExperience(about.summary, totalExperience)
      })
    );
    body.appendChild(
      el(
        "div",
        { className: "about-facts" },
        about.facts.map((fact, idx) =>
          el(
            "div",
            {
              className: "fact-card reveal-target",
              style: `--reveal-delay: ${idx * 70}ms`
            },
            el("span", { className: "fact-label", text: fact.label }),
            el("span", {
              className: "fact-value",
              text: interpolateTotalExperience(fact.value, totalExperience)
            })
          )
        )
      )
    );

    section.replaceChildren(layout);
  }

  function renderExperience() {
    const section = document.getElementById("experience");
    if (!section) return;

    const { experience } = data;
    const { layout, body } = createSectionShell("experience", "02", experience.title);

    const cards = el(
      "div",
      { className: "cards-stack" },
      experience.items.map((job, idx) => {
        const isPresent = job.end === null;
        const periodText = `${formatYearMonth(job.start)} — ${formatYearMonth(job.end)}`;
        const highlightsText = (job.highlights || []).join(" ");
        const metrics = extractExistingMetrics(highlightsText);
        const searchBlob = [
          job.company,
          job.role,
          ...(job.stack || []),
          ...(job.highlights || [])
        ]
          .join(" ")
          .toLowerCase();

        return el(
          "article",
          {
            className: "entry-card reveal-target",
            style: `--reveal-delay: ${idx * 80}ms`,
            dataset: {
              filterType: "experience",
              itemIndex: String(idx),
              searchText: searchBlob
            }
          },
          el(
            "div",
            { className: "entry-top" },
            el("h3", { className: "entry-title", text: job.company }),
            el("span", {
              className: `entry-period${isPresent ? " is-present" : ""}`,
              text: periodText
            })
          ),
          el("p", { className: "entry-subtitle", text: job.role }),
          el("span", { className: "match-badge", hidden: true, text: "Matched" }),
          renderMetricsStrip(metrics),
          el(
            "ul",
            { className: "entry-bullets" },
            job.highlights.map((item) => el("li", { text: item }))
          ),
          job.stack && job.stack.length > 0
            ? el(
                "div",
                { className: "tag-row", "aria-label": "Technologies used" },
                job.stack.map((tech) =>
                  el("span", {
                    className: "tag",
                    dataset: { tagValue: tech.toLowerCase() },
                    text: tech
                  })
                )
              )
            : null
        );
      })
    );

    body.appendChild(cards);
    section.replaceChildren(layout);
  }

  function renderProjects() {
    const section = document.getElementById("projects");
    if (!section) return;

    const { projects } = data;
    const { layout, body } = createSectionShell("projects", "03", projects.title);

    const grid = el(
      "div",
      { className: "projects-grid" },
      projects.items.map((project, idx) => {
        const metrics = extractExistingMetrics(project.result || "");
        const searchBlob = [
          project.title,
          project.problem,
          project.approach,
          project.result,
          ...(project.tags || [])
        ]
          .join(" ")
          .toLowerCase();

        return el(
          "article",
          {
            className: "entry-card project-card reveal-target",
            style: `--reveal-delay: ${idx * 90}ms`,
            dataset: {
              filterType: "project",
              itemIndex: String(idx),
              searchText: searchBlob
            }
          },
          el("h3", { className: "entry-title", text: project.title }),
          el("span", { className: "match-badge", hidden: true, text: "Matched" }),
          renderMetricsStrip(metrics),
          el(
            "dl",
            { className: "case-study-dl" },
            el(
              "div",
              { className: "case-row" },
              el("dt", { text: "Problem" }),
              el("dd", { text: project.problem })
            ),
            el(
              "div",
              { className: "case-row" },
              el("dt", { text: "Approach" }),
              el("dd", { text: project.approach })
            ),
            el(
              "div",
              { className: "case-row is-result" },
              el("dt", { text: "Result" }),
              el("dd", { text: project.result })
            )
          ),
          project.tags && project.tags.length > 0
            ? el(
                "div",
                { className: "tag-row" },
                project.tags.map((tag) =>
                  el("span", {
                    className: "tag",
                    dataset: { tagValue: tag.toLowerCase() },
                    text: tag
                  })
                )
              )
            : null
        );
      })
    );

    body.appendChild(grid);
    section.replaceChildren(layout);
  }

  function renderSkills() {
    const section = document.getElementById("skills");
    if (!section) return;

    const { skills } = data;
    const { layout, body } = createSectionShell("skills", "04", skills.title);

    const groups = el(
      "div",
      { className: "skills-groups" },
      skills.groups.map((group, idx) =>
        el(
          "div",
          {
            className: "skill-group-card reveal-target",
            style: `--reveal-delay: ${idx * 65}ms`
          },
          el("h3", { className: "skill-group-name", text: group.name }),
          el(
            "ul",
            { className: "skill-list" },
            group.items.map((skill) =>
              el("li", { className: "skill-item", text: skill })
            )
          )
        )
      )
    );

    body.appendChild(groups);
    section.replaceChildren(layout);
  }

  function renderEducation() {
    const section = document.getElementById("education");
    if (!section) return;

    const { education } = data;
    const { layout, body } = createSectionShell("education", "05", education.title);

    const list = el(
      "div",
      { className: "cards-stack" },
      education.items.map((edu, idx) =>
        el(
          "article",
          {
            className: "education-card reveal-target",
            style: `--reveal-delay: ${idx * 70}ms`
          },
          el(
            "div",
            null,
            el("h3", { className: "entry-title", text: edu.degree }),
            el("p", { className: "entry-subtitle", text: edu.institution })
          ),
          el(
            "div",
            { className: "education-meta" },
            el("span", { className: "education-period", text: edu.period }),
            el("span", {
              className: "education-score",
              text: `${edu.scoreLabel} ${edu.scoreValue}`
            })
          )
        )
      )
    );

    body.appendChild(list);
    section.replaceChildren(layout);
  }

  function renderContact() {
    const section = document.getElementById("contact");
    if (!section) return;

    const { contact } = data;
    const { layout, body } = createSectionShell("contact", "06", contact.title);

    body.appendChild(
      el("p", { className: "contact-headline reveal-target", text: contact.headline })
    );
    body.appendChild(
      el(
        "div",
        { className: "contact-grid" },
        contact.links.map((item, idx) =>
          el(
            "a",
            {
              className: "contact-card reveal-target",
              style: `--reveal-delay: ${idx * 65}ms`,
              href: item.href,
              target: item.external ? "_blank" : null,
              rel: item.external ? "noopener noreferrer" : null
            },
            el("span", { className: "contact-label", text: item.label }),
            el("span", { className: "contact-value", text: item.display })
          )
        )
      )
    );

    section.replaceChildren(layout);
  }

  function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    footer.replaceChildren(
      el(
        "div",
        { className: "footer-inner" },
        el("span", { text: `${data.profile.name} — ${data.profile.role}` }),
        el("a", { href: "#hero", text: data.footer.note })
      )
    );
  }

  function applyQuestionFilter(presetId, scrollToResults = false) {
    activePresetId = presetId;

    const preset =
      presetId && data.queryPresets
        ? data.queryPresets.items.find((item) => item.id === presetId)
        : null;

    const heroShowAllBtn = document.getElementById("hero-show-all-btn");
    const panelStatus = document.getElementById("query-panel-status");
    const statusBar = document.getElementById("filter-status-bar");
    const aboutSec = document.getElementById("about");
    const expSec = document.getElementById("experience");
    const projSec = document.getElementById("projects");

    const queryButtons = Array.from(document.querySelectorAll(".query-btn"));
    queryButtons.forEach((btn) => {
      const selected = Boolean(preset && btn.dataset.presetId === preset.id);
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });

    if (heroShowAllBtn) {
      const showingAll = !preset;
      heroShowAllBtn.classList.toggle("is-reset-needed", !showingAll);
      heroShowAllBtn.setAttribute("aria-pressed", showingAll ? "true" : "false");
    }

    const filterCards = Array.from(document.querySelectorAll("[data-filter-type]"));
    let expMatches = 0;
    let projMatches = 0;
    let firstMatchedSection = null;

    filterCards.forEach((card) => {
      const badge = card.querySelector(".match-badge");
      const tags = Array.from(card.querySelectorAll("[data-tag-value]"));

      if (!preset) {
        card.hidden = false;
        card.classList.remove("is-match");
        card.classList.add("is-revealed");
        if (badge) badge.hidden = true;
        tags.forEach((t) => t.classList.remove("is-matched-tag"));
        return;
      }

      const haystack = card.dataset.searchText || "";
      const matchedTerms = preset.keywords.filter((kw) =>
        haystack.includes(kw.toLowerCase())
      );
      const isMatch = matchedTerms.length > 0;

      card.hidden = !isMatch;
      card.classList.toggle("is-match", isMatch);
      if (isMatch) card.classList.add("is-revealed");

      if (badge) {
        badge.hidden = !isMatch;
        if (isMatch) {
          badge.textContent = `Matched: ${matchedTerms.slice(0, 3).join(", ")}`;
        }
      }

      tags.forEach((t) => {
        const val = t.dataset.tagValue || "";
        const hit = matchedTerms.some((kw) => val.includes(kw.toLowerCase()));
        t.classList.toggle("is-matched-tag", hit);
      });

      if (isMatch) {
        if (card.dataset.filterType === "experience") {
          expMatches += 1;
          if (!firstMatchedSection) firstMatchedSection = expSec;
        } else if (card.dataset.filterType === "project") {
          projMatches += 1;
          if (!firstMatchedSection) firstMatchedSection = projSec;
        }
      }
    });

    if (aboutSec) aboutSec.hidden = Boolean(preset);
    if (expSec) expSec.hidden = Boolean(preset && expMatches === 0);
    if (projSec) projSec.hidden = Boolean(preset && projMatches === 0);

    document.querySelectorAll(".section-header.reveal-target").forEach((h) => {
      h.classList.add("is-revealed");
    });

    if (!preset) {
      if (panelStatus) panelStatus.textContent = "Showing all entries";
      if (statusBar) {
        statusBar.hidden = true;
        statusBar.replaceChildren();
      }
      window.dispatchEvent(new Event("scroll"));
      return;
    }

    const counts = [];
    if (expMatches > 0) counts.push(`${expMatches} experience`);
    if (projMatches > 0) counts.push(`${projMatches} ${projMatches === 1 ? "project" : "projects"}`);
    const countText = counts.length > 0 ? counts.join(" · ") : "0 entries";

    if (panelStatus) {
      panelStatus.textContent = `Filtered: ${countText}`;
    }

    if (statusBar) {
      const resetBtn = el("button", {
        type: "button",
        className: "show-all-btn is-reset-needed",
        text: "Show All"
      });
      resetBtn.addEventListener("click", () => applyQuestionFilter(null));

      statusBar.replaceChildren(
        el(
          "div",
          { className: "filter-status-copy" },
          el("span", {
            className: "filter-status-label",
            text: `Filtered results · ${countText}`
          }),
          el("span", {
            className: "filter-status-summary",
            text: preset.question
          })
        ),
        resetBtn
      );
      statusBar.hidden = false;
    }

    if (scrollToResults) {
      const target = statusBar || firstMatchedSection;
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      }
    }
    window.dispatchEvent(new Event("scroll"));
  }

  function animateMetricNumber(node) {
    if (node.dataset.counted === "1") return;
    node.dataset.counted = "1";

    const target = Number(node.dataset.countTarget);
    const suffix = node.dataset.countSuffix || "";
    const finalText = node.dataset.finalText || `${target}${suffix}`;

    if (prefersReducedMotion || !Number.isFinite(target) || target <= 0) {
      node.textContent = finalText;
      return;
    }

    const duration = 680;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.max(1, Math.round(eased * target));
      node.textContent = progress >= 1 ? finalText : `${current}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      }
    }

    window.requestAnimationFrame(tick);
  }

  function initScrollRevealAndMetrics() {
    const targets = Array.from(document.querySelectorAll(".reveal-target"));
    const metricNodes = Array.from(document.querySelectorAll("[data-count-target]"));

    if (prefersReducedMotion || typeof IntersectionObserver !== "function") {
      targets.forEach((node) => node.classList.add("is-revealed"));
      metricNodes.forEach((node) => {
        node.textContent = node.dataset.finalText || node.textContent;
      });
      return;
    }

    targets.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05) {
        node.classList.add("is-revealed");
      } else {
        node.classList.add("reveal-ready");
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "80px 0px 80px 0px" }
    );

    targets.forEach((node) => {
      if (node.classList.contains("reveal-ready") && !node.classList.contains("is-revealed")) {
        revealObserver.observe(node);
      }
    });

    const metricObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateMetricNumber(entry.target);
            metricObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    metricNodes.forEach((node) => metricObserver.observe(node));
  }

  function initHeaderAndNavController() {
    const header = document.getElementById("site-header");
    const desktopNav = document.getElementById("desktop-nav");
    const indicator = document.getElementById("nav-indicator");
    const progressBar = document.getElementById("scroll-progress-bar");
    const sections = Array.from(document.querySelectorAll(".content-section"));
    const navLinks = Array.from(document.querySelectorAll("[data-nav-target]"));

    if (sections.length === 0 || navLinks.length === 0) return;

    function moveIndicatorToLink(activeLink) {
      if (!desktopNav || !indicator || !activeLink || desktopNav.offsetParent === null) {
        return;
      }
      const navRect = desktopNav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const offsetX = linkRect.left - navRect.left;
      indicator.style.width = `${linkRect.width}px`;
      indicator.style.transform = `translateX(${offsetX - 1}px)`;
      indicator.classList.add("is-visible");
    }

    function updateNavAndProgress() {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, (scrollY / maxScroll) * 100));

      if (header) header.classList.toggle("is-scrolled", scrollY > 12);
      if (progressBar) progressBar.style.width = `${pct}%`;

      document.querySelectorAll(".reveal-ready:not(.is-revealed)").forEach((node) => {
        const sec = node.closest(".content-section");
        if (sec && sec.hidden) return;
        if (node.getBoundingClientRect().top <= window.innerHeight * 1.05) {
          node.classList.add("is-revealed");
        }
      });

      document.querySelectorAll("[data-count-target]").forEach((node) => {
        if (node.dataset.counted !== "1" && node.getBoundingClientRect().top <= window.innerHeight * 1.05) {
          animateMetricNumber(node);
        }
      });

      const visibleSections = sections.filter((s) => !s.hidden);
      if (visibleSections.length === 0) return;

      const triggerY = window.innerHeight * 0.35;
      let activeId = visibleSections[0].id;

      if (Math.ceil(scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 24) {
        activeId = visibleSections[visibleSections.length - 1].id;
      } else {
        visibleSections.forEach((sec) => {
          if (sec.getBoundingClientRect().top <= triggerY) {
            activeId = sec.id;
          }
        });
      }

      let activeDesktopLink = null;
      navLinks.forEach((link) => {
        const isActive = link.dataset.navTarget === activeId;
        link.classList.toggle("is-active", isActive);
        if (isActive && link.closest("#desktop-nav")) {
          activeDesktopLink = link;
        }
      });

      if (activeDesktopLink) {
        moveIndicatorToLink(activeDesktopLink);
      }
    }

    let rafPending = false;
    function schedule() {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(() => {
        rafPending = false;
        updateNavAndProgress();
      });
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }
    updateNavAndProgress();
  }

  function init() {
    const totalExperience = calculateTotalExperience(data.experience.items);

    renderHeader();
    renderHero(totalExperience);
    renderAbout(totalExperience);
    renderExperience();
    renderProjects();
    renderSkills();
    renderEducation();
    renderContact();
    renderFooter();
    initScrollRevealAndMetrics();
    initHeaderAndNavController();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
