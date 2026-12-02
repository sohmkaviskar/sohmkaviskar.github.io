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
    const avatar = $("#hero-avatar");
    if (avatar) avatar.src = DATA.profile.avatarUrl;
    const heroName = $("#hero-name");
    if (heroName) heroName.textContent = DATA.profile.name;
    const heroLoc = $("#hero-location");
    if (heroLoc) heroLoc.textContent = DATA.profile.location;

    const heroBio = $("#hero-bio");
    if (heroBio) heroBio.textContent = DATA.profile.bio;
    document.title = `${DATA.profile.name} — Creative Builder`;

    const quoteText = $("#quote-text");
    if (quoteText) quoteText.textContent = `"${DATA.profile.quote.text}"`;
    const footerNote = $("#footer-note");
    if (footerNote) footerNote.textContent = DATA.profile.footerNote;

    updateIstClock();
    setInterval(updateIstClock, 30000);
  }

  function initScrollReveals() {
    const targets = $$(".section:not(.hero-section), .feed-section");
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
                <img class="year-folder-icon" src="assets/figma/imgIcon8.svg" alt="" width="15" height="15" aria-hidden="true" />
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
  let activeFinderFolder = 2; // Western folder open by default matching Figma design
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
    $("#experience-container").innerHTML =
      DATA.experience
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
        .join("") +
      `
        <div class="exp-resume-bar">
          <span class="exp-resume-label mono">Resume.pdf · 1 page</span>
          <div class="exp-resume-actions">
            <button class="exp-resume-btn" id="exp-resume-view" type="button">Interactive Viewer ↗</button>
            <a class="exp-resume-btn" href="Resume.pdf" download="Soham-Kaviskar-Resume.pdf">Download ↓</a>
          </div>
        </div>
      `;
    $("#exp-resume-view")?.addEventListener("click", () => openResumeModal("interactive"));
  }

  function getSocialSvg(icon) {
    const icons = {
      github: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
      x: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
      linkedin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z"/></svg>`,
      instagram: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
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
        const iconHtml = s.iconSrc
          ? `<img class="social-icon-img" src="${escapeHtml(s.iconSrc)}" alt="" width="15" height="15" aria-hidden="true" />`
          : getSocialSvg(s.icon);

        if (s.copyValue) {
          return `
            <button class="social-cell" type="button" data-copy="${escapeHtml(s.copyValue)}" data-label="${escapeHtml(s.name)}">
              <span class="social-left">
                <span class="social-icon">${iconHtml}</span>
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
              <span class="social-icon">${iconHtml}</span>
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

  // -------------------------------------------------------------------------
  // 6. INTERACTIVE "FEED HIM !" PLAYGROUND (Drag-to-Mouth + Parabolic Arcs)
  // -------------------------------------------------------------------------
  function initFeedHim() {
    const stage = $("#feed-stage");
    const pet = $("#feed-pet");
    const counterWrap = $("#feed-counter");
    const counterVal = $("#feed-count");
    if (!stage || !pet) return;

    let fedCount = 0;

    function spawnFoodSparkles(cx, cy) {
      const colors = ["#fbbf24", "#f97316", "#f43f5e", "#fde047"];
      for (let i = 0; i < 6; i++) {
        const dot = document.createElement("span");
        dot.className = "feed-sparkle";
        const angle = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const dist = 26 + Math.random() * 24;
        dot.style.left = `${Math.round(cx)}px`;
        dot.style.top = `${Math.round(cy)}px`;
        dot.style.background = colors[i % colors.length];
        dot.style.setProperty("--sx", `${Math.round(Math.cos(angle) * dist)}px`);
        dot.style.setProperty("--sy", `${Math.round(Math.sin(angle) * dist - 10)}px`);
        stage.appendChild(dot);
        setTimeout(() => dot.remove(), 620);
      }
    }

    function completeFeed(foodEl, foodName) {
      const stageRect = stage.getBoundingClientRect();
      const petRect = pet.getBoundingClientRect();
      const mouthX = petRect.left - stageRect.left + petRect.width / 2;
      const mouthY = petRect.top - stageRect.top + petRect.height * 0.56;

      fedCount += 1;
      if (counterWrap && counterVal) {
        counterVal.textContent = String(fedCount);
        counterWrap.hidden = false;
      }

      pet.classList.remove("is-anticipation", "is-mouth-open", "is-happy");
      void pet.offsetWidth;
      pet.classList.add("is-happy");

      spawnFoodSparkles(mouthX, mouthY);

      const yum = document.createElement("span");
      yum.className = "feed-yum mono";
      yum.textContent = `+1 ${foodName}!`;
      yum.style.left = `${Math.round(mouthX)}px`;
      yum.style.top = `${Math.round(petRect.top - stageRect.top - 8)}px`;
      stage.appendChild(yum);
      setTimeout(() => yum.remove(), 950);

      // Respawn snack with spring pop after chew
      setTimeout(() => {
        foodEl.style.transform = "";
        foodEl.style.opacity = "";
        foodEl.classList.remove("is-eating", "is-dragging");
        foodEl.classList.add("is-respawning");
        setTimeout(() => foodEl.classList.remove("is-respawning"), 420);
      }, 480);
    }

    function tossFoodArc(foodEl, foodName) {
      if (foodEl.classList.contains("is-eating")) return;
      const petRect = pet.getBoundingClientRect();
      const foodRect = foodEl.getBoundingClientRect();

      const dx = petRect.left + petRect.width / 2 - (foodRect.left + foodRect.width / 2);
      const dy = petRect.top + petRect.height * 0.58 - (foodRect.top + foodRect.height / 2);
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      foodEl.classList.add("is-eating");
      pet.classList.remove("is-happy", "is-anticipation");
      void pet.offsetWidth;
      pet.classList.add("is-anticipation");

      if (reduced) {
        completeFeed(foodEl, foodName);
        return;
      }

      const peakLift = Math.max(54, Math.abs(dx) * 0.24);
      const ctrlX = dx * 0.45;
      const ctrlY = Math.min(0, dy) - peakLift;
      const dur = 380;
      const start = performance.now();
      const spinDir = dx >= 0 ? 1 : -1;

      function arcStep(now) {
        const raw = Math.min(1, (now - start) / dur);
        const t = raw * raw * (1.6 - 0.6 * raw);
        const omt = 1 - t;
        const x = 2 * omt * t * ctrlX + t * t * dx;
        const y = 2 * omt * t * ctrlY + t * t * dy;
        const sc = 1 - 0.82 * Math.pow(t, 1.4);
        const rot = spinDir * t * 24;
        const op = raw > 0.78 ? Math.max(0, 1 - (raw - 0.78) / 0.22) : 1;

        foodEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        foodEl.style.opacity = op.toFixed(2);

        if (raw < 1) {
          requestAnimationFrame(arcStep);
        } else {
          completeFeed(foodEl, foodName);
        }
      }

      requestAnimationFrame(arcStep);
    }

    // Pointer Drag-to-Mouth + Click-to-Toss on every food item
    $$(".food-item", stage).forEach((btn) => {
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let curDx = 0;
      let curDy = 0;

      function getMouthDistance(foodClientX, foodClientY) {
        const petRect = pet.getBoundingClientRect();
        const mx = petRect.left + petRect.width / 2;
        const my = petRect.top + petRect.height * 0.58;
        return Math.hypot(foodClientX - mx, foodClientY - my);
      }

      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        if (btn.classList.contains("is-eating")) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        curDx = 0;
        curDy = 0;
        btn.classList.add("is-dragging");
        btn.setPointerCapture(e.pointerId);
      });

      btn.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        curDx = e.clientX - startX;
        curDy = e.clientY - startY;
        if (Math.abs(curDx) > 6 || Math.abs(curDy) > 6) moved = true;

        const tilt = Math.max(-14, Math.min(14, curDx * 0.08));
        btn.style.transform = `translate3d(${curDx.toFixed(1)}px, ${curDy.toFixed(1)}px, 0) scale(1.16) rotate(${tilt.toFixed(1)}deg)`;

        const r = btn.getBoundingClientRect();
        const dist = getMouthDistance(r.left + r.width / 2, r.top + r.height / 2);
        pet.classList.toggle("is-mouth-open", dist < 125);
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        try { btn.releasePointerCapture(e.pointerId); } catch (_) {}
        pet.classList.remove("is-mouth-open");

        if (!moved) {
          btn.classList.remove("is-dragging");
          btn.style.transform = "";
          tossFoodArc(btn, btn.dataset.food || "snack");
          return;
        }

        const r = btn.getBoundingClientRect();
        const petRect = pet.getBoundingClientRect();
        const fx = r.left + r.width / 2;
        const fy = r.top + r.height / 2;
        const mx = petRect.left + petRect.width / 2;
        const my = petRect.top + petRect.height * 0.58;
        const dist = Math.hypot(fx - mx, fy - my);

        if (dist < 105) {
          // Dropped inside mouth zone -> swallow into mouth!
          btn.classList.remove("is-dragging");
          btn.classList.add("is-eating");
          const snapDx = curDx + (mx - fx);
          const snapDy = curDy + (my - fy);
          btn.style.transition = "transform 0.16s cubic-bezier(0.55, 0.06, 0.68, 0.19), opacity 0.16s ease";
          btn.style.transform = `translate3d(${snapDx.toFixed(1)}px, ${snapDy.toFixed(1)}px, 0) scale(0.12)`;
          btn.style.opacity = "0";
          setTimeout(() => {
            btn.style.transition = "";
            completeFeed(btn, btn.dataset.food || "snack");
          }, 160);
        } else {
          // Dropped outside mouth -> spring back smoothly
          btn.classList.remove("is-dragging");
          btn.style.transition = "transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1)";
          btn.style.transform = "translate3d(0px, 0px, 0)";
          setTimeout(() => {
            btn.style.transition = "";
            btn.style.transform = "";
          }, 370);
        }
      }

      btn.addEventListener("pointerup", endDrag);
      btn.addEventListener("pointercancel", endDrag);
    });

    pet.addEventListener("click", () => {
      pet.classList.remove("is-happy");
      void pet.offsetWidth;
      pet.classList.add("is-happy");
    });

    // Hero pixel laptop mascot hop interaction
    const heroMascot = $("#hero-mascot");
    if (heroMascot) {
      heroMascot.addEventListener("click", () => {
        heroMascot.classList.remove("is-hopping");
        void heroMascot.offsetWidth;
        heroMascot.classList.add("is-hopping");
      });
    }
  }

  // -------------------------------------------------------------------------
  // 7. THEME TOGGLE (Triggered by 3D Denji Transformation)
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
    const handle = $("#denji-handle");
    if (handle) handle.setAttribute("aria-pressed", String(next === "dark"));
    window.dispatchEvent(new CustomEvent("portfolio:themechange", { detail: { theme: next } }));
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    applyTheme(isDark ? "light" : "dark");
  }

  window.__denjiThemeToggle = toggleTheme;

  // -------------------------------------------------------------------------
  // 8. MODALS (Project Detail + Preview, Lightbox Images/Videos, Command Palette)
  // -------------------------------------------------------------------------
  function openProjectModal(proj, year) {
    hideHoverPreview();
    const imgEl = $("#modal-preview-img");
    const placeholderEl = $("#modal-preview-placeholder");
    if (proj.image) {
      imgEl.src = proj.image;
      imgEl.alt = `${proj.name} preview`;
      imgEl.hidden = false;
      if (placeholderEl) placeholderEl.hidden = true;
    } else {
      imgEl.hidden = true;
      imgEl.removeAttribute("src");
      if (placeholderEl) {
        placeholderEl.hidden = false;
        const lbl = $("#modal-placeholder-label");
        if (lbl) lbl.textContent = proj.name.toUpperCase();
      }
    }

    $("#modal-year").textContent = year;
    $("#modal-title").textContent = proj.name;
    $("#modal-tagline").textContent = proj.tagline;
    $("#modal-details").textContent = proj.details || proj.tagline;
    $("#modal-tags").innerHTML = (proj.tags || [])
      .map((t) => `<span class="split-tag-pill">${escapeHtml(t)}</span>`)
      .join("");
    $("#modal-gh-link").href = proj.githubUrl || DATA.github.url;
    $("#project-modal").hidden = false;
    syncModalScrollLock();
  }

  function closeProjectModal() {
    const modal = $("#project-modal");
    if (modal && document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (modal) modal.hidden = true;
    syncModalScrollLock();
  }

  let lastLbMediaDims = null;

  function fitLightboxToMedia(natW, natH, isVideo) {
    const card = $("#lightbox-modal .split-modal-card");
    if (!card || !natW || !natH) return;
    lastLbMediaDims = { w: natW, h: natH, isVideo: Boolean(isVideo) };
    card.style.setProperty("--lb-aspect", `${natW} / ${natH}`);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw <= 780) {
      card.style.removeProperty("--lb-media-w");
      card.style.removeProperty("--lb-media-h");
      return;
    }

    const sidebarW = 272;
    const maxMediaW = Math.max(320, Math.min(820, vw - 32 - sidebarW));
    const maxMediaH = Math.max(320, Math.min(720, Math.round(vh * 0.86)));
    const scale = Math.min(maxMediaW / natW, maxMediaH / natH);
    const minStageW = isVideo ? 320 : 260;
    const targetW = Math.min(maxMediaW, Math.max(minStageW, Math.round(natW * scale)));
    const targetH = Math.min(maxMediaH, Math.max(340, Math.round(natH * scale)));

    card.style.setProperty("--lb-media-w", `${targetW}px`);
    card.style.setProperty("--lb-media-h", `${targetH}px`);
  }

  window.addEventListener("resize", () => {
    if (!$("#lightbox-modal")?.hidden && lastLbMediaDims) {
      fitLightboxToMedia(lastLbMediaDims.w, lastLbMediaDims.h, lastLbMediaDims.isVideo);
    }
  });

  function openLightbox(folderIdx, itemIdx, dir = 0) {
    const folders = DATA.creativeFolders || [];
    const folder = folders[folderIdx];
    if (!folder || !folder.items.length) return;

    activeLbFolder = folderIdx;
    activeLbIndex = (itemIdx + folder.items.length) % folder.items.length;
    const item = folder.items[activeLbIndex];

    const img = $("#lb-img");
    const vid = $("#lb-video");
    const vpControls = $("#vp-controls");
    const vpStatus = $("#vp-status");
    const mediaPane = img?.parentElement;

    if (mediaPane && dir !== 0) {
      mediaPane.classList.remove("lb-dir-next", "lb-dir-prev");
      void mediaPane.offsetWidth;
      mediaPane.classList.add(dir > 0 ? "lb-dir-next" : "lb-dir-prev");
    }

    if (item.type === "video") {
      img.hidden = true;
      img.onload = null;
      img.removeAttribute("src");
      vid.hidden = false;
      if (vpControls) vpControls.hidden = false;
      if (vpStatus) vpStatus.hidden = true;
      vid.playbackRate = window.__vpSpeed || 1;
      vid.onloadedmetadata = () => {
        if (vid.videoWidth && vid.videoHeight) {
          fitLightboxToMedia(vid.videoWidth, vid.videoHeight, true);
        }
      };
      vid.src = item.src;
      if (vid.readyState >= 1 && vid.videoWidth && vid.videoHeight) {
        fitLightboxToMedia(vid.videoWidth, vid.videoHeight, true);
      }
      vid.play().catch(() => {});
      window.__syncVideoUI?.();
    } else {
      vid.pause();
      vid.onloadedmetadata = null;
      vid.hidden = true;
      vid.removeAttribute("src");
      if (vpControls) vpControls.hidden = true;
      if (vpStatus) vpStatus.hidden = true;
      img.hidden = false;
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
          fitLightboxToMedia(img.naturalWidth, img.naturalHeight, false);
        }
      };
      img.src = item.src;
      img.alt = item.title;
      if (img.complete && img.naturalWidth && img.naturalHeight) {
        fitLightboxToMedia(img.naturalWidth, img.naturalHeight, false);
      }
    }

    $("#lb-desc").textContent = `${folder.folder} — ${folder.subtitle || "Selected visual work and direction study."}`;
    $("#lb-folder-subtitle").textContent = `${item.type === "video" ? "Video sequence" : "High-resolution still"} · ${activeLbIndex + 1} of ${folder.items.length}`;
    $("#lb-title").textContent = item.title;
    $("#lb-cat").textContent = `${activeLbIndex + 1}/${folder.items.length}`;
    $("#lb-tags").innerHTML = [item.tag, folder.shortLabel || folder.folder]
      .filter(Boolean)
      .map((t) => `<span class="split-tag-pill">${escapeHtml(t)}</span>`)
      .join("");
    const openRaw = $("#lb-open-raw");
    if (openRaw) openRaw.href = item.src;

    $("#lightbox-modal").hidden = false;
    syncModalScrollLock();
  }

  function closeLightbox() {
    const modal = $("#lightbox-modal");
    const vid = $("#lb-video");
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
    const vpControls = $("#vp-controls");
    const vpStatus = $("#vp-status");
    if (vpControls) vpControls.hidden = true;
    if (vpStatus) vpStatus.hidden = true;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (modal && document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (modal) modal.hidden = true;
    syncModalScrollLock();
  }

  // Custom Cinematic Video Player Controller
  function initCustomVideoPlayer() {
    const stage = $("#lb-media-stage");
    const vid = $("#lb-video");
    const playBtn = $("#vp-play");
    const seek = $("#vp-seek");
    const timeEl = $("#vp-time");
    const muteBtn = $("#vp-mute");
    const speedBtn = $("#vp-speed");
    const fsBtn = $("#vp-fs");
    const statusWrap = $("#vp-status");
    const statusIcon = $("#vp-status-icon");
    if (!vid || !playBtn || !seek) return;

    const speeds = [1, 1.5, 2, 0.5];
    let speedIdx = 0;
    let statusTimer = 0;

    function fmtTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, "0")}`;
    }

    function flashStatus(symbol) {
      if (!statusWrap || !statusIcon) return;
      statusIcon.textContent = symbol;
      statusWrap.hidden = false;
      statusWrap.classList.remove("is-pop");
      void statusWrap.offsetWidth;
      statusWrap.classList.add("is-pop");
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        statusWrap.hidden = true;
      }, 420);
    }

    function syncVideoUI() {
      const playing = !vid.paused && !vid.ended;
      playBtn.textContent = playing ? "⏸" : "▶";
      muteBtn.textContent = vid.muted || vid.volume === 0 ? "🔇" : "🔊";
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0;
      const pct = dur ? (vid.currentTime / dur) * 100 : 0;
      seek.value = pct.toFixed(2);
      seek.style.setProperty("--vp-prog", `${pct.toFixed(2)}%`);
      timeEl.textContent = `${fmtTime(vid.currentTime)} / ${fmtTime(dur)}`;
      if (stage) stage.classList.toggle("is-paused", !playing);
    }
    window.__syncVideoUI = syncVideoUI;

    function togglePlay() {
      if (vid.hidden) return;
      if (vid.paused) {
        vid.play().catch(() => {});
        flashStatus("▶");
      } else {
        vid.pause();
        flashStatus("⏸");
      }
      syncVideoUI();
    }
    window.__toggleLightboxVideoPlay = togglePlay;

    function toggleMute() {
      if (vid.hidden) return;
      vid.muted = !vid.muted;
      syncVideoUI();
    }
    window.__toggleLightboxVideoMute = toggleMute;

    let savedScrollBeforeFs = null;
    function toggleFullscreen() {
      if (!stage || vid.hidden) return;
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        savedScrollBeforeFs = window.scrollY;
        stage.requestFullscreen?.().catch(() => {});
      }
    }
    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && savedScrollBeforeFs !== null) {
        const y = savedScrollBeforeFs;
        savedScrollBeforeFs = null;
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
    });
    window.__toggleLightboxVideoFs = toggleFullscreen;

    playBtn.addEventListener("click", (e) => { e.stopPropagation(); togglePlay(); });
    vid.addEventListener("click", (e) => { e.stopPropagation(); togglePlay(); });
    muteBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleMute(); });
    fsBtn?.addEventListener("click", (e) => { e.stopPropagation(); toggleFullscreen(); });

    speedBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      speedIdx = (speedIdx + 1) % speeds.length;
      const nextRate = speeds[speedIdx];
      window.__vpSpeed = nextRate;
      vid.playbackRate = nextRate;
      speedBtn.textContent = `${nextRate}×`;
    });

    seek.addEventListener("input", (e) => {
      e.stopPropagation();
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0;
      if (dur) vid.currentTime = (parseFloat(seek.value) / 100) * dur;
      syncVideoUI();
    });

    vid.addEventListener("timeupdate", syncVideoUI);
    vid.addEventListener("loadedmetadata", syncVideoUI);
    vid.addEventListener("play", syncVideoUI);
    vid.addEventListener("pause", syncVideoUI);
    vid.addEventListener("waiting", () => {
      if (!vid.hidden && statusWrap && statusIcon) {
        statusIcon.textContent = "⏳";
        statusWrap.hidden = false;
      }
    });
    vid.addEventListener("canplay", () => {
      if (statusWrap && statusIcon?.textContent === "⏳") statusWrap.hidden = true;
    });
  }

  // Interactive Resume Viewer Modal
  let activeResumeTab = "interactive";
  let activeResumeSection = "all";
  let activeResumeSkill = "";

  function syncModalScrollLock() {
    const anyOpen =
      !$("#resume-modal")?.hidden ||
      !$("#project-modal")?.hidden ||
      !$("#lightbox-modal")?.hidden ||
      !$("#cmd-modal")?.hidden;
    document.documentElement.classList.toggle("is-modal-open", anyOpen);
  }

  function renderInteractiveResume() {
    const body = $("#resume-interactive-body");
    if (!body) return;

    const showExp = activeResumeSection === "all" || activeResumeSection === "experience";
    const showProj = activeResumeSection === "all" || activeResumeSection === "projects";
    const showStack = activeResumeSection === "all" || activeResumeSection === "stack";
    const showEdu = activeResumeSection === "all" || activeResumeSection === "education";

    const workExperiences = DATA.experience.filter((e) => !/bachelor|bba|university/i.test(e.role + " " + e.org));
    const educationItems = DATA.experience.filter((e) => /bachelor|bba|university/i.test(e.role + " " + e.org));
    const allProjects = DATA.work.flatMap((group) =>
      group.items.map((item, idx) => ({ item, year: group.year, idx }))
    );
    const skillLower = activeResumeSkill.toLowerCase();

    const filteredProjects = skillLower
      ? allProjects.filter(({ item }) => {
          const hay = `${item.name} ${item.tagline} ${item.details || ""} ${(item.tags || []).join(" ")}`.toLowerCase();
          return hay.includes(skillLower);
        })
      : allProjects;

    const linkedinSocial = DATA.socials.find((s) => s.icon === "linkedin");
    const xSocial = DATA.socials.find((s) => s.icon === "x");
    const instagramSocial = DATA.socials.find((s) => s.icon === "instagram");
    const emailValue = DATA.profile.statusHandle || "kaviskarsoham582@gmail.com";

    body.innerHTML = `
      <article class="resume-sheet">
        <header class="resume-sheet-header">
          <div class="resume-sheet-identity">
            <h2 class="resume-sheet-name">${escapeHtml(DATA.profile.name)}</h2>
            <p class="resume-sheet-role">${escapeHtml(DATA.profile.headline)}</p>
          </div>
          <div class="resume-contact-row">
            <span class="resume-contact-chip mono">${escapeHtml(DATA.profile.location)}</span>
            <button class="resume-contact-chip resume-contact-btn mono" type="button" id="resume-copy-email" title="Copy email address">${escapeHtml(emailValue)} ⧉</button>
            <a class="resume-contact-chip resume-contact-btn mono" href="${escapeHtml(DATA.github.url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            ${linkedinSocial ? `<a class="resume-contact-chip resume-contact-btn mono" href="${escapeHtml(linkedinSocial.url)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>` : ""}
            ${xSocial ? `<a class="resume-contact-chip resume-contact-btn mono" href="${escapeHtml(xSocial.url)}" target="_blank" rel="noopener noreferrer">X ↗</a>` : ""}
            ${instagramSocial ? `<a class="resume-contact-chip resume-contact-btn mono" href="${escapeHtml(instagramSocial.url)}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>` : ""}
          </div>
          <p class="resume-sheet-summary">${escapeHtml(DATA.profile.bio)}</p>
        </header>

        ${
          activeResumeSkill
            ? `
          <div class="resume-skill-banner">
            <span class="mono">Filtering by skill: <strong>${escapeHtml(activeResumeSkill)}</strong> (${filteredProjects.length} matching projects)</span>
            <button class="resume-clear-skill mono" type="button" id="resume-clear-skill">Clear filter ✕</button>
          </div>
        `
            : ""
        }

        ${
          showExp
            ? `
          <section class="resume-section">
            <h3 class="resume-section-heading mono">EXPERIENCE</h3>
            <div class="resume-entries">
              ${workExperiences
                .map(
                  (exp) => `
                <div class="resume-entry">
                  <div class="resume-entry-top">
                    <div>
                      <div class="resume-entry-title">${escapeHtml(exp.role)}</div>
                      <div class="resume-entry-org">${escapeHtml(exp.org)}</div>
                    </div>
                    <span class="resume-entry-period mono">${escapeHtml(exp.period)}</span>
                  </div>
                  <p class="resume-entry-desc">${escapeHtml(exp.summary)}</p>
                </div>
              `
                )
                .join("")}
            </div>
          </section>
        `
            : ""
        }

        ${
          showProj
            ? `
          <section class="resume-section">
            <div class="resume-section-top">
              <h3 class="resume-section-heading mono">SELECTED TECHNICAL PROJECTS</h3>
              <span class="resume-section-hint mono">Click any project to inspect preview ↗</span>
            </div>
            <div class="resume-project-list">
              ${
                filteredProjects.length
                  ? filteredProjects
                      .map(
                        ({ item, year }) => `
                    <div class="resume-project-card" data-resume-project="${escapeHtml(item.name)}" data-resume-year="${escapeHtml(year)}">
                      <div class="resume-entry-top">
                        <button class="resume-project-open" type="button" data-open-proj="${escapeHtml(item.name)}" data-open-year="${escapeHtml(year)}">
                          <span class="resume-entry-title">${escapeHtml(item.name)}</span>
                          <span class="resume-project-open-arrow mono">Preview ↗</span>
                        </button>
                        <span class="resume-entry-period mono">${escapeHtml(year)}</span>
                      </div>
                      <p class="resume-entry-desc">${escapeHtml(item.details || item.tagline)}</p>
                      <div class="resume-tag-row">
                        ${(item.tags || [])
                          .map((tag) => {
                            const active = skillLower && tag.toLowerCase().includes(skillLower);
                            return `<button class="resume-tag-chip ${active ? "is-active" : ""}" type="button" data-skill-filter="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
                          })
                          .join("")}
                      </div>
                    </div>
                  `
                      )
                      .join("")
                  : `<p class="resume-empty mono">No listed projects match “${escapeHtml(activeResumeSkill)}”.</p>`
              }
            </div>
          </section>
        `
            : ""
        }

        ${
          showStack
            ? `
          <section class="resume-section">
            <div class="resume-section-top">
              <h3 class="resume-section-heading mono">TECHNICAL STACK</h3>
              <span class="resume-section-hint mono">Click any skill to highlight matching work</span>
            </div>
            <div class="resume-stack-grid">
              ${DATA.stack
                .map(
                  (grp) => `
                <div class="resume-stack-row">
                  <span class="resume-stack-cat mono">${escapeHtml(grp.category)}</span>
                  <div class="resume-tag-row">
                    ${grp.items
                      .map((skill) => {
                        const active = skillLower === skill.toLowerCase();
                        return `<button class="resume-tag-chip ${active ? "is-active" : ""}" type="button" data-skill-filter="${escapeHtml(skill)}">${escapeHtml(skill)}</button>`;
                      })
                      .join("")}
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </section>
        `
            : ""
        }

        ${
          showEdu
            ? `
          <section class="resume-section">
            <h3 class="resume-section-heading mono">EDUCATION & WORKING STYLE</h3>
            <div class="resume-entries">
              ${educationItems
                .map(
                  (edu) => `
                <div class="resume-entry">
                  <div class="resume-entry-top">
                    <div>
                      <div class="resume-entry-title">${escapeHtml(edu.role)}</div>
                      <div class="resume-entry-org">${escapeHtml(edu.org)}</div>
                    </div>
                    <span class="resume-entry-period mono">${escapeHtml(edu.period)}</span>
                  </div>
                  <p class="resume-entry-desc">${escapeHtml(edu.summary)}</p>
                </div>
              `
                )
                .join("")}
            </div>
            <ul class="resume-bullets">
              ${(DATA.workingStyle || []).map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
            </ul>
          </section>
        `
            : ""
        }
      </article>
    `;

    $("#resume-copy-email", body)?.addEventListener("click", () => {
      copyText(emailValue, "Email");
    });

    $("#resume-clear-skill", body)?.addEventListener("click", () => {
      activeResumeSkill = "";
      renderInteractiveResume();
    });

    $$("[data-skill-filter]", body).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nextSkill = btn.dataset.skillFilter || "";
        activeResumeSkill = activeResumeSkill.toLowerCase() === nextSkill.toLowerCase() ? "" : nextSkill;
        renderInteractiveResume();
      });
    });

    $$("[data-open-proj]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.openProj;
        const year = btn.dataset.openYear;
        const group = DATA.work.find((g) => g.year === year);
        const proj = group?.items.find((p) => p.name === name);
        if (proj) {
          closeResumeModal();
          openProjectModal(proj, year);
        }
      });
    });
  }

  function setResumeTab(tab) {
    activeResumeTab = tab === "pdf" ? "pdf" : "interactive";
    const isPdf = activeResumeTab === "pdf";

    $$("[data-resume-tab]").forEach((btn) => {
      const active = btn.dataset.resumeTab === activeResumeTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const filters = $("#resume-filters");
    const interactiveBody = $("#resume-interactive-body");
    const pdfWrap = $("#resume-pdf-wrap");
    const pdfFrame = $("#resume-pdf-frame");

    if (filters) filters.hidden = isPdf;
    if (interactiveBody) interactiveBody.hidden = isPdf;
    if (pdfWrap) pdfWrap.hidden = !isPdf;

    if (isPdf && pdfFrame && !pdfFrame.getAttribute("src")) {
      pdfFrame.setAttribute("src", pdfFrame.dataset.src || "Resume.pdf#view=FitH");
    }
  }

  function setResumeSection(section) {
    activeResumeSection = section || "all";
    $$("[data-resume-section]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.resumeSection === activeResumeSection);
    });
    renderInteractiveResume();
  }

  function openResumeModal(initialTab = "interactive", initialSection = "all") {
    const modal = $("#resume-modal");
    if (!modal) return;
    activeResumeSection = initialSection || "all";
    activeResumeSkill = "";
    setResumeSection(activeResumeSection);
    setResumeTab(initialTab);
    modal.hidden = false;
    syncModalScrollLock();
    setTimeout(() => $("#resume-close")?.focus(), 20);
  }

  function closeResumeModal() {
    const modal = $("#resume-modal");
    if (!modal) return;
    if (document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    modal.hidden = true;
    syncModalScrollLock();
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
        label: "Open Interactive Resume",
        meta: "Interactive · Resume",
        action: () => openResumeModal("interactive")
      },
      {
        label: "View Resume (PDF)",
        meta: "PDF Preview",
        action: () => openResumeModal("pdf")
      },
      {
        label: "Download Resume.pdf",
        meta: "PDF",
        action: () => {
          const a = document.createElement("a");
          a.href = "Resume.pdf";
          a.download = "Soham-Kaviskar-Resume.pdf";
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      },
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
    syncModalScrollLock();
    const input = $("#cmd-input");
    input.value = "";
    buildCommandItems("");
    setTimeout(() => input.focus(), 10);
  }

  function closeCmdPalette() {
    const modal = $("#cmd-modal");
    if (modal && document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (modal) modal.hidden = true;
    syncModalScrollLock();
  }

  // Back to Top visibility
  function initBackToTop() {
    const btn = $("#back-to-top");
    if (!btn) return;
    function update() {
      btn.classList.toggle("visible", window.scrollY > 360);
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
  initFeedHim();
  initCustomVideoPlayer();
  initScrollReveals();
  initBackToTop();

  $("#location-pill")?.addEventListener("click", () => {
    copyText(DATA.profile.location, `${DATA.profile.location} · ${$("#ist-clock")?.textContent || "IST"}`);
  });

  $("#back-to-top")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#modal-close")?.addEventListener("click", closeProjectModal);
  $("#project-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "project-modal") closeProjectModal();
  });

  $("#lb-close")?.addEventListener("click", closeLightbox);
  $("#lb-prev")?.addEventListener("click", () => openLightbox(activeLbFolder, activeLbIndex - 1, -1));
  $("#lb-next")?.addEventListener("click", () => openLightbox(activeLbFolder, activeLbIndex + 1, 1));
  $("#lightbox-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "lightbox-modal") closeLightbox();
  });

  $("#hero-resume-link")?.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openResumeModal("interactive");
  });

  $("#resume-close")?.addEventListener("click", closeResumeModal);
  $("#resume-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "resume-modal") closeResumeModal();
  });
  $("#resume-print")?.addEventListener("click", () => {
    const frame = $("#resume-pdf-frame");
    if (activeResumeTab === "pdf" && frame?.contentWindow) {
      try {
        frame.contentWindow.print();
        return;
      } catch (_) {}
    }
    window.open("Resume.pdf", "_blank", "noopener,noreferrer");
  });
  $$("[data-resume-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setResumeTab(btn.dataset.resumeTab));
  });
  $$("[data-resume-section]").forEach((btn) => {
    btn.addEventListener("click", () => setResumeSection(btn.dataset.resumeSection));
  });

  $("#cmd-trigger")?.addEventListener("click", openCmdPalette);
  $("#cmd-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "cmd-modal") closeCmdPalette();
  });
  $("#cmd-input")?.addEventListener("input", (e) => buildCommandItems(e.target.value));

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("#cmd-modal").hidden) openCmdPalette();
      else closeCmdPalette();
      return;
    }

    if (e.key === "Escape") {
      closeCmdPalette();
      closeResumeModal();
      closeProjectModal();
      closeLightbox();
      return;
    }

    if (!$("#lightbox-modal").hidden) {
      if (e.key === "ArrowLeft") openLightbox(activeLbFolder, activeLbIndex - 1, -1);
      else if (e.key === "ArrowRight") openLightbox(activeLbFolder, activeLbIndex + 1, 1);
      else if (e.key === " " && !$("#lb-video").hidden) {
        e.preventDefault();
        window.__toggleLightboxVideoPlay?.();
      } else if (e.key.toLowerCase() === "m" && !$("#lb-video").hidden) {
        window.__toggleLightboxVideoMute?.();
      } else if (e.key.toLowerCase() === "f" && !$("#lb-video").hidden) {
        window.__toggleLightboxVideoFs?.();
      }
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
