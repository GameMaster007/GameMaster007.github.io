/**
 * BENJAMIN.md — Phase 4 Living Diorama Motion, Physics, Micro-Animations & Easter Eggs
 * Hero Kinetic Wordmark, Tom & Jerry Chase Physics, Lamp Dust Motes, Brass Loupe Ring,
 * Mechanical Cipher Dial, Magritte Hotspots, Porcelain Recoil, Scroll-Drawn Ledger,
 * Interactive Constellation Midnight Sky, Forensic X-Ray HUD & Shell Commands
 * Owned exclusively by @visuals-dev
 */
(function () {
  'use strict';

  const API = window.BENJAMIN || {};
  let initialized = false;
  let fireSkyMeteorShower = null;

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
   * 1. ROOM 00: HERO LIVING STAGE
   * Elastic Wordmark, Stage Parallax, Tom & Jerry Chase, Lamp Dust Motes & Loupe
   * ============================================================================ */

  function initHeroLivingStage() {
    const hero = document.getElementById('scene-hero');
    if (!hero) return;

    // 1A. Elastic Spring Wordmark (.hero-letter, #hero-signal-dot, .hero-md)
    const wordParts = Array.from(hero.querySelectorAll('.hero-letter, .hero-dot, .hero-md'));
    const pentatonic = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G5', 'A5'];

    if (!prefersReducedMotion() && typeof gsap !== 'undefined') {
      wordParts.forEach((el, idx) => {
        el.addEventListener('mouseenter', () => {
          const rot = idx % 2 === 0 ? -4.5 : 4.5;
          gsap.to(el, {
            y: -14,
            rotation: el.classList.contains('hero-dot') ? 0 : rot,
            scale: el.classList.contains('hero-dot') ? 1.24 : 1.04,
            duration: 0.28,
            ease: 'back.out(2.8)',
            overwrite: 'auto',
          });
          if (API.SFX && typeof API.SFX.play === 'function') {
            API.SFX.play(pentatonic[idx % pentatonic.length]);
          }
        });
        el.addEventListener('mouseleave', () => {
          gsap.to(el, {
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 0.65,
            ease: 'elastic.out(1, 0.44)',
            overwrite: 'auto',
          });
        });
      });
    }

    // 1B. Pointer-Driven Subtle Stage Parallax + Brass Loupe Optical Ring
    const props = Array.from(hero.querySelectorAll('#hero-stage-props .hero-prop[data-parallax]'));
    const lampBeamWrap = document.getElementById('hero-lamp-beam');
    const lampPropEl = document.getElementById('hero-prop-lamp');
    const lampImgEl = lampPropEl ? lampPropEl.querySelector('img') : null;
    let loupeRing = document.getElementById('hero-loupe-ring');
    if (!loupeRing) {
      loupeRing = document.createElement('div');
      loupeRing.id = 'hero-loupe-ring';
      loupeRing.setAttribute('aria-hidden', 'true');
      hero.appendChild(loupeRing);
    }

    let heroVisible = true;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (heroVisible) {
            ensureParallaxLoop();
            ensureDustLoop();
          }
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    const propStates = props.map((el) => ({
      el,
      depth: parseFloat(el.getAttribute('data-parallax') || '0.12'),
      cx: 0,
      cy: 0,
    }));

    let targetNX = 0;
    let targetNY = 0;
    let loupeTargetX = -200;
    let loupeTargetY = -200;
    let loupeCurX = -200;
    let loupeCurY = -200;
    let parallaxRafId = null;

    function parallaxTick() {
      if (!heroVisible || prefersReducedMotion() || !isFinePointer()) {
        parallaxRafId = null;
        return;
      }

      for (let i = 0; i < propStates.length; i++) {
        const s = propStates[i];
        const tx = -targetNX * s.depth * 34;
        const ty = -targetNY * s.depth * 13;
        s.cx += (tx - s.cx) * 0.085;
        s.cy += (ty - s.cy) * 0.085;
        s.el.style.setProperty('--px', `${s.cx.toFixed(2)}px`);
        s.el.style.setProperty('--py', `${s.cy.toFixed(2)}px`);
        if (s.el.id === 'hero-prop-lamp' && lampBeamWrap) {
          lampBeamWrap.style.setProperty('--lamp-px', `${s.cx.toFixed(2)}px`);
          lampBeamWrap.style.setProperty('--lamp-py', `${s.cy.toFixed(2)}px`);
        }
      }

      if (hero.classList.contains('loupe-revealed') && loupeRing) {
        loupeCurX += (loupeTargetX - loupeCurX) * 0.18;
        loupeCurY += (loupeTargetY - loupeCurY) * 0.18;
        loupeRing.style.transform = `translate3d(${loupeCurX.toFixed(1)}px, ${loupeCurY.toFixed(1)}px, 0) translate(-50%, -50%) scale(1)`;
      }

      parallaxRafId = requestAnimationFrame(parallaxTick);
    }

    function ensureParallaxLoop() {
      if (!parallaxRafId && heroVisible && !prefersReducedMotion() && isFinePointer()) {
        parallaxRafId = requestAnimationFrame(parallaxTick);
      }
    }

    if (isFinePointer()) {
      hero.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          const rect = hero.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          targetNX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          targetNY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          loupeTargetX = e.clientX - rect.left;
          loupeTargetY = e.clientY - rect.top;
          if (hero.classList.contains('loupe-revealed')) {
            loupeRing.classList.add('is-visible');
          }
          ensureParallaxLoop();
        },
        { passive: true }
      );

      hero.addEventListener('pointerleave', () => {
        targetNX = 0;
        targetNY = 0;
        loupeRing.classList.remove('is-visible');
      });
    }

    // Secret hex watermark scramble decode on benjamin:loupe
    const secretHexEl = document.getElementById('hero-secret-hex');
    const secretHexText = secretHexEl ? secretHexEl.textContent.trim() : '';
    window.addEventListener('benjamin:loupe', (e) => {
      const revealed = Boolean(e && e.detail && e.detail.revealed);
      if (revealed && secretHexEl && typeof API.scrambleDecode === 'function') {
        API.scrambleDecode(secretHexEl, secretHexText, 540);
      }
      if (!revealed && loupeRing) {
        loupeRing.classList.remove('is-visible');
      }
    });

    // 1C. Interactive Tom & Jerry Chase Physics (benjamin:chase event)
    const chaseQuips = [
      'Cat & Mouse — Red Team breaks in, Blue Team investigates.',
      'Zero-Day Chase — Jerry grabbed the root key; Tom is hashing the footprints.',
      'Forensic Trail — Every dash leaves a SHA-256 artefact on the travertine.',
      'Field Hint — Open Cmd/Ctrl+K and run "ctf" or "avalanche" to test the labs.',
    ];
    let chaseIdx = 0;

    function triggerTomJerryChase() {
      const tjBtn = document.getElementById('hero-prop-figure');
      const tjImg = tjBtn ? tjBtn.querySelector('img') : null;
      if (!tjBtn) return;

      if (API.SFX && typeof API.SFX.play === 'function') {
        API.SFX.play(chaseIdx % 2 === 0 ? ['E5', 'G5', 'C6'] : ['D5', 'A5', 'E6']);
      }
      if (typeof API.showToast === 'function') {
        API.showToast(chaseQuips[chaseIdx % chaseQuips.length]);
      }
      chaseIdx += 1;

      if (prefersReducedMotion()) return;

      // Spawn subtle travertine dust puffs behind Jerry's feet & Tom's paws
      const puffPositions = ['33%', '38%', '64%', '74%', '88%'];
      puffPositions.forEach((leftPos, idx) => {
        const puff = document.createElement('span');
        puff.className = 'chase-dust-puff';
        puff.style.left = leftPos;
        puff.style.setProperty('--dx', `${18 + idx * 7}px`);
        puff.style.setProperty('--dy', `${-10 - (idx % 3) * 8}px`);
        tjBtn.appendChild(puff);
        setTimeout(() => puff.remove(), 600);
      });

      // Magnifying glass optical flash glint
      const glint = document.createElement('span');
      glint.className = 'chase-loupe-glint';
      tjBtn.appendChild(glint);
      setTimeout(() => glint.remove(), 520);

      // Lively spring-physics lunge on inner <img> (never disturbs parent -50% centering!)
      if (tjImg && typeof gsap !== 'undefined') {
        gsap.killTweensOf(tjImg);
        const tl = gsap.timeline();
        tl.to(tjImg, {
          x: -22,
          y: -14,
          rotation: -2.2,
          scale: 1.03,
          duration: 0.18,
          ease: 'power2.out',
        })
          .to(tjImg, {
            x: 10,
            y: 2,
            rotation: 1.2,
            scale: 0.99,
            duration: 0.16,
            ease: 'power1.inOut',
          })
          .to(tjImg, {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 0.58,
            ease: 'elastic.out(1, 0.42)',
            clearProps: 'transform',
          });
      } else {
        tjBtn.classList.remove('is-hopping');
        void tjBtn.offsetWidth;
        tjBtn.classList.add('is-hopping');
        setTimeout(() => tjBtn.classList.remove('is-hopping'), 540);
      }
    }

    window.addEventListener('benjamin:chase', triggerTomJerryChase);

    // 1C-2. Draggably Springy Tom & Jerry (±88px rubber-band drag + elastic snap back)
    const tjDragBtn = document.getElementById('hero-prop-figure');
    const tjDragImg = tjDragBtn ? tjDragBtn.querySelector('img') : null;
    if (tjDragBtn && tjDragImg && !prefersReducedMotion()) {
      tjDragBtn.style.touchAction = 'pan-y';
      let isDraggingTJ = false;
      let startX = 0;
      let maxMoved = 0;
      let lastPuffAt = 0;
      let suppressNextClick = false;

      tjDragBtn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isDraggingTJ = true;
        startX = e.clientX;
        maxMoved = 0;
        if (typeof gsap !== 'undefined') gsap.killTweensOf(tjDragImg);
        try {
          tjDragBtn.setPointerCapture(e.pointerId);
        } catch (_err) {}
      });

      tjDragBtn.addEventListener('pointermove', (e) => {
        if (!isDraggingTJ) return;
        const rawDx = e.clientX - startX;
        maxMoved = Math.max(maxMoved, Math.abs(rawDx));
        if (maxMoved < 6) return;

        // Smooth ±88px rubber-band resistance + directional lean
        const rubberX = Math.tanh(rawDx / 115) * 88;
        const lean = rubberX * 0.048;
        if (typeof gsap !== 'undefined') {
          gsap.set(tjDragImg, { x: rubberX, rotation: lean, y: -Math.abs(rubberX) * 0.05 });
        } else {
          tjDragImg.style.transform = `translate3d(${rubberX.toFixed(1)}px, 0, 0) rotate(${lean.toFixed(2)}deg)`;
        }

        const now = performance.now();
        if (now - lastPuffAt > 140) {
          lastPuffAt = now;
          const puff = document.createElement('span');
          puff.className = 'chase-dust-puff';
          puff.style.left = rubberX > 0 ? '36%' : '74%';
          puff.style.setProperty('--dx', `${(-Math.sign(rubberX) * 20).toFixed(0)}px`);
          puff.style.setProperty('--dy', '-12px');
          tjDragBtn.appendChild(puff);
          setTimeout(() => puff.remove(), 560);
        }
      });

      function releaseTJ() {
        if (!isDraggingTJ) return;
        isDraggingTJ = false;
        if (maxMoved >= 6) {
          suppressNextClick = true;
          setTimeout(() => {
            suppressNextClick = false;
          }, 120);
          if (typeof gsap !== 'undefined') {
            gsap.to(tjDragImg, {
              x: 0,
              y: 0,
              rotation: 0,
              duration: 0.72,
              ease: 'elastic.out(1, 0.36)',
              clearProps: 'transform',
            });
          } else {
            tjDragImg.style.transform = '';
          }
          if (maxMoved >= 24 && API.SFX && typeof API.SFX.play === 'function') {
            API.SFX.play(['E5', 'B5']);
          }
        }
      }

      tjDragBtn.addEventListener('pointerup', releaseTJ);
      tjDragBtn.addEventListener('pointercancel', releaseTJ);
      tjDragBtn.addEventListener(
        'click',
        (e) => {
          if (suppressNextClick) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
        },
        true
      );
    }

    // 1D. Pixel-Locked SVG Volumetric Lamp Beam + Golden Dust Motes (#hero-lamp-beam & #hero-dust-canvas)
    // Exact normalized (u, v) shade opening measured on hero-lamp.png (407x1100):
    //   Upper-left ivory rim:  (0.025, 0.165)
    //   Lower-right ivory rim: (0.395, 0.233)
    const beamGeom = {
      ready: false,
      p1x: 0, p1y: 0,
      p2x: 0, p2y: 0,
      p3x: 0, p3y: 0,
      p4x: 0, p4y: 0,
    };

    let beamSvg = null;
    let beamGrad = null;
    let beamPoly = null;
    let beamCorePoly = null;
    let beamMouthGlow = null;
    let beamFloorPool = null;

    function ensureBeamSvg() {
      if (!lampBeamWrap || beamSvg) return;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('preserveAspectRatio', 'none');

      const defs = document.createElementNS(ns, 'defs');

      // Feathered cone blur (eliminates any harsh geometric edge)
      const blurCone = document.createElementNS(ns, 'filter');
      blurCone.setAttribute('id', 'lamp-beam-blur');
      blurCone.setAttribute('x', '-20%');
      blurCone.setAttribute('y', '-20%');
      blurCone.setAttribute('width', '140%');
      blurCone.setAttribute('height', '140%');
      const feBlur = document.createElementNS(ns, 'feGaussianBlur');
      feBlur.setAttribute('stdDeviation', '13');
      blurCone.appendChild(feBlur);
      defs.appendChild(blurCone);

      // Soft floor pool blur
      const blurPool = document.createElementNS(ns, 'filter');
      blurPool.setAttribute('id', 'lamp-pool-blur');
      blurPool.setAttribute('x', '-30%');
      blurPool.setAttribute('y', '-30%');
      blurPool.setAttribute('width', '160%');
      blurPool.setAttribute('height', '160%');
      const fePoolBlur = document.createElementNS(ns, 'feGaussianBlur');
      fePoolBlur.setAttribute('stdDeviation', '22');
      blurPool.appendChild(fePoolBlur);
      defs.appendChild(blurPool);

      // Directional tungsten gradient fading cleanly before floor
      const grad = document.createElementNS(ns, 'linearGradient');
      grad.setAttribute('id', 'lamp-beam-grad');
      grad.setAttribute('gradientUnits', 'userSpaceOnUse');
      [
        ['0%', '#FFF5D8', '0.42'],
        ['24%', '#FFEBB8', '0.26'],
        ['62%', '#FFE29E', '0.11'],
        ['92%', '#FFDFA0', '0.02'],
        ['100%', '#FFDFA0', '0'],
      ].forEach(([offset, color, opacity]) => {
        const stop = document.createElementNS(ns, 'stop');
        stop.setAttribute('offset', offset);
        stop.setAttribute('stop-color', color);
        stop.setAttribute('stop-opacity', opacity);
        grad.appendChild(stop);
      });
      defs.appendChild(grad);

      // Warm floor bounce radial gradient
      const poolGrad = document.createElementNS(ns, 'radialGradient');
      poolGrad.setAttribute('id', 'lamp-pool-grad');
      [
        ['0%', '#FFF2C8', '0.34'],
        ['55%', '#FFE4A4', '0.12'],
        ['100%', '#FFE4A4', '0'],
      ].forEach(([offset, color, opacity]) => {
        const stop = document.createElementNS(ns, 'stop');
        stop.setAttribute('offset', offset);
        stop.setAttribute('stop-color', color);
        stop.setAttribute('stop-opacity', opacity);
        poolGrad.appendChild(stop);
      });
      defs.appendChild(poolGrad);

      svg.appendChild(defs);

      const pool = document.createElementNS(ns, 'ellipse');
      pool.setAttribute('fill', 'url(#lamp-pool-grad)');
      pool.setAttribute('filter', 'url(#lamp-pool-blur)');
      svg.appendChild(pool);

      const poly = document.createElementNS(ns, 'polygon');
      poly.setAttribute('fill', 'url(#lamp-beam-grad)');
      poly.setAttribute('filter', 'url(#lamp-beam-blur)');
      svg.appendChild(poly);

      const corePoly = document.createElementNS(ns, 'polygon');
      corePoly.setAttribute('fill', 'url(#lamp-beam-grad)');
      corePoly.setAttribute('filter', 'url(#lamp-beam-blur)');
      corePoly.setAttribute('opacity', '0.55');
      svg.appendChild(corePoly);

      const mouth = document.createElementNS(ns, 'ellipse');
      mouth.setAttribute('fill', '#FFF6DC');
      mouth.setAttribute('opacity', '0.32');
      mouth.setAttribute('filter', 'url(#lamp-beam-blur)');
      svg.appendChild(mouth);

      lampBeamWrap.innerHTML = '';
      lampBeamWrap.appendChild(svg);

      beamSvg = svg;
      beamGrad = grad;
      beamPoly = poly;
      beamCorePoly = corePoly;
      beamMouthGlow = mouth;
      beamFloorPool = pool;
    }

    function updateLampBeamGeometry() {
      if (!lampBeamWrap || !lampImgEl || !lampPropEl) return;
      ensureBeamSvg();
      if (!beamSvg) return;

      const heroRect = hero.getBoundingClientRect();
      // Measure #hero-prop-lamp button rect so GSAP img entrance/hover transforms never skew coordinates
      const propRect = lampPropEl.getBoundingClientRect();
      if (!heroRect.width || !heroRect.height || !propRect.width || !propRect.height) return;

      // Subtract active parallax offset so base SVG coordinates stay locked to resting lamp geometry
      const curPx = parseFloat(lampPropEl.style.getPropertyValue('--px') || '0') || 0;
      const curPy = parseFloat(lampPropEl.style.getPropertyValue('--py') || '0') || 0;
      const lampLeft = propRect.left - heroRect.left - curPx;
      const lampTop = propRect.top - heroRect.top - curPy;
      const lampW = propRect.width;
      const lampH = propRect.height;

      // Exact shade mouth rim corners (strictly inside the orange conical hood!)
      const p1x = lampLeft + 0.025 * lampW;
      const p1y = lampTop + 0.165 * lampH;
      const p2x = lampLeft + 0.395 * lampW;
      const p2y = lampTop + 0.233 * lampH;

      const midX = (p1x + p2x) * 0.5;
      const midY = (p1y + p2y) * 0.5;

      // Optical rays projecting down-left cleanly along the shade's natural axis
      const floorY = heroRect.height * 0.94;
      const angleL = (138 * Math.PI) / 180;
      const angleR = (104 * Math.PI) / 180;

      const tL = Math.max(80, (floorY - p1y) / Math.sin(angleL));
      const tR = Math.max(80, (floorY - p2y) / Math.sin(angleR));

      const p4x = p1x + Math.cos(angleL) * tL;
      const p4y = floorY;
      const p3x = p2x + Math.cos(angleR) * tR;
      const p3y = floorY;

      // Narrower inner tungsten core for realistic volumetric falloff
      const c1x = p1x + (p2x - p1x) * 0.18;
      const c1y = p1y + (p2y - p1y) * 0.18;
      const c2x = p1x + (p2x - p1x) * 0.82;
      const c2y = p1y + (p2y - p1y) * 0.82;
      const c4x = p4x + (p3x - p4x) * 0.2;
      const c3x = p4x + (p3x - p4x) * 0.8;

      beamSvg.setAttribute('viewBox', `0 0 ${heroRect.width.toFixed(1)} ${heroRect.height.toFixed(1)}`);

      const endMidX = (p3x + p4x) * 0.5;
      beamGrad.setAttribute('x1', midX.toFixed(1));
      beamGrad.setAttribute('y1', midY.toFixed(1));
      beamGrad.setAttribute('x2', endMidX.toFixed(1));
      beamGrad.setAttribute('y2', floorY.toFixed(1));

      beamPoly.setAttribute(
        'points',
        `${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)} ${p4x.toFixed(1)},${p4y.toFixed(1)}`
      );

      beamCorePoly.setAttribute(
        'points',
        `${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${c3x.toFixed(1)},${floorY.toFixed(1)} ${c4x.toFixed(1)},${floorY.toFixed(1)}`
      );

      const mouthW = Math.hypot(p2x - p1x, p2y - p1y);
      beamMouthGlow.setAttribute('cx', midX.toFixed(1));
      beamMouthGlow.setAttribute('cy', (midY + mouthW * 0.12).toFixed(1));
      beamMouthGlow.setAttribute('rx', (mouthW * 0.42).toFixed(1));
      beamMouthGlow.setAttribute('ry', (mouthW * 0.2).toFixed(1));

      const poolY = heroRect.height * 0.855;
      const poolProg = Math.min(1, Math.max(0.2, (poolY - midY) / Math.max(1, floorY - midY)));
      const poolLeft = p1x + (p4x - p1x) * poolProg;
      const poolRight = p2x + (p3x - p2x) * poolProg;
      beamFloorPool.setAttribute('cx', ((poolLeft + poolRight) * 0.5).toFixed(1));
      beamFloorPool.setAttribute('cy', poolY.toFixed(1));
      beamFloorPool.setAttribute('rx', Math.max(60, Math.abs(poolRight - poolLeft) * 0.46).toFixed(1));
      beamFloorPool.setAttribute('ry', Math.max(24, heroRect.height * 0.065).toFixed(1));

      beamGeom.ready = true;
      beamGeom.p1x = p1x; beamGeom.p1y = p1y;
      beamGeom.p2x = p2x; beamGeom.p2y = p2y;
      beamGeom.p3x = p3x; beamGeom.p3y = p3y;
      beamGeom.p4x = p4x; beamGeom.p4y = p4y;
    }

    const dustCanvas = document.getElementById('hero-dust-canvas');
    const dustCtx = dustCanvas ? dustCanvas.getContext('2d') : null;
    let dustRafId = null;
    let dustW = 0;
    let dustH = 0;

    const motes = [];
    for (let i = 0; i < 42; i++) {
      motes.push({
        u: 0.1 + Math.random() * 0.8,
        v: Math.random(),
        r: 0.9 + Math.random() * 2.0,
        vu: (Math.random() - 0.5) * 0.0005,
        vv: 0.0004 + Math.random() * 0.0006,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.24 + Math.random() * 0.54,
      });
    }

    function resizeDust() {
      updateLampBeamGeometry();
      if (!dustCanvas || !dustCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dustW = hero.clientWidth || window.innerWidth;
      dustH = hero.clientHeight || window.innerHeight;
      dustCanvas.width = Math.round(dustW * dpr);
      dustCanvas.height = Math.round(dustH * dpr);
      dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function dustTick(now) {
      if (!dustCtx || !heroVisible || !hero.classList.contains('lamp-lit') || prefersReducedMotion()) {
        dustRafId = null;
        return;
      }
      dustRafId = requestAnimationFrame(dustTick);

      if (!beamGeom.ready) updateLampBeamGeometry();
      const t = now * 0.001;
      dustCtx.clearRect(0, 0, dustW, dustH);

      const curPx = lampPropEl ? (parseFloat(lampPropEl.style.getPropertyValue('--px') || '0') || 0) : 0;
      const curPy = lampPropEl ? (parseFloat(lampPropEl.style.getPropertyValue('--py') || '0') || 0) : 0;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.u += m.vu;
        m.v += m.vv;
        if (m.v > 0.96 || m.u < 0.06 || m.u > 0.94) {
          m.u = 0.14 + Math.random() * 0.72;
          m.v = 0.04 + Math.random() * 0.16;
        }
        // Bilinear interpolation strictly inside the real computed lamp cone (P1, P2, P3, P4)
        const topX = beamGeom.p1x + (beamGeom.p2x - beamGeom.p1x) * m.u;
        const topY = beamGeom.p1y + (beamGeom.p2y - beamGeom.p1y) * m.u;
        const botX = beamGeom.p4x + (beamGeom.p3x - beamGeom.p4x) * m.u;
        const botY = beamGeom.p4y + (beamGeom.p3y - beamGeom.p4y) * m.u;
        const x = topX + (botX - topX) * m.v + curPx + Math.sin(t * 1.15 + m.phase) * 5;
        const y = topY + (botY - topY) * m.v + curPy;
        const edgeFade = Math.sin(m.u * Math.PI);
        const fade = Math.sin(m.v * Math.PI) * edgeFade * m.alpha * (0.65 + 0.35 * Math.sin(t * 2.1 + m.phase));

        if (fade > 0.02) {
          dustCtx.fillStyle = `rgba(255, 244, 210, ${fade.toFixed(3)})`;
          dustCtx.beginPath();
          dustCtx.arc(x, y, m.r, 0, Math.PI * 2);
          dustCtx.fill();
        }
      }
    }

    function ensureDustLoop() {
      updateLampBeamGeometry();
      if (!dustCanvas || !dustCtx || prefersReducedMotion()) return;
      if (heroVisible && hero.classList.contains('lamp-lit') && !dustRafId) {
        resizeDust();
        dustRafId = requestAnimationFrame(dustTick);
      }
    }

    if (lampImgEl) {
      if (lampImgEl.complete) updateLampBeamGeometry();
      else lampImgEl.addEventListener('load', updateLampBeamGeometry);
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(resizeDust).observe(hero);
    }
    window.addEventListener('resize', resizeDust, { passive: true });
    window.addEventListener('load', resizeDust);

    if (dustCanvas && 'MutationObserver' in window) {
      resizeDust();
      const mo = new MutationObserver(() => {
        updateLampBeamGeometry();
        if (hero.classList.contains('lamp-lit')) {
          ensureDustLoop();
        } else if (dustCtx) {
          dustCtx.clearRect(0, 0, dustW, dustH);
        }
      });
      mo.observe(hero, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ============================================================================
   * 2. ROOM 01: INTERACTIVE MECHANICAL BRASS CIPHER DIAL (#about-gear-plate)
   * Pointer drag + ArrowLeft/ArrowRight + click step -> 360° unlocks hidden clue
   * ============================================================================ */

  function initMechanicalCipherDial() {
    const plate = document.getElementById('about-gear-plate');
    const gearImg = plate ? plate.querySelector('.about-gear-img') : null;
    const vernierRing = plate ? plate.querySelector('.gear-vernier-ring') : null;
    const readout = document.getElementById('gear-cipher-readout');
    if (!plate || !gearImg) return;

    let scrollAngle = 0;
    let userAngle = 0;
    let totalSpun = 0;
    let angularVel = 0;
    let unlocked = false;
    let lastTickStep = 0;
    let dragging = false;
    let lastPtrX = 0;
    let dragMoved = 0;
    let inertiaRafId = null;

    function syncDialVars() {
      const total = scrollAngle + userAngle;
      gearImg.style.setProperty('--gear-deg', `${total.toFixed(1)}deg`);
      if (vernierRing) {
        vernierRing.style.setProperty('--vernier-deg', `${(-total * 0.5).toFixed(1)}deg`);
      }
    }

    function applyGearAngle() {
      syncDialVars();

      const norm = ((Math.round(userAngle) % 360) + 360) % 360;
      plate.setAttribute('aria-valuenow', String(norm));

      const step = Math.floor(Math.abs(userAngle) / 45);
      if (step !== lastTickStep && Math.abs(userAngle) > 8) {
        lastTickStep = step;
        if (API.SFX && typeof API.SFX.play === 'function') {
          API.SFX.play(step % 2 === 0 ? 'C5' : 'D5');
        }
      }

      if (!unlocked) {
        if (readout && totalSpun > 5) {
          readout.textContent = `DIAL: ${norm}° // SEEKING ALIGNMENT`;
        }
        if (totalSpun >= 360) {
          unlocked = true;
          plate.classList.add('is-unlocked');
          const secretMsg = 'UNLOCKED: 42-45-4E // TRUST THE HASH';
          if (readout) {
            if (typeof API.scrambleDecode === 'function') {
              API.scrambleDecode(readout, secretMsg, 560);
            } else {
              readout.textContent = secretMsg;
            }
            readout.classList.remove('text-ink/55');
            readout.classList.add('text-signal', 'font-medium');
          }
          if (API.SFX && typeof API.SFX.play === 'function') {
            API.SFX.play(['C5', 'E5', 'G5', 'C6']);
          }
          if (typeof API.showToast === 'function') {
            API.showToast('Mechanical Cipher Dial unlocked — Clue recorded ✓');
          }
          if (typeof API.reportClue === 'function') {
            API.reportClue('dial', 'Cracked Mechanical Cipher Dial');
          }
        }
      }
    }

    function runInertia() {
      if (dragging || Math.abs(angularVel) < 0.08) {
        inertiaRafId = null;
        return;
      }
      userAngle += angularVel;
      totalSpun += Math.abs(angularVel);
      angularVel *= 0.92;
      applyGearAngle();
      inertiaRafId = requestAnimationFrame(runInertia);
    }

    plate.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastPtrX = e.clientX;
      dragMoved = 0;
      angularVel = 0;
      try {
        plate.setPointerCapture(e.pointerId);
      } catch (_err) {}
    });

    plate.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastPtrX;
      lastPtrX = e.clientX;
      dragMoved += Math.abs(dx);
      const deltaDeg = dx * 1.45;
      userAngle += deltaDeg;
      totalSpun += Math.abs(deltaDeg);
      angularVel = deltaDeg * 0.55;
      applyGearAngle();
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      if (dragMoved < 6) {
        // Gentle click spin (+60° with inertia)
        angularVel = 9.5;
      }
      if (!inertiaRafId) inertiaRafId = requestAnimationFrame(runInertia);
    }

    plate.addEventListener('pointerup', endDrag);
    plate.addEventListener('pointercancel', endDrag);

    plate.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        angularVel = 7.5;
        if (!inertiaRafId) inertiaRafId = requestAnimationFrame(runInertia);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        angularVel = -7.5;
        if (!inertiaRafId) inertiaRafId = requestAnimationFrame(runInertia);
      }
    });

    // Expose scroll hook so continuous 360° scroll-linked rotation combines seamlessly with user spin
    window.addEventListener(
      'scroll',
      () => {
        if (prefersReducedMotion()) return;
        const about = document.getElementById('scene-about');
        if (!about) return;
        const rect = about.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        if (rect.bottom > 0 && rect.top < vh) {
          const prog = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
          scrollAngle = prog * 360;
          syncDialVars();
        }
      },
      { passive: true }
    );
  }

  /* ============================================================================
   * 3. ROOM 03: MAGRITTE FULL-BLEED PARALLAX, HOTSPOTS & PORCELAIN RECOIL
   * ============================================================================ */

  function initMagritteBreakRoom() {
    const breakRoom = document.getElementById('scene-break');
    if (!breakRoom) return;

    const backdrop = breakRoom.querySelector('.break-room-backdrop');
    if (backdrop && isFinePointer() && !prefersReducedMotion()) {
      breakRoom.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          const rect = breakRoom.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          backdrop.style.setProperty('--bg-px', `${(-nx * 20).toFixed(1)}px`);
          backdrop.style.setProperty('--bg-py', `${(-ny * 12).toFixed(1)}px`);
        },
        { passive: true }
      );
      breakRoom.addEventListener('pointerleave', () => {
        backdrop.style.setProperty('--bg-px', '0px');
        backdrop.style.setProperty('--bg-py', '0px');
      });
    }

    // Hotspot 1: Emerald Padlock
    const lockBtn = document.getElementById('magritte-hotspot-lock');
    lockBtn?.addEventListener('click', () => {
      if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['E5', 'G5', 'B5']);
      lockBtn.classList.add('is-pulsing');
      setTimeout(() => lockBtn.classList.remove('is-pulsing'), 650);

      // Spawn 2 concentric emerald cryptographic pulse rings
      const rect = lockBtn.getBoundingClientRect();
      const roomRect = breakRoom.getBoundingClientRect();
      const cx = rect.left - roomRect.left + rect.width * 0.5;
      const cy = rect.top - roomRect.top + rect.height * 0.5;

      [0, 140].forEach((delay) => {
        setTimeout(() => {
          const ring = document.createElement('span');
          ring.className = 'magritte-lock-ripple';
          ring.style.left = `${cx}px`;
          ring.style.top = `${cy}px`;
          ring.style.width = `${Math.max(48, rect.width * 1.4)}px`;
          ring.style.height = `${Math.max(48, rect.width * 1.4)}px`;
          breakRoom.appendChild(ring);
          setTimeout(() => ring.remove(), 900);
        }, delay);
      });

      const readout = document.getElementById('fracture-readout');
      const msg = '> [CIPHER] CST4552 Emerald Padlock: AES-256-GCM verified — probe assumptions before trusting locks.';
      if (readout) {
        if (typeof API.scrambleDecode === 'function') API.scrambleDecode(readout, msg, 420);
        else readout.textContent = msg;
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Emerald Padlock // CST4552 cipher verified ✓');
      }
    });

    // Hotspot 2: Forensic Leather Satchel
    const satchelBtn = document.getElementById('magritte-hotspot-satchel');
    satchelBtn?.addEventListener('click', () => {
      if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['D5', 'A5']);
      const readout = document.getElementById('fracture-readout');
      if (readout) {
        readout.textContent = '> [CASE #03-SAT] Autopsy disk image sealed · Chain-of-custody ledger verified.';
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Case #03-SAT: Autopsy image sealed · Chain-of-custody verified');
      }
    });

    // Hotspot 3: Klein Cobalt Arched Doorway -> Darkroom Investigate Lab
    const archBtn = document.getElementById('magritte-hotspot-arch');
    archBtn?.addEventListener('click', () => {
      if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['G5', 'B5', 'D6']);
      if (typeof API.showToast === 'function') {
        API.showToast('Stepping through archway → Darkroom Investigate Lab');
      }
      if (typeof API.scrollToSelector === 'function') {
        API.scrollToSelector('#scene-investigate');
      }
    });

    // Neighboring Porcelain Tile Spring-Recoil Ripple
    const grid = document.getElementById('fracture-grid');
    if (grid && typeof gsap !== 'undefined' && !prefersReducedMotion()) {
      const tiles = Array.from(grid.querySelectorAll('.fracture-tile'));
      tiles.forEach((tile, idx) => {
        tile.addEventListener('click', () => {
          const r0 = Math.floor(idx / 3);
          const c0 = idx % 3;
          tiles.forEach((other, j) => {
            if (j === idx || other.dataset.broken === '1') return;
            const r1 = Math.floor(j / 3);
            const c1 = j % 3;
            const dist = Math.abs(r1 - r0) + Math.abs(c1 - c0);
            if (dist === 1) {
              const pushX = (c1 - c0) * 5;
              const pushY = (r1 - r0) * 5;
              gsap.fromTo(
                other,
                { x: pushX, y: pushY, rotation: (c1 - c0) * 3 },
                {
                  x: 0,
                  y: 0,
                  rotation: 0,
                  duration: 0.55,
                  ease: 'elastic.out(1, 0.45)',
                  clearProps: 'x,y,rotation',
                }
              );
            }
          });
        });
      });
    }
  }

  /* ============================================================================
   * 4. ROOM 08: INTERACTIVE LONDON MIDNIGHT SKY
   * Golden 4-Point Stars, Gossamer Cursor Constellations & Click Shooting Stars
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
    let skyMouseX = -999;
    let skyMouseY = -999;

    const pinStars = [];
    for (let i = 0; i < 95; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      pinStars.push({
        x: s1 - Math.floor(s1),
        y: (s2 - Math.floor(s2)) * 0.84,
        r: 0.5 + (s3 - Math.floor(s3)) * 1.15,
        phase: (i * 0.81) % (Math.PI * 2),
        speed: 0.6 + (i % 5) * 0.24,
        warm: i % 3 === 0,
      });
    }

    const goldStars = [];
    for (let i = 0; i < 32; i++) {
      const s1 = Math.sin((i + 41) * 19.193) * 43758.5453;
      const s2 = Math.sin((i + 17) * 63.712) * 43758.5453;
      const s3 = Math.sin((i + 7) * 29.511) * 43758.5453;
      goldStars.push({
        x: 0.04 + (s1 - Math.floor(s1)) * 0.92,
        y: 0.04 + (s2 - Math.floor(s2)) * 0.78,
        size: 4.5 + (s3 - Math.floor(s3)) * 6.5,
        phase: (i * 1.13) % (Math.PI * 2),
        speed: 0.75 + (i % 4) * 0.28,
        color: i % 3 === 0 ? '244, 239, 232' : '246, 222, 154',
      });
    }

    const meteors = [];
    const sparkles = [];
    let nextAmbientMeteorAt = performance.now() + 4200;

    function spawnMeteor(startX, startY, withSparkles) {
      const angle = Math.PI * (0.72 + Math.random() * 0.14);
      const speed = 9 + Math.random() * 4.5;
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 34,
      });

      if (withSparkles) {
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
          const sp = 0.8 + Math.random() * 1.8;
          sparkles.push({
            x: startX,
            y: startY,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 0,
            maxLife: 24,
            size: 3 + Math.random() * 3,
          });
        }
      }
      if (!rafId && visible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    fireSkyMeteorShower = function (count) {
      const total = count || 5;
      resize();
      for (let i = 0; i < total; i++) {
        setTimeout(() => {
          const sx = width * (0.28 + Math.random() * 0.62);
          const sy = height * (0.06 + Math.random() * 0.3);
          spawnMeteor(sx, sy, true);
          if (API.SFX && typeof API.SFX.play === 'function') {
            API.SFX.play(['G5', 'A5', 'B5', 'D6', 'E6'][i % 5]);
          }
        }, i * 220);
      }
    };

    section.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        const rect = section.getBoundingClientRect();
        skyMouseX = e.clientX - rect.left;
        skyMouseY = e.clientY - rect.top;
      },
      { passive: true }
    );

    section.addEventListener('pointerleave', () => {
      skyMouseX = -999;
      skyMouseY = -999;
    });

    section.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('a, button, input, textarea, form, label, #outro-moon-img')) {
        return;
      }
      const rect = section.getBoundingClientRect();
      spawnMeteor(e.clientX - rect.left, e.clientY - rect.top, true);
      if (API.SFX && typeof API.SFX.play === 'function') {
        API.SFX.play(['G5', 'D6']);
      }
    });

    // Clickable Full Moon -> warm halo pulse + harp arpeggio + 3-star golden meteor shower
    const moonBtn = document.getElementById('outro-moon-img');
    if (moonBtn) {
      function triggerMoonShower(e) {
        if (e) e.stopPropagation();
        moonBtn.classList.add('is-shimmering');
        setTimeout(() => moonBtn.classList.remove('is-shimmering'), 900);
        if (typeof fireSkyMeteorShower === 'function') fireSkyMeteorShower(3);
        if (API.SFX && typeof API.SFX.play === 'function') {
          ['G5', 'B5', 'D6', 'G6'].forEach((note, idx) => {
            setTimeout(() => API.SFX.play(note), idx * 95);
          });
        }
        if (typeof API.showToast === 'function') {
          API.showToast('London Midnight — golden meteor shower launched ✦');
        }
      }
      moonBtn.addEventListener('click', triggerMoonShower);
      moonBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerMoonShower(e);
        }
      });
    }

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

      // Pinhole star field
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

      // Gossamer cursor-to-star constellation hairlines
      if (!reduced && skyMouseX > 0 && skyMouseY > 0) {
        let links = 0;
        for (let i = 0; i < goldStars.length && links < 5; i++) {
          const gx = goldStars[i].x * width;
          const gy = goldStars[i].y * height;
          const d = Math.hypot(gx - skyMouseX, gy - skyMouseY);
          if (d < 185) {
            links += 1;
            const a = (1 - d / 185) * 0.38;
            ctx.strokeStyle = `rgba(246, 222, 154, ${a.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(skyMouseX, skyMouseY);
            ctx.lineTo(gx, gy);
            ctx.stroke();
          }
        }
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

      // Ambient shooting star + user-clicked meteors
      if (!reduced) {
        if (meteors.length === 0 && now >= nextAmbientMeteorAt) {
          spawnMeteor(width * (0.32 + Math.random() * 0.48), height * (0.06 + Math.random() * 0.16), false);
          nextAmbientMeteorAt = now + 8500 + Math.random() * 5500;
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += m.vx;
          m.y += m.vy;
          m.life += 1;
          const alpha = Math.sin((m.life / m.maxLife) * Math.PI) * 0.85;
          const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
          grad.addColorStop(0, `rgba(255, 245, 206, ${alpha.toFixed(2)})`);
          grad.addColorStop(0.45, `rgba(246, 222, 154, ${(alpha * 0.55).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(246, 222, 154, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9);
          ctx.stroke();

          drawFourPointStar(ctx, m.x, m.y, 5.5, alpha, '255, 248, 220');

          if (m.life >= m.maxLife) meteors.splice(i, 1);
        }

        for (let i = sparkles.length - 1; i >= 0; i--) {
          const sp = sparkles[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life += 1;
          const alpha = Math.max(0, 1 - sp.life / sp.maxLife) * 0.85;
          drawFourPointStar(ctx, sp.x, sp.y, sp.size, alpha, '246, 222, 154');
          if (sp.life >= sp.maxLife) sparkles.splice(i, 1);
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
   * 5. CONTEXT-AWARE TACTILE CURSOR & SUBTLE ROOM CLICK RIPPLE
   * ============================================================================ */

  function initCursorAndRipple() {
    if (!isFinePointer()) return;

    const cursorWrap = document.getElementById('custom-cursor');
    const cursorPill = document.getElementById('cursor-pill');

    if (cursorWrap && cursorPill) {
      let ptrX = window.innerWidth * 0.5;
      let ptrY = window.innerHeight * 0.5;
      let curX = -100;
      let curY = -100;
      let cursorActive = false;

      window.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          ptrX = e.clientX;
          ptrY = e.clientY;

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
        },
        { passive: true }
      );

      function loop() {
        curX += (ptrX - curX) * 0.22;
        curY += (ptrY - curY) * 0.22;
        cursorWrap.style.transform = `translate3d(${curX.toFixed(1)}px, ${(curY - 28).toFixed(1)}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
      }

      requestAnimationFrame(loop);

      // Tactile press-squish feedback on custom cursor
      window.addEventListener('pointerdown', () => cursorWrap.classList.add('is-pressed'), { passive: true });
      window.addEventListener('pointerup', () => cursorWrap.classList.remove('is-pressed'), { passive: true });
      window.addEventListener('blur', () => cursorWrap.classList.remove('is-pressed'));
    }

    // Tactile 3D tilt on Ochre Index .idx-card & gallery .studio-plate cards
    if (!prefersReducedMotion()) {
      document.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          const target = e.target && e.target.closest ? e.target : null;

          const card = target ? target.closest('.idx-card') : null;
          if (card) {
            const rect = card.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              card.style.setProperty('--card-rx', `${(-ny * 10).toFixed(2)}deg`);
              card.style.setProperty('--card-ry', `${(nx * 12).toFixed(2)}deg`);
            }
          }

          const plate = target ? target.closest('.studio-plate:not(#about-gear-plate)') : null;
          if (plate) {
            const rect = plate.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              plate.setAttribute('data-plate-tilting', 'true');
              plate.style.setProperty('--plate-rx', `${(-ny * 10).toFixed(2)}deg`);
              plate.style.setProperty('--plate-ry', `${(nx * 10).toFixed(2)}deg`);
            }
          }
        },
        { passive: true }
      );

      document.addEventListener(
        'pointerout',
        (e) => {
          const target = e.target && e.target.closest ? e.target : null;
          const card = target ? target.closest('.idx-card') : null;
          if (card && (!e.relatedTarget || !card.contains(e.relatedTarget))) {
            card.style.setProperty('--card-rx', '0deg');
            card.style.setProperty('--card-ry', '0deg');
          }
          const plate = target ? target.closest('.studio-plate:not(#about-gear-plate)') : null;
          if (plate && (!e.relatedTarget || !plate.contains(e.relatedTarget))) {
            plate.removeAttribute('data-plate-tilting');
            plate.style.removeProperty('--plate-rx');
            plate.style.removeProperty('--plate-ry');
          }
        },
        { passive: true }
      );
    }

    // Dynamic circular clip-path origin anchored directly to the blush `index =` pill
    function syncIndexOrigin() {
      const overlay = document.getElementById('index-overlay');
      const btn = document.getElementById('index-open-btn');
      if (!overlay || !btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        overlay.style.setProperty('--idx-origin-x', `${Math.round(rect.left + rect.width / 2)}px`);
        overlay.style.setProperty('--idx-origin-y', `${Math.round(rect.top + rect.height / 2)}px`);
      }
    }
    syncIndexOrigin();
    window.addEventListener('resize', syncIndexOrigin, { passive: true });
    window.addEventListener('benjamin:index', syncIndexOrigin);

    // Room 06 OSINT animated data pulse rings (on recon submit + gentle ambient idle orbit)
    const osintStage = document.getElementById('exhibit-osint');
    const osintForm = document.getElementById('osint-run-form');
    const osintEndpoints = [
      [105, 62, '#C8F560'],
      [435, 62, '#F3C4D0'],
      [105, 238, '#F3C4D0'],
      [435, 238, '#C8F560'],
    ];

    function launchOsintPulse(idx) {
      if (prefersReducedMotion()) return;
      const svg = document.querySelector('#exhibit-osint svg');
      if (!svg) return;
      const [tx, ty, color] = osintEndpoints[idx % osintEndpoints.length];
      const ns = 'http://www.w3.org/2000/svg';
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('r', '3.8');
      dot.setAttribute('fill', color);
      dot.setAttribute('cx', '270');
      dot.setAttribute('cy', '150');
      svg.appendChild(dot);

      const start = performance.now();
      const dur = 580;
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        dot.setAttribute('cx', (270 + (tx - 270) * ease).toFixed(1));
        dot.setAttribute('cy', (150 + (ty - 150) * ease).toFixed(1));
        dot.setAttribute('opacity', (1 - p * 0.72).toFixed(2));
        if (p < 1) requestAnimationFrame(step);
        else dot.remove();
      }
      requestAnimationFrame(step);
    }

    if (osintForm && !prefersReducedMotion()) {
      osintForm.addEventListener('submit', () => {
        osintEndpoints.forEach((_ep, idx) => {
          setTimeout(() => launchOsintPulse(idx), idx * 240);
        });
      });
    }

    if (osintStage && !prefersReducedMotion() && 'IntersectionObserver' in window) {
      let osintInView = false;
      let osintIdleIdx = 0;
      const osintIO = new IntersectionObserver(
        (entries) => {
          osintInView = Boolean(entries[0] && entries[0].isIntersecting);
        },
        { threshold: 0.1 }
      );
      osintIO.observe(osintStage);
      setInterval(() => {
        if (osintInView && !osintStage.classList.contains('hidden')) {
          launchOsintPulse(osintIdleIdx++);
        }
      }, 2100);
    }

    // Room 06 Auto Forensics prompt-injection fence deflection shimmer (benjamin:aff-render)
    window.addEventListener('benjamin:aff-render', (e) => {
      if (!e || !e.detail || !e.detail.isInjection) return;
      const rawOut = document.getElementById('aff-raw-out');
      const fenceBox = rawOut ? rawOut.parentElement : null;
      if (!fenceBox) return;
      fenceBox.classList.remove('aff-fence-deflect');
      void fenceBox.offsetWidth;
      fenceBox.classList.add('aff-fence-deflect');
      setTimeout(() => fenceBox.classList.remove('aff-fence-deflect'), 680);
    });

    // Room 06 pcaplens minimalist 60fps hairline waveform oscilloscope (#pcap-wave-canvas)
    const pcapCanvas = document.getElementById('pcap-wave-canvas');
    const pcapStage = document.getElementById('exhibit-pcap');
    if (pcapCanvas && pcapStage) {
      const pCtx = pcapCanvas.getContext('2d');
      const waveLen = 96;
      const waveVals = new Float32Array(waveLen);
      const waveAlerts = new Uint8Array(waveLen);
      let waveHead = 0;
      let pendingSpike = 0;
      let pendingAlert = false;
      let pcapInView = false;
      let pcapRaf = null;
      let lastWaveStep = 0;

      window.addEventListener('benjamin:packet', (e) => {
        const isAlert = Boolean(e && e.detail && e.detail.alert);
        pendingSpike = isAlert ? 0.92 : 0.42 + Math.random() * 0.18;
        pendingAlert = isAlert;
      });

      function resizePcapWave() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = pcapCanvas.clientWidth || 560;
        const h = pcapCanvas.clientHeight || 44;
        pcapCanvas.width = Math.round(w * dpr);
        pcapCanvas.height = Math.round(h * dpr);
        if (pCtx) pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function drawPcapWave(now) {
        if (!pCtx || !pcapInView || pcapStage.classList.contains('hidden')) {
          pcapRaf = null;
          return;
        }
        pcapRaf = requestAnimationFrame(drawPcapWave);

        if (now - lastWaveStep >= 55) {
          lastWaveStep = now;
          const base = 0.06 + Math.sin(now * 0.004) * 0.04;
          const val = Math.max(base, pendingSpike);
          waveVals[waveHead] = val;
          waveAlerts[waveHead] = pendingAlert && pendingSpike > 0.25 ? 1 : 0;
          waveHead = (waveHead + 1) % waveLen;
          pendingSpike *= 0.52;
          if (pendingSpike < 0.05) {
            pendingSpike = 0;
            pendingAlert = false;
          }
        }

        const w = pcapCanvas.clientWidth || 560;
        const h = pcapCanvas.clientHeight || 44;
        const midY = h * 0.56;
        pCtx.clearRect(0, 0, w, h);

        // Subtle baseline
        pCtx.strokeStyle = 'rgba(244, 239, 232, 0.1)';
        pCtx.lineWidth = 1;
        pCtx.beginPath();
        pCtx.moveTo(0, midY);
        pCtx.lineTo(w, midY);
        pCtx.stroke();

        // Minimalist oscilloscope ribbon (warm ivory baseline, Signal Vermilion on alert spikes)
        const stepX = w / (waveLen - 1);
        for (let i = 1; i < waveLen; i++) {
          const idx0 = (waveHead + i - 1) % waveLen;
          const idx1 = (waveHead + i) % waveLen;
          const v0 = waveVals[idx0];
          const v1 = waveVals[idx1];
          const sign0 = idx0 % 2 === 0 ? -1 : 1;
          const sign1 = idx1 % 2 === 0 ? -1 : 1;
          const y0 = midY + sign0 * v0 * (h * 0.42);
          const y1 = midY + sign1 * v1 * (h * 0.42);
          const isAlert = waveAlerts[idx1] === 1;

          pCtx.strokeStyle = isAlert ? '#FC4109' : 'rgba(244, 239, 232, 0.58)';
          pCtx.lineWidth = isAlert ? 1.65 : 1.1;
          pCtx.beginPath();
          pCtx.moveTo((i - 1) * stepX, y0);
          pCtx.lineTo(i * stepX, y1);
          pCtx.stroke();
        }
      }

      function checkStartPcapWave() {
        if (pcapInView && !pcapStage.classList.contains('hidden') && !pcapRaf) {
          resizePcapWave();
          pcapRaf = requestAnimationFrame(drawPcapWave);
        }
      }

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            pcapInView = Boolean(entries[0] && entries[0].isIntersecting);
            checkStartPcapWave();
          },
          { threshold: 0.05 }
        );
        io.observe(pcapStage);
      }

      if ('MutationObserver' in window) {
        new MutationObserver(checkStartPcapWave).observe(pcapStage, {
          attributes: true,
          attributeFilter: ['class'],
        });
      }
      window.addEventListener('resize', resizePcapWave, { passive: true });
    }

    // Minimalist tactile click ripple across interactive watch rooms
    if (!prefersReducedMotion()) {
      document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || (e.pointerType && e.pointerType !== 'mouse')) return;
        if (e.target && e.target.closest && e.target.closest('input, textarea, select, #shell-modal')) return;
        const ripple = document.createElement('span');
        ripple.className = 'tactile-click-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 580);
      });
    }
  }

  /* ============================================================================
   * 6. LENIS SMOOTH SCROLL, PINNED GSAP CHOREOGRAPHY & WANDERING SIGNAL DOT
   * ============================================================================ */

  function initScrollAndChoreography() {
    let lenisVel = 0;

    if (typeof Lenis !== 'undefined' && !prefersReducedMotion()) {
      try {
        const lenis = new Lenis({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        if (typeof API.setLenis === 'function') API.setLenis(lenis);

        lenis.on('scroll', (e) => {
          lenisVel = Math.min(0.55, Math.abs((e && e.velocity) || 0) * 0.018);
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
        });

        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
          gsap.registerPlugin(ScrollTrigger);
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

    const scenes = Array.from(document.querySelectorAll('.scene-section'));
    const railDots = Array.from(document.querySelectorAll('#room-rail .rail-dot'));
    const crumbEl = document.getElementById('hud-crumb');
    const signalDot = document.getElementById('signal-dot');
    let currentSceneId = 'scene-hero';
    let currentSceneCrumb = 'BENJAMIN.md';
    let lastDotScrollY = window.scrollY || 0;
    let dotVel = 0;

    // Clickable wandering signal dot -> vermilion radar ripple + chime
    if (signalDot) {
      signalDot.setAttribute('title', 'Signal pulse');
      signalDot.addEventListener('click', () => {
        signalDot.classList.remove('is-pinging');
        void signalDot.offsetWidth;
        signalDot.classList.add('is-pinging');
        setTimeout(() => signalDot.classList.remove('is-pinging'), 750);
        if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['E5', 'B5']);
        if (typeof API.showToast === 'function') {
          API.showToast(`Signal active · ${currentSceneCrumb}`);
        }
      });
    }

    function updateAdaptiveHud() {
      const mode = typeof API.getMode === 'function' ? API.getMode() : 'watch';
      document.body.setAttribute('data-mode', mode);
      const sy = window.scrollY || 0;
      document.body.classList.toggle('scrolled-past-hero', sy > 140);

      const delta = Math.abs(sy - lastDotScrollY);
      lastDotScrollY = sy;
      dotVel = Math.min(0.5, Math.max(lenisVel, dotVel * 0.84, delta * 0.008));
      lenisVel *= 0.85;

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

        const crumb = active.getAttribute('data-crumb') || 'BENJAMIN.md';
        currentSceneCrumb = crumb;
        if (crumbEl) {
          if (isHero) {
            crumbEl.classList.remove('is-visible');
          } else {
            if (crumbEl.textContent !== crumb) crumbEl.textContent = crumb;
            crumbEl.classList.add('is-visible');
          }
        }
        currentSceneId = active.id;

        // Sync whisper-quiet left architectural room rail (#room-rail)
        if (railDots.length) {
          const mappedId = active.id === 'scene-log' ? 'scene-github' : active.id;
          const targetSel = `#${mappedId}`;
          railDots.forEach((dot) => {
            const isMatch = dot.getAttribute('data-target') === targetSel;
            dot.classList.toggle('is-active', isMatch);
            if (isMatch) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
          });
        }
      }

      if (signalDot && window.innerWidth >= 1024 && !prefersReducedMotion()) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, sy / docH));
        const showDot = currentSceneId !== 'scene-hero' && currentSceneId !== 'scene-end';
        signalDot.classList.toggle('is-active', showDot);

        const x = window.innerWidth - 28 + Math.sin(progress * Math.PI * 8) * 11;
        const y = window.innerHeight * (0.2 + progress * 0.6);
        const stretchY = 1 + dotVel;
        const squashX = 1 - dotVel * 0.3;
        signalDot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${squashX.toFixed(2)}, ${stretchY.toFixed(2)})`;
      } else if (signalDot) {
        signalDot.classList.remove('is-active');
      }
    }

    window.addEventListener('scroll', updateAdaptiveHud, { passive: true });
    window.addEventListener('resize', updateAdaptiveHud, { passive: true });
    window.addEventListener('benjamin:mode', updateAdaptiveHud);
    window.addEventListener('benjamin:index', updateAdaptiveHud);
    updateAdaptiveHud();

    // GSAP Choreography (always immediateRender: false on scroll reveals so ZERO elements stick at opacity 0!)
    if (typeof gsap === 'undefined' || prefersReducedMotion()) {
      document.querySelectorAll('#manifesto-scrub .scrub-word').forEach((w) => {
        w.style.opacity = '1';
      });
      document.querySelectorAll('.editorial-underline').forEach((el) => {
        el.style.setProperty('--ul-draw', '1');
      });
      const marginRule = document.querySelector('.ledger-margin-draw');
      if (marginRule) marginRule.style.transform = 'scaleY(1)';
      return;
    }

    // 1. Choreographed Hero Entrance (~1.0s crisp editorial sequence)
    const heroIntro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    heroIntro
      .from('.hero-letter, .hero-dot, .hero-md', {
        y: 30,
        opacity: 0,
        duration: 0.78,
        stagger: 0.032,
        clearProps: 'opacity,transform',
      }, 0)
      .from('.hero-floor-plane', {
        y: 16,
        duration: 0.8,
        clearProps: 'transform',
      }, 0.06)
      .from('#hero-prop-table img', {
        x: -22,
        rotation: -1.6,
        opacity: 0,
        duration: 0.85,
        clearProps: 'opacity,transform',
      }, 0.14)
      .from('#hero-prop-figure img', {
        x: -36,
        opacity: 0,
        duration: 0.9,
        ease: 'back.out(1.35)',
        clearProps: 'opacity,transform',
      }, 0.2)
      .from('#hero-prop-lamp img', {
        x: 20,
        opacity: 0,
        duration: 0.85,
        clearProps: 'opacity,transform',
      }, 0.18)
      .from('.hero-manifesto-line', {
        y: 14,
        opacity: 0,
        duration: 0.72,
        stagger: 0.07,
        clearProps: 'opacity,transform',
      }, 0.28);

    if (typeof ScrollTrigger !== 'undefined') {
      // 2. Continuous Multi-Plane Scroll-Scrubbed Hero Theatre Flats
      const heroRoom = document.getElementById('scene-hero');
      if (heroRoom) {
        const heroScroll = {
          trigger: heroRoom,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        };

        gsap.to('.hero-wordmark', {
          yPercent: -22,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: heroScroll,
        });

        const letters = heroRoom.querySelectorAll('.hero-letter');
        letters.forEach((lt, idx) => {
          gsap.to(lt, {
            x: (idx - 3.5) * 4.5,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: heroScroll,
          });
        });

        gsap.to('#hero-prop-figure img', {
          x: -26,
          y: -14,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: heroScroll,
        });

        gsap.to('#hero-prop-table img', {
          y: -36,
          rotation: -1.8,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: heroScroll,
        });

        gsap.to('#hero-prop-lamp img', {
          y: -48,
          x: 14,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: heroScroll,
        });
      }

      // 3. Editorial Clip-Path Headline Reveals Across Rooms (always immediateRender: false!)
      document.querySelectorAll('.scene-section h2').forEach((heading) => {
        if (heading.closest('#scene-hero') || heading.closest('#scene-about')) return;
        gsap.from(heading, {
          y: 26,
          clipPath: 'inset(0 0 100% 0)',
          opacity: 0,
          duration: 0.85,
          ease: 'expo.out',
          immediateRender: false,
          clearProps: 'opacity,transform,clipPath',
          scrollTrigger: {
            trigger: heading,
            start: 'top 92%',
            once: true,
          },
        });
      });

      // 4. Room 01: Word-by-word scroll-illuminated manifesto + calligraphic editorial underlines
      const words = document.querySelectorAll('#manifesto-scrub .scrub-word');
      const underlines = document.querySelectorAll('#manifesto-scrub .editorial-underline');
      const aboutRoom = document.getElementById('scene-about');

      if (words.length && aboutRoom) {
        const mm = gsap.matchMedia();

        mm.add('(min-width: 1024px)', () => {
          const tl = gsap.timeline({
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
          tl.to(words, { opacity: 1, stagger: 0.08, ease: 'none' }, 0);
          if (underlines.length) {
            tl.to(underlines, { '--ul-draw': 1, stagger: 0.16, duration: 0.35, ease: 'power2.out' }, 0.38);
          }
        });

        mm.add('(max-width: 1023px)', () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: '#manifesto-scrub',
              start: 'top 82%',
              end: 'bottom 45%',
              scrub: 0.35,
            },
          });
          tl.to(words, { opacity: 1, stagger: 0.08, ease: 'none' }, 0);
          if (underlines.length) {
            tl.to(underlines, { '--ul-draw': 1, stagger: 0.15, duration: 0.35, ease: 'power2.out' }, 0.3);
          }
        });
      }

      // 5. Room 02: Scroll-scrubbed 3D Floating Slab Choreography + staggered entrance
      const buildRoom = document.getElementById('scene-build');
      const buildSlabs = document.querySelectorAll('#iso-slab-stack .iso-slab');
      if (buildSlabs.length) {
        gsap.from(buildSlabs, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'expo.out',
          immediateRender: false,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#iso-slab-stack',
            start: 'top 88%',
            once: true,
          },
        });

        if (buildRoom) {
          buildSlabs.forEach((slab, idx) => {
            const shift = (idx - 1) * 14;
            gsap.fromTo(
              slab,
              { y: shift },
              {
                y: -shift,
                ease: 'none',
                immediateRender: false,
                scrollTrigger: {
                  trigger: buildRoom,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.75,
                },
              }
            );
          });
        }
      }

      // 6. Room 03: Cinematic Scroll-Scrubbed Ken Burns Dolly-In on Magritte Backdrop (safe 1.04 -> 1.10)
      const breakRoom = document.getElementById('scene-break');
      const breakBg = breakRoom ? breakRoom.querySelector('.break-room-backdrop') : null;
      if (breakRoom && breakBg) {
        gsap.fromTo(
          breakBg,
          { '--kb-scale': 1.04 },
          {
            '--kb-scale': 1.1,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: breakRoom,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          }
        );
      }

      // 7. Room 07B: Scroll-drawn crimson vertical margin rule + staggered archival ledger rows
      const ledgerRule = document.querySelector('.ledger-margin-draw');
      const ledgerRoom = document.getElementById('scene-log');
      if (ledgerRule && ledgerRoom) {
        gsap.to(ledgerRule, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: ledgerRoom,
            start: 'top 78%',
            end: 'bottom 68%',
            scrub: 0.4,
          },
        });
      }

      const ledgerRows = document.querySelectorAll('#scene-log .divide-y > div');
      if (ledgerRows.length) {
        gsap.from(ledgerRows, {
          y: 22,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'expo.out',
          immediateRender: false,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#scene-log .divide-y',
            start: 'top 88%',
            once: true,
          },
        });
      }

      // 8. Room 08: Masked Quote Reveal, Scroll-Scrubbed Lunar Rise & Multi-Speed Cloud Parting
      const outroRoom = document.getElementById('scene-end');
      const quoteStage = document.getElementById('outro-quote-stage');
      if (quoteStage) {
        gsap.from(quoteStage.querySelectorAll('p'), {
          y: 20,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'expo.out',
          immediateRender: false,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: quoteStage,
            start: 'top 88%',
            once: true,
          },
        });
      }

      const moonImg = document.getElementById('outro-moon-img');
      if (outroRoom && moonImg) {
        gsap.fromTo(
          moonImg,
          { y: 42 },
          {
            y: -20,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: outroRoom,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          }
        );
      }

      const clouds = document.querySelectorAll('.outro-cloud[data-cloud-speed]');
      if (outroRoom && clouds.length) {
        clouds.forEach((cloud) => {
          const speed = parseFloat(cloud.getAttribute('data-cloud-speed') || '0.1');
          gsap.to(cloud, {
            x: speed * 380,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: outroRoom,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          });
        });
      }
    }
  }

  /* ============================================================================
   * 7. FORENSIC X-RAY BLUEPRINT INSPECTOR MODE + LIVE TELEMETRY HUD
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
   * 7B. CINEMA AUTO-TOUR MODE (#auto-tour-btn / P key / `tour` shell cmd)
   * Smooth ~58px/s cruise through all 9 rooms; instant cancel on any user input
   * ============================================================================ */

  let tourActive = false;
  let tourRafId = null;
  let tourLastTime = 0;
  let tourY = 0;

  function stopAutoTour(opts) {
    if (!tourActive) return;
    tourActive = false;
    if (tourRafId) {
      cancelAnimationFrame(tourRafId);
      tourRafId = null;
    }
    const cue = document.getElementById('scroll-cue');
    const btn = document.getElementById('auto-tour-btn');
    document.body.classList.remove('tour-active');
    cue?.classList.remove('is-touring');
    if (btn) {
      btn.textContent = '▶ tour';
      btn.setAttribute('aria-pressed', 'false');
    }
    if (opts && opts.toast && typeof API.showToast === 'function') {
      API.showToast(opts.toast);
    }
  }

  function tourStep(now) {
    if (!tourActive) {
      tourRafId = null;
      return;
    }
    const dt = tourLastTime ? Math.min(64, now - tourLastTime) : 16.67;
    tourLastTime = now;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const remaining = maxScroll - tourY;

    if (remaining <= 2) {
      stopAutoTour({ toast: 'Cinema tour complete — London Midnight ✦' });
      if (typeof fireSkyMeteorShower === 'function') fireSkyMeteorShower(3);
      return;
    }

    // Gentle ~58px/s cruise with floating-point accumulation (zero sub-pixel stall on 60/120/240Hz!)
    const ease = remaining < 320 ? Math.max(0.22, remaining / 320) : 1;
    const stepPx = (58 * ease * dt) / 1000;
    tourY = Math.min(maxScroll, tourY + stepPx);

    const lenis = typeof API.getLenis === 'function' ? API.getLenis() : null;
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(tourY, { immediate: true });
    } else {
      window.scrollTo(0, tourY);
    }

    tourRafId = requestAnimationFrame(tourStep);
  }

  function startAutoTour() {
    if (tourActive) return;
    if (typeof API.getMode === 'function' && API.getMode() !== 'watch' && typeof API.setViewMode === 'function') {
      API.setViewMode('watch');
    }
    if (typeof API.isIndexOpen === 'function' && API.isIndexOpen() && typeof API.closeIndex === 'function') {
      API.closeIndex();
    }

    tourActive = true;
    tourLastTime = performance.now();
    tourY = window.scrollY || window.pageYOffset || 0;
    const cue = document.getElementById('scroll-cue');
    const btn = document.getElementById('auto-tour-btn');
    document.body.classList.add('tour-active');
    cue?.classList.add('is-touring');
    if (btn) {
      btn.textContent = '■ pause tour';
      btn.setAttribute('aria-pressed', 'true');
    }
    if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['C5', 'G5']);
    if (typeof API.showToast === 'function') {
      API.showToast('Cinema tour playing — scroll or press P to pause');
    }
    tourRafId = requestAnimationFrame(tourStep);
  }

  function toggleAutoTour() {
    if (tourActive) stopAutoTour({ toast: 'Cinema tour paused' });
    else startAutoTour();
  }

  function initAutoTour() {
    const btn = document.getElementById('auto-tour-btn');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAutoTour();
    });

    window.addEventListener('wheel', () => {
      if (tourActive) stopAutoTour();
    }, { passive: true });

    window.addEventListener('touchstart', () => {
      if (tourActive) stopAutoTour();
    }, { passive: true });

    window.addEventListener('benjamin:mode', (e) => {
      if (tourActive && e && e.detail && e.detail.mode === 'read') stopAutoTour();
    });

    window.addEventListener('benjamin:index', (e) => {
      if (tourActive && e && e.detail && e.detail.open) stopAutoTour();
    });
  }

  /* ============================================================================
   * 8. KEYBOARD SHORTCUT SYSTEM (I / M / X / D / P / J / K / 0-9 / ?) & SHELL CMDS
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
        if (tourActive) stopAutoTour({ toast: 'Cinema tour paused' });
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableElement(e.target) || isEditableElement(document.activeElement)) return;
      if (isBlockingModalOpen()) return;

      const key = e.key;
      const lower = key.toLowerCase();

      if (lower === 'p') {
        e.preventDefault();
        toggleAutoTour();
        return;
      }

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

    API.registerShellCommand('chase', {
      usage: 'chase',
      description: 'Jump to Hero stage & launch Tom & Jerry Red/Blue chase',
      handler(_args, ctx) {
        ctx.printLine('<span class="text-phosphor">[STAGE]</span> Cueing Tom &amp; Jerry forensic chase...');
        ctx.closeShell();
        if (typeof API.scrollToSelector === 'function') API.scrollToSelector('#scene-hero');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('benjamin:chase', { detail: { source: 'shell' } }));
        }, 380);
      },
    });

    API.registerShellCommand('lamp', {
      usage: 'lamp',
      description: 'Jump to Hero stage & toggle studio vermilion spotlight',
      handler(_args, ctx) {
        ctx.printLine('<span class="text-blush">[LIGHTING]</span> Toggling mid-century vermilion studio lamp...');
        ctx.closeShell();
        if (typeof API.scrollToSelector === 'function') API.scrollToSelector('#scene-hero');
        setTimeout(() => {
          document.getElementById('hero-prop-lamp')?.click();
        }, 380);
      },
    });

    API.registerShellCommand('tour', {
      usage: 'tour',
      description: 'Toggle smooth Cinema Auto-Tour through all 9 architectural rooms',
      handler(_args, ctx) {
        ctx.closeShell();
        setTimeout(() => toggleAutoTour(), 140);
        ctx.printLine('<span class="text-phosphor">[TOUR]</span> Toggled Cinema Auto-Tour.');
      },
    });

    API.registerShellCommand('stars', {
      usage: 'stars',
      description: 'Jump to London Midnight sky & fire a 5-star meteor shower',
      handler(_args, ctx) {
        ctx.printLine('<span class="text-phosphor">[SKY]</span> Launching 5-star golden meteor shower over London Midnight...');
        ctx.closeShell();
        if (typeof API.scrollToSelector === 'function') API.scrollToSelector('#scene-end');
        setTimeout(() => {
          if (typeof fireSkyMeteorShower === 'function') fireSkyMeteorShower(5);
        }, 550);
      },
    });
  }

  /* ============================================================================
   * 9. BOOTSTRAP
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
    initHeroLivingStage();
    initMechanicalCipherDial();
    initMagritteBreakRoom();
    initOutroMidnightSky();
    initCursorAndRipple();
    initScrollAndChoreography();
    initAutoTour();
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
