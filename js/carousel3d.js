/**
 * 3D Curved Perspective Video Card Gallery (Reference Video 1)
 * 1) Preloader (0% -> 100%): Cards sequentially deal into a tilted 3D circle.
 * 2) Sky Gallery (morph 0 -> 1): Cards unfold across the cloudscape and
 *    continuously play muted video loops while orbiting in front of the viewer.
 * 3) Scroll Exit (scrollExit 0 -> 1): Pauses cards & recedes cleanly into Ref 2.
 */

window.Carousel3D = (function () {
  const stage = document.getElementById("carousel-3d-stage");
  const viewport = document.getElementById("carousel-3d-viewport");
  const prevBtn = document.getElementById("carousel-prev-btn");
  const nextBtn = document.getElementById("carousel-next-btn");

  let cards = [];
  let items = [];
  let angleOffset = 0;
  let velocity = 0;
  let loadProgress = 0;
  let morph = 0;
  let scrollExit = 0;
  let pointerX = 0;
  let pointerY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let lastPointerX = 0;
  let hasDragged = false;
  let rafId = null;
  let lastPlaySync = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function init(featuredVideos, onCardSelect) {
    if (!stage || !viewport) return;
    items = featuredVideos;
    stage.innerHTML = "";
    cards = [];

    items.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "reel-card-3d";
      card.setAttribute("role", "listitem");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `Play ${item.title} (${item.dur})`);
      card.setAttribute("data-cursor", "PLAY");

      const img = document.createElement("img");
      img.src = `assets/thumbnails/${item.thumb}`;
      img.alt = item.title;
      img.loading = index < 8 ? "eager" : "lazy";

      const vid = document.createElement("video");
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.autoplay = true;
      vid.preload = "auto";
      vid.poster = `assets/thumbnails/${item.thumb}`;
      vid.src = `assets/videos/${item.file}`;
      vid.dataset.file = item.file;
      vid.dataset.attached = "1";
      vid.dataset.playing = "0";

      const mini = document.createElement("div");
      mini.className = "reel-card-mini";
      mini.innerHTML = `<span>${item.category}</span><span>${item.dur}</span>`;

      const pill = document.createElement("div");
      pill.className = "reel-card-pill";
      pill.innerHTML = `
        <span class="reel-card-pill-cat">${item.category}</span>
        <span class="reel-card-pill-title">${item.title}</span>
        <span class="reel-card-pill-meta">${item.dur} &middot; ${item.tools}</span>
      `;

      card.append(img, vid, mini, pill);
      card._vid = vid;

      card.addEventListener("mouseenter", () => {
        if (morph < 0.7) return;
        card.classList.add("is-hovering");
        ensureVideoPlaying(card, vid);
      });

      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-hovering");
      });

      card.addEventListener("click", () => {
        if (hasDragged || morph < 0.5) return;
        onCardSelect(item.id);
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onCardSelect(item.id);
        }
      });

      stage.appendChild(card);
      cards.push(card);
    });

    bindInteractions();
    startLoop();
  }

  function ensureVideoPlaying(card, vid) {
    if (vid.dataset.attached !== "1") {
      vid.src = `assets/videos/${vid.dataset.file}`;
      vid.dataset.attached = "1";
    }
    if (vid.dataset.playing !== "1") {
      vid.dataset.playing = "1";
      card.classList.add("is-playing");
      const p = vid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  function pauseCardVideo(card, vid) {
    if (vid.dataset.playing === "1") {
      vid.dataset.playing = "0";
      card.classList.remove("is-playing");
      vid.pause();
    }
  }

  function bindInteractions() {
    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      hasDragged = false;
      dragStartX = e.clientX;
      lastPointerX = e.clientX;
    });

    window.addEventListener("pointermove", (e) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      pointerX = (e.clientX / vw - 0.5) * 2;
      pointerY = (e.clientY / vh - 0.5) * 2;

      if (!isDragging) return;
      const dxTotal = e.clientX - dragStartX;
      if (Math.abs(dxTotal) > 6) hasDragged = true;
      const stepX = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      velocity = stepX * 0.0024;
      angleOffset += velocity;
    });

    window.addEventListener("pointerup", () => {
      isDragging = false;
      setTimeout(() => {
        hasDragged = false;
      }, 60);
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        velocity += 0.085;
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        velocity -= 0.085;
      });
    }
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function renderFrame(now) {
    const count = cards.length || 1;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const isMobile = vw <= 640;
    const isTablet = vw > 640 && vw <= 1024;

    if (!reducedMotion && !isDragging) {
      const baseSpeed = lerp(0.015, 0.0018, morph);
      angleOffset += baseSpeed + velocity;
      velocity *= 0.92;
    }

    const loaderR = isMobile ? 132 : isTablet ? 185 : Math.min(vw * 0.19, 235);
    const skyRX = isMobile ? 225 : isTablet ? 360 : Math.min(vw * 0.44, 620);
    const skyRZ = isMobile ? 170 : isTablet ? 275 : Math.min(vw * 0.36, 495);

    const ringRadiusX = lerp(loaderR, skyRX, morph);
    const ringRadiusZ = lerp(loaderR, skyRZ, morph);

    const stageTiltX = lerp(-20, pointerY * -4.2, morph);
    const stageTiltZ = lerp(-15, 0, morph);
    const stageYaw = lerp(0, pointerX * 6.5, morph);

    const restY = vh < 780 ? -12 : -4;
    const exitScale = lerp(1, 0.78, scrollExit);
    const exitY = lerp(restY, -110, scrollExit);
    const exitOpacity = Math.max(0, 1 - scrollExit * 1.45);

    stage.style.transform = `translate3d(0, ${exitY}px, 0) scale(${exitScale}) rotateX(${stageTiltX}deg) rotateZ(${stageTiltZ}deg) rotateY(${stageYaw}deg)`;
    stage.style.opacity = String(exitOpacity);

    const step = (Math.PI * 2) / count;
    const shouldSyncPlayback = !now || now - lastPlaySync > 220;
    if (shouldSyncPlayback) lastPlaySync = now || 0;

    for (let i = 0; i < count; i++) {
      const card = cards[i];
      const threshold = (i / count) * 0.84;
      const dealT = reducedMotion ? 1 : clamp01((loadProgress - threshold) / 0.16);

      const theta = angleOffset + i * step;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const x = sinT * ringRadiusX * lerp(1, 1.06, scrollExit);
      const zRing = cosT * ringRadiusZ;
      const zArc = -cosT * ringRadiusZ * 0.85 - 120;
      const z = lerp(zRing, zArc, morph);

      const yRing = Math.sin(theta) * -14;
      const yArc = -Math.abs(sinT) * 16 + 8;
      const y = lerp(yRing, yArc, morph) + (1 - dealT) * 28;

      const rotRing = (theta * 180) / Math.PI;
      const rotArc = -sinT * 46;
      const rotY = lerp(rotRing, rotArc, morph);

      const depthNorm = (z + ringRadiusZ) / (ringRadiusZ * 2 + 1);
      const baseLoaderScale = isMobile ? 0.52 : 0.62;
      const baseSkyScale = isMobile ? 0.84 : isTablet ? 0.92 : 1.0;
      const cardScale = lerp(baseLoaderScale, baseSkyScale, morph) * lerp(0.76, 1.06, clamp01(depthNorm)) * lerp(0.55, 1, dealT);

      let cardOpacity = dealT;
      if (morph > 0.6 && cosT > 0.68) {
        cardOpacity *= Math.max(0, 1 - (cosT - 0.68) / 0.25);
      }

      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${cardScale.toFixed(3)})`;
      card.style.opacity = cardOpacity.toFixed(3);
      card.style.zIndex = String(Math.round(1000 + z));
      card.style.pointerEvents = morph > 0.55 && cardOpacity > 0.18 && scrollExit < 0.55 ? "auto" : "none";

      // Continuously play all 12 moving cards on the home page
      if (shouldSyncPlayback && card._vid && !reducedMotion) {
        if (scrollExit < 0.75 && dealT > 0.1) {
          ensureVideoPlaying(card, card._vid);
        } else {
          pauseCardVideo(card, card._vid);
        }
      }
    }

    viewport.style.pointerEvents = scrollExit < 0.55 && morph > 0.55 ? "auto" : "none";
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    const tick = (now) => {
      renderFrame(now);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  return {
    init,
    setLoadProgress(val) {
      loadProgress = clamp01(val);
    },
    setMorph(val) {
      morph = clamp01(val);
    },
    setScrollExit(val) {
      scrollExit = clamp01(val);
    }
  };
})();
