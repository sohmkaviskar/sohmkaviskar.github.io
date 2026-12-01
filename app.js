(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  window.__characterState = { pull: 0, tilt: 0 };

  // -------------------------------------------------------------------------
  // 1. RENDER HERO (Enhanced Name Section + Live IST Clock) & NAV
  // -------------------------------------------------------------------------
  function updateIstClock() {
    const el = $("#ist-clock");
    if (!el) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(now);
      el.textContent = `${formatted} IST`;
    } catch (e) {
      el.textContent = "IST";
    }
  }

  function renderProfile() {
    $("#hero-avatar").src = DATA.profile.avatarUrl;
    $("#hero-name").textContent = DATA.profile.name;
    $("#hero-location").textContent = DATA.profile.location;

    // Word-by-word blur reveal headline
    const words = DATA.profile.headline.split(/\s+/);
    $("#hero-headline").innerHTML = words
      .map(
        (w, i) =>
          `<span class="hero-word" style="animation-delay:${i * 55}ms">${escapeHtml(w)}</span>`
      )
      .join(" ");

    $("#hero-bio").textContent = DATA.profile.bio;
    document.title = `${DATA.profile.name} — Creative Builder`;

    $("#header-github").href = DATA.github.url;
    $("#header-github-label").textContent = DATA.github.label;

    $("#quote-text").textContent = `"${DATA.profile.quote.text}"`;
    $("#quote-author").textContent = DATA.profile.quote.author;
    $("#status-text").textContent = DATA.profile.statusText;
    $("#status-copy-btn").textContent = DATA.profile.statusCopyLabel;
    $("#footer-note").textContent = DATA.profile.footerNote;

    if (DATA.gutterNotes?.work) $("#gutter-work").textContent = DATA.gutterNotes.work;
    if (DATA.gutterNotes?.creative) $("#gutter-creative").textContent = DATA.gutterNotes.creative;

    updateIstClock();
    setInterval(updateIstClock, 30000);
  }

  function initScrollReveals() {
    const targets = $$(".section:not(.hero-section), .site-footer");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !("IntersectionObserver" in window)) {
      return;
    }
    targets.forEach((el) => el.classList.add("reveal-section"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
    );
    targets.forEach((el) => observer.observe(el));
  }

  // -------------------------------------------------------------------------
  // 2. WORK SECTION (Collapsible Year Folders + Thumbnails + Hover Preview)
  // -------------------------------------------------------------------------
  function renderWork() {
    const container = $("#work-container");
    container.innerHTML = DATA.work
      .map((group, gIdx) => {
        const isOpen = group.defaultOpen !== false;
        const rows = group.items
          .map((proj, pIdx) => {
            const thumb = proj.image
              ? `<div class="project-thumb"><img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.name)} preview" loading="lazy" /></div>`
              : `<div class="project-thumb placeholder" aria-hidden="true">AI</div>`;

            const ghBtn = proj.githubUrl
              ? `<a class="project-gh-badge" href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(proj.name)} on GitHub">GitHub ↗</a>`
              : "";

            return `
              <div class="project-row">
                <button
                  class="project-trigger"
                  type="button"
                  data-group="${gIdx}"
                  data-proj="${pIdx}"
                  data-preview-type="${proj.image ? "image" : ""}"
                  data-preview-src="${escapeHtml(proj.image || "")}"
                  data-preview-title="${escapeHtml(proj.name)}"
                  data-preview-tag="${escapeHtml(group.year)}"
                >
                  ${thumb}
                  <span class="project-info">
                    <span class="project-name">${escapeHtml(proj.name)}</span>
                    <span class="project-tagline">${escapeHtml(proj.tagline)}</span>
                  </span>
                </button>
                <div class="project-actions">
                  ${ghBtn}
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <div class="year-group" data-open="${isOpen}">
            <button class="year-toggle" type="button" aria-expanded="${isOpen}">
              <span class="year-label-wrap">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--accent)">
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                </svg>
                <span class="year-label">${escapeHtml(group.year)}</span>
                <span class="year-count">${group.items.length}</span>
              </span>
              <span class="year-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="project-list">${rows}</div>
          </div>
        `;
      })
      .join("");

    $$(".year-toggle", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.closest(".year-group");
        const open = group.getAttribute("data-open") === "true";
        group.setAttribute("data-open", String(!open));
        btn.setAttribute("aria-expanded", String(!open));
      });
    });

    $$(".project-trigger", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = Number(btn.dataset.group);
        const p = Number(btn.dataset.proj);
        const group = DATA.work[g];
        const proj = group?.items[p];
        if (proj) openProjectModal(proj, group.year);
      });
      attachHoverPreview(btn);
    });
  }

  // -------------------------------------------------------------------------
  // 3. CREATIVE DIRECTION — MACOS FINDER BLUE FOLDERS + DRAWER + HOVER PREVIEW
  // -------------------------------------------------------------------------
  const FOLDER_INITIAL_LIMIT = 12;
  const expandedFolders = new Set();
  let activeFinderFolder = 0; // First folder open by default; click to switch or collapse
  let activeLbFolder = 0;
  let activeLbIndex = 0;

  function getFinderFolderSvg(iconType, uid) {
    const glyphs = {
      pictures: `<g fill="#1c74b8" fill-opacity="0.68">
        <rect x="27" y="25" width="18" height="14" rx="2" fill="none" stroke="#1c74b8" stroke-opacity="0.72" stroke-width="1.6"/>
        <circle cx="32.2" cy="29.6" r="1.5"/>
        <path d="M28.5 37.5l4-4.2 2.8 2.6 3.5-4.3 4.7 5.9z"/>
      </g>`,
      sparkles: `<path d="M36 24.5l1.7 4.7 4.7 1.7-4.7 1.7-1.7 4.7-1.7-4.7-4.7-1.7 4.7-1.7z" fill="#1c74b8" fill-opacity="0.72"/>`,
      grid: `<g fill="#1c74b8" fill-opacity="0.68">
        <rect x="28" y="25.5" width="7" height="6" rx="1.2"/>
        <rect x="37" y="25.5" width="7" height="6" rx="1.2"/>
        <rect x="28" y="33.2" width="7" height="6" rx="1.2"/>
        <rect x="37" y="33.2" width="7" height="6" rx="1.2"/>
      </g>`,
      book: `<g stroke="#1c74b8" stroke-opacity="0.74" stroke-width="1.6" fill="none" stroke-linejoin="round">
        <path d="M36 27c-2.6-1.4-5.6-1.4-8 0v10.5c2.4-1.2 5.4-1.2 8 0z"/>
        <path d="M36 27c2.6-1.4 5.6-1.4 8 0v10.5c-2.4-1.2-5.4-1.2-8 0z"/>
      </g>`,
      movies: `<g stroke="#1c74b8" stroke-opacity="0.74" stroke-width="1.5" fill="none">
        <rect x="27.5" y="25.5" width="17" height="13" rx="2"/>
        <path d="M31.5 25.5v13M40.5 25.5v13M27.5 29.8h4M27.5 34.2h4M40.5 29.8h4M40.5 34.2h4"/>
      </g>`,
      palette: `<g stroke="#1c74b8" stroke-opacity="0.74" stroke-width="1.6" fill="none">
        <circle cx="36" cy="32" r="7"/>
        <circle cx="33.8" cy="30" r="1" fill="#1c74b8"/>
        <circle cx="38.2" cy="30" r="1" fill="#1c74b8"/>
        <circle cx="34" cy="34.2" r="1" fill="#1c74b8"/>
      </g>`,
      camera: `<g stroke="#1c74b8" stroke-opacity="0.74" stroke-width="1.6" fill="none">
        <rect x="27" y="26.5" width="18" height="12" rx="2"/>
        <circle cx="36" cy="32.5" r="3.2"/>
        <path d="M32 26.5l1.5-2h5l1.5 2"/>
      </g>`
    };

    const gBack = `fb-${uid}`;
    const gFront = `ff-${uid}`;

    return `
      <svg class="finder-svg" viewBox="0 0 72 58" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="${gBack}" x1="36" y1="4" x2="36" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#40a9eb"/>
            <stop offset="100%" stop-color="#2286cd"/>
          </linearGradient>
          <linearGradient id="${gFront}" x1="36" y1="13" x2="36" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#7cd3ff"/>
            <stop offset="45%" stop-color="#5cc0f8"/>
            <stop offset="100%" stop-color="#3da7e8"/>
          </linearGradient>
        </defs>
        <!-- Back folder tab -->
        <path d="M5 10.5C5 7.46 7.46 5 10.5 5H24.2c1.8 0 3.45.9 4.45 2.4l1.4 2.1H61.5C64.54 9.5 67 11.96 67 15V46c0 3.04-2.46 5.5-5.5 5.5h-51C7.46 51.5 5 49.04 5 46V10.5z" fill="url(#${gBack})"/>
        <!-- Front folder body -->
        <rect x="5" y="13" width="62" height="40" rx="5.5" fill="url(#${gFront})"/>
        <!-- Top specular rim -->
        <path d="M10.5 13.75h51c2.6 0 4.75 2.15 4.75 4.75" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1"/>
        <!-- Bottom subtle depth line -->
        <path d="M8 50.5h56" stroke="#1b74b8" stroke-opacity="0.28" stroke-width="1"/>
        ${glyphs[iconType] || glyphs.pictures}
      </svg>
    `;
  }

  function renderCreativeFinder() {
    const folders = DATA.creativeFolders || [];
    const grid = $("#finder-grid");
    const isInitial = grid.children.length === 0;

    if (isInitial) {
      grid.innerHTML = folders
        .map((f, fIdx) => {
          const isActive = activeFinderFolder === fIdx;
          return `
            <button
              class="finder-folder ${isActive ? "active" : ""}"
              type="button"
              role="tab"
              style="animation-delay:${fIdx * 40}ms"
              aria-selected="${isActive}"
              data-finder-idx="${fIdx}"
            >
              <span class="finder-icon-wrap">
                ${getFinderFolderSvg(f.icon || "pictures", fIdx)}
              </span>
              <span class="finder-label">${escapeHtml(f.shortLabel || f.folder)}</span>
              <span class="finder-count">${f.items.length} items</span>
            </button>
          `;
        })
        .join("");

      $$(".finder-folder", grid).forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.finderIdx);
          activeFinderFolder = activeFinderFolder === idx ? -1 : idx;
          renderCreativeFinder();
        });
      });
    } else {
      $$(".finder-folder", grid).forEach((btn) => {
        const idx = Number(btn.dataset.finderIdx);
        const isActive = activeFinderFolder === idx;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
    }

    renderFinderDrawer();
  }

  function renderFinderDrawer() {
    const drawer = $("#finder-drawer");
    const folders = DATA.creativeFolders || [];

    if (activeFinderFolder < 0 || !folders[activeFinderFolder]) {
      drawer.hidden = true;
      drawer.innerHTML = "";
      return;
    }

    const folder = folders[activeFinderFolder];
    const total = folder.items.length;
    const showAll = expandedFolders.has(activeFinderFolder);
    const hasMore = total > FOLDER_INITIAL_LIMIT;

    const rows = folder.items
      .map((item, iIdx) => {
        const isHidden = hasMore && !showAll && iIdx >= FOLDER_INITIAL_LIMIT;
        const thumbHtml =
          item.type === "video"
            ? `<span class="creative-mini-thumb" aria-hidden="true">▶</span>`
            : `<span class="creative-mini-thumb"><img src="${escapeHtml(item.src)}" alt="" loading="lazy" /></span>`;

        return `
          <button
            class="creative-row"
            type="button"
            style="animation-delay:${Math.min(iIdx, 11) * 22}ms"
            data-folder="${activeFinderFolder}"
            data-item="${iIdx}"
            data-preview-type="${escapeHtml(item.type)}"
            data-preview-src="${escapeHtml(item.src)}"
            data-preview-title="${escapeHtml(item.title)}"
            data-preview-tag="${escapeHtml(item.tag)}"
            ${isHidden ? "hidden" : ""}
          >
            <span class="creative-row-left">
              ${thumbHtml}
              <span class="creative-row-title">${escapeHtml(item.title)}</span>
            </span>
            <span class="creative-row-right">
              <span class="creative-row-tag">${escapeHtml(item.tag)}</span>
              <span class="creative-row-arrow" aria-hidden="true">${item.type === "video" ? "▶" : "↗"}</span>
            </span>
          </button>
        `;
      })
      .join("");

    const moreBtn = hasMore
      ? `<button class="folder-more-btn" type="button" id="finder-more-btn">
          ${showAll ? "Show fewer ↑" : `Show all ${total} items ↓`}
        </button>`
      : "";

    drawer.hidden = false;
    drawer.innerHTML = `
      <div class="finder-drawer-bar">
        <div class="finder-path">
          <span class="finder-path-root">Creative Direction /</span>
          <span class="finder-path-name">${escapeHtml(folder.folder)}</span>
        </div>
        <div class="finder-drawer-actions">
          <span class="year-count">${total} items</span>
          <button class="finder-close-btn" type="button" id="finder-drawer-close">Close</button>
        </div>
      </div>
      <div class="project-list">
        ${rows}
        ${moreBtn}
      </div>
    `;

    $("#finder-drawer-close")?.addEventListener("click", () => {
      activeFinderFolder = -1;
      renderCreativeFinder();
    });

    $("#finder-more-btn")?.addEventListener("click", (e) => {
      if (expandedFolders.has(activeFinderFolder)) expandedFolders.delete(activeFinderFolder);
      else expandedFolders.add(activeFinderFolder);
      const nextShowAll = expandedFolders.has(activeFinderFolder);
      $$(".creative-row", drawer).forEach((row, iIdx) => {
        row.hidden = !nextShowAll && iIdx >= FOLDER_INITIAL_LIMIT;
      });
      e.currentTarget.textContent = nextShowAll ? "Show fewer ↑" : `Show all ${total} items ↓`;
    });

    $$(".creative-row", drawer).forEach((btn) => {
      btn.addEventListener("click", () => {
        hideHoverPreview();
        openLightbox(Number(btn.dataset.folder), Number(btn.dataset.item));
      });
      attachHoverPreview(btn);
    });
  }

  // -------------------------------------------------------------------------
  // 4. FLOATING HOVER PREVIEW (Images & Muted Looping Video)
  // -------------------------------------------------------------------------
  let hoverHideTimer;

  function attachHoverPreview(el) {
    el.addEventListener("mouseenter", (e) => {
      const src = el.dataset.previewSrc;
      const type = el.dataset.previewType;
      if (!src || !type) return;
      showHoverPreview({
        type,
        src,
        title: el.dataset.previewTitle || "",
        tag: el.dataset.previewTag || "",
        clientX: e.clientX,
        clientY: e.clientY
      });
    });

    el.addEventListener("mousemove", (e) => {
      if ($("#hover-preview").hidden) return;
      positionHoverPreview(e.clientX, e.clientY);
    });

    el.addEventListener("mouseleave", hideHoverPreview);

    el.addEventListener("focus", () => {
      const src = el.dataset.previewSrc;
      const type = el.dataset.previewType;
      if (!src || !type) return;
      const rect = el.getBoundingClientRect();
      showHoverPreview({
        type,
        src,
        title: el.dataset.previewTitle || "",
        tag: el.dataset.previewTag || "",
        clientX: rect.right - 20,
        clientY: rect.top + rect.height / 2
      });
    });

    el.addEventListener("blur", hideHoverPreview);
  }

  let lastHoverPos = { x: 0, y: 0 };

  function showHoverPreview({ type, src, title, tag, clientX, clientY }) {
    clearTimeout(hoverHideTimer);
    lastHoverPos = { x: clientX, y: clientY };
    const card = $("#hover-preview");
    const img = $("#hover-preview-img");
    const vid = $("#hover-preview-video");

    $("#hover-preview-title").textContent = title;
    $("#hover-preview-tag").textContent = tag;

    if (type === "video") {
      img.hidden = true;
      img.removeAttribute("src");
      vid.hidden = false;
      vid.onloadedmetadata = () => positionHoverPreview(lastHoverPos.x, lastHoverPos.y);
      if (vid.getAttribute("src") !== src) {
        vid.src = src;
      }
      vid.play().catch(() => {});
    } else {
      vid.pause();
      vid.hidden = true;
      vid.removeAttribute("src");
      img.hidden = false;
      img.onload = () => positionHoverPreview(lastHoverPos.x, lastHoverPos.y);
      if (img.getAttribute("src") !== src) {
        img.src = src;
      }
    }

    card.hidden = false;
    positionHoverPreview(clientX, clientY);
    requestAnimationFrame(() => card.classList.add("visible"));
  }

  function positionHoverPreview(x, y) {
    lastHoverPos = { x, y };
    const card = $("#hover-preview");
    const w = card.offsetWidth || 272;
    const h = card.offsetHeight || 220;
    const pad = 18;
    let left = x + pad;
    let top = y - h / 2;

    if (left + w > window.innerWidth - 12) {
      left = x - w - pad;
    }
    if (left < 12) left = 12;
    if (top < 54) top = 54;
    if (top + h > window.innerHeight - 12) {
      top = Math.max(54, window.innerHeight - h - 12);
    }

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

  function hideHoverPreview() {
    const card = $("#hover-preview");
    const vid = $("#hover-preview-video");
    card.classList.remove("visible");
    hoverHideTimer = setTimeout(() => {
      card.hidden = true;
      vid.pause();
      vid.removeAttribute("src");
    }, 120);
  }

  // -------------------------------------------------------------------------
  // 5. EXPERIENCE, SOCIALS, STACK, GREETING
  // -------------------------------------------------------------------------
  function renderExperience() {
    $("#experience-container").innerHTML = DATA.experience
      .map(
        (exp) => `
        <div class="exp-item">
          <div class="exp-top">
            <span class="exp-role">${escapeHtml(exp.role)}</span>
            <span class="exp-period">${escapeHtml(exp.period)}</span>
          </div>
          <div class="exp-org">${escapeHtml(exp.org)}</div>
          <p class="exp-summary">${escapeHtml(exp.summary)}</p>
        </div>
      `
      )
      .join("");
  }

  function getSocialSvg(icon) {
    const icons = {
      github: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
      x: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
      linkedin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z"/></svg>`,
      discord: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12h.01M16 12h.01"/><path d="M7 18c-1.5 0-3-1-3-3 0-3.5 1.5-7 3-8.5 1.5-.8 3.2-1 5-1s3.5.2 5 1c1.5 1.5 3 5 3 8.5 0 2-1.5 3-3 3-1 0-1.8-.6-2.5-1.2-.8.2-1.6.2-2.5.2s-1.7 0-2.5-.2C8.8 17.4 8 18 7 18z"/></svg>`,
      mail: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
      sparkles: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`
    };
    return icons[icon] || icons.sparkles;
  }

  function renderSocials() {
    const container = $("#socials-container");
    container.innerHTML = DATA.socials
      .map((s) => {
        if (s.copyValue) {
          return `
            <button class="social-cell" type="button" data-copy="${escapeHtml(s.copyValue)}" data-label="${escapeHtml(s.name)}">
              <span class="social-left">
                <span class="social-icon">${getSocialSvg(s.icon)}</span>
                <span>
                  <div class="social-name">${escapeHtml(s.name)}</div>
                  <div class="social-handle">${escapeHtml(s.handle)}</div>
                </span>
              </span>
              <span class="social-action" aria-hidden="true">copy</span>
            </button>
          `;
        }
        const isInternal = s.url.startsWith("#");
        const target = isInternal ? "" : `target="_blank" rel="noopener noreferrer"`;
        return `
          <a class="social-cell" href="${escapeHtml(s.url)}" ${target}>
            <span class="social-left">
              <span class="social-icon">${getSocialSvg(s.icon)}</span>
              <span>
                <div class="social-name">${escapeHtml(s.name)}</div>
                <div class="social-handle">${escapeHtml(s.handle)}</div>
              </span>
            </span>
            <span class="social-action" aria-hidden="true">${isInternal ? "↓" : "↗"}</span>
          </a>
        `;
      })
      .join("");

    $$("[data-copy]", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.copy, `${btn.dataset.label} copied!`);
      });
    });
  }

  function renderStack() {
    $("#stack-container").innerHTML = DATA.stack
      .map(
        (row) => `
        <div class="stack-row">
          <div class="stack-key">
            <span class="stack-idx">${escapeHtml(row.index)}</span>
            <span>${escapeHtml(row.category)}</span>
          </div>
          <div class="stack-values">
            ${row.items.map((item) => `<span class="stack-pill">${escapeHtml(item)}</span>`).join("")}
          </div>
        </div>
      `
      )
      .join("");
  }

  function renderGreetingAndStyle() {
    const hour = new Date().getHours();
    let greeting = "Good evening !";
    if (hour >= 5 && hour < 12) greeting = "Good morning !";
    else if (hour >= 12 && hour < 17) greeting = "Good afternoon !";
    $("#greeting-title").textContent = greeting;

    $("#working-style-container").innerHTML = DATA.workingStyle
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join("");
  }

  // -------------------------------------------------------------------------
  // 6. 2D PIXEL-ART CANVASES (Monogram, Top Banner + Footer Fallback)
  // -------------------------------------------------------------------------
  function drawMonogram() {
    const canvas = $("#monogram-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const isDark = document.documentElement.classList.contains("dark");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grid = [
      [0, 1, 1, 1, 1],
      [1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 1],
      [0, 0, 0, 1, 1],
      [1, 1, 1, 1, 0]
    ];
    const px = 2;
    const ox = Math.floor((canvas.width - 5 * px) / 2);
    const oy = Math.floor((canvas.height - 7 * px) / 2);
    ctx.fillStyle = isDark ? "#f5f5f7" : "#1d1d1f";
    grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) ctx.fillRect(ox + x * px, oy + y * px, px, px);
      });
    });
  }

  let bannerPhase = 0;
  function drawBanner(phase = bannerPhase) {
    const canvas = $("#banner-canvas");
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(80, Math.floor(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const isDark = document.documentElement.classList.contains("dark");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const step = 6;
    const cols = Math.ceil(canvas.width / step);
    const rows = Math.ceil(canvas.height / step);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const nx = x / cols;
        const ny = y / rows;
        const wave =
          Math.sin(nx * 9.0 + 0.6 + phase) * Math.cos(ny * 5.0 + phase * 0.4) +
          Math.sin(nx * 19.0 - ny * 7.0 - phase * 0.7) * 0.45;
        if (wave > 0.25) {
          const isWarm = wave > 0.85;
          ctx.fillStyle = isWarm
            ? isDark
              ? "rgba(249, 115, 22, 0.40)"
              : "rgba(0, 102, 204, 0.30)"
            : isDark
            ? "rgba(59, 130, 246, 0.30)"
            : "rgba(17, 17, 19, 0.16)";
          ctx.fillRect(x * step, y * step, 2, 2);
        }
      }
    }
  }

  function startBannerLoop() {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    drawBanner(0);
    if (reduced) return;

    let last = 0;
    function tick(ts) {
      requestAnimationFrame(tick);
      if (window.scrollY > 180) return; // Pause offscreen banner draw during scroll
      if (ts - last < 90) return;
      last = ts;
      bannerPhase += 0.032;
      drawBanner(bannerPhase);
    }
    requestAnimationFrame(tick);
  }

  function drawFooterHorizonFallback() {
    const canvas = $("#footer-canvas");
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(320, Math.floor(rect.width));
    canvas.height = Math.max(80, Math.floor(rect.height));
    const ctx = canvas.getContext("2d");
    const isDark = document.documentElement.classList.contains("dark");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const r = canvas.width * 0.72;
    const cy = canvas.height + r - 66;
    const step = 5;

    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= r && dist >= r - 64) {
          const rim = 1 - (r - dist) / 64;
          if (((x / step + y / step) % 2 === 0) || rim > 0.55) {
            ctx.fillStyle = isDark
              ? `rgba(59, 130, 246, ${(0.18 + rim * 0.55).toFixed(2)})`
              : `rgba(0, 113, 227, ${(0.14 + rim * 0.42).toFixed(2)})`;
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    }
  }
  window.__drawFooterHorizonFallback = drawFooterHorizonFallback;

  // -------------------------------------------------------------------------
  // 7. PULLABLE 3D CHARACTER THEME TOGGLE
  // -------------------------------------------------------------------------
  function applyTheme(next) {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(next);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#09090b" : "#ffffff");
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch (e) {}
    drawMonogram();
    drawBanner();
    updateCharacterAria();
    window.dispatchEvent(new CustomEvent("portfolio:themechange", { detail: { theme: next } }));
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    applyTheme(isDark ? "light" : "dark");
  }

  function updateCharacterAria() {
    const isDark = document.documentElement.classList.contains("dark");
    const handle = $("#character-handle");
    if (!handle) return;
    handle.setAttribute("aria-pressed", String(isDark));
  }

  function initCharacterToggle() {
    const rig = $("#character-rig");
    const handle = $("#character-handle");
    const animCanvas = $("#character-anim-canvas");
    if (!rig || !handle || !animCanvas) return;

    const animCtx = animCanvas.getContext("2d");
    const SHEET_COLS = 10;
    const CELL_W = 240;
    const CELL_H = 248;
    const TOTAL_FRAMES = 89;
    const FPS = 25;
    const TRANSFORM_FRAME = 36; // Chainsaw bursts out here -> toggle theme!

    const sheetImg = new Image();
    let sheetReady = false;

    const idlePoster = new Image();
    idlePoster.onload = () => {
      if (!sheetReady && !isPlayingAnim) {
        animCtx.clearRect(0, 0, CELL_W, CELL_H);
        animCtx.drawImage(idlePoster, 0, 0, CELL_W, CELL_H);
      }
    };
    idlePoster.src = "assets/denji-idle.webp";

    sheetImg.onload = () => {
      sheetReady = true;
      if (!isPlayingAnim) {
        drawAnimFrame(isTransformed ? TOTAL_FRAMES - 1 : 0);
      }
    };
    sheetImg.onerror = () => {
      if (!idlePoster.complete) {
        animCanvas.hidden = true;
        const fb = $("#character-fallback-img");
        if (fb) fb.hidden = false;
      }
    };
    sheetImg.src = "assets/denji-pull-sheet.webp";
    if (sheetImg.complete && sheetImg.naturalWidth > 0) {
      sheetReady = true;
      drawAnimFrame(0);
    }

    const PULL_THRESHOLD = 24;
    const MAX_PULL = 48;

    let dragging = false;
    let startY = 0;
    let startX = 0;
    let currentPull = 0;
    let moved = false;
    let isPlayingAnim = false;
    let isTransformed = false;
    let animRaf = 0;

    function drawAnimFrame(frameIdx) {
      if (!sheetReady) return;
      const col = frameIdx % SHEET_COLS;
      const row = Math.floor(frameIdx / SHEET_COLS);
      animCtx.clearRect(0, 0, CELL_W, CELL_H);
      animCtx.drawImage(
        sheetImg,
        col * CELL_W,
        row * CELL_H,
        CELL_W,
        CELL_H,
        0,
        0,
        CELL_W,
        CELL_H
      );
    }

    function playPullTransformation() {
      const targetTransformed = !isTransformed;
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (!sheetReady || reduced) {
        isTransformed = targetTransformed;
        drawAnimFrame(isTransformed ? TOTAL_FRAMES - 1 : 0);
        toggleTheme();
        return;
      }

      cancelAnimationFrame(animRaf);
      isPlayingAnim = true;
      rig.classList.add("playing");

      let toggledThisRun = false;
      const startTime = performance.now();
      const frameDuration = 1000 / FPS;

      function step(now) {
        const elapsed = now - startTime;
        const offset = Math.min(TOTAL_FRAMES - 1, Math.floor(elapsed / frameDuration));
        const frame = targetTransformed ? offset : (TOTAL_FRAMES - 1 - offset);
        drawAnimFrame(frame);

        if (!toggledThisRun && offset >= TRANSFORM_FRAME) {
          toggledThisRun = true;
          toggleTheme();
        }

        if (offset < TOTAL_FRAMES - 1) {
          animRaf = requestAnimationFrame(step);
        } else {
          // Stay on Chainsaw Man (frame 88) or Human Denji (frame 0)
          isTransformed = targetTransformed;
          isPlayingAnim = false;
          rig.classList.remove("playing");
          drawAnimFrame(isTransformed ? TOTAL_FRAMES - 1 : 0);
          updateCharacterAria();
        }
      }

      animRaf = requestAnimationFrame(step);
    }

    function setPull(dy, dx = 0) {
      const clamped = Math.max(0, Math.min(MAX_PULL, dy * 0.65));
      currentPull = clamped;
      const tilt = Math.max(-10, Math.min(10, dx * -0.14));
      handle.style.transform = `translateY(${clamped}px) rotate(${tilt}deg)`;
      window.__characterState = { pull: clamped, tilt };

      const ready = clamped >= PULL_THRESHOLD;
      rig.classList.toggle("ready", ready);
    }

    function resetCharacter() {
      rig.classList.remove("dragging", "ready");
      handle.style.transform = "translateY(0px) rotate(0deg)";
      window.__characterState = { pull: 0, tilt: 0 };
      updateCharacterAria();
    }

    function quickPullAndToggle() {
      if (isPlayingAnim) return;
      rig.classList.remove("dragging");
      handle.style.transform = "translateY(14px) rotate(-2deg)";
      setTimeout(() => {
        resetCharacter();
        playPullTransformation();
      }, 110);
    }

    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (isPlayingAnim) return;
      dragging = true;
      moved = false;
      startY = e.clientY;
      startX = e.clientX;
      rig.classList.add("dragging");
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dy = e.clientY - startY;
      const dx = e.clientX - startX;
      if (Math.abs(dy) > 5 || Math.abs(dx) > 5) moved = true;
      setPull(dy, dx);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      try {
        handle.releasePointerCapture(e.pointerId);
      } catch (err) {}

      if (!moved) {
        quickPullAndToggle();
        return;
      }

      const shouldTrigger = currentPull >= PULL_THRESHOLD;
      resetCharacter();
      if (shouldTrigger && !isPlayingAnim) {
        playPullTransformation();
      }
    }

    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);

    handle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        quickPullAndToggle();
      }
    });

    updateCharacterAria();
  }

  // -------------------------------------------------------------------------
  // 8. MODALS (Project Detail + Preview, Lightbox Images/Videos, Command Palette)
  // -------------------------------------------------------------------------
  function openProjectModal(proj, year) {
    hideHoverPreview();
    const previewWrap = $("#modal-preview-wrap");
    if (proj.image) {
      $("#modal-preview-img").src = proj.image;
      $("#modal-preview-img").alt = `${proj.name} preview`;
      previewWrap.hidden = false;
    } else {
      previewWrap.hidden = true;
    }

    $("#modal-year").textContent = year;
    $("#modal-title").textContent = proj.name;
    $("#modal-tagline").textContent = proj.tagline;
    $("#modal-details").textContent = proj.details || proj.tagline;
    $("#modal-tags").innerHTML = (proj.tags || [])
      .map((t) => `<span class="stack-pill">${escapeHtml(t)}</span>`)
      .join("");
    $("#modal-gh-link").href = proj.githubUrl || DATA.github.url;
    $("#project-modal").hidden = false;
  }

  function closeProjectModal() {
    $("#project-modal").hidden = true;
  }

  function openLightbox(folderIdx, itemIdx) {
    const folders = DATA.creativeFolders || [];
    const folder = folders[folderIdx];
    if (!folder || !folder.items.length) return;

    activeLbFolder = folderIdx;
    activeLbIndex = (itemIdx + folder.items.length) % folder.items.length;
    const item = folder.items[activeLbIndex];

    const img = $("#lb-img");
    const vid = $("#lb-video");

    if (item.type === "video") {
      img.hidden = true;
      img.removeAttribute("src");
      vid.hidden = false;
      vid.src = item.src;
      vid.play().catch(() => {});
    } else {
      vid.pause();
      vid.hidden = true;
      vid.removeAttribute("src");
      img.hidden = false;
      img.src = item.src;
      img.alt = item.title;
    }

    $("#lb-title").textContent = item.title;
    $("#lb-cat").textContent = `${folder.folder} · ${activeLbIndex + 1} / ${folder.items.length}`;
    $("#lightbox-modal").hidden = false;
  }

  function closeLightbox() {
    const vid = $("#lb-video");
    vid.pause();
    vid.removeAttribute("src");
    $("#lightbox-modal").hidden = true;
  }

  // Command Palette
  let cmdSelected = 0;
  let cmdItems = [];

  function buildCommandItems(query = "") {
    const q = query.trim().toLowerCase();
    const base = [
      ...DATA.nav.map((n) => ({
        label: `Go to ${n.label}`,
        meta: "Navigate",
        action: () => document.querySelector(n.href)?.scrollIntoView({ behavior: "smooth" })
      })),
      ...DATA.work.flatMap((g) =>
        g.items.map((p) => ({
          label: p.name,
          meta: `Work · ${g.year}`,
          action: () => openProjectModal(p, g.year)
        }))
      ),
      ...(DATA.creativeFolders || []).map((f, fIdx) => ({
        label: f.folder,
        meta: `Finder · ${f.items.length} items`,
        action: () => {
          activeFinderFolder = fIdx;
          renderCreativeFinder();
          $("#creative")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      })),
      {
        label: "Toggle Dark / Light Theme",
        meta: "3D Character",
        action: toggleTheme
      },
      {
        label: "Open GitHub Profile",
        meta: "External",
        action: () => window.open(DATA.github.url, "_blank", "noopener,noreferrer")
      }
    ];

    cmdItems = q
      ? base.filter((i) => i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q))
      : base;
    cmdSelected = 0;
    renderCommandList();
  }

  function renderCommandList() {
    const list = $("#cmd-list");
    if (!cmdItems.length) {
      list.innerHTML = `<div class="cmd-item"><span class="cmd-item-meta">No matching commands</span></div>`;
      return;
    }
    list.innerHTML = cmdItems
      .map(
        (item, idx) => `
        <button class="cmd-item ${idx === cmdSelected ? "selected" : ""}" type="button" data-idx="${idx}">
          <span>${escapeHtml(item.label)}</span>
          <span class="cmd-item-meta">${escapeHtml(item.meta)}</span>
        </button>
      `
      )
      .join("");

    $$(".cmd-item", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = cmdItems[Number(btn.dataset.idx)];
        closeCmdPalette();
        target?.action();
      });
    });
  }

  function openCmdPalette() {
    $("#cmd-modal").hidden = false;
    const input = $("#cmd-input");
    input.value = "";
    buildCommandItems("");
    setTimeout(() => input.focus(), 10);
  }

  function closeCmdPalette() {
    $("#cmd-modal").hidden = true;
  }

  // Scroll Ruler
  function initScrollRuler() {
    const ruler = $("#scroll-ruler");
    const count = 24;
    ruler.innerHTML = Array.from({ length: count }, () => `<div class="ruler-tick"></div>`).join("");
    const ticks = $$(".ruler-tick", ruler);

    function update() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const activeIdx = Math.round(ratio * (count - 1));

      ticks.forEach((t, i) => {
        t.classList.toggle("active", i === activeIdx);
        t.classList.toggle("near", Math.abs(i - activeIdx) === 1);
      });

      $("#back-to-top").classList.toggle("visible", window.scrollY > 360);
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  let toastTimer;
  function copyText(text, message) {
    navigator.clipboard?.writeText(text).catch(() => {});
    const toast = $("#toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 1800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // -------------------------------------------------------------------------
  // 9. BOOTSTRAP
  // -------------------------------------------------------------------------
  renderProfile();
  renderWork();
  renderCreativeFinder();
  renderExperience();
  renderSocials();
  renderStack();
  renderGreetingAndStyle();
  initScrollReveals();
  initScrollRuler();
  initCharacterToggle();

  drawMonogram();
  startBannerLoop();

  window.addEventListener("resize", () => drawBanner());

  $("#location-pill")?.addEventListener("click", () => {
    copyText(DATA.profile.location, `${DATA.profile.location} · ${$("#ist-clock")?.textContent || "IST"}`);
  });

  $("#status-copy-btn").addEventListener("click", () => {
    copyText(DATA.profile.statusHandle, "Email copied!");
  });

  $("#back-to-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#modal-close").addEventListener("click", closeProjectModal);
  $("#project-modal").addEventListener("click", (e) => {
    if (e.target.id === "project-modal") closeProjectModal();
  });

  $("#lb-close").addEventListener("click", closeLightbox);
  $("#lb-prev").addEventListener("click", () => openLightbox(activeLbFolder, activeLbIndex - 1));
  $("#lb-next").addEventListener("click", () => openLightbox(activeLbFolder, activeLbIndex + 1));
  $("#lightbox-modal").addEventListener("click", (e) => {
    if (e.target.id === "lightbox-modal") closeLightbox();
  });

  $("#cmd-trigger").addEventListener("click", openCmdPalette);
  $("#cmd-modal").addEventListener("click", (e) => {
    if (e.target.id === "cmd-modal") closeCmdPalette();
  });
  $("#cmd-input").addEventListener("input", (e) => buildCommandItems(e.target.value));

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("#cmd-modal").hidden) openCmdPalette();
      else closeCmdPalette();
      return;
    }

    if (e.key === "Escape") {
      closeCmdPalette();
      closeProjectModal();
      closeLightbox();
      return;
    }

    if (!$("#lightbox-modal").hidden) {
      if (e.key === "ArrowLeft") openLightbox(activeLbFolder, activeLbIndex - 1);
      else if (e.key === "ArrowRight") openLightbox(activeLbFolder, activeLbIndex + 1);
      return;
    }

    if (!$("#cmd-modal").hidden && cmdItems.length) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        cmdSelected = (cmdSelected + 1) % cmdItems.length;
        renderCommandList();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        cmdSelected = (cmdSelected - 1 + cmdItems.length) % cmdItems.length;
        renderCommandList();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = cmdItems[cmdSelected];
        closeCmdPalette();
        target?.action();
      }
    }
  });
})();
