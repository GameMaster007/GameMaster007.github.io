/**
 * BENJAMIN.md — Phase 3 Theatrical Studio Motion, Parallax Diorama,
 * Golden 4-Point Starry Midnight Sky, Pinned GSAP ScrollTrigger, Adaptive HUD,
 * Custom Cursor, Forensic X-Ray Inspector & Keyboard Navigation
 * Owned exclusively by @visuals-dev
 */
(function () {
  'use strict';

  const API = window.BENJAMIN || {};
  let initialized = false;

  const reducedMotionMQ = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const finePointerMQ = window.matchMedia
    ? window.matchMedia('(pointer: fine)')
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionMQ && reducedMotionMQ.matches);
  }

  function isFinePointer() {
    return finePointerMQ ? finePointerMQ.matches : true;
  }

  /* ============================================================================
   * 1. ROOM 00: THEATRICAL STUDIO HERO PARALLAX DIORAMA
   * Pointer-driven subtle depth parallax on oak table, figure & vermilion lamp
   * Note: Lamp spotlight & table loupe clicks are already wired in index.html
   * ============================================================================ */

  function initHeroTheatricalParallax() {
    const hero = document.getElementById('scene-hero');
    const props = Array.from(document.querySelectorAll('#hero-stage-props .hero-prop[data-parallax]'));
    if (!hero || !props.length) return;

    if (prefersReducedMotion() || !isFinePointer()) return;

    const states = props.map((el) => ({
      el,
      depth: parseFloat(el.getAttribute('data-parallax') || '0.12'),
      cx: 0,
      cy: 0,
    }));

    let targetNX = 0;
    let targetNY = 0;
    let heroVisible = true;
    let rafId = null;

    hero.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        const rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        targetNX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        targetNY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      },
      { passive: true }
    );

    hero.addEventListener('pointerleave', () => {
      targetNX = 0;
      targetNY = 0;
    });

    function tick() {
      if (!heroVisible || prefersReducedMotion()) {
        rafId = null;
        return;
      }

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        const tx = -targetNX * s.depth * 36;
        const ty = -targetNY * s.depth * 14;
        s.cx += (tx - s.cx) * 0.085;
        s.cy += (ty - s.cy) * 0.085;
        s.el.style.setProperty('--px', `${s.cx.toFixed(2)}px`);
        s.el.style.setProperty('--py', `${s.cy.toFixed(2)}px`);
      }

      rafId = requestAnimationFrame(tick);
    }

    function ensureLoop() {
      if (!rafId && heroVisible) rafId = requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (heroVisible) ensureLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }
    ensureLoop();
  }

  /* ============================================================================
   * 2. ROOM 08: LONDON MIDNIGHT SKY — GOLDEN 4-POINT HAND-DRAWN STARS CANVAS
   * (Photorealistic full moon is rendered via #outro-moon-img screen blend!)
   * ============================================================================ */

  function drawFourPointStar(ctx, x, y, radius, alpha, colorRgb) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(${colorRgb}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    const inner = radius * 0.22;
    for (let i = 0; i < 4; i++) {
      const a0 = (i * Math.PI) / 2;
      const a1 = a0 + Math.PI / 4;
      const ox = Math.cos(a0) * radius;
      const oy = Math.sin(a0) * radius;
      const ix = Math.cos(a1) * inner;
      const iy = Math.sin(a1) * inner;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.quadraticCurveTo(ix * 0.85, iy * 0.85, ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function initOutroMidnightSky() {
    const canvas = document.getElementById('outro-sky-canvas');
    const section = document.getElementById('scene-end');
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let visible = false;
    let rafId = null;

    // Seeded delicate pinhole stars + 28 golden 4-point hand-drawn sparkle stars
    const pinStars = [];
    for (let i = 0; i < 95; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      pinStars.push({
        x: s1 - Math.floor(s1),
        y: (s2 - Math.floor(s2)) * 0.82,
        r: 0.5 + (s3 - Math.floor(s3)) * 1.15,
        phase: (i * 0.81) % (Math.PI * 2),
        speed: 0.6 + (i % 5) * 0.24,
        warm: i % 3 === 0,
      });
    }

    const goldStars = [];
    for (let i = 0; i < 28; i++) {
      const s1 = Math.sin((i + 41) * 19.193) * 43758.5453;
      const s2 = Math.sin((i + 17) * 63.712) * 43758.5453;
      const s3 = Math.sin((i + 7) * 29.511) * 43758.5453;
      goldStars.push({
        x: 0.04 + (s1 - Math.floor(s1)) * 0.92,
        y: 0.04 + (s2 - Math.floor(s2)) * 0.72,
        size: 4.5 + (s3 - Math.floor(s3)) * 6.5,
        phase: (i * 1.13) % (Math.PI * 2),
        speed: 0.75 + (i % 4) * 0.28,
        color: i % 3 === 0 ? '244, 239, 232' : '246, 222, 154',
      });
    }

    let meteor = null;
    let nextMeteorAt = performance.now() + 4200;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame(now) {
      if (!visible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(drawFrame);

      const t = now * 0.001;
      const reduced = prefersReducedMotion();

      ctx.clearRect(0, 0, width, height);

      // Fine pinhole star field
      for (let i = 0; i < pinStars.length; i++) {
        const st = pinStars[i];
        const alpha = reduced
          ? 0.55
          : 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        ctx.fillStyle = st.warm
          ? `rgba(246, 222, 154, ${alpha.toFixed(2)})`
          : `rgba(244, 239, 232, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * width, st.y * height, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Golden 4-point hand-drawn twinkling stars
      for (let i = 0; i < goldStars.length; i++) {
        const gs = goldStars[i];
        const pulse = reduced
          ? 0.78
          : 0.36 + 0.62 * (0.5 + 0.5 * Math.sin(t * gs.speed + gs.phase));
        const r = gs.size * (0.85 + 0.2 * pulse);
        drawFourPointStar(ctx, gs.x * width, gs.y * height, r, pulse, gs.color);
      }

      // Rare distant shooting star
      if (!reduced) {
        if (!meteor && now >= nextMeteorAt) {
          meteor = {
            x: width * (0.3 + Math.random() * 0.45),
            y: height * (0.06 + Math.random() * 0.16),
            vx: -7.2,
            vy: 2.9,
            life: 0,
            maxLife: 28,
          };
          nextMeteorAt = now + 8500 + Math.random() * 5500;
        }
        if (meteor) {
          meteor.x += meteor.vx;
          meteor.y += meteor.vy;
          meteor.life += 1;
          const alpha = Math.sin((meteor.life / meteor.maxLife) * Math.PI) * 0.72;
          const grad = ctx.createLinearGradient(
            meteor.x,
            meteor.y,
            meteor.x - meteor.vx * 8,
            meteor.y - meteor.vy * 8
          );
          grad.addColorStop(0, `rgba(246, 222, 154, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(246, 222, 154, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(meteor.x, meteor.y);
          ctx.lineTo(meteor.x - meteor.vx * 8, meteor.y - meteor.vy * 8);
          ctx.stroke();
          if (meteor.life >= meteor.maxLife) meteor = null;
        }
      }
    }

    resize();
    window.addEventListener('resize', resize);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          visible = Boolean(entries[0] && entries[0].isIntersecting);
          if (visible && !rafId) {
            resize();
            rafId = requestAnimationFrame(drawFrame);
          }
        },
        { threshold: 0.02 }
      );
      io.observe(section);
    } else {
      visible = true;
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  /* ============================================================================
   * 3. CONTEXT-AWARE TACTILE CURSOR (#custom-cursor) & CERAMIC MUG MICRO-TILT
   * ============================================================================ */

  function initMugAndCursor() {
    if (!isFinePointer()) return;

    const cursorWrap = document.getElementById('custom-cursor');
    const cursorPill = document.getElementById('cursor-pill');
    const mugWrap = document.getElementById('hud-eye');

    let ptrX = window.innerWidth * 0.5;
    let ptrY = window.innerHeight * 0.5;
    let curX = -100;
    let curY = -100;
    let mugTilt = 0;
    let cursorActive = false;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        ptrX = e.clientX;
        ptrY = e.clientY;

        if (cursorWrap && cursorPill) {
          const target = e.target && e.target.closest ? e.target.closest('[data-cursor]') : null;
          const label = target ? target.getAttribute('data-cursor') : '';
          if (label) {
            cursorPill.textContent = label;
            if (!cursorActive) {
              cursorActive = true;
              cursorWrap.classList.remove('opacity-0');
              cursorPill.classList.remove('scale-75');
              cursorPill.classList.add('scale-100');
            }
          } else if (cursorActive) {
            cursorActive = false;
            cursorWrap.classList.add('opacity-0');
            cursorPill.classList.remove('scale-100');
            cursorPill.classList.add('scale-75');
          }
        }
      },
      { passive: true }
    );

    function loop() {
      if (cursorWrap) {
        curX += (ptrX - curX) * 0.22;
        curY += (ptrY - curY) * 0.22;
        cursorWrap.style.transform = `translate3d(${curX.toFixed(1)}px, ${(curY - 28).toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      if (mugWrap && !prefersReducedMotion()) {
        const targetTilt = ((ptrX / Math.max(1, window.innerWidth)) - 0.5) * 6.5;
        mugTilt += (targetTilt - mugTilt) * 0.1;
        mugWrap.style.transform = `rotate(${mugTilt.toFixed(2)}deg)`;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  /* ============================================================================
   * 4. LENIS SMOOTH SCROLL, PINNED GSAP SCROLLTRIGGER & ADAPTIVE HUD OBSERVER
   * ============================================================================ */

  function initScrollAndChoreography() {
    // 1. Lenis Smooth Scroll
    if (typeof Lenis !== 'undefined' && !prefersReducedMotion()) {
      try {
        const lenis = new Lenis({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        if (typeof API.setLenis === 'function') API.setLenis(lenis);

        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
          gsap.registerPlugin(ScrollTrigger);
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add((time) => lenis.raf(time * 1000));
          gsap.ticker.lagSmoothing(0);
        } else {
          const raf = (t) => {
            lenis.raf(t);
            requestAnimationFrame(raf);
          };
          requestAnimationFrame(raf);
        }
      } catch (_err) {}
    } else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 2. Pin-safe Adaptive HUD Theme, Breadcrumb, Hero-only Scroll Pill & Living Signal Dot
    const scenes = Array.from(document.querySelectorAll('.scene-section'));
    const crumbEl = document.getElementById('hud-crumb');
    const signalDot = document.getElementById('signal-dot');
    let currentSceneId = 'scene-hero';

    function updateAdaptiveHud() {
      const mode = typeof API.getMode === 'function' ? API.getMode() : 'watch';
      document.body.classList.toggle('scrolled-past-hero', (window.scrollY || 0) > 140);

      if (mode === 'read') {
        document.body.setAttribute('data-hud', 'dark');
        if (crumbEl) {
          crumbEl.textContent = 'source .md';
          crumbEl.classList.add('is-visible');
        }
        if (signalDot) signalDot.classList.remove('is-active');
        return;
      }

      let active = scenes[0] || null;
      for (let i = scenes.length - 1; i >= 0; i--) {
        if (scenes[i].getBoundingClientRect().top <= 76) {
          active = scenes[i];
          break;
        }
      }

      if (active) {
        const hudTheme = active.getAttribute('data-hud') || 'dark';
        if (document.body.getAttribute('data-hud') !== hudTheme) {
          document.body.setAttribute('data-hud', hudTheme);
        }

        const isHero = active.id === 'scene-hero';
        const isEnd = active.id === 'scene-end';
        document.body.classList.toggle('at-end', isEnd);

        if (crumbEl) {
          if (isHero) {
            crumbEl.classList.remove('is-visible');
          } else {
            const crumb = active.getAttribute('data-crumb') || '';
            if (crumbEl.textContent !== crumb) crumbEl.textContent = crumb;
            crumbEl.classList.add('is-visible');
          }
        }
        currentSceneId = active.id;
      }

      if (signalDot && window.innerWidth >= 1024 && !prefersReducedMotion()) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, (window.scrollY || 0) / docH));
        const showDot = currentSceneId !== 'scene-hero' && currentSceneId !== 'scene-end';
        signalDot.classList.toggle('is-active', showDot);

        const x = window.innerWidth - 26 + Math.sin(progress * Math.PI * 6) * 5;
        const y = window.innerHeight * (0.22 + progress * 0.56);
        signalDot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      } else if (signalDot) {
        signalDot.classList.remove('is-active');
      }
    }

    window.addEventListener('scroll', updateAdaptiveHud, { passive: true });
    window.addEventListener('resize', updateAdaptiveHud, { passive: true });
    window.addEventListener('benjamin:mode', updateAdaptiveHud);
    window.addEventListener('benjamin:index', updateAdaptiveHud);
    updateAdaptiveHud();

    // 3. GSAP Hero Entrance, Pinned Room 01 Manifesto, Brass Cipher & Outro Clouds
    if (typeof gsap === 'undefined' || prefersReducedMotion()) {
      document.querySelectorAll('#manifesto-scrub .scrub-word').forEach((w) => {
        w.style.opacity = '1';
      });
      return;
    }

    gsap.from('.hero-wordmark, .hero-manifesto-line', {
      y: 20,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: 'expo.out',
      clearProps: 'opacity,transform',
    });

    gsap.from('#hero-stage-props .hero-prop', {
      y: 26,
      opacity: 0,
      duration: 1.05,
      stagger: 0.1,
      delay: 0.12,
      ease: 'expo.out',
      clearProps: 'opacity',
    });

    if (typeof ScrollTrigger !== 'undefined') {
      // Room 01: Word-by-word scroll-illuminated manifesto (pinned on desktop)
      const words = document.querySelectorAll('#manifesto-scrub .scrub-word');
      const aboutRoom = document.getElementById('scene-about');

      if (words.length && aboutRoom) {
        const mm = gsap.matchMedia();

        mm.add('(min-width: 1024px)', () => {
          gsap.to(words, {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: aboutRoom,
              start: 'top top',
              end: '+=60%',
              pin: true,
              pinSpacing: true,
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });
        });

        mm.add('(max-width: 1023px)', () => {
          gsap.to(words, {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: '#manifesto-scrub',
              start: 'top 82%',
              end: 'bottom 45%',
              scrub: 0.35,
            },
          });
        });
      }

      // Room 01: Scroll-reactive gentle rotation on Brass Cipher specimen plate
      const gearImg = document.querySelector('#about-gear-plate .about-gear-img');
      if (gearImg && aboutRoom) {
        gsap.to(gearImg, {
          rotation: 42,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutRoom,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      // Room 08: Gentle parallax drift on ambient blush-pink impasto oil clouds
      const outroRoom = document.getElementById('scene-end');
      const clouds = document.querySelectorAll('.outro-cloud[data-cloud-speed]');
      if (outroRoom && clouds.length) {
        clouds.forEach((cloud) => {
          const speed = parseFloat(cloud.getAttribute('data-cloud-speed') || '0.1');
          gsap.to(cloud, {
            x: speed * 360,
            ease: 'none',
            scrollTrigger: {
              trigger: outroRoom,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        });
      }
    }
  }

  /* ============================================================================
   * 5. FORENSIC X-RAY BLUEPRINT INSPECTOR MODE + LIVE TELEMETRY HUD
   * ============================================================================ */

  let xrayActive = false;
  let telemetryHudEl = null;
  let telemetryRafId = null;
  let telemetryEls = null;

  let fpsFrames = 0;
  let fpsLastSample = 0;
  let lastTickTime = 0;
  let lastScrollY = window.scrollY || 0;
  let smoothedVelocity = 0;
  let lastDomSample = 0;

  function buildTelemetryHud() {
    if (telemetryHudEl) return telemetryHudEl;
    const hud = document.createElement('aside');
    hud.id = 'xray-telemetry-hud';
    hud.setAttribute('aria-label', 'Forensic X-Ray Live Telemetry');
    hud.setAttribute('aria-hidden', 'true');
    hud.innerHTML = [
      '<div class="xray-hud-strip">',
      '  <span class="xray-hud-badge"><span class="xray-hud-dot" aria-hidden="true"></span>X-RAY</span>',
      '  <span class="xray-hud-sep" aria-hidden="true"></span>',
      '  <span class="xray-hud-metric"><span class="xray-hud-label">VP</span><span id="xray-vp" class="xray-hud-val">0×0</span></span>',
      '  <span class="xray-hud-metric"><span class="xray-hud-label">Y</span><span id="xray-y" class="xray-hud-val">0px</span></span>',
      '  <span class="xray-hud-metric"><span class="xray-hud-label">VEL</span><span id="xray-vel" class="xray-hud-val">0 px/s</span></span>',
      '  <span class="xray-hud-metric"><span class="xray-hud-label">ROOM</span><span id="xray-ch" class="xray-hud-val">00 · BENJAMIN.md</span></span>',
      '  <span class="xray-hud-metric"><span class="xray-hud-label">DOM</span><span id="xray-dom" class="xray-hud-val">0</span></span>',
      '  <span class="xray-hud-metric"><span class="xray-hud-label">FPS</span><span id="xray-fps" class="xray-hud-val is-fps-good">60</span></span>',
      '  <button type="button" id="xray-hud-close-btn" class="xray-hud-close" title="Exit X-Ray mode (X)" aria-label="Exit Forensic X-Ray mode">×</button>',
      '</div>',
    ].join('');

    document.body.appendChild(hud);
    telemetryHudEl = hud;
    telemetryEls = {
      vp: hud.querySelector('#xray-vp'),
      y: hud.querySelector('#xray-y'),
      vel: hud.querySelector('#xray-vel'),
      ch: hud.querySelector('#xray-ch'),
      dom: hud.querySelector('#xray-dom'),
      fps: hud.querySelector('#xray-fps'),
      closeBtn: hud.querySelector('#xray-hud-close-btn'),
    };
    telemetryEls.closeBtn?.addEventListener('click', () => setXrayMode(false));
    return hud;
  }

  function getActiveRoomLabel() {
    if (typeof API.getMode === 'function' && API.getMode() === 'read') {
      return 'MD · read .md';
    }
    const scenes = document.querySelectorAll('.scene-section');
    const threshold = window.innerHeight * 0.35;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (scenes[i].getBoundingClientRect().top <= threshold) {
        const num = scenes[i].getAttribute('data-chapter-num') || '00';
        const crumb = scenes[i].getAttribute('data-crumb') || 'BENJAMIN.md';
        return `${num} · ${crumb}`;
      }
    }
    return '00 · BENJAMIN.md';
  }

  function updateTelemetryOnce(now) {
    if (!telemetryEls) return;
    const dt = lastTickTime ? Math.max(1, now - lastTickTime) : 16.67;
    lastTickTime = now;

    const vpText = `${window.innerWidth}×${window.innerHeight}`;
    if (telemetryEls.vp.textContent !== vpText) telemetryEls.vp.textContent = vpText;

    const curY = window.scrollY || window.pageYOffset || 0;
    const instantVel = (Math.abs(curY - lastScrollY) / dt) * 1000;
    lastScrollY = curY;
    smoothedVelocity =
      instantVel > smoothedVelocity
        ? smoothedVelocity * 0.45 + instantVel * 0.55
        : smoothedVelocity * 0.82;
    if (smoothedVelocity < 4) smoothedVelocity = 0;

    telemetryEls.y.textContent = `${Math.round(curY)}px`;
    telemetryEls.vel.textContent = `${Math.round(smoothedVelocity)} px/s`;

    const ch = getActiveRoomLabel();
    if (telemetryEls.ch.textContent !== ch) telemetryEls.ch.textContent = ch;

    if (!lastDomSample || now - lastDomSample >= 500) {
      lastDomSample = now;
      telemetryEls.dom.textContent = String(document.getElementsByTagName('*').length);
    }

    fpsFrames += 1;
    if (!fpsLastSample) {
      fpsLastSample = now;
    } else if (now - fpsLastSample >= 350) {
      const fps = Math.min(240, Math.round((fpsFrames * 1000) / (now - fpsLastSample)));
      telemetryEls.fps.textContent = String(fps);
      telemetryEls.fps.classList.remove('is-fps-good', 'is-fps-mid', 'is-fps-low');
      telemetryEls.fps.classList.add(
        fps >= 50 ? 'is-fps-good' : fps >= 30 ? 'is-fps-mid' : 'is-fps-low'
      );
      fpsFrames = 0;
      fpsLastSample = now;
    }
  }

  function telemetryLoop(now) {
    if (!xrayActive) {
      telemetryRafId = null;
      return;
    }
    updateTelemetryOnce(now);
    telemetryRafId = requestAnimationFrame(telemetryLoop);
  }

  function setXrayMode(nextState, options) {
    const opts = options || {};
    const next = Boolean(nextState);
    if (next === xrayActive && !opts.force) return xrayActive;

    xrayActive = next;
    document.body.classList.toggle('xray-mode', xrayActive);

    const btn = document.getElementById('xray-toggle-btn');
    if (btn) btn.setAttribute('aria-pressed', String(xrayActive));

    if (xrayActive) {
      buildTelemetryHud();
      if (telemetryHudEl) telemetryHudEl.setAttribute('aria-hidden', 'false');
      fpsFrames = 0;
      fpsLastSample = performance.now();
      lastTickTime = fpsLastSample;
      lastScrollY = window.scrollY || 0;
      smoothedVelocity = 0;
      lastDomSample = 0;
      updateTelemetryOnce(fpsLastSample);
      if (!telemetryRafId) telemetryRafId = requestAnimationFrame(telemetryLoop);
    } else {
      if (telemetryRafId) {
        cancelAnimationFrame(telemetryRafId);
        telemetryRafId = null;
      }
      if (telemetryHudEl) telemetryHudEl.setAttribute('aria-hidden', 'true');
    }

    if (API.SFX && typeof API.SFX.play === 'function') {
      API.SFX.play(xrayActive ? ['E5', 'B5'] : ['B4', 'E4']);
    }
    if (!opts.silent && typeof API.showToast === 'function') {
      API.showToast(
        xrayActive
          ? 'Forensic X-Ray blueprint enabled (press X to exit)'
          : 'Forensic X-Ray blueprint disabled'
      );
    }
    return xrayActive;
  }

  function toggleXrayMode(options) {
    return setXrayMode(!xrayActive, options);
  }

  /* ============================================================================
   * 6. KEYBOARD SHORTCUT SYSTEM (I / M / X / D / J / K / 0-9 / ?) & SHELL CMDS
   * ============================================================================ */

  let keysLegendTimer = null;

  function isEditableElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    if (el.closest && el.closest('[contenteditable="true"], [contenteditable=""]')) return true;
    return false;
  }

  function isVisibleElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList.contains('hidden')) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }

  function hasVisibleModalChild(rootId) {
    const root = document.getElementById(rootId);
    if (!root || root.children.length === 0) return false;
    for (let i = 0; i < root.children.length; i++) {
      if (isVisibleElement(root.children[i])) return true;
    }
    return false;
  }

  function isBlockingModalOpen() {
    const shell = document.getElementById('shell-modal');
    if (shell && !shell.classList.contains('hidden')) return true;
    if (hasVisibleModalChild('recruiter-modal-root')) return true;
    if (hasVisibleModalChild('ctf-modal-root')) return true;
    return false;
  }

  function dismissKeysLegend() {
    if (keysLegendTimer) {
      clearTimeout(keysLegendTimer);
      keysLegendTimer = null;
    }
    document.getElementById('keys-legend-toast')?.remove();
  }

  function showKeysLegendToast() {
    const stack = document.getElementById('toast-stack');
    if (!stack) {
      if (typeof API.showToast === 'function') {
        API.showToast('Keys: I Index · M Read .md · X X-Ray · D Dossier · J/K Rooms · ⌘K Shell');
      }
      return;
    }

    dismissKeysLegend();
    const card = document.createElement('div');
    card.id = 'keys-legend-toast';
    card.innerHTML = [
      '<div class="flex items-center justify-between gap-4">',
      '  <span class="text-blush font-semibold uppercase tracking-widest text-[10px]">KEYBOARD NAVIGATION</span>',
      '  <button type="button" id="keys-legend-close" class="text-paper/50 hover:text-paper text-[10px] cursor-pointer" aria-label="Close shortcuts">esc ×</button>',
      '</div>',
      '<div class="keys-legend-grid">',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">I</kbd><span>Gallery Index</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">M</kbd><span>Watch / .md</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">X</kbd><span>X-Ray HUD</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">D</kbd><span>Dossier</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">J/K</kbd><span>Next / Prev</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">⌘K</kbd><span>Forensic Shell</span></div>',
      '</div>',
    ].join('');

    card.querySelector('#keys-legend-close')?.addEventListener('click', dismissKeysLegend);
    stack.appendChild(card);

    if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play('F5');
    keysLegendTimer = setTimeout(dismissKeysLegend, 6500);
  }

  function stepRoom(delta) {
    const scenes = Array.from(document.querySelectorAll('.scene-section'));
    if (!scenes.length) return;

    const threshold = window.innerHeight * 0.35;
    let idx = 0;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (scenes[i].getBoundingClientRect().top <= threshold) {
        idx = i;
        break;
      }
    }
    const targetIdx = Math.max(0, Math.min(scenes.length - 1, idx + delta));
    const target = scenes[targetIdx];
    if (target && typeof API.scrollToSelector === 'function') {
      API.scrollToSelector(target);
      if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play('G5');
    }
  }

  function jumpToRoomIndex(digit) {
    const scenes = Array.from(document.querySelectorAll('.scene-section'));
    const target = scenes[Number(digit)];
    if (!target || typeof API.scrollToSelector !== 'function') return;
    API.scrollToSelector(target);
    if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play('G5');
    if (typeof API.showToast === 'function') {
      const num = target.getAttribute('data-chapter-num') || `0${digit}`;
      const crumb = target.getAttribute('data-crumb') || target.id;
      API.showToast(`Room ${num} // ${crumb}`);
    }
  }

  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dismissKeysLegend();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableElement(e.target) || isEditableElement(document.activeElement)) return;
      if (isBlockingModalOpen()) return;

      const key = e.key;
      const lower = key.toLowerCase();

      if (lower === 'i') {
        e.preventDefault();
        if (typeof API.toggleIndex === 'function') API.toggleIndex();
        return;
      }

      if (typeof API.isIndexOpen === 'function' && API.isIndexOpen()) return;

      if (lower === 'x') {
        e.preventDefault();
        toggleXrayMode();
        return;
      }

      if (lower === 'm') {
        e.preventDefault();
        if (typeof API.setViewMode === 'function') {
          const cur = typeof API.getMode === 'function' ? API.getMode() : 'watch';
          const next = cur === 'read' ? 'watch' : 'read';
          API.setViewMode(next);
          if (typeof API.showToast === 'function') {
            API.showToast(next === 'read' ? 'Read .md source view' : 'Watch exhibition mode');
          }
        }
        return;
      }

      if (lower === 'd') {
        e.preventDefault();
        document.getElementById('dossier-open-btn')?.click();
        return;
      }

      if (lower === 'j') {
        e.preventDefault();
        stepRoom(1);
        return;
      }

      if (lower === 'k') {
        e.preventDefault();
        stepRoom(-1);
        return;
      }

      if (key === '?') {
        e.preventDefault();
        showKeysLegendToast();
        return;
      }

      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        jumpToRoomIndex(key);
      }
    });
  }

  function registerShellCommands() {
    if (typeof API.registerShellCommand !== 'function') return;

    API.registerShellCommand('xray', {
      usage: 'xray [on|off]',
      description: 'Toggle Forensic X-Ray blueprint overlay & live telemetry HUD',
      handler(args, ctx) {
        const arg = String(args || '').trim().toLowerCase();
        let next = !xrayActive;
        if (arg === 'on' || arg === '1' || arg === 'true') next = true;
        else if (arg === 'off' || arg === '0' || arg === 'false') next = false;

        setXrayMode(next, { silent: true });
        ctx.printLine(
          next
            ? '<span class="text-phosphor">[X-RAY ACTIVE]</span> Architectural grid, room outlines &amp; live FPS/DOM HUD enabled.'
            : '<span class="text-blush">[X-RAY STANDBY]</span> Forensic blueprint overlay disengaged.'
        );
      },
    });

    API.registerShellCommand('keys', {
      usage: 'keys',
      description: 'List keyboard navigation shortcuts',
      handler(_args, ctx) {
        ctx.printLine(
          [
            '<span class="text-phosphor">Keyboard Navigation:</span>',
            '<span class="text-blush">I</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Open / close Archival Gallery Index',
            '<span class="text-blush">M</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Watch / Read .md view',
            '<span class="text-blush">X</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Forensic X-Ray Inspector &amp; telemetry HUD',
            '<span class="text-blush">D</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Open Recruiter Executive Folio Dossier',
            '<span class="text-blush">J / K</span> &nbsp;&nbsp;— Step to next / previous room (0–9 jumps direct)',
            '<span class="text-blush">⌘K / ^K</span> — Open / close Forensic Recon Shell',
            '<span class="text-blush">?</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Display shortcut legend',
          ].join('<br/>')
        );
      },
    });
  }

  /* ============================================================================
   * 7. BOOTSTRAP
   * ============================================================================ */

  function boot() {
    if (initialized) return;
    initialized = true;

    buildTelemetryHud();
    document.getElementById('xray-toggle-btn')?.addEventListener('click', () => {
      toggleXrayMode();
      if (typeof API.isIndexOpen === 'function' && API.isIndexOpen() && typeof API.closeIndex === 'function') {
        API.closeIndex();
      }
    });

    registerShellCommands();
    initHeroTheatricalParallax();
    initOutroMidnightSky();
    initMugAndCursor();
    initScrollAndChoreography();
    initKeyboardShortcuts();
  }

  registerShellCommands();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.addEventListener('benjamin:ready', () => {
    boot();
    if (typeof API.refreshScroll === 'function') API.refreshScroll();
  });
})();
