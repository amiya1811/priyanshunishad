/**
 * Main Application Entry — Hydrates Reference 1, Reference 2,
 * Editorial Cover Collage, All Reels Pop-Up, Background Music & Clean Contact.
 */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const videoMap = new Map(DATA.videos.map((v) => [v.id, v]));
  let setVaultFilter = null;

  document.addEventListener("DOMContentLoaded", () => {
    window.PortfolioPlayer.init(DATA.videos);

    const featured = DATA.videos.filter((v) => v.ref1Featured);
    window.Carousel3D.init(featured, (id) => window.PortfolioPlayer.openById(id));

    renderRef2Panels();
    renderServices();
    renderCollage();
    renderAllReelsPopup();
    populateResumeModal();
    initBackgroundMusic();
    bindNavigationAndForms();

    window.PortfolioAnimations.init();
  });

  /* ------------------------------------------------------------------------
     2.2 LARGE STACKED STORYTELLING PANELS
     ------------------------------------------------------------------------ */
  function renderRef2Panels() {
    const stack = document.getElementById("ref2-panels-stack");
    if (!stack) return;
    stack.innerHTML = "";

    DATA.ref2Panels.forEach((panel) => {
      const vidObj = videoMap.get(panel.videoId);
      if (!vidObj) return;

      const article = document.createElement("article");
      article.className = "ref2-panel-card";
      article.setAttribute("tabindex", "0");
      article.setAttribute("role", "button");
      article.setAttribute("aria-label", `Play ${vidObj.title}`);
      article.setAttribute("data-cursor", "PLAY");

      const img = document.createElement("img");
      img.src = `assets/thumbnails/${vidObj.thumb}`;
      img.alt = vidObj.title;
      img.loading = "lazy";

      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.poster = `assets/thumbnails/${vidObj.thumb}`;

      const scrim = document.createElement("div");
      scrim.className = "ref2-panel-scrim";

      const inner = document.createElement("div");
      inner.className = "ref2-panel-inner";
      inner.innerHTML = `
        <div class="ref2-panel-top">
          <span class="ref2-panel-eyebrow">${panel.eyebrow}</span>
          <span class="ref2-panel-date">${panel.dateMeta}</span>
        </div>
        <div class="ref2-panel-bottom">
          <h3 class="ref2-panel-statement">${panel.statement}</h3>
          <div class="ref2-panel-foot">
            <span class="ref2-panel-tag">${panel.tag}</span>
            <span class="ref2-panel-watch">${vidObj.title} &rarr;</span>
          </div>
        </div>
      `;

      article.append(img, video, scrim, inner);
      window.PortfolioPlayer.attachLazyInlineVideo(article, video, vidObj.file, true);

      article.addEventListener("click", () => window.PortfolioPlayer.openById(vidObj.id));
      article.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.PortfolioPlayer.openById(vidObj.id);
        }
      });

      stack.appendChild(article);
    });
  }

  /* ------------------------------------------------------------------------
     2.3 INTERACTIVE SERVICES + LIVE VIDEO PREVIEW WINDOW
     ------------------------------------------------------------------------ */
  function renderServices() {
    const listEl = document.getElementById("services-list");
    const previewFrame = document.getElementById("service-preview-frame");
    const posterEl = document.getElementById("service-preview-poster");
    const videoEl = document.getElementById("service-preview-video");
    const titleEl = document.getElementById("service-preview-title");
    const captionEl = document.getElementById("service-preview-caption");
    if (!listEl || !previewFrame) return;

    let activeServiceIdx = 0;

    function activateService(idx) {
      activeServiceIdx = idx;
      const srv = DATA.services[idx];
      const vidObj = videoMap.get(srv.videoId);
      if (!vidObj) return;

      listEl.querySelectorAll(".service-item-btn").forEach((btn, i) => {
        btn.classList.toggle("is-active", i === idx);
        btn.setAttribute("aria-selected", i === idx ? "true" : "false");
      });

      posterEl.src = `assets/thumbnails/${vidObj.thumb}`;
      posterEl.alt = vidObj.title;
      titleEl.textContent = vidObj.title;
      captionEl.textContent = srv.caption;

      previewFrame.classList.remove("is-playing");
      videoEl.pause();
      videoEl.src = `assets/videos/${vidObj.file}`;
      previewFrame.classList.add("is-playing");
      videoEl.play().catch(() => {});
    }

    listEl.innerHTML = "";
    DATA.services.forEach((srv, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "service-item-btn" + (idx === 0 ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.textContent = srv.label;

      btn.addEventListener("mouseenter", () => activateService(idx));
      btn.addEventListener("click", () => activateService(idx));
      listEl.appendChild(btn);
    });

    previewFrame.addEventListener("click", () => {
      const srv = DATA.services[activeServiceIdx];
      if (srv) window.PortfolioPlayer.openById(srv.videoId);
    });

    previewFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const srv = DATA.services[activeServiceIdx];
        if (srv) window.PortfolioPlayer.openById(srv.videoId);
      }
    });

    const firstSrv = DATA.services[0];
    const firstVid = videoMap.get(firstSrv.videoId);
    if (firstVid) {
      posterEl.src = `assets/thumbnails/${firstVid.thumb}`;
      posterEl.alt = firstVid.title;
      titleEl.textContent = firstVid.title;
      captionEl.textContent = firstSrv.caption;
    }
  }

  /* ------------------------------------------------------------------------
     2.4 CREATIVE COLLAGE WITH EDITORIAL COVER PAGES & LIVE PLAYBACK
     ------------------------------------------------------------------------ */
  function renderCollage() {
    const grid = document.getElementById("editorial-collage");
    if (!grid) return;
    grid.innerHTML = "";

    DATA.collageIds.forEach((id, idx) => {
      const vidObj = videoMap.get(id);
      if (!vidObj) return;

      const tile = document.createElement("div");
      tile.className = "collage-tile";
      tile.setAttribute("tabindex", "0");
      tile.setAttribute("role", "button");
      tile.setAttribute("aria-label", `Play ${vidObj.title}`);
      tile.setAttribute("data-cursor", "PLAY");

      const img = document.createElement("img");
      img.src = `assets/thumbnails/${vidObj.thumb}`;
      img.alt = vidObj.title;
      img.loading = "lazy";

      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.poster = `assets/thumbnails/${vidObj.thumb}`;

      const cover = document.createElement("div");
      cover.className = "collage-cover";
      cover.innerHTML = `
        <div class="cover-top">
          <span class="cover-cat">0${idx + 1} &middot; ${vidObj.category}</span>
          <span class="cover-dur">${vidObj.dur}</span>
        </div>
        <div class="cover-bottom">
          <strong class="cover-title">${vidObj.title}</strong>
          <span class="cover-sub">${vidObj.series} &middot; ${vidObj.tools}</span>
        </div>
      `;

      tile.append(img, video, cover);
      window.PortfolioPlayer.attachLazyInlineVideo(tile, video, vidObj.file, true);

      tile.addEventListener("click", () => window.PortfolioPlayer.openById(vidObj.id));
      tile.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.PortfolioPlayer.openById(vidObj.id);
        }
      });

      grid.appendChild(tile);
    });
  }

  /* ------------------------------------------------------------------------
     ALL REELS POP-UP MODAL LIBRARY (33 Videos + Cover Cards + Category Tabs)
     ------------------------------------------------------------------------ */
  function renderAllReelsPopup() {
    const filtersEl = document.getElementById("vault-filters");
    const gridEl = document.getElementById("vault-grid");
    if (!filtersEl || !gridEl) return;

    const categories = ["ALL", "Promotional Ads", "Reels & Shorts", "Motion Graphics", "Branded Content", "Cinematic Edit"];

    function drawCards(filterCat) {
      const list = filterCat === "ALL"
        ? DATA.videos
        : DATA.videos.filter((v) => v.category === filterCat);

      gridEl.innerHTML = "";
      list.forEach((vidObj, idx) => {
        const card = document.createElement("article");
        card.className = "vault-card";
        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", `Play ${vidObj.title}`);
        card.setAttribute("data-cursor", "PLAY");

        const thumbBox = document.createElement("div");
        thumbBox.className = "vault-thumb-box";

        const img = document.createElement("img");
        img.src = `assets/thumbnails/${vidObj.thumb}`;
        img.alt = vidObj.title;
        img.loading = "lazy";

        const video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "none";
        video.poster = `assets/thumbnails/${vidObj.thumb}`;

        const coverOverlay = document.createElement("div");
        coverOverlay.className = "vault-cover-overlay";
        coverOverlay.innerHTML = `
          <div class="vault-cover-top">
            <span class="vault-cat-chip">${vidObj.category}</span>
            <span class="vault-dur-badge">${vidObj.dur}</span>
          </div>
          <div class="vault-cover-play" aria-hidden="true">&#9654;</div>
          <div class="vault-cover-foot">
            <span class="vault-cover-idx">#${String(idx + 1).padStart(2, "0")}</span>
            <span class="vault-cover-res">${vidObj.res.split(" · ")[0]}</span>
          </div>
        `;

        thumbBox.append(img, video, coverOverlay);

        const body = document.createElement("div");
        body.className = "vault-card-body";
        body.innerHTML = `
          <span class="vault-card-series">${vidObj.series}</span>
          <h4 class="vault-card-title">${vidObj.title}</h4>
          <span class="vault-card-meta">${vidObj.tools}</span>
        `;

        card.append(thumbBox, body);
        window.PortfolioPlayer.attachLazyInlineVideo(card, video, vidObj.file, false);

        card.addEventListener("click", () => window.PortfolioPlayer.openById(vidObj.id));
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            window.PortfolioPlayer.openById(vidObj.id);
          }
        });

        gridEl.appendChild(card);
      });
    }

    setVaultFilter = (cat) => {
      const targetCat = categories.includes(cat) ? cat : "ALL";
      filtersEl.querySelectorAll(".vault-filter-btn").forEach((b) => {
        const active = b.dataset.filter === targetCat;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      drawCards(targetCat);
    };

    window.PortfolioPlayer.setAllReelsFilterCallback(setVaultFilter);

    filtersEl.innerHTML = "";
    categories.forEach((cat) => {
      const count = cat === "ALL"
        ? DATA.videos.length
        : DATA.videos.filter((v) => v.category === cat).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vault-filter-btn" + (cat === "ALL" ? " is-active" : "");
      btn.dataset.filter = cat;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", cat === "ALL" ? "true" : "false");
      btn.textContent = `${cat} (${count})`;
      btn.addEventListener("click", () => setVaultFilter(cat));
      filtersEl.appendChild(btn);
    });

    drawCards("ALL");
  }

  /* ------------------------------------------------------------------------
     BACKGROUND MUSIC WIDGET (Muted initially, low 18% ambient volume, continuous loop)
     ------------------------------------------------------------------------ */
  function initBackgroundMusic() {
    const audio = document.getElementById("bg-music-audio");
    const toggle = document.getElementById("bg-music-toggle");
    if (!audio || !toggle) return;

    const BG_VOLUME = 0.18;
    audio.volume = BG_VOLUME;
    audio.loop = true;
    audio.muted = true;

    let userEnabled = false;

    function syncUI(isPlaying) {
      toggle.classList.toggle("is-playing", isPlaying);
      toggle.setAttribute("aria-pressed", isPlaying ? "true" : "false");
      toggle.title = isPlaying ? "Background music (Playing)" : "Background music (Muted)";
    }

    toggle.addEventListener("click", () => {
      userEnabled = !userEnabled;
      if (userEnabled) {
        audio.muted = false;
        audio.volume = BG_VOLUME;
        audio.play().then(() => {
          syncUI(true);
        }).catch(() => {
          userEnabled = false;
          syncUI(false);
        });
      } else {
        audio.pause();
        audio.muted = true;
        syncUI(false);
      }
    });

    // Pause background music while watching a reel in the modal, resume if user had it ON
    window.PortfolioPlayer.setMusicDuckHook((shouldDuck) => {
      if (!userEnabled) return;
      if (shouldDuck) {
        audio.pause();
      } else {
        audio.muted = false;
        audio.volume = BG_VOLUME;
        audio.play().catch(() => {});
      }
    });
  }

  /* ------------------------------------------------------------------------
     RESUME MODAL HYDRATION
     ------------------------------------------------------------------------ */
  function populateResumeModal() {
    const p = DATA.profile;
    const sum = document.getElementById("res-summary");
    const skills = document.getElementById("res-skills");
    const deg = document.getElementById("res-edu-degree");
    const school = document.getElementById("res-edu-school");
    const interests = document.getElementById("res-interests");

    if (sum) sum.textContent = p.summary;
    if (skills) skills.innerHTML = p.skills.map((s) => `<li>${s}</li>`).join("");
    if (deg) deg.textContent = p.education.degree;
    if (school) school.textContent = `${p.education.college} · ${p.education.years}`;
    if (interests) interests.innerHTML = p.interests.map((i) => `<li>${i}</li>`).join("");
  }

  /* ------------------------------------------------------------------------
     NAVIGATION, MOBILE DRAWER, POP-UP TRIGGERS & CONTACT FORM
     ------------------------------------------------------------------------ */
  function bindNavigationAndForms() {
    const mobileBtn = document.getElementById("mobile-menu-btn");
    const mobileDrawer = document.getElementById("mobile-drawer");

    function closeMobileDrawer() {
      if (!mobileDrawer || !mobileBtn) return;
      mobileDrawer.hidden = true;
      mobileBtn.classList.remove("is-open");
      mobileBtn.setAttribute("aria-expanded", "false");
    }

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener("click", () => {
        const nextOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !nextOpen;
        mobileBtn.classList.toggle("is-open", nextOpen);
        mobileBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      });
    }

    document.querySelectorAll("[data-scroll-to]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        closeMobileDrawer();
        const dest = el.getAttribute("data-scroll-to");
        window.PortfolioAnimations.scrollToTarget(dest);
      });
    });

    // All Reels Pop-Up Triggers (kept only in nav, hero, collage, and mobile menu)
    [
      "nav-all-reels-btn",
      "hero-open-all-reels",
      "collage-open-all-reels",
      "mobile-all-reels-btn"
    ].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          closeMobileDrawer();
          window.PortfolioPlayer.openAllReels("ALL");
        });
      }
    });

    document.querySelectorAll("[data-filter-popup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter-popup") || "ALL";
        window.PortfolioPlayer.openAllReels(filter);
      });
    });

    ["open-resume-btn", "footer-open-resume", "mobile-resume-btn"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          closeMobileDrawer();
          window.PortfolioPlayer.openResume();
        });
      }
    });

    const copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(DATA.profile.email).then(() => {
            copyBtn.textContent = "COPIED";
            setTimeout(() => {
              copyBtn.textContent = "COPY";
            }, 1800);
          }).catch(() => {});
        }
      });
    }

    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("contact-feedback");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("contact-email").value.trim();
        const msg = document.getElementById("contact-message").value.trim();
        if (!email || !msg) {
          feedback.textContent = "Please enter both your email address and a brief message.";
          return;
        }
        const subject = encodeURIComponent(`Video Editing Inquiry from ${email}`);
        const body = encodeURIComponent(`From: ${email}\n\n${msg}`);
        window.location.href = `mailto:${DATA.profile.email}?subject=${subject}&body=${body}`;
        feedback.textContent = `Opening your email client to message ${DATA.profile.email} — or call ${DATA.profile.phone}.`;
        form.reset();
      });
    }
  }
})();
