/* ==========================================================================
   शाही दास्तान — इंटरैक्टिव इंजन (केवल हिंदी + सामान्य अंक 0-9)
   ========================================================================== */

(function () {
  'use strict';

  const cfg = window.SHAHI_CONFIG || {};
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TREASURE_STORAGE = 'shahi_treasures_v1';

  /* ------------------------------------------------------------------------
     सुरक्षित स्टोरेज सहायता
     ------------------------------------------------------------------------ */
  function readStore(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // प्राइवेसी मोड या इन-ऐप ब्राउज़र में त्रुटि अनदेखी करें
    }
  }

  /* ------------------------------------------------------------------------
     सूचना संदेश (Toast)
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     हेडर, स्क्रॉल प्रगति और मोबाइल मेनू
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');

  function onScroll() {
    const top = window.scrollY || document.documentElement.scrollTop || 0;
    if (siteHeader) siteHeader.classList.toggle('scrolled', top > 36);
    if (scrollProgress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.style.width = (docH > 0 ? Math.min(100, (top / docH) * 100) : 0) + '%';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      setDrawerOpen(!(mobileDrawer && mobileDrawer.classList.contains('open')));
    });
  }
  if (drawerClose) drawerClose.addEventListener('click', function () { setDrawerOpen(false); });
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', function () { setDrawerOpen(false); });
  document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
    link.addEventListener('click', function () { setDrawerOpen(false); });
  });

  /* ------------------------------------------------------------------------
     लिंक साझा करें
     ------------------------------------------------------------------------ */
  function shareCelebration() {
    const data = {
      title: 'शाही दास्तान — 35 साल का साथ | श्री रवि भूषण गर्ग एवं श्रीमती सुमन गर्ग',
      text: '2 दिसम्बर 1991 – 2 दिसम्बर 2026 • श्री रवि भूषण गर्ग एवं श्रीमती सुमन गर्ग की 35वीं सालगिरह का पावन उत्सव देखें!',
      url: window.location.href
    };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(
        function () { showToast('शाही निमंत्रण लिंक कॉपी हो गया है!'); },
        function () { showToast('कृपया ब्राउज़र के एड्रेस बार से लिंक कॉपी करें।'); }
      );
    } else {
      showToast('कृपया ब्राउज़र के एड्रेस बार से लिंक कॉपी करें।');
    }
  }

  const headerShareBtn = document.getElementById('headerShareBtn');
  const footerShareBtn = document.getElementById('footerShareBtn');
  if (headerShareBtn) headerShareBtn.addEventListener('click', shareCelebration);
  if (footerShareBtn) footerShareBtn.addEventListener('click', shareCelebration);

  /* ------------------------------------------------------------------------
     स्क्रॉल एनीमेशन व संख्या काउंटर
     ------------------------------------------------------------------------ */
  function animateCounter(el) {
    const target = Number(el.getAttribute('data-target') || 0);
    const suffix = el.getAttribute('data-suffix') || '';
    if (prefersReducedMotion || target <= 0) {
      el.textContent = target.toLocaleString('en-IN') + suffix;
      return;
    }
    const duration = target > 100 ? 1200 : 800;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const val = Math.round((1 - Math.pow(1 - p, 3)) * target);
      el.textContent = val.toLocaleString('en-IN') + (p >= 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.getAttribute('data-delay') || 0);
        setTimeout(function () {
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('.counter').forEach(animateCounter);
        }, delay);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14 });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
      el.querySelectorAll('.counter').forEach(animateCounter);
    });
  }

  /* ------------------------------------------------------------------------
     मुख्य द्वार — झिलमिलाते सुनहरे सितारे व उत्सव चिंगारियाँ
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('heroCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let pts = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initPts() {
      const n = w < 640 ? 34 : 60;
      pts = [];
      for (let i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.4 + Math.random() * 2.8,
          vy: -0.22 - Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.03 + Math.random() * 0.05,
          coral: i % 4 === 0,
          star: i % 6 === 0
        });
      }
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.phase += p.twinkleSpeed;
        p.x += Math.sin(p.phase) * 0.24;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        const alpha = 0.28 + ((Math.sin(p.phase * 1.5) + 1) * 0.36);
        const color = p.coral ? '240,162,142' : '250,227,156';

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + color + ',' + alpha.toFixed(2) + ')';
        ctx.fill();

        if (p.star) {
          ctx.beginPath();
          ctx.moveTo(p.x - p.r * 2.2, p.y);
          ctx.lineTo(p.x + p.r * 2.2, p.y);
          ctx.moveTo(p.x, p.y - p.r * 2.2);
          ctx.lineTo(p.x, p.y + p.r * 2.2);
          ctx.strokeStyle = 'rgba(' + color + ',' + (alpha * 0.55).toFixed(2) + ')';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    resize();
    initPts();
    loop();
    window.addEventListener('resize', function () { resize(); initPts(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(rafId);
      else loop();
    });
  }

  /* ------------------------------------------------------------------------
     उत्सव की आतिशबाज़ी (Global Celebratory Sparks Burst Engine)
     ------------------------------------------------------------------------ */
  const sparksCanvas = document.getElementById('sparksOverlay');
  let sparkParticles = [];
  let sparksAnimating = false;

  function resizeSparksCanvas() {
    if (!sparksCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sparksCanvas.width = window.innerWidth * dpr;
    sparksCanvas.height = window.innerHeight * dpr;
    const sCtx = sparksCanvas.getContext('2d');
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (sparksCanvas) {
    resizeSparksCanvas();
    window.addEventListener('resize', resizeSparksCanvas);
  }

  function stepSparks() {
    if (!sparksCanvas) return;
    const sCtx = sparksCanvas.getContext('2d');
    sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = sparkParticles.length - 1; i >= 0; i--) {
      const sp = sparkParticles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += sp.gravity !== undefined ? sp.gravity : 0.08;
      sp.vx *= 0.985;
      sp.life -= sp.decay;
      if (sp.spin) sp.angle += sp.spin;

      if (sp.life <= 0) {
        sparkParticles.splice(i, 1);
        continue;
      }

      const alpha = Math.min(1, sp.life);
      const r = Math.max(0.5, sp.size * sp.life);

      sCtx.beginPath();
      sCtx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
      sCtx.fillStyle = 'rgba(' + sp.rgb + ',' + alpha.toFixed(2) + ')';
      sCtx.fill();

      // 4-point fairy sparkle glint
      if (sp.fairy) {
        const arm = r * 2.9;
        sCtx.save();
        sCtx.translate(sp.x, sp.y);
        sCtx.rotate(sp.angle || 0);
        sCtx.beginPath();
        sCtx.moveTo(-arm, 0);
        sCtx.lineTo(arm, 0);
        sCtx.moveTo(0, -arm);
        sCtx.lineTo(0, arm);
        sCtx.strokeStyle = 'rgba(' + sp.rgb + ',' + (alpha * 0.85).toFixed(2) + ')';
        sCtx.lineWidth = 1.1;
        sCtx.stroke();
        sCtx.restore();
      }
    }

    if (sparkParticles.length > 0) {
      requestAnimationFrame(stepSparks);
    } else {
      sparksAnimating = false;
      sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function ensureSparksLoop() {
    if (!sparksAnimating) {
      sparksAnimating = true;
      requestAnimationFrame(stepSparks);
    }
  }

  function launchSparks(originX, originY, count) {
    if (!sparksCanvas || prefersReducedMotion) return;
    const palette = ['250,227,156', '240,162,142', '255,252,245', '119,212,192'];
    const total = count || 44;
    for (let i = 0; i < total; i++) {
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.4;
      const speed = 2.2 + Math.random() * 5.2;
      sparkParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 2.2 + Math.random() * 2.8,
        life: 1,
        decay: 0.015 + Math.random() * 0.016,
        rgb: palette[i % palette.length],
        fairy: i % 2 === 0,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.08
      });
    }
    ensureSparksLoop();
  }

  // Fairy Sparkle Trail moving with the mouse & touch
  let lastFairyTime = 0;
  function spawnFairyTrail(x, y) {
    if (!sparksCanvas || prefersReducedMotion) return;
    const now = performance.now();
    if (now - lastFairyTime < 22) return;
    lastFairyTime = now;

    if (sparkParticles.length > 180) {
      sparkParticles.splice(0, sparkParticles.length - 160);
    }

    const fairyColors = ['253,242,210', '250,227,156', '240,162,142', '165,235,220'];
    for (let i = 0; i < 3; i++) {
      sparkParticles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 1.15,
        vy: -0.35 - Math.random() * 0.9,
        gravity: 0.015,
        size: 1.8 + Math.random() * 2.2,
        life: 0.95,
        decay: 0.022 + Math.random() * 0.018,
        rgb: fairyColors[Math.floor(Math.random() * fairyColors.length)],
        fairy: i === 0,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.1
      });
    }
    ensureSparksLoop();
  }

  window.addEventListener('pointermove', function (e) {
    spawnFairyTrail(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) {
      spawnFairyTrail(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  function launchGrandCelebration() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    launchSparks(w * 0.5, h * 0.36, 56);
    setTimeout(function () { launchSparks(w * 0.28, h * 0.32, 42); }, 220);
    setTimeout(function () { launchSparks(w * 0.72, h * 0.32, 42); }, 420);
  }

  const heroSparkBtn = document.getElementById('heroSparkBtn');
  const celebrateSparkBtn = document.getElementById('celebrateSparkBtn');
  if (heroSparkBtn) {
    heroSparkBtn.addEventListener('click', function () {
      const rect = heroSparkBtn.getBoundingClientRect();
      launchSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, 54);
    });
  }
  if (celebrateSparkBtn) {
    celebrateSparkBtn.addEventListener('click', function () {
      launchGrandCelebration();
      showToast('✨ 35वीं सालगिरह की हार्दिक बधाइयाँ!');
    });
  }

  /* ------------------------------------------------------------------------
     35वीं सालगिरह की लाइव उलटी गिनती व उत्सव बैनर (सामान्य अंक 0-9)
     ------------------------------------------------------------------------ */
  const anniversaryBanner = document.getElementById('anniversaryBanner');
  let lastBannerKey = '';

  function updateBanner() {
    if (!anniversaryBanner) return;
    const now = new Date();
    const isDec2 = now.getMonth() === 11 && now.getDate() === 2;
    const target = new Date(2026, 11, 2, 0, 0, 0);
    const wedding = new Date(1991, 11, 2, 0, 0, 0);

    if (isDec2) {
      const yrs = now.getFullYear() - 1991;
      const key = 'dec2-' + yrs;
      if (key === lastBannerKey) return;
      lastBannerKey = key;

      anniversaryBanner.replaceChildren();
      const span = document.createElement('span');
      span.className = 'celebrate-today';
      span.textContent = 'आज ' + yrs + 'वीं सालगिरह का शुभ उत्सव है! • 2 दिसम्बर 1991 – ' + now.getFullYear();
      anniversaryBanner.appendChild(span);
      return;
    }

    const diff = target.getTime() - now.getTime();
    if (diff > 0) {
      const s = Math.floor(diff / 1000);
      const d = Math.floor(s / 86400);
      const h = Math.floor((s % 86400) / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      const key = 'cd-' + d + '-' + h + '-' + m + '-' + sec;
      if (key === lastBannerKey) return;
      lastBannerKey = key;

      anniversaryBanner.replaceChildren();
      const lbl = document.createElement('span');
      lbl.className = 'countdown-label';
      lbl.textContent = '35वीं सालगिरह के शुभारंभ में शेष समय:';
      anniversaryBanner.appendChild(lbl);

      const wrap = document.createElement('span');
      wrap.className = 'countdown-units';
      const items = [];
      if (d > 0) items.push({ v: d, u: 'दिन' });
      items.push({ v: String(h).padStart(2, '0'), u: 'घंटे' });
      items.push({ v: String(m).padStart(2, '0'), u: 'मिनट' });
      items.push({ v: String(sec).padStart(2, '0'), u: 'सेकंड' });

      items.forEach(function (it) {
        const box = document.createElement('span');
        box.className = 'countdown-box';
        const num = document.createElement('span');
        num.className = 'countdown-num';
        num.textContent = String(it.v);
        const unit = document.createElement('span');
        unit.className = 'countdown-unit';
        unit.textContent = it.u;
        box.appendChild(num);
        box.appendChild(unit);
        wrap.appendChild(box);
      });
      anniversaryBanner.appendChild(wrap);
    } else {
      const days = Math.floor((now.getTime() - wedding.getTime()) / 86400000);
      const key = 'days-' + days;
      if (key === lastBannerKey) return;
      lastBannerKey = key;

      anniversaryBanner.replaceChildren();
      const span = document.createElement('span');
      span.className = 'celebrate-today';
      span.textContent = '2 दिसम्बर 1991 से साथ के ' + days.toLocaleString('en-IN') + ' खूबसूरत दिन';
      anniversaryBanner.appendChild(span);
    }
  }

  if (anniversaryBanner) {
    updateBanner();
    setInterval(updateBanner, 1000);
  }

  /* ------------------------------------------------------------------------
     ज़ूम होने वाला मॉडल / लाइटबॉक्स
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const zoomControls = document.getElementById('zoomControls');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const lightboxNavControls = document.getElementById('lightboxNavControls');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxCounter = document.getElementById('lightboxCounter');

  let currentZoom = 1;
  let activeLightboxItems = null;
  let activeLightboxIndex = 0;

  function applyZoom() {
    if (!lightboxMedia || !lightboxMedia.firstElementChild) return;
    lightboxMedia.firstElementChild.style.transform = 'scale(' + currentZoom + ')';
    if (zoomResetBtn) zoomResetBtn.textContent = Math.round(currentZoom * 100) + '%';
  }

  function renderModalContent(options) {
    if (!lightboxMedia || !lightboxTitle || !lightboxCaption) return;
    lightboxMedia.replaceChildren();
    currentZoom = 1;

    if (options.mediaNode) {
      lightboxMedia.appendChild(options.mediaNode);
      lightboxMedia.hidden = false;
    } else if (options.buildMedia) {
      lightboxMedia.appendChild(options.buildMedia());
      lightboxMedia.hidden = false;
    } else {
      lightboxMedia.hidden = true;
    }

    if (zoomControls) zoomControls.hidden = !options.allowZoom;
    lightboxTitle.textContent = options.title || '';
    lightboxCaption.textContent = options.caption || '';
    applyZoom();
  }

  function updateLightboxNav() {
    if (!lightboxNavControls) return;
    if (Array.isArray(activeLightboxItems) && activeLightboxItems.length > 1) {
      lightboxNavControls.hidden = false;
      if (lightboxCounter) {
        lightboxCounter.textContent = (activeLightboxIndex + 1) + ' / ' + activeLightboxItems.length;
      }
    } else {
      lightboxNavControls.hidden = true;
    }
  }

  function openModal(options) {
    if (!lightbox) return;
    if (Array.isArray(options.items) && options.items.length > 0) {
      activeLightboxItems = options.items;
      activeLightboxIndex = Math.max(0, Math.min(options.index || 0, options.items.length - 1));
      renderModalContent(activeLightboxItems[activeLightboxIndex]);
    } else {
      activeLightboxItems = null;
      activeLightboxIndex = 0;
      renderModalContent(options);
    }
    updateLightboxNav();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function stepLightbox(delta) {
    if (!Array.isArray(activeLightboxItems) || activeLightboxItems.length <= 1) return;
    activeLightboxIndex = (activeLightboxIndex + delta + activeLightboxItems.length) % activeLightboxItems.length;
    renderModalContent(activeLightboxItems[activeLightboxIndex]);
    updateLightboxNav();
  }

  function closeModal() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    activeLightboxItems = null;
    if (!document.getElementById('collageGridModal')?.classList.contains('open')) {
      document.body.style.overflow = '';
    }
  }

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', function () { stepLightbox(-1); });
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', function () { stepLightbox(1); });
  }
  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', function () {
      currentZoom = Math.min(2.6, +(currentZoom + 0.25).toFixed(2));
      applyZoom();
    });
  }
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', function () {
      currentZoom = Math.max(1, +(currentZoom - 0.25).toFixed(2));
      applyZoom();
    });
  }
  if (zoomResetBtn) {
    zoomResetBtn.addEventListener('click', function () {
      currentZoom = 1;
      applyZoom();
    });
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeModal);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
      setDrawerOpen(false);
    } else if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  /* ------------------------------------------------------------------------
     3. शुरुआत का वो निमंत्रण (मूल विवाह कार्ड — 2 तस्वीरें)
     ------------------------------------------------------------------------ */
  const royalEnvelope = document.getElementById('royalEnvelope');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const weddingCardReveal = document.getElementById('weddingCardReveal');
  const weddingCardFrame = document.getElementById('weddingCardFrame');
  const beginningQuote = document.getElementById('beginningQuote');
  const zoomCardBtn = document.getElementById('zoomCardBtn');
  const weddingCardPreviewLabel = document.getElementById('weddingCardPreviewLabel');
  const weddingCardPreviewInput = document.getElementById('weddingCardPreviewInput');

  const wc = cfg.weddingCard || {};
  if (beginningQuote && wc.captionLine) beginningQuote.textContent = wc.captionLine;

  let previewCardUrls = [];
  let previewCardPhotos = [];

  function resolveWeddingCardImages() {
    if (previewCardPhotos.length > 0) return previewCardPhotos.slice();
    const out = [];
    const seen = new Set();

    function pushSrc(entry) {
      if (!entry) return;
      const src = typeof entry === 'string' ? entry : (entry.src || entry.imagePath || '');
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push({
        src: src,
        label: 'पन्ना ' + (out.length + 1),
        alt: wc.imageAlt || ('2 दिसम्बर 1991 का मूल विवाह निमंत्रण पत्र — पन्ना ' + (out.length + 1))
      });
    }

    if (Array.isArray(window.SHAHI_WEDDING_CARD_PHOTOS)) {
      window.SHAHI_WEDDING_CARD_PHOTOS.forEach(pushSrc);
    }
    if (Array.isArray(wc.imagePaths)) {
      wc.imagePaths.forEach(pushSrc);
    }
    if (wc.imagePath) {
      pushSrc(wc.imagePath);
    }
    return out;
  }

  function buildWeddingCardLightboxItems(cardImages) {
    return cardImages.map(function (card, idx) {
      return {
        allowZoom: true,
        title: 'शुरुआत का वो निमंत्रण (2 दिसम्बर 1991)',
        caption: wc.captionLine || 'यहीं से इस खूबसूरत सफ़र की शुरुआत हुई थी।',
        buildMedia: function () {
          const img = document.createElement('img');
          img.src = card.src;
          img.alt = card.alt || ('मूल विवाह निमंत्रण पत्र #' + (idx + 1));
          return img;
        }
      };
    });
  }

  function renderWeddingCardInsideFrame() {
    if (!weddingCardFrame) return;
    weddingCardFrame.replaceChildren();
    const cardImages = resolveWeddingCardImages();

    if (weddingCardPreviewLabel) {
      weddingCardPreviewLabel.hidden = cardImages.length > 0;
    }

    if (cardImages.length >= 2) {
      const duo = document.createElement('div');
      duo.className = 'wedding-card-duo';
      const lbItems = buildWeddingCardLightboxItems(cardImages);

      cardImages.forEach(function (card, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wedding-card-item';
        btn.setAttribute('aria-label', card.alt);

        const img = document.createElement('img');
        img.src = card.src;
        img.alt = card.alt;

        btn.appendChild(img);
        btn.addEventListener('click', function () {
          openModal({ items: lbItems, index: idx });
        });
        duo.appendChild(btn);
      });
      weddingCardFrame.appendChild(duo);
    } else if (cardImages.length === 1) {
      const lbItems = buildWeddingCardLightboxItems(cardImages);
      const img = document.createElement('img');
      img.src = cardImages[0].src;
      img.alt = cardImages[0].alt;
      img.style.cursor = 'pointer';
      img.addEventListener('click', function () {
        openModal({ items: lbItems, index: 0 });
      });
      weddingCardFrame.appendChild(img);
    } else {
      const box = document.createElement('div');
      box.className = 'awaiting-scan-box';
      const h4 = document.createElement('h4');
      h4.textContent = '2 दिसम्बर 1991 के मूल निमंत्रण पत्र (2 तस्वीरें)';
      const p = document.createElement('p');
      p.textContent =
        'असली शादी के कार्ड की दोनों तस्वीरें ./assets/wedding-card/ में रखकर sync-photos.command चलाएँ — दोनों पन्ने यहाँ एक साथ दिखेंगे।';
      box.appendChild(h4);
      box.appendChild(p);
      weddingCardFrame.appendChild(box);
    }
  }

  renderWeddingCardInsideFrame();

  if (waxSealBtn && royalEnvelope && weddingCardReveal) {
    waxSealBtn.addEventListener('click', function () {
      const rect = waxSealBtn.getBoundingClientRect();
      launchSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, 52);
      royalEnvelope.classList.add('is-open');
      waxSealBtn.setAttribute('aria-expanded', 'true');
      weddingCardReveal.hidden = false;
    });
  }

  if (zoomCardBtn) {
    zoomCardBtn.addEventListener('click', function () {
      const cardImages = resolveWeddingCardImages();
      if (cardImages.length > 0) {
        openModal({
          items: buildWeddingCardLightboxItems(cardImages),
          index: 0
        });
      } else {
        openModal({
          allowZoom: false,
          title: 'शुरुआत का वो निमंत्रण (2 दिसम्बर 1991)',
          caption:
            'मूल निमंत्रण पत्र की दोनों तस्वीरें ./assets/wedding-card/ में रखकर sync-photos.command चलाएँ, या नीचे दिए "कार्ड की तस्वीरें प्रीव्यू करें" बटन से तुरंत देखें।'
        });
      }
    });
  }

  if (weddingCardPreviewInput) {
    weddingCardPreviewInput.addEventListener('change', function () {
      const result = buildLocalPreviewEntries(
        weddingCardPreviewInput.files,
        previewCardUrls,
        'मूल निमंत्रण पत्र',
        'प्रीव्यू — स्थायी रूप से जोड़ने के लिए तस्वीरें assets/wedding-card/ में रखें'
      );
      if (!result) return;
      previewCardUrls = result.urls;
      previewCardPhotos = result.entries.map(function (entry, i) {
        return {
          src: entry.src,
          label: 'पन्ना ' + (i + 1),
          alt: '2 दिसम्बर 1991 का मूल विवाह निमंत्रण पत्र — पन्ना ' + (i + 1)
        };
      });
      renderWeddingCardInsideFrame();
      showToast('मूल निमंत्रण कार्ड की ' + previewCardPhotos.length + ' तस्वीरें जुड़ गईं!');
    });
  }

  /* ------------------------------------------------------------------------
     4. यादों की झरोखा गैलरी
     ------------------------------------------------------------------------ */
  const galleryGrid = document.getElementById('galleryGrid');

  function svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    return el;
  }

  function createMotifSvg(item) {
    const svg = svgEl('svg', { viewBox: '0 0 320 220' });
    const palette = {
      rings: '#1b2b59',
      scales: '#193b4f',
      lamp: '#2a224d',
      palace: '#174247'
    };

    svg.appendChild(svgEl('rect', {
      width: 320,
      height: 220,
      fill: palette[item.motif] || '#1b2b59'
    }));

    // Glowing halo behind motif
    svg.appendChild(svgEl('circle', {
      cx: 160,
      cy: 108,
      r: 72,
      fill: 'rgba(243, 220, 155, 0.11)'
    }));

    // Cusped Jharokha Arch Frame
    svg.appendChild(svgEl('path', {
      d: 'M32 208 L32 96 Q32 52 84 46 Q128 40 160 18 Q192 40 236 46 Q288 52 288 96 L288 208 Z',
      fill: 'rgba(252, 248, 239, 0.04)',
      stroke: '#e8c97b',
      'stroke-width': '1.6'
    }));

    // Twinkling stars
    [[64, 52], [256, 52], [95, 34], [225, 34]].forEach(function (pt) {
      svg.appendChild(svgEl('circle', {
        cx: pt[0],
        cy: pt[1],
        r: 2,
        fill: '#fae8b6'
      }));
    });

    if (item.motif === 'rings') {
      svg.appendChild(svgEl('circle', {
        cx: 140,
        cy: 102,
        r: 30,
        fill: 'rgba(243,220,155,0.1)',
        stroke: '#f3dc9b',
        'stroke-width': '2.4'
      }));
      svg.appendChild(svgEl('circle', {
        cx: 180,
        cy: 102,
        r: 30,
        fill: 'rgba(236,155,135,0.1)',
        stroke: '#ec9b87',
        'stroke-width': '2.4'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M146 146 Q160 132 174 146 Q160 160 146 146 Z',
        fill: 'rgba(236,155,135,0.45)',
        stroke: '#f7e6b7',
        'stroke-width': '1.2'
      }));
    } else if (item.motif === 'scales') {
      svg.appendChild(svgEl('path', {
        d: 'M160 54 L160 144 M124 144 L196 144 M114 78 L206 78',
        stroke: '#f3dc9b',
        'stroke-width': '2.2',
        'stroke-linecap': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M114 78 L98 112 L130 112 Z M206 78 L190 112 L222 112 Z',
        fill: 'rgba(243,220,155,0.18)',
        stroke: '#f3dc9b',
        'stroke-width': '1.6'
      }));
    } else if (item.motif === 'lamp') {
      svg.appendChild(svgEl('path', {
        d: 'M112 104 Q136 92 160 106 Q184 92 208 104 L208 148 Q184 136 160 150 Q136 136 112 148 Z',
        fill: 'rgba(243,220,155,0.15)',
        stroke: '#f3dc9b',
        'stroke-width': '1.8'
      }));
      svg.appendChild(svgEl('line', {
        x1: 160,
        y1: 106,
        x2: 160,
        y2: 150,
        stroke: '#f3dc9b',
        'stroke-width': '1.4'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M160 46 Q170 62 164 72 Q160 76 156 72 Q150 62 160 46 Z',
        fill: '#ec9b87',
        stroke: '#fbf0cf',
        'stroke-width': '1.2'
      }));
    } else {
      // Haveli courtyard arch & lantern silhouette
      svg.appendChild(svgEl('path', {
        d: 'M78 164 L78 112 L160 64 L242 112 L242 164 Z',
        fill: 'rgba(243,220,155,0.1)',
        stroke: '#e8c97b',
        'stroke-width': '1.7'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M138 164 L138 124 Q160 104 182 124 L182 164 Z',
        fill: 'rgba(236,155,135,0.28)',
        stroke: '#f7e6b7',
        'stroke-width': '1.5'
      }));
      svg.appendChild(svgEl('circle', {
        cx: 160,
        cy: 88,
        r: 7,
        fill: '#f3dc9b'
      }));
    }

    const label = svgEl('text', {
      x: 160,
      y: 190,
      'text-anchor': 'middle',
      fill: '#fbf0cf',
      'font-size': '15',
      'font-family': 'Noto Serif Devanagari, Georgia, serif'
    });
    label.textContent = item.motifLabel || '35 वर्ष';
    svg.appendChild(label);
    return svg;
  }

  if (galleryGrid && Array.isArray(cfg.gallery)) {
    const populatedGallery = cfg.gallery.filter(function (item) {
      return Boolean(item && item.imagePath);
    });
    galleryGrid.hidden = populatedGallery.length === 0;

    populatedGallery.forEach(function (item) {
      const fig = document.createElement('figure');
      fig.className = 'jharokha-frame reveal';
      fig.tabIndex = 0;
      fig.setAttribute('role', 'button');

      const media = document.createElement('div');
      media.className = 'jharokha-media';

      const img = document.createElement('img');
      img.src = item.imagePath;
      img.alt = item.title;
      img.loading = 'lazy';
      media.appendChild(img);

      const cap = document.createElement('figcaption');
      const tag = document.createElement('span');
      tag.className = 'caption-tag';
      tag.textContent = item.tag;

      const h3 = document.createElement('h3');
      h3.textContent = item.title;

      const p = document.createElement('p');
      p.textContent = item.caption;

      cap.appendChild(tag);
      cap.appendChild(h3);
      cap.appendChild(p);
      fig.appendChild(media);
      fig.appendChild(cap);

      function openGalleryItem() {
        const clone = media.firstElementChild ? media.firstElementChild.cloneNode(true) : null;
        openModal({
          mediaNode: clone,
          allowZoom: true,
          title: item.title,
          caption: item.caption
        });
      }

      fig.addEventListener('click', openGalleryItem);
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGalleryItem();
        }
      });

      galleryGrid.appendChild(fig);
    });
  }

  /* ------------------------------------------------------------------------
     A. छुपे हुए ख़ज़ाने (0/7)
     ------------------------------------------------------------------------ */
  const treasuresMap = cfg.treasures || {};
  const totalTreasures = Object.keys(treasuresMap).length || 7;
  let foundTreasures = readStore(TREASURE_STORAGE, []);
  if (!Array.isArray(foundTreasures)) foundTreasures = [];

  const treasureProgressText = document.getElementById('treasureProgressText');
  const treasuryCounterInline = document.getElementById('treasuryCounterInline');
  const treasureStatusPill = document.getElementById('treasureStatusPill');
  const openTreasureLogBtn = document.getElementById('openTreasureLogBtn');

  function syncTreasureUI() {
    const count = foundTreasures.length;
    if (treasureProgressText) {
      treasureProgressText.textContent = 'ख़ज़ाने मिले: ' + count + '/' + totalTreasures;
    }
    if (treasuryCounterInline) {
      treasuryCounterInline.textContent = 'महल में खोजे गए ख़ज़ाने: ' + count + '/' + totalTreasures;
    }
    document.querySelectorAll('.palace-hotspot[data-treasure-id]').forEach(function (btn) {
      const id = btn.getAttribute('data-treasure-id');
      btn.classList.toggle('is-found', foundTreasures.indexOf(id) !== -1);
    });
  }

  syncTreasureUI();

  document.querySelectorAll('.palace-hotspot[data-treasure-id]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const id = btn.getAttribute('data-treasure-id');
      const data = treasuresMap[id];
      if (!data) return;

      const isNew = foundTreasures.indexOf(id) === -1;
      if (isNew) {
        foundTreasures.push(id);
        writeStore(TREASURE_STORAGE, foundTreasures);
        syncTreasureUI();
      }

      const rect = btn.getBoundingClientRect();
      launchSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);

      openModal({
        allowZoom: false,
        title: '✦ ' + data.title,
        caption: data.body + '\n\nख़ज़ाने मिले: ' + foundTreasures.length + '/' + totalTreasures
      });

      if (isNew && foundTreasures.length === totalTreasures) {
        launchGrandCelebration();
        showToast('बधाई हो! आपने महल के सभी 7 ख़ज़ाने खोज लिए!');
      }
    });
  });

  function showTreasureChecklist() {
    const lines = Object.keys(treasuresMap).map(function (id, idx) {
      const item = treasuresMap[id];
      const ok = foundTreasures.indexOf(id) !== -1;
      return (ok ? '✓ ' : '○ ') + (idx + 1) + '. ' + item.title;
    });
    openModal({
      allowZoom: false,
      title: 'ख़ज़ाने मिले: ' + foundTreasures.length + '/' + totalTreasures,
      caption: 'महल में छिपे सभी सुनहरे प्रतीकों पर क्लिक या स्पर्श करें:\n\n' + lines.join('\n')
    });
  }

  if (treasureStatusPill) treasureStatusPill.addEventListener('click', showTreasureChecklist);
  if (openTreasureLogBtn) openTreasureLogBtn.addEventListener('click', showTreasureChecklist);

  /* ------------------------------------------------------------------------
     ख़ज़ाना कक्ष टैब्स
     ------------------------------------------------------------------------ */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-tab');
      tabBtns.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      tabPanels.forEach(function (panel) {
        const active = panel.id === targetId;
        panel.classList.toggle('active', active);
        panel.hidden = !active;
      });
    });
  });

  /* ------------------------------------------------------------------------
     B. रिश्ते की मज़ेदार प्रश्नोत्तरी
     ------------------------------------------------------------------------ */
  const quizData = Array.isArray(cfg.quiz) ? cfg.quiz : [];
  const quizContainer = document.getElementById('quizContainer');
  const quizStepLabel = document.getElementById('quizStepLabel');
  let quizIndex = 0;

  function renderQuiz() {
    if (!quizContainer || quizData.length === 0) return;
    const q = quizData[quizIndex];
    if (quizStepLabel) {
      quizStepLabel.textContent = 'सवाल ' + (quizIndex + 1) + ' / ' + quizData.length;
    }

    quizContainer.replaceChildren();

    const h4 = document.createElement('h4');
    h4.className = 'quiz-question-hi';
    h4.textContent = q.question;

    const optsWrap = document.createElement('div');
    optsWrap.className = 'quiz-options';

    const revealBox = document.createElement('div');
    revealBox.className = 'quiz-reveal-box';
    revealBox.hidden = true;

    q.options.forEach(function (optText) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-option-btn';
      b.textContent = optText;
      b.addEventListener('click', function () {
        optsWrap.querySelectorAll('.quiz-option-btn').forEach(function (other) {
          other.classList.remove('selected');
        });
        b.classList.add('selected');
        revealBox.hidden = false;
        revealBox.replaceChildren();

        const ansP = document.createElement('p');
        if (typeof q.answerIndex === 'number' && q.options[q.answerIndex]) {
          ansP.textContent = 'असली जवाब: ' + q.options[q.answerIndex];
        } else {
          ansP.textContent = 'आपका अनुमान: ' + optText;
        }
        const expP = document.createElement('p');
        expP.textContent = q.explanation;

        revealBox.appendChild(ansP);
        revealBox.appendChild(expP);
      });
      optsWrap.appendChild(b);
    });

    const nav = document.createElement('div');
    nav.className = 'quiz-nav-row';

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'btn btn-secondary btn-sm';
    prev.textContent = '← पिछला सवाल';
    prev.disabled = quizIndex === 0;
    prev.addEventListener('click', function () {
      if (quizIndex > 0) {
        quizIndex--;
        renderQuiz();
      }
    });

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'btn btn-primary btn-sm';
    next.textContent = 'अगला सवाल →';
    next.disabled = quizIndex === quizData.length - 1;
    next.addEventListener('click', function () {
      if (quizIndex < quizData.length - 1) {
        quizIndex++;
        renderQuiz();
      }
    });

    nav.appendChild(prev);
    nav.appendChild(next);

    quizContainer.appendChild(h4);
    quizContainer.appendChild(optsWrap);
    quizContainer.appendChild(revealBox);
    quizContainer.appendChild(nav);
  }
  renderQuiz();

  /* ------------------------------------------------------------------------
     C. यादों की पोटली ("एक याद खोलें")
     ------------------------------------------------------------------------ */
  const openMemoryPouchBtn = document.getElementById('openMemoryPouchBtn');
  const memoryRevealBox = document.getElementById('memoryRevealBox');
  const memoriesList = Array.isArray(cfg.memories) ? cfg.memories : [];
  let lastMemIdx = -1;

  if (openMemoryPouchBtn && memoryRevealBox) {
    openMemoryPouchBtn.addEventListener('click', function () {
      if (memoriesList.length === 0) return;
      let idx = Math.floor(Math.random() * memoriesList.length);
      if (memoriesList.length > 1 && idx === lastMemIdx) {
        idx = (idx + 1) % memoriesList.length;
      }
      lastMemIdx = idx;
      const m = memoriesList[idx];

      memoryRevealBox.replaceChildren();
      const card = document.createElement('div');
      card.className = 'revealed-note-card';
      const tag = document.createElement('span');
      tag.className = 'caption-tag';
      tag.textContent = m.tag || 'याद';
      const p = document.createElement('p');
      p.textContent = m.text;

      card.appendChild(tag);
      card.appendChild(p);
      memoryRevealBox.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     H. शाही दीया — मंगल आशीर्वाद
     ------------------------------------------------------------------------ */
  const diyaBtn = document.getElementById('diyaBtn');
  const blessingBox = document.getElementById('blessingBox');
  const blessingsList = Array.isArray(cfg.blessings) ? cfg.blessings : [];

  if (diyaBtn && blessingBox) {
    diyaBtn.addEventListener('click', function () {
      diyaBtn.classList.add('lit');
      const rect = diyaBtn.getBoundingClientRect();
      launchSparks(rect.left + rect.width / 2, rect.top + 32, 34);
      if (blessingsList.length === 0) return;
      const b = blessingsList[Math.floor(Math.random() * blessingsList.length)];
      blessingBox.replaceChildren();
      const card = document.createElement('div');
      card.className = 'revealed-note-card';
      const p = document.createElement('p');
      p.textContent = '🪔 ' + b;
      card.appendChild(p);
      blessingBox.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     F. यादों का मिलान (8 कार्ड / 4 जोड़ियाँ)
     ------------------------------------------------------------------------ */
  const matchGrid = document.getElementById('matchGrid');
  const matchMovesEl = document.getElementById('matchMoves');
  const matchStatusEl = document.getElementById('matchStatus');
  const resetMatchBtn = document.getElementById('resetMatchBtn');

  const MATCH_SYMBOLS = ['🪔', '👑', '🪷', '💍'];
  let flippedCards = [];
  let matchedPairs = 0;
  let movesCount = 0;
  let lockBoard = false;

  function setupMatchGame() {
    if (!matchGrid) return;
    matchGrid.replaceChildren();
    flippedCards = [];
    matchedPairs = 0;
    movesCount = 0;
    lockBoard = false;
    if (matchMovesEl) matchMovesEl.textContent = 'चालें: 0';
    if (matchStatusEl) matchStatusEl.textContent = 'एक जैसे प्रतीकों की 4 जोड़ियाँ मिलाएँ';

    const deck = MATCH_SYMBOLS.concat(MATCH_SYMBOLS).sort(function () {
      return Math.random() - 0.5;
    });

    deck.forEach(function (symbol, idx) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'match-card';
      card.setAttribute('aria-label', 'शाही कार्ड ' + (idx + 1));
      card.dataset.symbol = symbol;
      card.textContent = '✦';

      card.addEventListener('click', function () {
        if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        card.classList.add('flipped');
        card.textContent = symbol;
        flippedCards.push(card);

        if (flippedCards.length === 2) {
          movesCount++;
          if (matchMovesEl) matchMovesEl.textContent = 'चालें: ' + movesCount;
          const a = flippedCards[0];
          const b = flippedCards[1];
          if (a.dataset.symbol === b.dataset.symbol) {
            a.classList.add('matched');
            b.classList.add('matched');
            flippedCards = [];
            matchedPairs++;
            if (matchedPairs === MATCH_SYMBOLS.length && matchStatusEl) {
              matchStatusEl.textContent = 'शाबाश! सभी 4 जोड़ियाँ ' + movesCount + ' चालों में मिल गईं!';
              launchGrandCelebration();
              showToast('यादों का मिलान पूर्ण हुआ!');
            }
          } else {
            lockBoard = true;
            setTimeout(function () {
              a.classList.remove('flipped');
              b.classList.remove('flipped');
              a.textContent = '✦';
              b.textContent = '✦';
              flippedCards = [];
              lockBoard = false;
            }, 650);
          }
        }
      });

      matchGrid.appendChild(card);
    });
  }

  setupMatchGame();
  if (resetMatchBtn) resetMatchBtn.addEventListener('click', setupMatchGame);

  /* ------------------------------------------------------------------------
     G. साल पहचानिए
     ------------------------------------------------------------------------ */
  const gYear = cfg.guessTheYear || {};
  const guessYearFrame = document.getElementById('guessYearFrame');
  const guessPromptHi = document.getElementById('guessPromptHi');
  const guessOptions = document.getElementById('guessOptions');
  const guessHintBtn = document.getElementById('guessHintBtn');
  const guessFeedback = document.getElementById('guessFeedback');

  if (guessPromptHi) guessPromptHi.textContent = gYear.prompt || '';

  if (guessYearFrame) {
    if (gYear.imagePath) {
      const img = document.createElement('img');
      img.src = gYear.imagePath;
      img.alt = 'पुरानी पारिवारिक तस्वीर';
      guessYearFrame.appendChild(img);
    } else {
      const box = document.createElement('div');
      box.className = 'awaiting-scan-box';
      const p = document.createElement('p');
      p.textContent =
        'पुरानी पारिवारिक तस्वीर अभी जोड़ी नहीं गई है। config.js में तस्वीर और सही साल जोड़ें।';
      box.appendChild(p);
      guessYearFrame.appendChild(box);
    }
  }

  if (guessOptions && Array.isArray(gYear.options)) {
    gYear.options.forEach(function (yr) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary btn-sm';
      btn.textContent = yr;
      btn.addEventListener('click', function () {
        if (!guessFeedback) return;
        if (!gYear.correctYear) {
          guessFeedback.textContent =
            'आपने ' + yr + ' चुना — सही वर्ष तब दिखेगा जब परिवार की तस्वीर और उसका वर्ष config.js में जोड़े जाएँगे।';
          return;
        }
        if (String(yr) === String(gYear.correctYear)) {
          guessFeedback.textContent = 'बिल्कुल सही जवाब! यह अनमोल पल ' + yr + ' का है!';
        } else {
          guessFeedback.textContent = 'थोड़ा करीब! फिर कोशिश करें या संकेत देखें।';
        }
      });
      guessOptions.appendChild(btn);
    });
  }

  if (guessHintBtn && guessFeedback) {
    guessHintBtn.addEventListener('click', function () {
      guessFeedback.textContent = gYear.hint || '';
    });
  }

  /* ------------------------------------------------------------------------
     I. बच्चों का गुप्त संदेश ("कुछ अनकहे एहसास...")
     ------------------------------------------------------------------------ */
  const secretTrigger = document.getElementById('secretMessageTrigger');
  if (secretTrigger && cfg.secretMessage) {
    secretTrigger.addEventListener('click', function () {
      const sm = cfg.secretMessage;
      openModal({
        allowZoom: false,
        title: sm.title,
        caption: sm.body + '\n\n— ' + sm.signature
      });
    });
  }

  /* ------------------------------------------------------------------------
     D. संगीत महल (डिफ़ॉल्ट हल्की व खुशमिज़ाज भारतीय धुन — राग भूपाली व देश)
     ------------------------------------------------------------------------ */
  const playlist = Array.isArray(cfg.musicPlaylist) ? cfg.musicPlaylist : [];
  const gramophoneVisual = document.getElementById('gramophoneVisual');
  const musicStateLabel = document.getElementById('musicStateLabel');
  const trackTitleHi = document.getElementById('trackTitleHi');
  const trackArtist = document.getElementById('trackArtist');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playPauseLabel = document.getElementById('playPauseLabel');
  const prevTrackBtn = document.getElementById('prevTrackBtn');
  const nextTrackBtn = document.getElementById('nextTrackBtn');
  const playlistList = document.getElementById('playlistList');
  const floatingMusicBtn = document.getElementById('floatingMusicBtn');
  const floatingMusicLabel = document.getElementById('floatingMusicLabel');

  const autoPlayEnabled = cfg.musicAutoPlay !== false;
  let currentTrackIdx = 0;
  let isPlaying = false;
  let userPaused = false;
  let waitingForGesture = false;

  const audioEl = new Audio();
  audioEl.volume = 0.22;

  let ambientCtx = null;
  let ambientMaster = null;
  let droneNodes = [];
  let ambientTimer = null;

  const INDIAN_MELODIES = {
    bhupali: {
      tempoMs: 620,
      drone: [146.83, 220.0, 293.66],
      // Joyful Raga Bhupali phrases (D4 E4 F#4 A4 B4 D5 E5 F#5 + low A3 B3)
      notes: [
        293.66, 329.63, 369.99, 440.0, 493.88, 440.0, 369.99, 329.63,
        369.99, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0,
        587.33, 493.88, 440.0, 369.99, 440.0, 369.99, 329.63, 293.66,
        246.94, 293.66, 329.63, 369.99, 440.0, 369.99, 293.66, null
      ]
    },
    desh: {
      tempoMs: 590,
      drone: [146.83, 220.0, 293.66],
      // Bright happy Raga Desh / Bilawal celebratory phrases
      notes: [
        293.66, 329.63, 392.0, 440.0, 554.37, 587.33, 523.25, 493.88,
        440.0, 392.0, 329.63, 293.66, 329.63, 392.0, 440.0, null,
        440.0, 493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 440.0,
        392.0, 440.0, 369.99, 329.63, 293.66, 329.63, 293.66, null
      ]
    }
  };

  function teardownDrone() {
    droneNodes.forEach(function (n) {
      try {
        n.stop();
        n.disconnect();
      } catch (_e) {}
    });
    droneNodes = [];
  }

  function stopAmbientChime() {
    clearInterval(ambientTimer);
    ambientTimer = null;
    if (ambientCtx && ambientMaster) {
      const now = ambientCtx.currentTime;
      try {
        ambientMaster.gain.cancelScheduledValues(now);
        ambientMaster.gain.setTargetAtTime(0.0001, now, 0.08);
      } catch (_e) {}
    }
    setTimeout(function () {
      if (!isPlaying) {
        teardownDrone();
        if (ambientCtx && ambientCtx.state === 'running') {
          ambientCtx.suspend().catch(function () {});
        }
      }
    }, 260);
  }

  function ensureAudioChain() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ambientCtx) {
      ambientCtx = new AudioCtx();
      ambientMaster = ambientCtx.createGain();
      ambientMaster.gain.value = 0.0001;

      const warmLowpass = ambientCtx.createBiquadFilter();
      warmLowpass.type = 'lowpass';
      warmLowpass.frequency.value = 1420;
      warmLowpass.Q.value = 0.65;

      // Soft courtyard echo
      const delay = ambientCtx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const feedback = ambientCtx.createGain();
      feedback.gain.value = 0.24;
      const echoFilter = ambientCtx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 920;
      const wetGain = ambientCtx.createGain();
      wetGain.gain.value = 0.24;

      ambientMaster.connect(warmLowpass);
      warmLowpass.connect(ambientCtx.destination);

      warmLowpass.connect(delay);
      delay.connect(echoFilter);
      echoFilter.connect(feedback);
      feedback.connect(delay);
      echoFilter.connect(wetGain);
      wetGain.connect(ambientCtx.destination);
    }
    return ambientCtx;
  }

  function startTanpuraDrone(ctx, droneFreqs) {
    teardownDrone();
    if (!ctx || !ambientMaster) return;

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 480;
    droneFilter.connect(ambientMaster);

    droneFreqs.forEach(function (freq, i) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.value = i === 2 ? 0.024 : 0.036;
      osc.connect(gain);
      gain.connect(droneFilter);
      osc.start();
      droneNodes.push(osc);
    });
  }

  function playBansuriAndSantoor(ctx, freq, stepIdx, tempoSec) {
    if (!ctx || !ambientMaster || !freq) return;
    const now = ctx.currentTime;

    // 1) Mild Bansuri (bamboo flute) voice with gentle vibrato
    const fluteOsc = ctx.createOscillator();
    const fluteOver = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibratoDepth = ctx.createGain();
    const fluteGain = ctx.createGain();

    fluteOsc.type = 'sine';
    fluteOsc.frequency.value = freq;
    fluteOver.type = 'sine';
    fluteOver.frequency.value = freq * 2;

    vibrato.type = 'sine';
    vibrato.frequency.value = 4.6;
    vibratoDepth.gain.value = 2.6;
    vibrato.connect(vibratoDepth);
    vibratoDepth.connect(fluteOsc.frequency);

    const overGain = ctx.createGain();
    overGain.gain.value = 0.16;

    fluteOsc.connect(fluteGain);
    fluteOver.connect(overGain);
    overGain.connect(fluteGain);
    fluteGain.connect(ambientMaster);

    const dur = tempoSec * 1.45;
    fluteGain.gain.setValueAtTime(0.0001, now);
    fluteGain.gain.linearRampToValueAtTime(0.21, now + 0.14);
    fluteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    fluteOsc.start(now);
    fluteOver.start(now);
    vibrato.start(now);
    fluteOsc.stop(now + dur + 0.05);
    fluteOver.stop(now + dur + 0.05);
    vibrato.stop(now + dur + 0.05);

    // 2) Gentle Santoor pluck shimmer on light beats
    if (stepIdx % 2 === 0) {
      const pluck = ctx.createOscillator();
      const pluckGain = ctx.createGain();
      pluck.type = 'triangle';
      pluck.frequency.value = freq * 2;
      pluckGain.gain.setValueAtTime(0.0001, now);
      pluckGain.gain.linearRampToValueAtTime(0.11, now + 0.018);
      pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      pluck.connect(pluckGain);
      pluckGain.connect(ambientMaster);
      pluck.start(now);
      pluck.stop(now + 1.0);
    }
  }

  function startAmbientChime() {
    const ctx = ensureAudioChain();
    if (!ctx) return Promise.resolve(false);

    const track = playlist[currentTrackIdx] || {};
    const melody = INDIAN_MELODIES[track.mode] || INDIAN_MELODIES.bhupali;

    return ctx.resume().then(function () {
      if (!isPlaying || ctx.state !== 'running') return false;

      clearInterval(ambientTimer);
      const now = ctx.currentTime;
      ambientMaster.gain.cancelScheduledValues(now);
      ambientMaster.gain.setValueAtTime(0.0001, now);
      ambientMaster.gain.linearRampToValueAtTime(0.44, now + 1.4);

      startTanpuraDrone(ctx, melody.drone);

      let step = 0;
      const tempoSec = melody.tempoMs / 1000;

      function tickNote() {
        if (!isPlaying || !ambientCtx || ambientCtx.state !== 'running') return;
        const f = melody.notes[step % melody.notes.length];
        if (f) playBansuriAndSantoor(ambientCtx, f, step, tempoSec);
        step++;
      }

      tickNote();
      ambientTimer = setInterval(tickNote, melody.tempoMs);
      return true;
    }).catch(function () {
      return false;
    });
  }

  function updatePlayerUI() {
    const track = playlist[currentTrackIdx] || { title: 'शाही संगीत', artist: '' };
    if (trackTitleHi) trackTitleHi.textContent = track.title;
    if (trackArtist) trackArtist.textContent = track.artist || '';
    if (gramophoneVisual) gramophoneVisual.classList.toggle('is-playing', isPlaying);
    if (musicStateLabel) {
      musicStateLabel.textContent = isPlaying
        ? 'अभी बज रहा है • सौम्य भारतीय धुन'
        : (waitingForGesture ? 'स्पर्श करते ही धुन शुरू होगी' : 'विराम • बजाने के लिए तैयार');
    }
    if (playPauseLabel) playPauseLabel.textContent = isPlaying ? 'रोकें' : 'धुन बजाएँ';

    if (floatingMusicBtn) {
      floatingMusicBtn.classList.toggle('is-playing', isPlaying);
      floatingMusicBtn.setAttribute('aria-pressed', String(isPlaying));
      if (floatingMusicLabel) {
        floatingMusicLabel.textContent = isPlaying
          ? 'मधुर संगीत'
          : (waitingForGesture ? 'संगीत सुनें' : 'संगीत बंद');
      }
    }

    if (playlistList) {
      playlistList.replaceChildren();
      playlist.forEach(function (t, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'playlist-item' + (i === currentTrackIdx ? ' active' : '');
        b.textContent = (i + 1) + '. ' + t.title;
        b.addEventListener('click', function () {
          currentTrackIdx = i;
          userPaused = false;
          if (isPlaying) {
            pauseMusic(false);
            playMusic();
          } else {
            playMusic();
          }
        });
        playlistList.appendChild(b);
      });
    }
  }

  function playMusic() {
    const track = playlist[currentTrackIdx];
    userPaused = false;
    isPlaying = true;
    waitingForGesture = false;

    if (track && track.src) {
      stopAmbientChime();
      audioEl.src = track.src;
      audioEl.play().then(function () {
        isPlaying = true;
        waitingForGesture = false;
        updatePlayerUI();
      }).catch(function () {
        isPlaying = false;
        waitingForGesture = true;
        updatePlayerUI();
      });
    } else {
      audioEl.pause();
      startAmbientChime().then(function (started) {
        if (started && !userPaused) {
          isPlaying = true;
          waitingForGesture = false;
        } else if (!userPaused) {
          isPlaying = false;
          waitingForGesture = true;
        }
        updatePlayerUI();
      });
    }
  }

  function pauseMusic(byUser) {
    if (byUser !== false) userPaused = true;
    waitingForGesture = false;
    isPlaying = false;
    audioEl.pause();
    stopAmbientChime();
    updatePlayerUI();
  }

  function toggleMusic() {
    if (isPlaying) pauseMusic(true);
    else playMusic();
  }

  if (playPauseBtn) playPauseBtn.addEventListener('click', toggleMusic);
  if (floatingMusicBtn) floatingMusicBtn.addEventListener('click', toggleMusic);

  if (prevTrackBtn) {
    prevTrackBtn.addEventListener('click', function () {
      if (playlist.length === 0) return;
      currentTrackIdx = (currentTrackIdx - 1 + playlist.length) % playlist.length;
      if (isPlaying) {
        pauseMusic(false);
        playMusic();
      } else {
        updatePlayerUI();
      }
    });
  }
  if (nextTrackBtn) {
    nextTrackBtn.addEventListener('click', function () {
      if (playlist.length === 0) return;
      currentTrackIdx = (currentTrackIdx + 1) % playlist.length;
      if (isPlaying) {
        pauseMusic(false);
        playMusic();
      } else {
        updatePlayerUI();
      }
    });
  }
  audioEl.addEventListener('ended', function () {
    if (playlist.length > 0) {
      currentTrackIdx = (currentTrackIdx + 1) % playlist.length;
      playMusic();
    }
  });

  // Autoplay by default + capture-phase unlock on first gesture anywhere on the page
  function handleFirstGestureUnlock(e) {
    if (userPaused || isPlaying) return;
    if (e.target && e.target.closest && e.target.closest('#floatingMusicBtn, #playPauseBtn')) return;
    playMusic();
  }

  if (autoPlayEnabled) {
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (evt) {
      document.addEventListener(evt, handleFirstGestureUnlock, { capture: true, passive: true });
    });
    updatePlayerUI();
    playMusic();
  } else {
    updatePlayerUI();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && isPlaying) {
      pauseMusic(false);
    } else if (!document.hidden && autoPlayEnabled && !userPaused && !isPlaying) {
      playMusic();
    }
  });

  /* ------------------------------------------------------------------------
     8. चलता हुआ फोटो कोलाज और मिनिमलिस्टिक बैकग्राउंड स्लाइडशो (100+ तस्वीरें)
     ------------------------------------------------------------------------ */
  const ambientSlideA = document.getElementById('ambientSlideA');
  const ambientSlideB = document.getElementById('ambientSlideB');
  const collageStage = document.getElementById('collageStage');
  const collageLanes = [
    document.getElementById('collageLane0'),
    document.getElementById('collageLane1'),
    document.getElementById('collageLane2')
  ];
  const collageCountBadge = document.getElementById('collageCountBadge');
  const collageToggleBtn = document.getElementById('collageToggleBtn');
  const collageToggleLabel = document.getElementById('collageToggleLabel');
  const collageAllBtn = document.getElementById('collageAllBtn');
  const localPreviewLabel = document.getElementById('localPreviewLabel');
  const localPreviewInput = document.getElementById('localPreviewInput');

  const collageGridModal = document.getElementById('collageGridModal');
  const collageModalBackdrop = document.getElementById('collageModalBackdrop');
  const collageModalClose = document.getElementById('collageModalClose');
  const collageModalGrid = document.getElementById('collageModalGrid');

  let previewObjectUrls = [];
  let previewPhotos = [];
  let bgSlideshowTimer = null;
  let activeAmbientIdx = 0;
  let useLayerA = true;
  let currentPhotos = [];
  let isCollagePaused = false;

  const PLACEHOLDER_MOMENTS = [
    { year: '1991', label: 'दो परिवारों का मिलन', glyph: '✦', bg: 'linear-gradient(145deg, #1b2b59, #29457a)' },
    { year: '1994', label: 'पहली किलकारी • रजत', glyph: '❀', bg: 'linear-gradient(145deg, #213468, #1c4c57)' },
    { year: '1996', label: 'नरवाना का आँगन', glyph: '◈', bg: 'linear-gradient(145deg, #3a2342, #1b2b59)' },
    { year: '1999', label: 'जींद से नरवाना', glyph: '✺', bg: 'linear-gradient(145deg, #193b4f, #275866)' },
    { year: '2002', label: 'खुशियों की दोगुनी हँसी', glyph: '❋', bg: 'linear-gradient(145deg, #2a224d, #4b2b4c)' },
    { year: '2005', label: 'परिवार संग त्योहार', glyph: '✧', bg: 'linear-gradient(145deg, #18344b, #284b6e)' },
    { year: '2008', label: 'मेहनत और सम्मान', glyph: '❖', bg: 'linear-gradient(145deg, #1d2b53, #3c3354)' },
    { year: '2011', label: 'हज़ारों बच्चों की गुरु', glyph: '❂', bg: 'linear-gradient(145deg, #174247, #223862)' },
    { year: '2014', label: 'मुस्कान और अपनापन', glyph: '✿', bg: 'linear-gradient(145deg, #322449, #1b2f5c)' },
    { year: '2018', label: 'नए रिश्ते और उत्सव', glyph: '✦', bg: 'linear-gradient(145deg, #1b2f58, #2c525f)' },
    { year: '2022', label: 'सपनों का नया आशियाना', glyph: '◈', bg: 'linear-gradient(145deg, #243764, #493247)' },
    { year: '2025', label: 'रजत व स्वाति का विवाह', glyph: '❋', bg: 'linear-gradient(145deg, #3d243c, #1e3562)' },
    { year: '2026', label: '35 वर्षों का शाही जश्न', glyph: '✺', bg: 'linear-gradient(145deg, #18254d, #1e5258)' }
  ];

  const AMBIENT_GRADIENTS = [
    'radial-gradient(circle at 24% 30%, rgba(244, 220, 150, 0.28), transparent 45%), radial-gradient(circle at 76% 68%, rgba(240, 162, 142, 0.22), transparent 50%), linear-gradient(135deg, #111b3a 0%, #1d355e 52%, #163d49 100%)',
    'radial-gradient(circle at 72% 28%, rgba(105, 196, 176, 0.22), transparent 48%), radial-gradient(circle at 28% 72%, rgba(244, 220, 150, 0.24), transparent 50%), linear-gradient(145deg, #152348 0%, #1d4656 55%, #2b274b 100%)',
    'radial-gradient(circle at 48% 24%, rgba(240, 162, 142, 0.24), transparent 48%), radial-gradient(circle at 60% 78%, rgba(244, 220, 150, 0.22), transparent 52%), linear-gradient(155deg, #1a2146 0%, #2d2c57 50%, #163c4b 100%)'
  ];

  function collectConfiguredPhotos() {
    if (previewPhotos.length > 0) return previewPhotos.slice();

    const seen = new Set();
    const list = [];

    function pushEntry(entry, fallbackIdx) {
      if (!entry) return;
      const src = typeof entry === 'string' ? entry : (entry.src || entry.imagePath || '');
      if (!src || seen.has(src)) return;
      seen.add(src);
      list.push({
        src: src,
        title: (typeof entry === 'object' && entry.title) ? entry.title : ('यादगार पल #' + (list.length + 1)),
        caption: (typeof entry === 'object' && entry.caption)
          ? entry.caption
          : 'रवि जी और सुमन जी के 35 वर्षों के सफ़र की एक अनमोल तस्वीर।',
        isPlaceholder: false,
        index: fallbackIdx !== undefined ? fallbackIdx : list.length
      });
    }

    if (Array.isArray(window.SHAHI_PHOTOS)) {
      window.SHAHI_PHOTOS.forEach(function (item) { pushEntry(item); });
    }
    if (cfg.memoryCollage && Array.isArray(cfg.memoryCollage.photos)) {
      cfg.memoryCollage.photos.forEach(function (item) { pushEntry(item); });
    }
    if (Array.isArray(cfg.gallery)) {
      cfg.gallery.forEach(function (item) {
        if (item && item.imagePath) {
          pushEntry({ src: item.imagePath, title: item.title, caption: item.caption });
        }
      });
    }
    return list;
  }

  function buildPlaceholderList() {
    const out = [];
    for (let i = 0; i < 24; i++) {
      const m = PLACEHOLDER_MOMENTS[i % PLACEHOLDER_MOMENTS.length];
      out.push({
        isPlaceholder: true,
        year: m.year,
        label: m.label,
        glyph: m.glyph,
        bg: m.bg,
        title: m.year + ' • ' + m.label,
        caption: 'अपनी असली तस्वीरें assets/photos/ में डालकर sync-photos.command चलाएँ — यहाँ आपकी सभी 100+ तस्वीरें अपने-आप चलने लगेंगी।'
      });
    }
    return out;
  }

  function createPlaceholderNode(item) {
    const box = document.createElement('div');
    box.className = 'collage-placeholder-art';
    box.style.background = item.bg;

    const glyph = document.createElement('span');
    glyph.className = 'collage-placeholder-glyph';
    glyph.textContent = item.glyph;

    const year = document.createElement('span');
    year.className = 'collage-placeholder-year';
    year.textContent = item.year;

    const lbl = document.createElement('span');
    lbl.className = 'collage-placeholder-label';
    lbl.textContent = item.label;

    box.appendChild(glyph);
    box.appendChild(year);
    box.appendChild(lbl);
    return box;
  }

  function createLightboxEntries(photos) {
    return photos.map(function (item) {
      return {
        allowZoom: !item.isPlaceholder,
        title: item.title,
        caption: item.caption,
        buildMedia: function () {
          if (item.isPlaceholder) {
            const art = createPlaceholderNode(item);
            art.style.width = 'min(420px, 84vw)';
            art.style.height = '280px';
            art.style.borderRadius = '12px';
            return art;
          }
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.title;
          return img;
        }
      };
    });
  }

  const TILE_SHAPES = ['tile-wide', 'tile-tall', 'tile-square', 'tile-arch', 'tile-wide', 'tile-square', 'tile-tall'];

  function renderCollageLanes(photos, hasRealPhotos) {
    const lightboxItems = createLightboxEntries(photos);

    if (collageCountBadge) {
      collageCountBadge.textContent = hasRealPhotos
        ? (photos.length + ' यादगार तस्वीरें')
        : 'डिज़ाइन प्रीव्यू • अपनी तस्वीरें जोड़ें';
    }
    if (localPreviewLabel) {
      localPreviewLabel.hidden = hasRealPhotos;
    }

    const laneBuckets = [[], [], []];
    photos.forEach(function (item, idx) {
      laneBuckets[idx % 3].push({ item: item, globalIdx: idx });
    });

    collageLanes.forEach(function (laneEl, laneIdx) {
      if (!laneEl) return;
      laneEl.replaceChildren();

      let bucket = laneBuckets[laneIdx];
      if (bucket.length === 0) return;

      // Ensure each half-track has enough items to span wide screens seamlessly
      const half = [];
      while (half.length < 9) {
        for (let i = 0; i < bucket.length; i++) {
          half.push(bucket[i]);
        }
      }

      const track = document.createElement('div');
      track.className = 'collage-track';
      const durationSec = Math.max(46, half.length * 3.8) + (laneIdx * 11);
      track.style.setProperty('--collage-duration', durationSec + 's');

      // Duplicate half-track once for seamless -50% infinite loop
      const combined = half.concat(half);
      combined.forEach(function (entry, tilePos) {
        const item = entry.item;
        const tile = document.createElement('figure');
        const shape = TILE_SHAPES[(tilePos + laneIdx * 2) % TILE_SHAPES.length];
        tile.className = 'collage-tile ' + shape;
        tile.tabIndex = 0;
        tile.setAttribute('role', 'button');
        tile.setAttribute('aria-label', item.title);

        const inner = document.createElement('div');
        inner.className = 'collage-tile-inner';

        if (item.isPlaceholder) {
          inner.appendChild(createPlaceholderNode(item));
        } else {
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.title;
          img.loading = 'lazy';
          img.decoding = 'async';
          inner.appendChild(img);

          const badge = document.createElement('span');
          badge.className = 'collage-tile-badge';
          badge.textContent = item.title;
          inner.appendChild(badge);
        }

        tile.appendChild(inner);

        function openTile() {
          openModal({
            items: lightboxItems,
            index: entry.globalIdx
          });
        }

        tile.addEventListener('click', openTile);
        tile.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openTile();
          }
        });

        track.appendChild(tile);
      });

      laneEl.appendChild(track);
    });
  }

  function renderAmbientSlideInto(layerEl, slideData) {
    if (!layerEl) return;
    layerEl.replaceChildren();
    if (typeof slideData === 'string') {
      const div = document.createElement('div');
      div.className = 'ambient-slide-placeholder';
      div.style.background = slideData;
      layerEl.appendChild(div);
    } else if (slideData && slideData.src) {
      const img = document.createElement('img');
      img.src = slideData.src;
      img.alt = '';
      img.decoding = 'async';
      layerEl.appendChild(img);
    }
  }

  function startAmbientSlideshow(realPhotos) {
    clearInterval(bgSlideshowTimer);
    if (!ambientSlideA || !ambientSlideB) return;

    const intervalMs = Math.max(
      3500,
      Number((cfg.memoryCollage && cfg.memoryCollage.backgroundSlideIntervalMs) || 6500)
    );

    const sequence = realPhotos.length > 0
      ? realPhotos.slice().sort(function () { return Math.random() - 0.5; })
      : AMBIENT_GRADIENTS;

    activeAmbientIdx = 0;
    useLayerA = true;
    ambientSlideA.classList.add('is-active');
    ambientSlideB.classList.remove('is-active');
    renderAmbientSlideInto(ambientSlideA, sequence[0]);

    if (sequence.length <= 1 || prefersReducedMotion) return;

    function advanceSlide() {
      if (document.hidden) return;
      activeAmbientIdx = (activeAmbientIdx + 1) % sequence.length;
      const nextSlide = sequence[activeAmbientIdx];
      const incoming = useLayerA ? ambientSlideB : ambientSlideA;
      const outgoing = useLayerA ? ambientSlideA : ambientSlideB;

      function revealIncoming() {
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
        useLayerA = !useLayerA;
      }

      if (typeof nextSlide === 'string') {
        renderAmbientSlideInto(incoming, nextSlide);
        revealIncoming();
      } else if (nextSlide && nextSlide.src) {
        const preloader = new Image();
        preloader.onload = function () {
          renderAmbientSlideInto(incoming, nextSlide);
          requestAnimationFrame(revealIncoming);
        };
        preloader.onerror = function () {
          // Skip broken image gracefully
        };
        preloader.src = nextSlide.src;
      }
    }

    bgSlideshowTimer = setInterval(advanceSlide, intervalMs);
  }

  function refreshPhotoExperience() {
    const realPhotos = collectConfiguredPhotos();
    const hasReal = realPhotos.length > 0;
    currentPhotos = hasReal ? realPhotos : buildPlaceholderList();
    renderCollageLanes(currentPhotos, hasReal);
    startAmbientSlideshow(realPhotos);
    if (collageModalGrid) collageModalGrid.dataset.populated = '';
  }

  if (collageToggleBtn && collageStage) {
    collageToggleBtn.addEventListener('click', function () {
      isCollagePaused = !isCollagePaused;
      collageStage.classList.toggle('is-paused', isCollagePaused);
      collageToggleBtn.classList.toggle('is-paused', isCollagePaused);
      collageToggleBtn.setAttribute('aria-pressed', String(isCollagePaused));
      if (collageToggleLabel) {
        collageToggleLabel.textContent = isCollagePaused ? 'चलाएँ' : 'रोकें';
      }
    });
  }

  function openCollageGridModal() {
    if (!collageGridModal || !collageModalGrid) return;
    if (collageModalGrid.dataset.populated !== 'true') {
      collageModalGrid.replaceChildren();
      const lightboxItems = createLightboxEntries(currentPhotos);
      currentPhotos.forEach(function (item, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'collage-grid-item';
        btn.setAttribute('aria-label', item.title);

        if (item.isPlaceholder) {
          btn.appendChild(createPlaceholderNode(item));
        } else {
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.title;
          img.loading = 'lazy';
          img.decoding = 'async';
          btn.appendChild(img);
        }

        btn.addEventListener('click', function () {
          openModal({ items: lightboxItems, index: idx });
        });
        collageModalGrid.appendChild(btn);
      });
      collageModalGrid.dataset.populated = 'true';
    }
    collageGridModal.classList.add('open');
    collageGridModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCollageGridModal() {
    if (!collageGridModal) return;
    collageGridModal.classList.remove('open');
    collageGridModal.setAttribute('aria-hidden', 'true');
    if (!lightbox || !lightbox.classList.contains('open')) {
      document.body.style.overflow = '';
    }
  }

  if (collageAllBtn) collageAllBtn.addEventListener('click', openCollageGridModal);
  if (collageModalClose) collageModalClose.addEventListener('click', closeCollageGridModal);
  if (collageModalBackdrop) collageModalBackdrop.addEventListener('click', closeCollageGridModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && collageGridModal && collageGridModal.classList.contains('open')) {
      if (!lightbox || !lightbox.classList.contains('open')) {
        closeCollageGridModal();
      }
    }
  });

  function buildLocalPreviewEntries(fileList, oldUrls, titlePrefix, captionNote) {
    const files = Array.from(fileList || []).filter(function (f) {
      return f.type.startsWith('image/');
    });
    if (files.length === 0) return null;
    oldUrls.forEach(function (u) { URL.revokeObjectURL(u); });
    const nextUrls = [];
    const entries = files
      .sort(function (a, b) {
        return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      })
      .map(function (file, idx) {
        const url = URL.createObjectURL(file);
        nextUrls.push(url);
        return {
          src: url,
          title: titlePrefix + ' #' + (idx + 1),
          caption: file.name + ' (' + captionNote + ')'
        };
      });
    return { urls: nextUrls, entries: entries };
  }

  if (localPreviewInput) {
    localPreviewInput.addEventListener('change', function () {
      const result = buildLocalPreviewEntries(
        localPreviewInput.files,
        previewObjectUrls,
        'यादगार पल',
        'स्थानीय प्रीव्यू — स्थायी रूप से जोड़ने के लिए तस्वीरें assets/photos/ में रखें'
      );
      if (!result) return;
      previewObjectUrls = result.urls;
      previewPhotos = result.entries;
      refreshPhotoExperience();
      showToast(previewPhotos.length + ' तस्वीरें कोलाज और बैकग्राउंड स्लाइडशो में जुड़ गईं!');
    });
  }

  refreshPhotoExperience();

  /* ------------------------------------------------------------------------
     9. मुख्य द्वार — दूल्हा (बाएँ) और दुल्हन (दाएँ) जुड़ा हुआ स्लाइडशो
     ------------------------------------------------------------------------ */
  const groomSlideA = document.getElementById('groomSlideA');
  const groomSlideB = document.getElementById('groomSlideB');
  const brideSlideA = document.getElementById('brideSlideA');
  const brideSlideB = document.getElementById('brideSlideB');
  const heroDuoPreviewBar = document.getElementById('heroDuoPreviewBar');
  const groomPreviewInput = document.getElementById('groomPreviewInput');
  const bridePreviewInput = document.getElementById('bridePreviewInput');

  let previewGroomUrls = [];
  let previewGroomPhotos = [];
  let previewBrideUrls = [];
  let previewBridePhotos = [];
  let duoTimers = [];

  function resolveSidePhotos(previewList, manifestList, configList) {
    if (previewList.length > 0) return previewList.slice();
    const out = [];
    const seen = new Set();
    [manifestList, configList].forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (item) {
        const src = typeof item === 'string' ? item : (item && (item.src || item.imagePath)) || '';
        if (src && !seen.has(src)) {
          seen.add(src);
          out.push({ src: src });
        }
      });
    });
    return out;
  }

  function buildCoupleSilhouette(role, toneVariant) {
    const wrap = document.createElement('div');
    wrap.className = 'hero-duo-placeholder';

    const glowPalette = role === 'groom'
      ? [
          'radial-gradient(circle at 38% 42%, rgba(244, 220, 150, 0.22), transparent 62%)',
          'radial-gradient(circle at 42% 38%, rgba(105, 196, 176, 0.2), transparent 62%)'
        ]
      : [
          'radial-gradient(circle at 62% 42%, rgba(240, 162, 142, 0.24), transparent 62%)',
          'radial-gradient(circle at 58% 38%, rgba(244, 220, 150, 0.22), transparent 62%)'
        ];
    wrap.style.background = glowPalette[toneVariant % glowPalette.length];

    const svg = svgEl('svg', {
      viewBox: '0 0 220 280',
      class: 'hero-duo-silhouette'
    });

    // Minimalistic portrait halo + artistic silhouette facing inward toward the center
    svg.appendChild(svgEl('circle', {
      cx: role === 'groom' ? 105 : 115,
      cy: 118,
      r: 86,
      fill: 'none',
      stroke: 'rgba(244, 220, 150, 0.34)',
      'stroke-width': '1',
      'stroke-dasharray': '4 5'
    }));

    if (role === 'groom') {
      // Groom minimal silhouette + subtle royal safa crest
      svg.appendChild(svgEl('path', {
        d: 'M72 78 Q104 42 138 72 Q142 88 130 98 Q105 90 74 96 Z',
        fill: 'rgba(244, 220, 150, 0.22)',
        stroke: 'rgba(244, 220, 150, 0.55)',
        'stroke-width': '1.4'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M126 62 L134 46 L138 66',
        fill: 'none',
        stroke: '#f7e6b7',
        'stroke-width': '1.4',
        'stroke-linecap': 'round'
      }));
      svg.appendChild(svgEl('circle', {
        cx: 108,
        cy: 112,
        r: 26,
        fill: 'rgba(244, 220, 150, 0.14)',
        stroke: 'rgba(244, 220, 150, 0.5)',
        'stroke-width': '1.4'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M46 252 C52 184, 78 156, 108 156 C138 156, 162 184, 168 252',
        fill: 'rgba(244, 220, 150, 0.1)',
        stroke: 'rgba(244, 220, 150, 0.45)',
        'stroke-width': '1.5'
      }));
    } else {
      // Bride minimal silhouette + graceful flowing veil/dupatta arc
      svg.appendChild(svgEl('path', {
        d: 'M82 88 Q114 48 152 84 Q174 142 182 246 L58 246 Q68 148 82 88 Z',
        fill: 'rgba(240, 162, 142, 0.14)',
        stroke: 'rgba(240, 162, 142, 0.5)',
        'stroke-width': '1.4'
      }));
      svg.appendChild(svgEl('circle', {
        cx: 112,
        cy: 110,
        r: 25,
        fill: 'rgba(244, 220, 150, 0.14)',
        stroke: 'rgba(244, 220, 150, 0.52)',
        'stroke-width': '1.4'
      }));
      svg.appendChild(svgEl('circle', {
        cx: 108,
        cy: 76,
        r: 4.5,
        fill: '#f7e6b7'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M62 252 C68 186, 88 156, 112 156 C138 156, 156 186, 164 252',
        fill: 'rgba(240, 162, 142, 0.12)',
        stroke: 'rgba(244, 220, 150, 0.46)',
        'stroke-width': '1.5'
      }));
    }

    wrap.appendChild(svg);
    return wrap;
  }

  function renderDuoLayer(layerEl, item, role, variantIdx) {
    if (!layerEl) return;
    layerEl.replaceChildren();
    if (item && item.src) {
      const blurImg = document.createElement('img');
      blurImg.className = 'hero-duo-bg-blur';
      blurImg.src = item.src;
      blurImg.alt = '';
      blurImg.decoding = 'async';

      const fgImg = document.createElement('img');
      fgImg.className = 'hero-duo-fg-img';
      fgImg.src = item.src;
      fgImg.alt = '';
      fgImg.decoding = 'async';

      layerEl.appendChild(blurImg);
      layerEl.appendChild(fgImg);
    } else {
      layerEl.appendChild(buildCoupleSilhouette(role, variantIdx || 0));
    }
  }

  function runDuoSide(layerA, layerB, photos, role, intervalMs, initialDelayMs) {
    if (!layerA || !layerB) return;
    const isReal = photos.length > 0;
    const items = isReal ? photos : [{ placeholder: true, v: 0 }, { placeholder: true, v: 1 }];
    let idx = 0;
    let showingA = true;

    layerA.classList.add('is-active');
    layerB.classList.remove('is-active');
    renderDuoLayer(layerA, items[0], role, 0);

    if (items.length <= 1 || prefersReducedMotion) return;

    function stepSide() {
      if (document.hidden) return;
      idx = (idx + 1) % items.length;
      const nextItem = items[idx];
      const incoming = showingA ? layerB : layerA;
      const outgoing = showingA ? layerA : layerB;

      function reveal() {
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
        showingA = !showingA;
      }

      if (nextItem.placeholder) {
        renderDuoLayer(incoming, null, role, nextItem.v);
        reveal();
      } else {
        const pre = new Image();
        pre.onload = function () {
          renderDuoLayer(incoming, nextItem, role, 0);
          requestAnimationFrame(reveal);
        };
        pre.onerror = function () {};
        pre.src = nextItem.src;
      }
    }

    const delayTimer = setTimeout(function () {
      const iv = setInterval(stepSide, intervalMs);
      duoTimers.push({ type: 'interval', id: iv });
    }, initialDelayMs);
    duoTimers.push({ type: 'timeout', id: delayTimer });
  }

  function initMainGateDuoSlideshow() {
    duoTimers.forEach(function (t) {
      if (t.type === 'interval') clearInterval(t.id);
      else clearTimeout(t.id);
    });
    duoTimers = [];

    const hs = cfg.heroSlideshow || {};
    const intervalMs = Math.max(3500, Number(hs.intervalMs || 6500));
    const groomPhotos = resolveSidePhotos(previewGroomPhotos, window.SHAHI_GROOM_PHOTOS, hs.groomPhotos);
    const bridePhotos = resolveSidePhotos(previewBridePhotos, window.SHAHI_BRIDE_PHOTOS, hs.bridePhotos);

    if (heroDuoPreviewBar) {
      heroDuoPreviewBar.hidden = groomPhotos.length > 0 && bridePhotos.length > 0;
    }

    runDuoSide(groomSlideA, groomSlideB, groomPhotos, 'groom', intervalMs, 0);
    runDuoSide(brideSlideA, brideSlideB, bridePhotos, 'bride', intervalMs, Math.round(intervalMs * 0.35));
  }

  if (groomPreviewInput) {
    groomPreviewInput.addEventListener('change', function () {
      const result = buildLocalPreviewEntries(
        groomPreviewInput.files,
        previewGroomUrls,
        'रवि भूषण जी',
        'मुख्य द्वार प्रीव्यू'
      );
      if (!result) return;
      previewGroomUrls = result.urls;
      previewGroomPhotos = result.entries;
      initMainGateDuoSlideshow();
      showToast('दूल्हे (बाएँ) की ' + previewGroomPhotos.length + ' तस्वीरें जुड़ गईं!');
    });
  }

  if (bridePreviewInput) {
    bridePreviewInput.addEventListener('change', function () {
      const result = buildLocalPreviewEntries(
        bridePreviewInput.files,
        previewBrideUrls,
        'सुमन जी',
        'मुख्य द्वार प्रीव्यू'
      );
      if (!result) return;
      previewBrideUrls = result.urls;
      previewBridePhotos = result.entries;
      initMainGateDuoSlideshow();
      showToast('दुल्हन (दाएँ) की ' + previewBridePhotos.length + ' तस्वीरें जुड़ गईं!');
    });
  }

  initMainGateDuoSlideshow();

  /* ------------------------------------------------------------------------
     10. 17 मई 2025 — रजत और स्वाति का शुभ विवाह (मिनिमलिस्टिक स्लाइडशो)
     ------------------------------------------------------------------------ */
  const wedding2025Stage = document.getElementById('wedding2025Stage');
  const w25SlideA = document.getElementById('w25SlideA');
  const w25SlideB = document.getElementById('w25SlideB');
  const w25PrevBtn = document.getElementById('w25PrevBtn');
  const w25NextBtn = document.getElementById('w25NextBtn');
  const w25Dots = document.getElementById('w25Dots');
  const w25Counter = document.getElementById('w25Counter');
  const w25ProgressFill = document.getElementById('w25ProgressFill');
  const w25ToggleBtn = document.getElementById('w25ToggleBtn');
  const w25ToggleLabel = document.getElementById('w25ToggleLabel');
  const w25PreviewLabel = document.getElementById('w25PreviewLabel');
  const w25PreviewInput = document.getElementById('w25PreviewInput');

  let w25PreviewUrls = [];
  let w25PreviewPhotos = [];
  let w25Timer = null;
  let w25ActiveIdx = 0;
  let w25UseLayerA = true;
  let w25Paused = false;
  let w25Slides = [];

  const W25_PLACEHOLDERS = [
    {
      isPlaceholder: true,
      date: '17 मई 2025',
      title: 'रजत और स्वाति का शुभ विवाह',
      caption: 'परिवार में नए रिश्ते, खुशियों और ढोल-नगाड़ों का पावन दिन।',
      bg: 'radial-gradient(circle at 30% 30%, rgba(240,162,142,0.22), transparent 55%), linear-gradient(145deg, #1b2b59, #2b2952)'
    },
    {
      isPlaceholder: true,
      date: '17 मई 2025 • वरमाला एवं आशीर्वाद',
      title: 'मुस्कान, रीति-रिवाज़ और अपनापन',
      caption: 'assets/wedding-2025/ में तस्वीरें डालकर sync-photos.command चलाएँ।',
      bg: 'radial-gradient(circle at 70% 35%, rgba(244,220,150,0.2), transparent 55%), linear-gradient(145deg, #18344b, #1e4b58)'
    },
    {
      isPlaceholder: true,
      date: '17 मई 2025 • परिवार का जश्न',
      title: 'दो परिवारों की एक खूबसूरत याद',
      caption: 'यहाँ हर विवाह तस्वीर आराम से बिना कटे (portrait व landscape दोनों में) दिखेगी।',
      bg: 'radial-gradient(circle at 50% 45%, rgba(244,220,150,0.18), transparent 60%), linear-gradient(145deg, #272348, #18254d)'
    }
  ];

  function collectWedding2025Photos() {
    if (w25PreviewPhotos.length > 0) return w25PreviewPhotos.slice();
    const out = [];
    const seen = new Set();
    const cfgW25 = cfg.wedding2025Slideshow || {};
    [window.SHAHI_WEDDING_2025_PHOTOS, cfgW25.photos].forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (item) {
        const src = typeof item === 'string' ? item : (item && (item.src || item.imagePath)) || '';
        if (!src || seen.has(src)) return;
        seen.add(src);
        out.push({
          src: src,
          title: (typeof item === 'object' && item.title) ? item.title : ('रजत व स्वाति • 17 मई 2025 (#' + (out.length + 1) + ')'),
          caption: (typeof item === 'object' && item.caption) ? item.caption : '17 मई 2025 — रजत और स्वाति के शुभ विवाह की प्यारी याद।',
          isPlaceholder: false
        });
      });
    });
    return out;
  }

  function renderW25SlideContent(layerEl, item) {
    if (!layerEl) return;
    layerEl.replaceChildren();
    if (item.isPlaceholder) {
      const box = document.createElement('div');
      box.className = 'wedding2025-placeholder';
      box.style.background = item.bg;

      const d = document.createElement('span');
      d.className = 'wedding2025-placeholder-date';
      d.textContent = item.date;

      const h = document.createElement('h3');
      h.textContent = item.title;

      const p = document.createElement('p');
      p.textContent = item.caption;

      box.appendChild(d);
      box.appendChild(h);
      box.appendChild(p);
      layerEl.appendChild(box);
      return;
    }

    const blurImg = document.createElement('img');
    blurImg.className = 'wedding2025-bg-blur';
    blurImg.src = item.src;
    blurImg.alt = '';
    blurImg.decoding = 'async';

    const fgImg = document.createElement('img');
    fgImg.className = 'wedding2025-fg-img';
    fgImg.src = item.src;
    fgImg.alt = item.title;
    fgImg.decoding = 'async';

    layerEl.appendChild(blurImg);
    layerEl.appendChild(fgImg);
  }

  function updateW25Chrome() {
    const total = w25Slides.length;
    if (w25Counter) w25Counter.textContent = (w25ActiveIdx + 1) + ' / ' + total;
    if (w25ProgressFill && total > 0) {
      w25ProgressFill.style.width = (((w25ActiveIdx + 1) / total) * 100) + '%';
    }
    if (w25Dots) {
      Array.from(w25Dots.children).forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === w25ActiveIdx);
        dot.setAttribute('aria-current', i === w25ActiveIdx ? 'true' : 'false');
      });
    }
  }

  function goToW25Slide(nextIdx) {
    if (!w25SlideA || !w25SlideB || w25Slides.length === 0) return;
    const total = w25Slides.length;
    const targetIdx = (nextIdx + total) % total;
    if (targetIdx === w25ActiveIdx) return;

    w25ActiveIdx = targetIdx;
    const slideItem = w25Slides[w25ActiveIdx];
    const incoming = w25UseLayerA ? w25SlideB : w25SlideA;
    const outgoing = w25UseLayerA ? w25SlideA : w25SlideB;

    function reveal() {
      incoming.classList.add('is-active');
      outgoing.classList.remove('is-active');
      w25UseLayerA = !w25UseLayerA;
      updateW25Chrome();
    }

    if (slideItem.isPlaceholder) {
      renderW25SlideContent(incoming, slideItem);
      reveal();
    } else {
      const pre = new Image();
      pre.onload = function () {
        renderW25SlideContent(incoming, slideItem);
        requestAnimationFrame(reveal);
      };
      pre.onerror = function () {};
      pre.src = slideItem.src;
    }
  }

  function restartW25Timer() {
    clearInterval(w25Timer);
    if (w25Paused || prefersReducedMotion || w25Slides.length <= 1) return;
    const ms = Math.max(3200, Number((cfg.wedding2025Slideshow && cfg.wedding2025Slideshow.intervalMs) || 5500));
    w25Timer = setInterval(function () {
      if (!document.hidden) goToW25Slide(w25ActiveIdx + 1);
    }, ms);
  }

  function initWedding2025Slideshow() {
    if (!w25SlideA || !w25SlideB) return;
    const real = collectWedding2025Photos();
    const hasReal = real.length > 0;
    w25Slides = hasReal ? real : W25_PLACEHOLDERS;
    w25ActiveIdx = 0;
    w25UseLayerA = true;

    if (w25PreviewLabel) w25PreviewLabel.hidden = hasReal;

    w25SlideA.classList.add('is-active');
    w25SlideB.classList.remove('is-active');
    renderW25SlideContent(w25SlideA, w25Slides[0]);

    if (w25Dots) {
      w25Dots.replaceChildren();
      if (w25Slides.length <= 14) {
        w25Slides.forEach(function (_item, idx) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'wedding2025-dot' + (idx === 0 ? ' is-active' : '');
          dot.setAttribute('aria-label', 'तस्वीर ' + (idx + 1));
          dot.addEventListener('click', function () {
            goToW25Slide(idx);
            restartW25Timer();
          });
          w25Dots.appendChild(dot);
        });
      }
    }

    updateW25Chrome();
    restartW25Timer();
  }

  if (w25PrevBtn) {
    w25PrevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      goToW25Slide(w25ActiveIdx - 1);
      restartW25Timer();
    });
  }

  if (w25NextBtn) {
    w25NextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      goToW25Slide(w25ActiveIdx + 1);
      restartW25Timer();
    });
  }

  if (w25ToggleBtn) {
    w25ToggleBtn.addEventListener('click', function () {
      w25Paused = !w25Paused;
      w25ToggleBtn.classList.toggle('is-paused', w25Paused);
      w25ToggleBtn.setAttribute('aria-pressed', String(w25Paused));
      if (w25ToggleLabel) w25ToggleLabel.textContent = w25Paused ? 'चलाएँ' : 'रोकें';
      restartW25Timer();
    });
  }

  if (wedding2025Stage) {
    wedding2025Stage.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      const lightboxItems = w25Slides.map(function (item) {
        return {
          allowZoom: !item.isPlaceholder,
          title: item.title,
          caption: item.caption,
          buildMedia: function () {
            if (item.isPlaceholder) {
              const ph = document.createElement('div');
              ph.className = 'wedding2025-placeholder';
              ph.style.background = item.bg;
              ph.style.width = 'min(480px, 86vw)';
              ph.style.height = '300px';
              const h = document.createElement('h3');
              h.textContent = item.title;
              const p = document.createElement('p');
              p.textContent = item.caption;
              ph.appendChild(h);
              ph.appendChild(p);
              return ph;
            }
            const img = document.createElement('img');
            img.src = item.src;
            img.alt = item.title;
            return img;
          }
        };
      });
      openModal({ items: lightboxItems, index: w25ActiveIdx });
    });
  }

  if (w25PreviewInput) {
    w25PreviewInput.addEventListener('change', function () {
      const result = buildLocalPreviewEntries(
        w25PreviewInput.files,
        w25PreviewUrls,
        'रजत व स्वाति • 17 मई 2025',
        'विवाह प्रीव्यू — स्थायी रूप से जोड़ने के लिए तस्वीरें assets/wedding-2025/ में रखें'
      );
      if (!result) return;
      w25PreviewUrls = result.urls;
      w25PreviewPhotos = result.entries.map(function (entry) {
        return { src: entry.src, title: entry.title, caption: entry.caption, isPlaceholder: false };
      });
      initWedding2025Slideshow();
      showToast('17 मई 2025 विवाह स्लाइडशो में ' + w25PreviewPhotos.length + ' तस्वीरें जुड़ गईं!');
    });
  }

  initWedding2025Slideshow();
})();
