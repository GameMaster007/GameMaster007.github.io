/**
 * BENJAMIN CHRISTY — Phase 12 London Archival Atelier Living Diorama Motion & Physics
 * Hero Kinetic Wordmark, Fox & Vault Physics, Fresnel Spotlight Dust Motes, Brass Loupe,
 * Mechanical Cipher Dial, Kintsugi Vault Hotspots, Porcelain Recoil, Scroll-Drawn Ledger,
 * Thames Midnight Observatory Astrolabe & Constellations, Forensic X-Ray HUD & Shell Commands
 * Owned exclusively by @visuals-dev
 */
(function () {
  'use strict';

  const API = window.BENJAMIN || {};
  let initialized = false;
  let fireSkyMeteorShower = null;
  let lampState = 0; // 0 = OFF, 1 = WARM STUDIO, 2 = DRAMATIC SPOTLIGHT

  const reducedMotionMQ = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const finePointerMQ = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine)')
    : null;

  function prefersReducedMotion() {
    try {
      if (reducedMotionMQ && reducedMotionMQ.matches) return true;
      if (document.body && document.body.classList.contains('reduced-motion-user')) return true;
      if (typeof API.isReducedMotion === 'function' && API.isReducedMotion()) return true;
    } catch (_err) {}
    return false;
  }

  function isFinePointer() {
    return finePointerMQ ? finePointerMQ.matches : true;
  }

  function reportStudioToy(id, label) {
    try {
      if (typeof API.reportToy === 'function') {
        API.reportToy(id, label);
      }
    } catch (_err) {}
  }

  // Room-Specific Musical Soundscape Scales (strictly opt-in via SFX.isOn())
  const ROOM_SCALES = {
    hero: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'],
    darkroom: ['C3', 'D3', 'F3', 'G3', 'A3', 'C4'],
    break: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'],
    midnight: [
      ['G5', 'D6'],
      ['A5', 'E6'],
      ['B5', 'G6'],
      ['D6', 'A6'],
    ],
  };

  function playRoomNote(roomKey, idx) {
    try {
      if (!API.SFX || typeof API.SFX.play !== 'function') return;
      if (typeof API.SFX.isOn === 'function' && !API.SFX.isOn()) return;
      const scale = ROOM_SCALES[roomKey] || ROOM_SCALES.hero;
      const safeIdx = ((Number(idx) || 0) % scale.length + scale.length) % scale.length;
      API.SFX.play(scale[safeIdx]);
    } catch (_err) {}
  }

  // Dynamic Reactive Favicon (gracefully preserves favicon.svg fallback)
  let originalFaviconHref = null;
  function updateReactiveFavicon() {
    try {
      const link = document.querySelector('link[rel="icon"]');
      if (!link) return;
      if (!originalFaviconHref) {
        originalFaviconHref = link.getAttribute('href') || 'favicon.svg';
      }
      const clues = typeof API.getClues === 'function' ? API.getClues() : [];
      const hasAllClues = Array.isArray(clues) && (clues.length >= 4 || clues.includes('konami'));
      const isDramatic = lampState === 2;

      if (!hasAllClues && !isDramatic) {
        if (link.getAttribute('href') !== originalFaviconHref) {
          link.setAttribute('href', originalFaviconHref);
        }
        return;
      }

      const dotColor = hasAllClues ? '#C8F560' : '#E5A93C';
      const ringColor = hasAllClues ? '#E5A93C' : '#C83226';
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
        `<rect width="64" height="64" rx="10" fill="#0E3A2F"/>` +
        `<rect x="4" y="4" width="56" height="56" rx="7" fill="none" stroke="${ringColor}" stroke-width="2" opacity="0.78"/>` +
        `<text x="15" y="45" font-family="system-ui,sans-serif" font-weight="800" font-size="36" fill="#F5F0E6">B</text>` +
        `<circle cx="48" cy="43" r="6" fill="${dotColor}"/>` +
        `</svg>`;
      link.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(svg)}`);
    } catch (_err) {}
  }

  /* ============================================================================
   * 1. ROOM 00: LONDON ARCHIVAL ATELIER HERO STAGE
   * Elastic Wordmark, Stage Parallax, Fox & Vault Physics, Fresnel Dust & Loupe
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
          if (prefersReducedMotion()) return;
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
    const props = Array.from(hero.querySelectorAll('[data-parallax]'));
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
        if (s.el.classList.contains('is-flying')) continue;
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
        if (s.el.id === 'hero-prop-figure') {
          const mh = document.getElementById('hero-mousehole-trigger');
          if (mh) {
            mh.style.setProperty('--px', `${s.cx.toFixed(2)}px`);
            mh.style.setProperty('--py', `${s.cy.toFixed(2)}px`);
          }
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

    // 1C. Interactive Fox & Vault Perimeter Physics (benjamin:chase event)
    const chaseQuips = [
      'Fox & Vault — Red Team probes the latch, Blue Team hashes the trail.',
      'Perimeter Audit — Field mouse holds the brass key; fox inspects every seam.',
      'Forensic Trail — Every step leaves a SHA-256 artefact on the Portland limestone.',
      'Atelier Hint — Open Cmd/Ctrl+K and run "ctf" or "avalanche" to test the labs.',
    ];
    let chaseIdx = 0;

    function triggerFoxVaultSprint() {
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

      // Spawn subtle limestone dust puffs behind the field mouse & fox diorama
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

    window.addEventListener('benjamin:chase', triggerFoxVaultSprint);

    // 1C-2. Draggably Springy Fox & Vault Diorama (±88px rubber-band drag + elastic snap back)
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

    // 1C-3. Fox & Vault Double-Click "Vault Perimeter Dash" (#13)
    const tjDashBtn = document.getElementById('hero-prop-figure');
    const tjDashImg = tjDashBtn ? tjDashBtn.querySelector('img') : null;
    if (tjDashBtn && tjDashImg) {
      let dashBusy = false;
      tjDashBtn.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (dashBusy) return;
        dashBusy = true;

        if (API.SFX && typeof API.SFX.play === 'function') {
          ['C5', 'E5', 'G5', 'C6', 'G5', 'E5'].forEach((n, i) => {
            setTimeout(() => API.SFX.play(n), i * 65);
          });
        }
        if (typeof API.showToast === 'function') {
          API.showToast('Vault Perimeter Dash! Field mouse slipped past the oak arch ✦');
        }

        if (prefersReducedMotion()) {
          dashBusy = false;
          return;
        }

        // Ephemeral wooden mouse-hole silhouette on the travertine baseboard
        const stageProps = document.getElementById('hero-stage-props');
        if (stageProps) {
          const hole = document.createElement('span');
          hole.className = 'hero-mouse-hole';
          hole.setAttribute('aria-hidden', 'true');
          stageProps.appendChild(hole);
          setTimeout(() => hole.remove(), 1450);
        }

        // Burst of 8 cartoon dust puffs trailing behind the dash
        for (let i = 0; i < 8; i++) {
          setTimeout(() => {
            const puff = document.createElement('span');
            puff.className = 'chase-dust-puff';
            puff.style.left = `${22 + i * 9}%`;
            puff.style.setProperty('--dx', `${30 + i * 9}px`);
            puff.style.setProperty('--dy', `${-12 - (i % 3) * 9}px`);
            tjDashBtn.appendChild(puff);
            setTimeout(() => puff.remove(), 600);
          }, i * 52);
        }

        const dashDist = -Math.min(185, Math.max(84, Math.round((hero.clientWidth || 1000) * 0.14)));
        if (typeof gsap !== 'undefined') {
          gsap.killTweensOf(tjDashImg);
          const tl = gsap.timeline({
            onComplete: () => {
              dashBusy = false;
            },
          });
          tl.to(tjDashImg, {
            x: 16,
            scaleX: 0.94,
            scaleY: 1.05,
            duration: 0.11,
            ease: 'power2.in',
          })
            .to(tjDashImg, {
              x: dashDist,
              y: -12,
              skewX: -7,
              scaleX: 1.08,
              scaleY: 0.95,
              duration: 0.34,
              ease: 'power3.out',
            })
            .to(tjDashImg, {
              x: dashDist + 14,
              y: 0,
              skewX: 4,
              scaleX: 0.96,
              scaleY: 1.03,
              duration: 0.16,
              ease: 'power1.inOut',
            })
            .to(tjDashImg, {
              x: 0,
              y: 0,
              skewX: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 0.72,
              ease: 'elastic.out(1, 0.38)',
              clearProps: 'transform',
            });
        } else {
          setTimeout(() => {
            dashBusy = false;
          }, 900);
        }
      });
    }

    // 1C-4. Oak Table Fern Shake & Brass Loupe Glint (#14)
    const tablePropBtn = document.getElementById('hero-prop-table');
    const tablePropImg = tablePropBtn ? tablePropBtn.querySelector('img') : null;
    if (tablePropBtn && tablePropImg) {
      let lastTableShakeAt = 0;
      function triggerTableFernAndGlint(strong) {
        const now = performance.now();
        if (!strong && now - lastTableShakeAt < 650) return;
        lastTableShakeAt = now;

        if (!prefersReducedMotion()) {
          // Brass loupe specular diagonal shimmer sweep
          const glint = document.createElement('span');
          glint.className = 'table-loupe-glint';
          glint.setAttribute('aria-hidden', 'true');
          tablePropBtn.appendChild(glint);
          setTimeout(() => glint.remove(), 740);

          // Gentle damped spring sway on the oak table / fern planter
          if (typeof gsap !== 'undefined') {
            gsap.killTweensOf(tablePropImg, 'rotation');
            const amp = strong ? 2.8 : 1.7;
            const tl = gsap.timeline();
            tl.set(tablePropImg, { transformOrigin: '50% 88%' })
              .to(tablePropImg, { rotation: amp, duration: 0.14, ease: 'power2.out' })
              .to(tablePropImg, { rotation: -amp * 0.72, duration: 0.18, ease: 'sine.inOut' })
              .to(tablePropImg, { rotation: amp * 0.38, duration: 0.18, ease: 'sine.inOut' })
              .to(tablePropImg, {
                rotation: 0,
                duration: 0.34,
                ease: 'sine.out',
                clearProps: 'transform',
              });
          }
        }
        if (!strong) playRoomNote('hero', 2);
      }

      tablePropBtn.addEventListener('mouseenter', () => triggerTableFernAndGlint(false));
      tablePropBtn.addEventListener('click', () => triggerTableFernAndGlint(true));
    }

    // 1D. Pixel-Locked SVG Volumetric Fresnel Spotlight Beam + Golden Dust Motes (#hero-lamp-beam & #hero-dust-canvas)
    // Exact normalized (u, v) Fresnel lens aperture rim measured on hero-lamp.png (317x1099):
    //   Upper-left aperture rim:  (0.0694, 0.1219)
    //   Lower-right aperture rim: (0.4290, 0.2066)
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

      // Exact Fresnel lens aperture rim corners measured on hero-lamp.png (317x1099)
      const p1x = lampLeft + 0.0694 * lampW;
      const p1y = lampTop + 0.1219 * lampH;
      const p2x = lampLeft + 0.4290 * lampW;
      const p2y = lampTop + 0.2066 * lampH;

      const midX = (p1x + p2x) * 0.5;
      const midY = (p1y + p2y) * 0.5;

      // Optical rays projecting down-left along the Fresnel lens normal (~129deg)
      const floorY = heroRect.height * 0.94;
      const angleL = (144 * Math.PI) / 180;
      const angleR = (110 * Math.PI) / 180;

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
      const isDramatic = lampState === 2 || hero.classList.contains('lamp-dramatic');
      const speedMult = isDramatic ? 1.85 : 1;
      const glowMult = isDramatic ? 1.32 : 1;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.u += m.vu * speedMult;
        m.v += m.vv * speedMult;
        if (m.v > 0.96 || m.u < 0.06 || m.u > 0.94) {
          m.u = 0.14 + Math.random() * 0.72;
          m.v = 0.04 + Math.random() * 0.16;
        }
        // Bilinear interpolation strictly inside the real computed lamp cone (P1, P2, P3, P4)
        const topX = beamGeom.p1x + (beamGeom.p2x - beamGeom.p1x) * m.u;
        const topY = beamGeom.p1y + (beamGeom.p2y - beamGeom.p1y) * m.u;
        const botX = beamGeom.p4x + (beamGeom.p3x - beamGeom.p4x) * m.u;
        const botY = beamGeom.p4y + (beamGeom.p3y - beamGeom.p4y) * m.u;
        const x = topX + (botX - topX) * m.v + curPx + Math.sin(t * 1.15 * speedMult + m.phase) * 5;
        const y = topY + (botY - topY) * m.v + curPy;
        const edgeFade = Math.sin(m.u * Math.PI);
        const fade = Math.min(0.95, Math.sin(m.v * Math.PI) * edgeFade * m.alpha * glowMult * (0.65 + 0.35 * Math.sin(t * 2.1 + m.phase)));

        if (fade > 0.02) {
          dustCtx.fillStyle = isDramatic
            ? `rgba(255, 232, 168, ${fade.toFixed(3)})`
            : `rgba(255, 244, 210, ${fade.toFixed(3)})`;
          dustCtx.beginPath();
          dustCtx.arc(x, y, isDramatic ? m.r * 1.15 : m.r, 0, Math.PI * 2);
          dustCtx.fill();
        }
      }
    }

    function applyLampVisualState(nextState, opts) {
      const o = opts || {};
      lampState = ((Number(nextState) || 0) % 3 + 3) % 3;
      const isLit = lampState > 0;
      const isDramatic = lampState === 2;

      hero.classList.toggle('lamp-lit', isLit);
      hero.classList.toggle('lamp-dramatic', isDramatic);
      hero.setAttribute('data-lamp-state', String(lampState));
      if (lampPropEl) {
        lampPropEl.setAttribute('aria-pressed', isLit ? 'true' : 'false');
        lampPropEl.setAttribute(
          'data-cursor',
          lampState === 0 ? 'FRESNEL' : lampState === 1 ? 'BRIGHTER' : 'LAMP OFF'
        );
      }

      updateLampBeamGeometry();
      if (beamCorePoly) beamCorePoly.setAttribute('opacity', isDramatic ? '0.88' : '0.55');
      if (beamMouthGlow) beamMouthGlow.setAttribute('opacity', isDramatic ? '0.58' : '0.32');

      if (isLit) {
        ensureDustLoop();
      } else if (dustCtx) {
        dustCtx.clearRect(0, 0, dustW, dustH);
      }

      if (!o.silent) {
        if (typeof API.saveState === 'function') {
          try { API.saveState(); } catch (_err) {}
        }
        if (API.SFX && typeof API.SFX.play === 'function') {
          if (lampState === 0) API.SFX.play('C4');
          else if (lampState === 1) API.SFX.play(['E5', 'B5']);
          else API.SFX.play(['E5', 'G5', 'B5', 'E6']);
        }
        if (typeof API.showToast === 'function') {
          const msg =
            lampState === 0
              ? 'Fresnel laboratory spotlight OFF'
              : lampState === 1
                ? 'Fresnel spotlight: WARM STUDIO (1/2) — click again for dramatic'
                : 'Fresnel spotlight: DRAMATIC BEAM (2/2) ✦';
          API.showToast(msg);
        }
        reportStudioToy('lamp', 'Cycled Fresnel Laboratory Spotlight');
      }
      updateReactiveFavicon();
    }

    // 1E. 3-State Floor Lamp Dimmer (OFF -> WARM -> DRAMATIC) via capture phase (#15)
    if (lampPropEl) {
      lampPropEl.addEventListener(
        'click',
        (e) => {
          e.stopImmediatePropagation();
          applyLampVisualState((lampState + 1) % 3, { silent: false });
        },
        true
      );
    }

    // Sync restored localStorage lampLit cleanly on boot / benjamin:ready
    function syncRestoredLamp() {
      const next = hero.classList.contains('lamp-dramatic')
        ? 2
        : hero.classList.contains('lamp-lit')
          ? 1
          : 0;
      applyLampVisualState(next, { silent: true });
    }
    syncRestoredLamp();
    window.addEventListener('benjamin:ready', syncRestoredLamp);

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
      if (lampPropEl) new ResizeObserver(updateLampBeamGeometry).observe(lampPropEl);
    }

    let lampResizeTimer = null;
    function scheduleLampGeometryResync() {
      resizeDust();
      if (lampResizeTimer) clearTimeout(lampResizeTimer);
      lampResizeTimer = setTimeout(() => {
        lampResizeTimer = null;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resizeDust();
          });
        });
      }, 180);
    }

    window.addEventListener('resize', scheduleLampGeometryResync, { passive: true });
    window.addEventListener('orientationchange', scheduleLampGeometryResync, { passive: true });
    window.addEventListener('load', scheduleLampGeometryResync);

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
   * 1B. PHASE 8: CURATED HERO GALLERY WALL & 12 LIVING STUDIO PROPS
   * Oak Frame Pendulum + Secret Note, 60fps Europe/London Brass Wall Clock,
   * Book Stack & Hopping Swiss Cheese, Calder Kinetic Mobile, Floating Shelf,
   * Dieter Rams Velocity VU Meter & Curved-Arc Origami Paper Airplane
   * ============================================================================ */

  function initHeroGalleryProps() {
    const hero = document.getElementById('scene-hero');
    if (!hero) return;

    let heroInView = true;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroInView = Boolean(entries[0] && entries[0].isIntersecting);
          if (heroInView) {
            ensureClockLoop();
            ensureMeterLoop();
          }
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    // 1. Primary Oak Frame Pendulum Swing + Secret Archival Sticky Note (#hero-prop-frame)
    const galleryWrap = document.getElementById('hero-wall-gallery');
    const frameBtn = document.getElementById('hero-prop-frame');
    const frameOak = frameBtn ? frameBtn.querySelector('.hero-frame-oak') : null;
    const secretNote = document.getElementById('hero-wall-secret-note');
    if (frameBtn) {
      let swung = false;
      frameBtn.addEventListener('click', () => {
        swung = !swung;
        frameBtn.classList.toggle('is-swung', swung);
        frameBtn.setAttribute('aria-pressed', swung ? 'true' : 'false');
        galleryWrap?.classList.toggle('is-note-revealed', swung);
        if (secretNote) secretNote.setAttribute('aria-hidden', swung ? 'false' : 'true');

        if (frameOak && typeof gsap !== 'undefined' && !prefersReducedMotion()) {
          gsap.killTweensOf(frameOak);
          const targetDeg = swung ? 36 : 0;
          const targetX = swung ? -14 : 0;
          const overshoot = swung ? 42 : -5;
          const rebound = swung ? 33 : 2.2;
          const tl = gsap.timeline();
          tl.to(frameOak, { x: targetX, rotation: overshoot, duration: 0.28, ease: 'power2.out' })
            .to(frameOak, { x: targetX, rotation: rebound, duration: 0.24, ease: 'sine.inOut' })
            .to(frameOak, {
              x: targetX,
              rotation: targetDeg,
              duration: 0.34,
              ease: 'sine.out',
              clearProps: 'transform',
            });
        }

        if (API.SFX && typeof API.SFX.play === 'function') {
          API.SFX.play(swung ? ['E5', 'B5'] : ['D5', 'A4']);
        }
        if (typeof API.showToast === 'function') {
          API.showToast(
            swung
              ? 'Hidden note revealed behind oak frame — KEY // 0x04A2'
              : 'Oak frame straightened on its brass nail'
          );
        }
        reportStudioToy('frame', 'Swung Oak Gallery Frame');
      });
    }

    // 2. Live 60fps Mid-Century Brass & Porcelain Wall Clock (Europe/London) (#hero-prop-clock)
    const clockBtn = document.getElementById('hero-prop-clock');
    const hourHand = document.getElementById('hero-clock-hour');
    const minHand = document.getElementById('hero-clock-min');
    const secHand = document.getElementById('hero-clock-sec');
    const clockReadout = document.getElementById('hero-clock-readout');

    let londonPartsFmt = null;
    try {
      londonPartsFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'short',
      });
    } catch (_err) {}

    let lastClockTextSec = -1;
    let clockRafId = null;

    function getLondonTimeParts() {
      const now = new Date();
      let h = now.getUTCHours();
      let m = now.getUTCMinutes();
      let s = now.getUTCSeconds();
      let tz = 'GMT';
      if (londonPartsFmt && typeof londonPartsFmt.formatToParts === 'function') {
        try {
          const parts = londonPartsFmt.formatToParts(now);
          for (let i = 0; i < parts.length; i++) {
            const p = parts[i];
            if (p.type === 'hour') h = parseInt(p.value, 10) || 0;
            else if (p.type === 'minute') m = parseInt(p.value, 10) || 0;
            else if (p.type === 'second') s = parseInt(p.value, 10) || 0;
            else if (p.type === 'timeZoneName') tz = p.value || 'GMT';
          }
        } catch (_err) {}
      }
      return { h, m, s, ms: now.getMilliseconds(), tz };
    }

    function paintClockHands(smooth) {
      if (!hourHand || !minHand || !secHand) return;
      const { h, m, s, ms, tz } = getLondonTimeParts();
      const fracSec = smooth ? s + ms / 1000 : s;
      const minVal = m + fracSec / 60;
      const hourVal = (h % 12) + minVal / 60;

      const hourDeg = hourVal * 30;
      const minDeg = minVal * 6;
      const secDeg = fracSec * 6;

      hourHand.setAttribute('transform', `rotate(${hourDeg.toFixed(2)} 60 60)`);
      minHand.setAttribute('transform', `rotate(${minDeg.toFixed(2)} 60 60)`);
      secHand.setAttribute('transform', `rotate(${secDeg.toFixed(2)} 60 60)`);

      if (clockReadout && s !== lastClockTextSec) {
        lastClockTextSec = s;
        const pad = (n) => String(n).padStart(2, '0');
        clockReadout.textContent = `${pad(h)}:${pad(m)}:${pad(s)} ${tz}`;
      }
    }

    function clockTick() {
      if (!heroInView || prefersReducedMotion()) {
        clockRafId = null;
        return;
      }
      paintClockHands(true);
      clockRafId = requestAnimationFrame(clockTick);
    }

    function ensureClockLoop() {
      if (!hourHand) return;
      paintClockHands(!prefersReducedMotion());
      if (heroInView && !prefersReducedMotion() && !clockRafId) {
        clockRafId = requestAnimationFrame(clockTick);
      }
    }

    if (clockBtn && hourHand) {
      ensureClockLoop();
      // Fallback 1s tick keeps hands & readout accurate even in reduced-motion mode
      setInterval(() => {
        if (heroInView && (prefersReducedMotion() || !clockRafId)) {
          paintClockHands(false);
        }
      }, 1000);

      let clockToastTimer = null;
      clockBtn.addEventListener('click', () => {
        paintClockHands(!prefersReducedMotion());
        clockBtn.classList.add('is-readout-open');
        if (clockToastTimer) clearTimeout(clockToastTimer);
        clockToastTimer = setTimeout(() => {
          clockBtn.classList.remove('is-readout-open');
        }, 4000);

        if (API.SFX && typeof API.SFX.play === 'function') {
          API.SFX.play('E5');
          setTimeout(() => API.SFX.play('C5'), 120);
        }
        if (typeof API.showToast === 'function') {
          const readoutStr = clockReadout ? clockReadout.textContent : 'London Time';
          API.showToast(`Studio Wall Clock — ${readoutStr}`);
        }
        reportStudioToy('clock', 'Checked London Studio Wall Clock');
      });
    }

    // 3. Travertine Floor Book Stack & Sculpted Swiss Cheese Wedge (#hero-prop-books)
    const booksBtn = document.getElementById('hero-prop-books');
    const cheeseEl = document.getElementById('hero-cheese-wedge');
    if (booksBtn) {
      booksBtn.addEventListener('click', () => {
        if (cheeseEl && typeof gsap !== 'undefined' && !prefersReducedMotion()) {
          gsap.killTweensOf(cheeseEl);
          const tl = gsap.timeline();
          tl.to(cheeseEl, { y: -22, rotation: -12, scale: 1.07, duration: 0.2, ease: 'power2.out' })
            .to(cheeseEl, { y: 2, rotation: 6, scale: 0.96, duration: 0.16, ease: 'power2.in' })
            .to(cheeseEl, {
              y: 0,
              rotation: 0,
              scale: 1,
              duration: 0.56,
              ease: 'elastic.out(1, 0.36)',
              clearProps: 'transform',
            });
        }
        if (API.SFX && typeof API.SFX.play === 'function') {
          API.SFX.play(['G5', 'B5', 'D6']);
        }
        reportStudioToy('books', 'Tapped Brass Seal Weight on Forensic Volumes');
        window.dispatchEvent(new CustomEvent('benjamin:chase', { detail: { source: 'volumes' } }));
      });
    }

    // 4. Calder-Inspired Hanging Brass & Ceramic Kinetic Mobile (#hero-prop-mobile)
    const mobileBtn = document.getElementById('hero-prop-mobile');
    const armTop = document.getElementById('hero-mobile-arm-top');
    const armBot = document.getElementById('hero-mobile-arm-bot');
    if (mobileBtn) {
      let mobileDir = 1;
      mobileBtn.addEventListener('click', () => {
        mobileDir *= -1;
        if (armTop && armBot && typeof gsap !== 'undefined' && !prefersReducedMotion()) {
          gsap.killTweensOf([armTop, armBot]);
          gsap.timeline()
            .to(armTop, { rotation: mobileDir * 18, svgOrigin: '76 54', duration: 0.32, ease: 'power2.out' })
            .to(armTop, { rotation: -mobileDir * 11, svgOrigin: '76 54', duration: 0.44, ease: 'sine.inOut' })
            .to(armTop, { rotation: mobileDir * 5, svgOrigin: '76 54', duration: 0.42, ease: 'sine.inOut' })
            .to(armTop, { rotation: 0, svgOrigin: '76 54', duration: 0.52, ease: 'sine.out', clearProps: 'transform' });

          gsap.timeline()
            .to(armBot, { rotation: -mobileDir * 26, svgOrigin: '118 102', duration: 0.36, ease: 'power2.out' })
            .to(armBot, { rotation: mobileDir * 16, svgOrigin: '118 102', duration: 0.46, ease: 'sine.inOut' })
            .to(armBot, { rotation: -mobileDir * 7, svgOrigin: '118 102', duration: 0.44, ease: 'sine.inOut' })
            .to(armBot, { rotation: 0, svgOrigin: '118 102', duration: 0.55, ease: 'sine.out', clearProps: 'transform' });
        }
        if (API.SFX && typeof API.SFX.play === 'function') {
          ['E6', 'B5', 'G5'].forEach((note, idx) => {
            setTimeout(() => API.SFX.play(note), idx * 75);
          });
        }
        if (typeof API.showToast === 'function') {
          API.showToast('Calder brass & ceramic mobile nudged ✦');
        }
        reportStudioToy('mobile', 'Spun Calder Kinetic Mobile');
      });
    }

    // 5. Floating Blond-Oak Wall Shelf with 3 Studio Miniatures (#hero-prop-shelf)
    const shelfBtn = document.getElementById('hero-prop-shelf');
    if (shelfBtn) {
      const shelfNotes = [
        'Atelier Shelf — Archival Ribbon Box, Brass Padlock & Terracotta Succulent.',
        'Shelf Specimen — Solid-Brass Padlock echoes Room 03 Kintsugi Vault.',
        'Shelf Specimen — All 3 miniatures crafted in zero-network vector SVG.',
      ];
      let shelfIdx = 0;
      shelfBtn.addEventListener('click', () => {
        const items = shelfBtn.querySelectorAll('.hero-shelf-item');
        if (items.length && typeof gsap !== 'undefined' && !prefersReducedMotion()) {
          gsap.fromTo(
            items,
            { y: 0 },
            {
              y: -7,
              duration: 0.2,
              stagger: 0.065,
              yoyo: true,
              repeat: 1,
              ease: 'power2.out',
              clearProps: 'transform',
            }
          );
        }
        if (API.SFX && typeof API.SFX.play === 'function') {
          ['C5', 'E5', 'G5'].forEach((n, i) => setTimeout(() => API.SFX.play(n), i * 65));
        }
        if (typeof API.showToast === 'function') {
          API.showToast(shelfNotes[shelfIdx % shelfNotes.length]);
        }
        reportStudioToy('shelf', 'Inspected Floating Oak Shelf');
        shelfIdx += 1;
      });
    }

    // 6. Dieter Rams Analog Velocity VU Meter (#hero-prop-meter)
    // Resting needle points from (58,66) to (32,34) (~-39deg); sweeping 0..82deg spans the full calibrated arc!
    const meterBtn = document.getElementById('hero-prop-meter');
    const meterNeedle = document.getElementById('hero-meter-needle');
    let meterTarget = 0.08;
    let meterVal = 0.08;
    let meterRafId = null;
    let lastPtrMX = null;
    let lastPtrMY = null;
    let lastMeterScrollY = window.scrollY || 0;

    function meterTick() {
      if (!meterNeedle || !heroInView || prefersReducedMotion()) {
        meterRafId = null;
        return;
      }
      meterVal += (meterTarget - meterVal) * 0.16;
      meterTarget = Math.max(0.06, meterTarget * 0.91);
      const deg = Math.min(84, Math.max(0, meterVal * 82));
      meterNeedle.setAttribute('transform', `rotate(${deg.toFixed(2)} 58 66)`);

      if (Math.abs(meterVal - 0.06) < 0.008 && meterTarget <= 0.065) {
        meterNeedle.setAttribute('transform', 'rotate(4.5 58 66)');
        meterRafId = null;
        return;
      }
      meterRafId = requestAnimationFrame(meterTick);
    }

    function ensureMeterLoop() {
      if (!meterNeedle || !heroInView || prefersReducedMotion()) return;
      if (!meterRafId) meterRafId = requestAnimationFrame(meterTick);
    }

    if (meterBtn && meterNeedle) {
      meterNeedle.setAttribute('transform', 'rotate(4.5 58 66)');

      if (isFinePointer()) {
        hero.addEventListener(
          'pointermove',
          (e) => {
            if (!heroInView || prefersReducedMotion()) return;
            if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
            if (lastPtrMX !== null && lastPtrMY !== null) {
              const d = Math.hypot(e.clientX - lastPtrMX, e.clientY - lastPtrMY);
              meterTarget = Math.min(1, Math.max(meterTarget, d / 44));
              ensureMeterLoop();
            }
            lastPtrMX = e.clientX;
            lastPtrMY = e.clientY;
          },
          { passive: true }
        );
      }

      window.addEventListener(
        'scroll',
        () => {
          if (!heroInView || prefersReducedMotion()) return;
          const sy = window.scrollY || 0;
          const dy = Math.abs(sy - lastMeterScrollY);
          lastMeterScrollY = sy;
          if (dy > 1) {
            meterTarget = Math.min(1, Math.max(meterTarget, dy / 34));
            ensureMeterLoop();
          }
        },
        { passive: true }
      );

      meterBtn.addEventListener('click', () => {
        meterTarget = 1;
        if (prefersReducedMotion()) {
          meterNeedle.setAttribute('transform', 'rotate(78 58 66)');
          setTimeout(() => meterNeedle.setAttribute('transform', 'rotate(4.5 58 66)'), 450);
        } else {
          ensureMeterLoop();
        }
        if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play('A5');
        if (typeof API.showToast === 'function') {
          API.showToast('Analog VU Meter — Peak impulse calibrated ✓');
        }
        reportStudioToy('meter', 'Pegged Analog VU Velocity Meter');
      });
    }

    // 7. Playable Origami Paper Airplane (#hero-paper-plane) — Curved Studio Sky Loop
    const planeBtn = document.getElementById('hero-paper-plane');
    if (planeBtn) {
      let planeFlying = false;
      planeBtn.addEventListener('click', () => {
        if (planeFlying) return;
        planeFlying = true;
        planeBtn.classList.add('is-flying');
        reportStudioToy('plane', 'Launched Origami Paper Airplane');

        if (API.SFX && typeof API.SFX.play === 'function') {
          ['C5', 'G5', 'C6'].forEach((n, i) => setTimeout(() => API.SFX.play(n), i * 80));
        }
        if (typeof API.showToast === 'function') {
          API.showToast('Origami plane launched across the British Racing Emerald wall ✈');
        }

        if (prefersReducedMotion() || typeof gsap === 'undefined') {
          setTimeout(() => {
            planeBtn.classList.remove('is-flying');
            planeFlying = false;
          }, 500);
          return;
        }

        const spanX = Math.max(260, Math.round((hero.clientWidth || 1440) * 0.52));
        const planeSvg = planeBtn.querySelector('.hero-plane-svg') || planeBtn;
        gsap.killTweensOf(planeSvg);
        const tl = gsap.timeline({
          onComplete: () => {
            planeBtn.classList.remove('is-flying');
            planeFlying = false;
          },
        });
        tl.to(planeSvg, {
          x: spanX * 0.42,
          y: -44,
          rotation: -14,
          scale: 1.08,
          duration: 0.62,
          ease: 'power1.out',
        })
          .to(planeSvg, {
            x: spanX,
            y: 12,
            rotation: 12,
            scale: 0.94,
            duration: 0.65,
            ease: 'sine.inOut',
          })
          .to(planeSvg, {
            x: spanX * 0.56,
            y: -64,
            rotation: -168,
            scale: 0.86,
            duration: 0.56,
            ease: 'sine.inOut',
          })
          .to(planeSvg, {
            x: -24,
            y: -18,
            rotation: -192,
            scale: 0.96,
            duration: 0.64,
            ease: 'sine.inOut',
          })
          .to(planeSvg, {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 0.52,
            ease: 'power2.out',
            clearProps: 'transform',
          });
      });
    }

    // 8. Phase 12: Pixel-Locked Arched Oak Vault Door Trigger (#hero-mousehole-trigger)
    // Measured exact dark-oak arched vault door bbox on hero-fox-vault.png (891x517):
    //   uLeft = 0.0101, uWidth = 0.2480, vTop = 0.2824, vHeight = 0.6944
    const mhBtn = document.getElementById('hero-mousehole-trigger');
    const figBtn = document.getElementById('hero-prop-figure');
    const stagePropsEl = document.getElementById('hero-stage-props');

    function syncMouseholeGeometry() {
      if (!mhBtn || !figBtn || !stagePropsEl) return;
      const stageRect = stagePropsEl.getBoundingClientRect();
      const figRect = figBtn.getBoundingClientRect();
      if (!stageRect.width || !figRect.width || !figRect.height) return;

      const curPx = parseFloat(figBtn.style.getPropertyValue('--px') || '0') || 0;
      const curPy = parseFloat(figBtn.style.getPropertyValue('--py') || '0') || 0;
      const baseLeft = figRect.left - stageRect.left - curPx;
      const baseTop = figRect.top - stageRect.top - curPy;

      mhBtn.style.left = `${(baseLeft + figRect.width * 0.0101).toFixed(1)}px`;
      mhBtn.style.top = `${(baseTop + figRect.height * 0.2824).toFixed(1)}px`;
      mhBtn.style.width = `${Math.max(40, figRect.width * 0.248).toFixed(1)}px`;
      mhBtn.style.height = `${Math.max(52, figRect.height * 0.6944).toFixed(1)}px`;
    }

    if (mhBtn && figBtn) {
      let mhResizeTimer = null;
      function scheduleMouseholeResync() {
        syncMouseholeGeometry();
        if (mhResizeTimer) clearTimeout(mhResizeTimer);
        mhResizeTimer = setTimeout(() => {
          mhResizeTimer = null;
          requestAnimationFrame(() => {
            requestAnimationFrame(syncMouseholeGeometry);
          });
        }, 180);
      }

      scheduleMouseholeResync();
      const figImg = figBtn.querySelector('img');
      if (figImg && !figImg.complete) figImg.addEventListener('load', scheduleMouseholeResync);
      if ('ResizeObserver' in window) {
        new ResizeObserver(scheduleMouseholeResync).observe(figBtn);
        if (stagePropsEl) new ResizeObserver(scheduleMouseholeResync).observe(stagePropsEl);
      }
      window.addEventListener('resize', scheduleMouseholeResync, { passive: true });
      window.addEventListener('orientationchange', scheduleMouseholeResync, { passive: true });
      window.addEventListener('load', scheduleMouseholeResync);

      let peekTimer = null;
      mhBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mhBtn.classList.remove('is-peeking');
        void mhBtn.offsetWidth;
        mhBtn.classList.add('is-peeking');
        if (peekTimer) clearTimeout(peekTimer);
        peekTimer = setTimeout(() => {
          mhBtn.classList.remove('is-peeking');
          peekTimer = null;
        }, 2200);

        if (API.SFX && typeof API.SFX.play === 'function') {
          API.SFX.play('A5');
          setTimeout(() => API.SFX.play('E6'), 90);
        }
        if (typeof API.showToast === 'function') {
          API.showToast('Oak Vault Door — Key 0x04A2 · Red Team vs. Blue Team perimeter sealed');
        }
        reportStudioToy('vault', 'Inspected Arched Oak Vault Door');
      });
    }
  }

  /* ============================================================================
   * 1C. ROOM 01: ARCHIVAL INK RUBBER STAMP (#about-stamp-btn + #about-stamp-layer)
   * ============================================================================ */

  function initAboutRubberStamp() {
    const btn = document.getElementById('about-stamp-btn');
    const layer = document.getElementById('about-stamp-layer');
    if (!btn || !layer) return;

    const stampSlots = [
      { right: '6%', top: '16%' },
      { right: '20%', top: '66%' },
      { right: '8%', top: '72%' },
      { right: '26%', top: '18%' },
      { right: '14%', top: '44%' },
    ];
    let stampIdx = 0;

    btn.addEventListener('click', () => {
      const slot = stampSlots[stampIdx % stampSlots.length];
      stampIdx += 1;

      const angle = (-14 + Math.random() * 24).toFixed(1);
      const now = new Date();
      let timeStr = now.toISOString().slice(11, 19);
      try {
        timeStr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/London',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(now);
      } catch (_err) {}

      const stamp = document.createElement('div');
      stamp.className = 'archival-ink-stamp';
      stamp.style.right = slot.right;
      stamp.style.top = slot.top;
      stamp.style.setProperty('--stamp-rot', `${angle}deg`);
      stamp.innerHTML = `<strong>EXAMINED · SHA-256 · LONDON</strong><span>VERIFIED ${timeStr} GMT</span>`;
      layer.appendChild(stamp);

      // Keep cleanly capped at 5 visible stamps
      const stamps = Array.from(layer.querySelectorAll('.archival-ink-stamp'));
      while (stamps.length > 5) {
        const oldest = stamps.shift();
        if (oldest) {
          oldest.style.opacity = '0';
          setTimeout(() => oldest.remove(), 460);
        }
      }

      if (API.SFX && typeof API.SFX.play === 'function') {
        API.SFX.play(['C3', 'G3']);
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Archival dossier stamped — EXAMINED · SHA-256 · LONDON ✓');
      }
      reportStudioToy('stamp', 'Stamped Archival Dossier');
    });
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
      const msg = '> [ACCESS] Suspended Brass Padlock: Zero-trust authentication boundary verified — test every assumption.';
      if (readout) {
        if (typeof API.scrambleDecode === 'function') API.scrambleDecode(readout, msg, 420);
        else readout.textContent = msg;
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Suspended Brass Padlock // Zero-trust boundary verified ✓');
      }
    });

    // Hotspot 2: Golden Kintsugi Porcelain Cube
    const satchelBtn = document.getElementById('magritte-hotspot-satchel');
    satchelBtn?.addEventListener('click', () => {
      if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['D5', 'A5']);
      satchelBtn.classList.add('is-pulsing');
      setTimeout(() => satchelBtn.classList.remove('is-pulsing'), 650);
      const readout = document.getElementById('fracture-readout');
      if (readout) {
        readout.textContent = '> [KINTSUGI] Porcelain Cube: Fault-injected artefact repaired stronger at every golden seam.';
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Kintsugi Porcelain Cube // Fault repaired & documented ✓');
      }
    });

    // Hotspot 3: Sunlit Limestone Gallery Portal -> Darkroom Investigate Lab
    const archBtn = document.getElementById('magritte-hotspot-arch');
    archBtn?.addEventListener('click', () => {
      if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(['G5', 'B5', 'D6']);
      if (typeof API.showToast === 'function') {
        API.showToast('Stepping through limestone portal → Darkroom Investigate Lab');
      }
      if (typeof API.scrollToSelector === 'function') {
        API.scrollToSelector('#scene-investigate');
      }
    });

    // Hotspot 4: Stepped Travertine Plinth (#magritte-hotspot-chair)
    const chairBtn = document.getElementById('magritte-hotspot-chair');
    chairBtn?.addEventListener('click', () => {
      if (API.SFX && typeof API.SFX.play === 'function') {
        API.SFX.play('D3');
        setTimeout(() => API.SFX.play('A3'), 95);
      }
      chairBtn.classList.add('is-pulsing');
      setTimeout(() => chairBtn.classList.remove('is-pulsing'), 650);
      const readout = document.getElementById('fracture-readout');
      if (readout) {
        readout.textContent = '> [PLINTH] Stepped Travertine Plinth: Hardened baseline & SHA-256 chain-of-custody foundation.';
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Stepped Travertine Plinth // Hardened baseline verified — CST4552');
      }
      reportStudioToy('plinth', 'Inspected Kintsugi Travertine Plinth');
    });

    // Neighboring Porcelain Tile Spring-Recoil Ripple + Crack SVG & Pitched Ceramic Clacks (#21)
    const CRACK_PATHS = [
      'M12 6 L44 38 L36 62 L72 94 M44 38 L78 24',
      'M86 10 L54 42 L62 70 L28 92 M54 42 L20 34',
      'M8 46 L46 52 L74 20 M46 52 L66 88 L88 76',
      'M52 6 L46 44 L14 68 M46 44 L84 62 L92 88',
      'M16 18 L50 50 L84 82 M80 18 L50 50 L22 84',
      'M90 36 L56 48 L30 16 M56 48 L40 90',
      'M24 8 L38 46 L78 54 L94 34 M38 46 L16 86',
      'M74 8 L58 44 L22 52 L8 78 M58 44 L82 84',
      'M14 78 L48 54 L42 18 M48 54 L86 64 L70 92',
    ];

    function syncTileCrackSvg(tile, idx) {
      const broken = tile.dataset.broken === '1';
      const existing = tile.querySelector('.tile-crack-svg');
      if (!broken) {
        if (existing) existing.remove();
        return;
      }
      if (existing) return;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('class', 'tile-crack-svg');

      const d = CRACK_PATHS[idx % CRACK_PATHS.length];
      const pDark = document.createElementNS(ns, 'path');
      pDark.setAttribute('d', d);
      const pLight = document.createElementNS(ns, 'path');
      pLight.setAttribute('d', d);
      pLight.setAttribute('class', 'crack-highlight');
      pLight.setAttribute('transform', 'translate(0.9, 0.9)');

      svg.appendChild(pDark);
      svg.appendChild(pLight);
      tile.appendChild(svg);
    }

    const grid = document.getElementById('fracture-grid');
    if (grid) {
      const tiles = Array.from(grid.querySelectorAll('.fracture-tile'));
      tiles.forEach((tile, idx) => {
        tile.addEventListener('click', () => {
          // Run after index.html updates tile.dataset.broken
          setTimeout(() => {
            syncTileCrackSvg(tile, idx);
            if (tile.dataset.broken === '1') {
              setTimeout(() => playRoomNote('break', idx), 45);
            }
          }, 0);

          if (typeof gsap === 'undefined' || prefersReducedMotion()) return;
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

      document.getElementById('reset-fracture-btn')?.addEventListener('click', () => {
        tiles.forEach((t) => {
          t.querySelector('.tile-crack-svg')?.remove();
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

    function spawnMeteor(startX, startY, withSparkles, customAngle) {
      const angle =
        typeof customAngle === 'number'
          ? customAngle
          : Math.PI * (0.72 + Math.random() * 0.14);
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

    function spawnStarburst(cx, cy) {
      resize();
      const baseAngle = Math.random() * Math.PI * 2;
      for (let i = 0; i < 5; i++) {
        const ang = baseAngle + (Math.PI * 2 * i) / 5;
        setTimeout(() => {
          spawnMeteor(cx, cy, true, ang);
          playRoomNote('midnight', i);
        }, i * 75);
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Midnight Starburst — 5-star radial shower ✦');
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
          playRoomNote('midnight', i);
        }, i * 220);
      }
    };

    // Interactive Midnight Sky Constellation Sketcher (#scene-end + #clear-constellation-btn)
    const clearConstBtn = document.getElementById('clear-constellation-btn');
    const customStrokes = [];
    let activeStroke = null;
    let isDrawingConstellation = false;
    let suppressNextSkyClick = false;
    let dissolveStartAt = 0;

    function isInteractiveSkyTarget(target) {
      return Boolean(
        target &&
          target.closest &&
          target.closest('a, button, input, textarea, form, label, #outro-astrolabe-wrap, details, summary, #mount-evidence-stamp')
      );
    }

    function syncClearConstellationBtn() {
      if (!clearConstBtn) return;
      const hasSegment = customStrokes.some((st) => st.length >= 2);
      clearConstBtn.classList.toggle('hidden', !hasSegment || dissolveStartAt > 0);
    }

    clearConstBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!customStrokes.length) return;
      dissolveStartAt = performance.now();
      clearConstBtn.classList.add('hidden');
      if (API.SFX && typeof API.SFX.play === 'function') {
        API.SFX.play(['B5', 'G5']);
      }
      if (typeof API.showToast === 'function') {
        API.showToast('Drawn constellations dissolved into the night sky ✦');
      }
      if (!rafId && visible) rafId = requestAnimationFrame(drawFrame);
    });

    section.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (isInteractiveSkyTarget(e.target)) return;
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (dissolveStartAt > 0) {
        customStrokes.length = 0;
        dissolveStartAt = 0;
      }
      isDrawingConstellation = true;
      activeStroke = [{ x, y, size: 5.5 + Math.random() * 2.5, phase: Math.random() * Math.PI * 2 }];
      customStrokes.push(activeStroke);
    });

    section.addEventListener(
      'pointermove',
      (e) => {
        const rect = section.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        if (!e.pointerType || e.pointerType === 'mouse' || e.pointerType === 'pen') {
          skyMouseX = px;
          skyMouseY = py;
        }
        if (isDrawingConstellation && activeStroke && activeStroke.length) {
          const prev = activeStroke[activeStroke.length - 1];
          const dist = Math.hypot(px - prev.x, py - prev.y);
          if (dist >= 36) {
            activeStroke.push({
              x: px,
              y: py,
              size: 4.8 + Math.random() * 3.2,
              phase: Math.random() * Math.PI * 2,
            });
            suppressNextSkyClick = true;
            syncClearConstellationBtn();
            playRoomNote('midnight', activeStroke.length);
            if (!rafId && visible) rafId = requestAnimationFrame(drawFrame);
          }
        }
      },
      { passive: true }
    );

    function finishConstellationStroke() {
      if (!isDrawingConstellation) return;
      isDrawingConstellation = false;
      if (activeStroke && activeStroke.length < 2) {
        const idx = customStrokes.indexOf(activeStroke);
        if (idx >= 0) customStrokes.splice(idx, 1);
      } else if (activeStroke && activeStroke.length >= 2) {
        syncClearConstellationBtn();
        setTimeout(() => {
          suppressNextSkyClick = false;
        }, 120);
      }
      activeStroke = null;
    }

    window.addEventListener('pointerup', finishConstellationStroke);
    window.addEventListener('pointercancel', finishConstellationStroke);

    section.addEventListener('pointerleave', () => {
      skyMouseX = -999;
      skyMouseY = -999;
      finishConstellationStroke();
    });

    section.addEventListener('click', (e) => {
      if (suppressNextSkyClick) {
        suppressNextSkyClick = false;
        return;
      }
      if (isInteractiveSkyTarget(e.target)) {
        return;
      }
      const rect = section.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (e.shiftKey) {
        spawnStarburst(cx, cy);
        return;
      }
      spawnMeteor(cx, cy, true);
      playRoomNote('midnight', Math.floor(Math.random() * 4));
    });

    // Double-Click Midnight Sky -> 5-Star Radial Starburst (#22)
    section.addEventListener('dblclick', (e) => {
      if (isInteractiveSkyTarget(e.target)) {
        return;
      }
      const rect = section.getBoundingClientRect();
      spawnStarburst(e.clientX - rect.left, e.clientY - rect.top);
    });

    // Clickable Greenwich Brass Armillary Sphere (#outro-astrolabe-wrap)
    // Rotates +45deg impulse, emits brass meridian pulse ring, fires golden shooting stars & chime
    const astrolabeWrap = document.getElementById('outro-astrolabe-wrap');
    const astrolabeImg = document.getElementById('outro-astrolabe-img');
    if (astrolabeWrap) {
      let astrolabeDeg = 0;

      function triggerAstrolabePulse(e) {
        if (e) e.stopPropagation();
        astrolabeDeg += 45;

        astrolabeWrap.classList.add('is-shimmering');
        setTimeout(() => astrolabeWrap.classList.remove('is-shimmering'), 920);

        if (!prefersReducedMotion()) {
          if (astrolabeImg) {
            if (typeof gsap !== 'undefined') {
              gsap.to(astrolabeImg, {
                rotation: astrolabeDeg,
                duration: 0.95,
                ease: 'power3.out',
                overwrite: 'auto',
              });
            } else {
              astrolabeImg.style.transform = `rotate(${astrolabeDeg}deg)`;
            }
          }

          // Expanding brass meridian pulse ring
          const ring = document.createElement('span');
          ring.className = 'outro-meridian-pulse';
          ring.setAttribute('aria-hidden', 'true');
          astrolabeWrap.appendChild(ring);
          setTimeout(() => ring.remove(), 950);

          // Spawn 3 golden shooting stars radiating from the astrolabe's position on the sky canvas
          resize();
          const secRect = section.getBoundingClientRect();
          const astRect = astrolabeWrap.getBoundingClientRect();
          const ax = astRect.left - secRect.left + astRect.width * 0.5;
          const ay = astRect.top - secRect.top + astRect.height * 0.5;
          [0, 1, 2].forEach((i) => {
            setTimeout(() => {
              spawnMeteor(
                ax + (Math.random() - 0.5) * 32,
                ay + (Math.random() - 0.5) * 32,
                true,
                Math.PI * (0.7 + i * 0.08 + Math.random() * 0.05)
              );
            }, i * 165);
          });
        } else if (typeof fireSkyMeteorShower === 'function') {
          fireSkyMeteorShower(2);
        }

        if (API.SFX && typeof API.SFX.play === 'function') {
          ['G5', 'B5', 'D6', 'G6'].forEach((note, idx) => {
            setTimeout(() => API.SFX.play(note), idx * 90);
          });
        }
        if (typeof API.showToast === 'function') {
          API.showToast(`Greenwich Armillary aligned (${astrolabeDeg % 360}°) — meridian shower launched ✦`);
        }
        reportStudioToy('astrolabe', 'Aligned Greenwich Brass Astrolabe');
      }

      astrolabeWrap.addEventListener('click', triggerAstrolabePulse);
      astrolabeWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerAstrolabePulse(e);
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

      // User-drawn Midnight Sky Constellations (smooth dissolve on Clear)
      if (customStrokes.length) {
        let strokeFade = 1;
        if (dissolveStartAt > 0) {
          strokeFade = Math.max(0, 1 - (now - dissolveStartAt) / 420);
          if (strokeFade <= 0.01) {
            customStrokes.length = 0;
            dissolveStartAt = 0;
          }
        }
        if (strokeFade > 0.01) {
          ctx.save();
          ctx.strokeStyle = `rgba(246, 222, 154, ${(0.44 * strokeFade).toFixed(3)})`;
          ctx.lineWidth = 1.05;
          for (let s = 0; s < customStrokes.length; s++) {
            const pts = customStrokes[s];
            if (pts.length < 2) continue;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let j = 1; j < pts.length; j++) {
              ctx.lineTo(pts[j].x, pts[j].y);
            }
            ctx.stroke();
            for (let j = 0; j < pts.length; j++) {
              const p = pts[j];
              const tw = reduced ? 0.92 : 0.7 + 0.28 * Math.sin(t * 2.4 + p.phase);
              drawFourPointStar(ctx, p.x, p.y, p.size, tw * strokeFade, '255, 244, 206');
            }
          }
          ctx.restore();
        }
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
    const finePtr = isFinePointer();
    const cursorWrap = document.getElementById('custom-cursor');
    const cursorPill = document.getElementById('cursor-pill');

    if (finePtr && cursorWrap && cursorPill) {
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

    // Tag Room 04 & Room 05 Darkroom benches for subtle pointer spotlight sheen (#18) — desktop fine pointer only
    if (finePtr) {
      document
        .querySelectorAll('#darkroom-panel-carver .grid > div, #mount-file-hasher, #mount-killchain')
        .forEach((el) => el.classList.add('darkroom-bench-sheen'));
    }

    // Tactile 3D tilt on Ochre Index .idx-card & gallery .studio-plate cards + Spotlight Sheen (#18)
    if (finePtr && !prefersReducedMotion()) {
      document.addEventListener(
        'pointermove',
        (e) => {
          if (prefersReducedMotion()) return;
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

          const plate = target ? target.closest('.studio-plate') : null;
          if (plate) {
            const rect = plate.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              const mx = e.clientX - rect.left;
              const my = e.clientY - rect.top;
              plate.style.setProperty('--mx', `${mx.toFixed(1)}px`);
              plate.style.setProperty('--my', `${my.toFixed(1)}px`);
              plate.setAttribute('data-sheen', 'on');
              if (plate.id !== 'about-gear-plate') {
                const nx = mx / rect.width - 0.5;
                const ny = my / rect.height - 0.5;
                plate.setAttribute('data-plate-tilting', 'true');
                plate.style.setProperty('--plate-rx', `${(-ny * 10).toFixed(2)}deg`);
                plate.style.setProperty('--plate-ry', `${(nx * 10).toFixed(2)}deg`);
              }
            }
          }

          const bench = target ? target.closest('.darkroom-bench-sheen') : null;
          if (bench) {
            const rect = bench.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              bench.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
              bench.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
              bench.setAttribute('data-sheen', 'on');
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
          const plate = target ? target.closest('.studio-plate') : null;
          if (plate && (!e.relatedTarget || !plate.contains(e.relatedTarget))) {
            plate.removeAttribute('data-sheen');
            if (plate.id !== 'about-gear-plate') {
              plate.removeAttribute('data-plate-tilting');
              plate.style.removeProperty('--plate-rx');
              plate.style.removeProperty('--plate-ry');
            }
          }
          const bench = target ? target.closest('.darkroom-bench-sheen') : null;
          if (bench && (!e.relatedTarget || !bench.contains(e.relatedTarget))) {
            bench.removeAttribute('data-sheen');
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
      [435, 62, '#E5A93C'],
      [105, 238, '#E5A93C'],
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

          pCtx.strokeStyle = isAlert ? '#C83226' : 'rgba(245, 240, 230, 0.58)';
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

    // Minimalist tactile click ripple across interactive watch rooms (fine pointer only)
    if (finePtr && !prefersReducedMotion()) {
      document.addEventListener('pointerdown', (e) => {
        if (prefersReducedMotion()) return;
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
    let targetTilt = 0;
    let curTilt = 0;
    let tiltRafId = null;
    const topProgressEl = document.getElementById('top-scroll-progress');
    const logSection = document.getElementById('scene-log');
    const ghSection = document.getElementById('scene-github');

    function updateTopProgressBar(scrollYVal) {
      if (!topProgressEl) return;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const prog = Math.min(1, Math.max(0, (scrollYVal || 0) / docH));
      topProgressEl.style.transform = `scaleX(${prog.toFixed(4)})`;
    }

    function runScrollTiltLoop() {
      if (prefersReducedMotion()) {
        curTilt = 0;
        targetTilt = 0;
        document.body.classList.remove('is-scroll-tilting');
        logSection?.style.removeProperty('--scroll-tilt');
        ghSection?.style.removeProperty('--scroll-tilt');
        tiltRafId = null;
        return;
      }
      curTilt += (targetTilt - curTilt) * 0.18;
      targetTilt *= 0.82;
      if (Math.abs(curTilt) < 0.035 && Math.abs(targetTilt) < 0.035) {
        curTilt = 0;
        targetTilt = 0;
        document.body.classList.remove('is-scroll-tilting');
        logSection?.style.removeProperty('--scroll-tilt');
        ghSection?.style.removeProperty('--scroll-tilt');
        tiltRafId = null;
        return;
      }
      document.body.classList.add('is-scroll-tilting');
      const deg = `${curTilt.toFixed(3)}deg`;
      if (logSection) logSection.style.setProperty('--scroll-tilt', deg);
      if (ghSection) ghSection.style.setProperty('--scroll-tilt', deg);
      tiltRafId = requestAnimationFrame(runScrollTiltLoop);
    }

    function nudgeScrollTilt(signedVelocity) {
      if (prefersReducedMotion()) return;
      const clamped = Math.max(-1.2, Math.min(1.2, signedVelocity * 0.045));
      if (Math.abs(clamped) < 0.04) return;
      targetTilt = clamped;
      if (!tiltRafId) tiltRafId = requestAnimationFrame(runScrollTiltLoop);
    }

    if (typeof Lenis !== 'undefined' && !prefersReducedMotion()) {
      try {
        const lenis = new Lenis({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        if (typeof API.setLenis === 'function') API.setLenis(lenis);

        lenis.on('scroll', (e) => {
          const rawVel = (e && e.velocity) || 0;
          lenisVel = Math.min(0.55, Math.abs(rawVel) * 0.018);
          nudgeScrollTilt(rawVel);
          updateTopProgressBar(window.scrollY || 0);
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
    const readViewEl = document.getElementById('read-view');
    let currentSceneId = 'scene-hero';
    let currentSceneCrumb = 'The Atelier';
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

    let crumbRafId = null;
    let lastCrumbTarget = '';
    const CRUMB_GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#./·';

    function setCrumbScrambled(nextText) {
      if (!crumbEl || nextText === lastCrumbTarget) return;
      lastCrumbTarget = nextText;
      if (crumbRafId) {
        cancelAnimationFrame(crumbRafId);
        crumbRafId = null;
      }
      if (prefersReducedMotion()) {
        crumbEl.textContent = nextText;
        return;
      }
      const start = performance.now();
      const dur = 280;
      const len = nextText.length;

      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const locked = Math.floor(p * len);
        let out = '';
        for (let i = 0; i < len; i++) {
          const ch = nextText[i];
          if (i < locked || ch === ' ') {
            out += ch;
          } else {
            out += CRUMB_GLYPHS[(Math.floor(now * 0.04) + i * 7) % CRUMB_GLYPHS.length];
          }
        }
        crumbEl.textContent = out;
        if (p < 1) {
          crumbRafId = requestAnimationFrame(step);
        } else {
          crumbEl.textContent = nextText;
          crumbRafId = null;
        }
      }
      crumbRafId = requestAnimationFrame(step);
    }

    function updateAdaptiveHud() {
      const mode = typeof API.getMode === 'function' ? API.getMode() : 'watch';
      document.body.setAttribute('data-mode', mode);
      const sy = window.scrollY || 0;
      document.body.classList.toggle('scrolled-past-hero', sy > 140);
      updateTopProgressBar(sy);

      const signedDelta = sy - lastDotScrollY;
      const delta = Math.abs(signedDelta);
      lastDotScrollY = sy;
      dotVel = Math.min(0.5, Math.max(lenisVel, dotVel * 0.84, delta * 0.008));
      lenisVel *= 0.85;
      if (delta > 3) nudgeScrollTilt(signedDelta * 0.35);

      if (mode === 'read') {
        const isPaperRead = Boolean(readViewEl && readViewEl.classList.contains('read-paper-mode'));
        document.body.setAttribute('data-hud', isPaperRead ? 'light' : 'dark');
        if (crumbEl) {
          setCrumbScrambled('source .md');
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
        document.getElementById('outro-dot-target')?.classList.toggle('is-docked', isEnd);

        const crumb = active.getAttribute('data-crumb') || 'BENJAMIN.md';
        currentSceneCrumb = crumb;
        if (crumbEl) {
          if (isHero) {
            crumbEl.classList.remove('is-visible');
            lastCrumbTarget = '';
          } else {
            setCrumbScrambled(crumb);
            crumbEl.classList.add('is-visible');
          }
        }
        currentSceneId = active.id;
        document.body.setAttribute('data-active-scene', active.id);

        // Sync whisper-quiet left architectural room rail (#room-rail)
        if (railDots.length) {
          const mappedId =
            active.id === 'scene-log'
              ? 'scene-github'
              : active.id === 'scene-pan'
                ? 'scene-about'
                : active.id;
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

    if (readViewEl && 'MutationObserver' in window) {
      new MutationObserver(updateAdaptiveHud).observe(readViewEl, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    window.addEventListener('benjamin:motion', () => {
      if (prefersReducedMotion()) {
        document.body.classList.remove('is-scroll-tilting');
        logSection?.style.removeProperty('--scroll-tilt');
        ghSection?.style.removeProperty('--scroll-tilt');
        document.querySelectorAll('#manifesto-scrub .scrub-word').forEach((w) => {
          w.style.opacity = '1';
        });
        document.querySelectorAll('.editorial-underline').forEach((el) => {
          el.style.setProperty('--ul-draw', '1');
        });
        document.querySelectorAll('.lit-strike').forEach((el) => {
          el.style.setProperty('--strike-draw', '1');
        });
        document.querySelectorAll('.ledger-highlight').forEach((el) => {
          el.classList.add('is-highlighted');
        });
        const marginRule = document.querySelector('.ledger-margin-draw');
        if (marginRule) marginRule.style.transform = 'scaleY(1)';
      }
      updateAdaptiveHud();
    });

    window.addEventListener('scroll', updateAdaptiveHud, { passive: true });
    let lastStRefreshW = window.innerWidth;
    let stRefreshTimer = null;
    function scheduleScrollTriggerWidthRefresh() {
      updateAdaptiveHud();
      const curW = window.innerWidth;
      if (Math.abs(curW - lastStRefreshW) < 24) return;
      lastStRefreshW = curW;
      if (stRefreshTimer) clearTimeout(stRefreshTimer);
      stRefreshTimer = setTimeout(() => {
        stRefreshTimer = null;
        requestAnimationFrame(() => {
          try {
            if (typeof ScrollTrigger !== 'undefined' && typeof ScrollTrigger.refresh === 'function') {
              ScrollTrigger.refresh();
            }
          } catch (_err) {}
          updateAdaptiveHud();
        });
      }, 220);
    }
    window.addEventListener('resize', scheduleScrollTriggerWidthRefresh, { passive: true });
    window.addEventListener('orientationchange', () => {
      lastStRefreshW = -1;
      scheduleScrollTriggerWidthRefresh();
    }, { passive: true });
    window.addEventListener('benjamin:mode', updateAdaptiveHud);
    window.addEventListener('benjamin:index', updateAdaptiveHud);
    updateAdaptiveHud();

    // Wire Room 06 Drafts Strip kept-chip clicks (works even in reduced motion!)
    const keptExhibitKeys = ['aff', 'osint', 'pcap'];
    document.querySelectorAll('#work-drafts-strip .work-kept-chip').forEach((chip, idx) => {
      chip.addEventListener('click', () => {
        const key = keptExhibitKeys[idx];
        const tab = key ? document.querySelector(`.exhibit-tab[data-exhibit="${key}"]`) : null;
        if (tab) tab.click();
      });
    });

    // GSAP Choreography (always immediateRender: false on scroll reveals so ZERO elements stick at opacity 0!)
    if (typeof gsap === 'undefined' || prefersReducedMotion()) {
      document.querySelectorAll('#manifesto-scrub .scrub-word').forEach((w) => {
        w.style.opacity = '1';
      });
      document.querySelectorAll('.editorial-underline').forEach((el) => {
        el.style.setProperty('--ul-draw', '1');
      });
      document.querySelectorAll('.lit-strike').forEach((el) => {
        el.style.setProperty('--strike-draw', '1');
      });
      document.querySelectorAll('.ledger-highlight').forEach((el) => {
        el.classList.add('is-highlighted');
      });
      const marginRule = document.querySelector('.ledger-margin-draw');
      if (marginRule) marginRule.style.transform = 'scaleY(1)';
      return;
    }

    // 1. Protagonist Signal Vermilion Dot Parabolic Leap (#hero-signal-dot)
    function playProtagonistDotLeap(delaySec) {
      const dot = document.getElementById('hero-signal-dot');
      if (!dot || prefersReducedMotion() || typeof gsap === 'undefined') return;
      const fig = document.getElementById('hero-prop-figure');
      let startDx = 12;
      let startDy = 190;
      if (fig) {
        const dotR = dot.getBoundingClientRect();
        const figR = fig.getBoundingClientRect();
        if (dotR.width > 0 && figR.width > 0) {
          // Aim near the Red Fox's glowing brass magnifying glass on hero-fox-vault.png
          const originX = figR.left + figR.width * 0.58;
          const originY = figR.top + figR.height * 0.44;
          startDx = Math.max(-240, Math.min(240, originX - (dotR.left + dotR.width * 0.5)));
          startDy = Math.max(70, Math.min(340, originY - (dotR.top + dotR.height * 0.5)));
        }
      }
      gsap.killTweensOf(dot);
      const tl = gsap.timeline({ delay: delaySec || 0 });
      tl.fromTo(
        dot,
        { x: startDx, y: startDy, scaleX: 1.25, scaleY: 0.72, opacity: 0 },
        {
          x: startDx * 0.45,
          y: -34,
          scaleX: 0.84,
          scaleY: 1.24,
          opacity: 1,
          duration: 0.36,
          ease: 'power2.out',
        }
      )
        .to(dot, {
          x: 0,
          y: 4,
          scaleX: 1.2,
          scaleY: 0.82,
          duration: 0.24,
          ease: 'power2.in',
        })
        .to(dot, {
          y: -16,
          scaleX: 0.92,
          scaleY: 1.12,
          duration: 0.18,
          ease: 'power2.out',
        })
        .to(dot, {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.34,
          ease: 'bounce.out',
          clearProps: 'opacity,transform',
        });
    }

    // 1B. Choreographed Hero Entrance (~1.0s crisp editorial sequence)
    const heroIntro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    heroIntro
      .from('.hero-letter, .hero-md', {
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

    playProtagonistDotLeap(0.24);

    // Brand Replay Event (dispatched by clicking #brand-pill)
    window.addEventListener('benjamin:replay-hero', () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '.hero-letter, .hero-md',
        { y: 18, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.024,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        }
      );
      playProtagonistDotLeap(0.08);
    });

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

      // 4B. Room 01 Literalized Typography (.lit-hold, .lit-break, .lit-hashes, .lit-strike)
      const litHold = document.querySelector('#scene-about .lit-hold');
      const litBreak = document.querySelector('#scene-about .lit-break');
      const litHashes = document.querySelector('#scene-about .lit-hashes');
      const litStrikes = document.querySelectorAll('#scene-about .lit-strike');

      if (aboutRoom) {
        let hashesDecoded = false;
        ScrollTrigger.create({
          trigger: '#manifesto-scrub',
          start: 'top 62%',
          once: true,
          onEnter: () => {
            litHold?.classList.add('is-lit');
            setTimeout(() => litBreak?.classList.add('is-lit'), 160);
            setTimeout(() => {
              litHashes?.classList.add('is-lit');
              if (!hashesDecoded && litHashes && typeof API.scrambleDecode === 'function') {
                hashesDecoded = true;
                API.scrambleDecode(litHashes, 'hashes', 360);
              }
            }, 320);
          },
        });
      }

      if (litStrikes.length) {
        gsap.to(litStrikes, {
          '--strike-draw': 1,
          duration: 0.65,
          stagger: 0.22,
          ease: 'expo.out',
          immediateRender: false,
          scrollTrigger: {
            trigger: litStrikes[0],
            start: 'top 86%',
            once: true,
          },
        });
      }

      // 4C. Room 01B: Horizontal Workbench Camera Pan (#scene-pan) — Desktop Pin Only (>=1024px)
      const panRoom = document.getElementById('scene-pan');
      const panViewport = document.getElementById('pan-track-viewport');
      const panTrack = document.getElementById('pan-track');
      if (panRoom && panViewport && panTrack) {
        const panMM = gsap.matchMedia();
        panMM.add('(min-width: 1024px)', () => {
          const getDistance = () => Math.max(0, panTrack.scrollWidth - panViewport.clientWidth);
          const tween = gsap.to(panTrack, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: panRoom,
              start: 'top top',
              end: () => `+=${Math.max(520, getDistance() + 180)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.85,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
          return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
            gsap.set(panTrack, { clearProps: 'transform' });
          };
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

      // 6B. Room 03 Literalized "rule." Crooked Tilt + Falling Plaster Crumbs
      const litRuleWrap = document.querySelector('#scene-break .lit-rule-wrap');
      if (litRuleWrap) {
        ScrollTrigger.create({
          trigger: litRuleWrap,
          start: 'top 82%',
          once: true,
          onEnter: () => litRuleWrap.classList.add('is-tilted'),
        });
      }

      // 6C. Room 06 Archival "12 Rough Drafts -> 3 Shipped Exhibits" Tumble
      const draftsStrip = document.getElementById('work-drafts-strip');
      if (draftsStrip) {
        const draftChips = draftsStrip.querySelectorAll('.work-draft-chip');
        const keptChips = draftsStrip.querySelectorAll('.work-kept-chip');
        ScrollTrigger.create({
          trigger: draftsStrip,
          start: 'top 86%',
          once: true,
          onEnter: () => {
            if (draftChips.length) {
              gsap.to(draftChips, {
                y: (i) => 5 + (i % 3) * 2.5,
                rotation: (i) => (i % 2 === 0 ? -1 : 1) * (8 + (i % 4) * 3.5),
                opacity: 0.32,
                duration: 0.72,
                stagger: 0.035,
                ease: 'expo.out',
              });
            }
            if (keptChips.length) {
              gsap.to(keptChips, {
                y: -3,
                duration: 0.56,
                stagger: 0.07,
                delay: 0.22,
                ease: 'back.out(2)',
              });
            }
          },
        });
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

      // 7B. Room 08 Ruled Ledger Blush-Pink Chisel-Tip Highlighter Sweeps
      document.querySelectorAll('#scene-log .ledger-highlight').forEach((hl, idx) => {
        ScrollTrigger.create({
          trigger: hl,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            setTimeout(() => hl.classList.add('is-highlighted'), idx * 80);
          },
        });
      });

      const ledgerRows = document.querySelectorAll('#scene-log .divide-y > details, #scene-log .divide-y > div');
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

      const astrolabeWrap = document.getElementById('outro-astrolabe-wrap');
      if (outroRoom && astrolabeWrap) {
        gsap.fromTo(
          astrolabeWrap,
          { y: 26 },
          {
            y: -18,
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
      return 'MD · plain .md';
    }
    const scenes = document.querySelectorAll('.scene-section');
    const threshold = window.innerHeight * 0.35;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (scenes[i].getBoundingClientRect().top <= threshold) {
        const num = scenes[i].getAttribute('data-chapter-num') || '00';
        const crumb = scenes[i].getAttribute('data-crumb') || 'The Atelier';
        return `${num} · ${crumb}`;
      }
    }
    return '00 · The Atelier';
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
  let tourSpeed = 1; // 1 = 58px/s, 1.5 = 92px/s

  function stopAutoTour(opts) {
    if (!tourActive) return;
    tourActive = false;
    if (tourRafId) {
      cancelAnimationFrame(tourRafId);
      tourRafId = null;
    }
    const cue = document.getElementById('scroll-cue');
    const btn = document.getElementById('auto-tour-btn');
    const topWatchBtn = document.getElementById('top-watch-btn');
    document.body.classList.remove('tour-active');
    cue?.classList.remove('is-touring');
    if (btn) {
      btn.textContent = '▶ tour';
      btn.setAttribute('aria-pressed', 'false');
    }
    if (topWatchBtn) {
      topWatchBtn.textContent = 'tour';
      topWatchBtn.classList.remove('is-watching');
      topWatchBtn.setAttribute('aria-pressed', 'false');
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
      stopAutoTour({ toast: 'Atelier tour complete — Thames Midnight Observatory ✦' });
      if (typeof fireSkyMeteorShower === 'function') fireSkyMeteorShower(3);
      return;
    }

    // Gentle 58px/s (1x) or 92px/s (1.5x) cruise with floating-point accumulation (zero sub-pixel stall!)
    const ease = remaining < 320 ? Math.max(0.22, remaining / 320) : 1;
    const basePxPerSec = tourSpeed === 1.5 ? 92 : 58;
    const stepPx = (basePxPerSec * ease * dt) / 1000;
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
    const topWatchBtn = document.getElementById('top-watch-btn');
    document.body.classList.add('tour-active');
    cue?.classList.add('is-touring');
    if (btn) {
      btn.textContent = '■ pause tour';
      btn.setAttribute('aria-pressed', 'true');
    }
    if (topWatchBtn) {
      topWatchBtn.textContent = 'scroll';
      topWatchBtn.classList.add('is-watching');
      topWatchBtn.setAttribute('aria-pressed', 'true');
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
    const cue = document.getElementById('scroll-cue');
    const btn = document.getElementById('auto-tour-btn');
    const topWatchBtn = document.getElementById('top-watch-btn');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAutoTour();
    });
    topWatchBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAutoTour();
    });

    // Auto-Tour Inline Speed Toggle (1x / 1.5x) (#25)
    if (cue && btn && !document.getElementById('auto-tour-speed-btn')) {
      const speedBtn = document.createElement('button');
      speedBtn.id = 'auto-tour-speed-btn';
      speedBtn.type = 'button';
      speedBtn.className = 'auto-tour-speed-btn';
      speedBtn.textContent = '1×';
      speedBtn.setAttribute('title', 'Switch Cinema Auto-Tour speed (1× / 1.5×)');
      speedBtn.setAttribute('aria-label', 'Auto-tour speed 1x, click to toggle 1.5x');
      speedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        tourSpeed = tourSpeed === 1 ? 1.5 : 1;
        const fast = tourSpeed === 1.5;
        speedBtn.textContent = fast ? '1.5×' : '1×';
        speedBtn.classList.toggle('is-fast', fast);
        speedBtn.setAttribute('aria-label', `Auto-tour speed ${fast ? '1.5x' : '1x'}`);
        if (API.SFX && typeof API.SFX.play === 'function') API.SFX.play(fast ? 'A5' : 'E5');
        if (typeof API.showToast === 'function') {
          API.showToast(`Cinema tour speed: ${fast ? '1.5× (92 px/s)' : '1× (58 px/s)'}`);
        }
      });
      cue.appendChild(speedBtn);
    }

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
   * 7C. ROOM 02 BUILD PACKET PULSE, DARKROOM SOUNDSCAPE, KONAMI & TOASTS
   * ============================================================================ */

  function initRoomMicroInteractions() {
    // Room 02 Build Layer Vertical Data-Packet Cascade Pulse (#19)
    const slabStack = document.getElementById('iso-slab-stack');
    if (slabStack) {
      let conduit = slabStack.querySelector('.iso-packet-conduit');
      if (!conduit) {
        conduit = document.createElement('div');
        conduit.className = 'iso-packet-conduit';
        conduit.setAttribute('aria-hidden', 'true');
        slabStack.appendChild(conduit);
      }
      const slabs = Array.from(slabStack.querySelectorAll('.build-layer'));
      slabs.forEach((slab) => {
        slab.addEventListener('click', () => {
          if (prefersReducedMotion()) return;
          const dot = document.createElement('span');
          dot.className = 'iso-packet-dot';
          conduit.appendChild(dot);
          setTimeout(() => dot.remove(), 660);

          slabs.forEach((s, idx) => {
            setTimeout(() => {
              s.classList.remove('is-packet-pulsing');
              void s.offsetWidth;
              s.classList.add('is-packet-pulsing');
              setTimeout(() => s.classList.remove('is-packet-pulsing'), 500);
            }, idx * 115);
          });
        });
      });
    }

    // Room 04 & 05 Darkroom Muted Lower-Octave Soundscape (#12)
    let darkroomStep = 0;
    document.querySelectorAll('.darkroom-tab').forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        setTimeout(() => playRoomNote('darkroom', idx), 35);
      });
    });

    const killchainMount = document.getElementById('mount-killchain');
    killchainMount?.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('button')) {
        setTimeout(() => playRoomNote('darkroom', darkroomStep++), 30);
      }
    });
  }

  // Interactive Click-to-Dismiss Toasts & Max-2 Smart Cap (#26)
  function initToastDismissAndCap() {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;

    function dismissToastEl(el) {
      if (!el || el.dataset.dismissing === '1') return;
      el.dataset.dismissing = '1';
      el.style.transition = 'opacity 0.16s ease, transform 0.16s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px) scale(0.96)';
      setTimeout(() => el.remove(), 175);
    }

    stack.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || target === stack) return;
      let node = target;
      while (node && node.parentElement !== stack) {
        node = node.parentElement;
      }
      if (!node || node.id === 'keys-legend-toast') return;
      dismissToastEl(node);
    });

    function enforceCap() {
      const regular = Array.from(stack.children).filter(
        (c) => c.id !== 'keys-legend-toast' && c.dataset.dismissing !== '1'
      );
      regular.forEach((c) => {
        if (!c.getAttribute('title')) c.setAttribute('title', 'Click to dismiss');
      });
      while (regular.length > 2) {
        const oldest = regular.shift();
        if (oldest) oldest.remove();
      }
    }

    if ('MutationObserver' in window) {
      new MutationObserver(enforceCap).observe(stack, { childList: true });
    }
    enforceCap();
  }

  // Konami Code Studio Confetti + Meteor Burst Celebration (#11)
  function launchKonamiCelebration() {
    try {
      // Triumphant pentatonic chord fanfare
      if (API.SFX && typeof API.SFX.play === 'function') {
        ['C5', 'E5', 'G5', 'B5', 'C6'].forEach((n, i) => {
          setTimeout(() => API.SFX.play(n), i * 85);
        });
        setTimeout(() => API.SFX.play(['C5', 'G5', 'C6', 'E6']), 480);
      }

      if (typeof API.showToast === 'function') {
        API.showToast('Konami Code unlocked — Studio Confetti & Clue recorded ✦');
      }
      if (typeof API.reportClue === 'function') {
        API.reportClue('konami', 'Unlocked Konami Easter Egg');
      }
      updateReactiveFavicon();

      if (prefersReducedMotion()) return;

      document.getElementById('konami-confetti-canvas')?.remove();
      const canvas = document.createElement('canvas');
      canvas.id = 'konami-confetti-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        canvas.remove();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palette = ['#E5A93C', '#C83226', '#F5F0E6', '#DDD3C2', '#0E3A2F', '#A63D2B'];
      const particles = [];
      for (let i = 0; i < 84; i++) {
        const fromLeft = i % 2 === 0;
        const angle = fromLeft
          ? -Math.PI * (0.18 + Math.random() * 0.28)
          : -Math.PI * (0.54 + Math.random() * 0.28);
        const speed = 7 + Math.random() * 11;
        particles.push({
          x: fromLeft ? w * 0.14 : w * 0.86,
          y: h * 0.72,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.5,
          w: 5 + Math.random() * 6,
          h: 3 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          color: palette[i % palette.length],
          star: i % 6 === 0,
        });
      }

      const burstMeteors = [];
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (0.68 + Math.random() * 0.18);
        const sp = 11 + Math.random() * 5;
        burstMeteors.push({
          x: w * (0.2 + Math.random() * 0.7),
          y: h * (0.04 + Math.random() * 0.24),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          delay: i * 90,
          life: 0,
          maxLife: 36,
        });
      }

      const start = performance.now();
      const duration = 3100;

      function tick(now) {
        const elapsed = now - start;
        if (elapsed >= duration) {
          canvas.remove();
          return;
        }
        requestAnimationFrame(tick);
        ctx.clearRect(0, 0, w, h);

        const globalFade = elapsed > duration - 700 ? Math.max(0, (duration - elapsed) / 700) : 1;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.988;
          p.vy = p.vy * 0.99 + 0.22;
          p.rot += p.vrot;

          if (p.star) {
            drawFourPointStar(ctx, p.x, p.y, p.w * 0.75, globalFade * 0.92, '246, 222, 154');
          } else {
            ctx.save();
            ctx.globalAlpha = globalFade * 0.92;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
            ctx.restore();
          }
        }

        for (let i = 0; i < burstMeteors.length; i++) {
          const m = burstMeteors[i];
          if (elapsed < m.delay || m.life >= m.maxLife) continue;
          m.x += m.vx;
          m.y += m.vy;
          m.life += 1;
          const a = Math.sin((m.life / m.maxLife) * Math.PI) * 0.9 * globalFade;
          const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 8, m.y - m.vy * 8);
          g.addColorStop(0, `rgba(255, 245, 206, ${a.toFixed(2)})`);
          g.addColorStop(0.5, `rgba(252, 65, 9, ${(a * 0.5).toFixed(2)})`);
          g.addColorStop(1, 'rgba(246, 222, 154, 0)');
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 8, m.y - m.vy * 8);
          ctx.stroke();
          drawFourPointStar(ctx, m.x, m.y, 6, a, '255, 248, 220');
        }
      }

      requestAnimationFrame(tick);
    } catch (_err) {}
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
    if (hasVisibleModalChild('case-study-modal-root')) return true;
    if (hasVisibleModalChild('shortcuts-modal-root')) return true;
    if (hasVisibleModalChild('spotlight-modal-root')) return true;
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
    const KONAMI_SEQ = [
      'arrowup', 'arrowup',
      'arrowdown', 'arrowdown',
      'arrowleft', 'arrowright',
      'arrowleft', 'arrowright',
      'b', 'a',
    ];
    let konamiIdx = 0;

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

      // Konami Code sequence detector (#11)
      if (lower === KONAMI_SEQ[konamiIdx]) {
        konamiIdx += 1;
        if (konamiIdx === KONAMI_SEQ.length) {
          konamiIdx = 0;
          e.preventDefault();
          launchKonamiCelebration();
          return;
        }
      } else {
        konamiIdx = lower === KONAMI_SEQ[0] ? 1 : 0;
      }

      // Ochre Index Keyboard Arrow Navigation (#24)
      if (typeof API.isIndexOpen === 'function' && API.isIndexOpen()) {
        if (lower === 'i') {
          e.preventDefault();
          if (typeof API.toggleIndex === 'function') API.toggleIndex();
          return;
        }
        const navKeys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
        if (navKeys.includes(key)) {
          const overlay = document.getElementById('index-overlay');
          const cards = overlay ? Array.from(overlay.querySelectorAll('.idx-card')) : [];
          if (cards.length) {
            e.preventDefault();
            const cols = window.innerWidth >= 1024 ? 6 : window.innerWidth >= 640 ? 3 : 2;
            const curIdx = cards.indexOf(document.activeElement);
            let nextIdx = 0;
            if (curIdx === -1) {
              nextIdx = key === 'ArrowLeft' || key === 'ArrowUp' || key === 'End' ? cards.length - 1 : 0;
            } else if (key === 'ArrowRight') {
              nextIdx = (curIdx + 1) % cards.length;
            } else if (key === 'ArrowLeft') {
              nextIdx = (curIdx - 1 + cards.length) % cards.length;
            } else if (key === 'ArrowDown') {
              nextIdx = curIdx + cols < cards.length ? curIdx + cols : curIdx % cols;
            } else if (key === 'ArrowUp') {
              nextIdx =
                curIdx - cols >= 0
                  ? curIdx - cols
                  : Math.min(cards.length - 1, curIdx + cols * Math.floor((cards.length - 1 - curIdx) / cols));
            } else if (key === 'Home') {
              nextIdx = 0;
            } else if (key === 'End') {
              nextIdx = cards.length - 1;
            }
            const nextCard = cards[nextIdx];
            if (nextCard) {
              nextCard.focus();
              nextCard.scrollIntoView({ block: 'nearest' });
              playRoomNote('hero', nextIdx);
            }
          }
        }
        return;
      }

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

      if (lower === 'x') {
        e.preventDefault();
        toggleXrayMode();
        return;
      }

      if (lower === 'l') {
        e.preventDefault();
        if (typeof API.cycleLighting === 'function') {
          API.cycleLighting();
        }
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
        if (typeof API.openShortcuts === 'function') {
          API.openShortcuts();
        } else {
          showKeysLegendToast();
        }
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
            '<span class="text-blush">I</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Open / close Charcoal Archival Index (Arrows navigate)',
            '<span class="text-blush">M</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Atelier / Plain .md view',
            '<span class="text-blush">P</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Atelier Auto-Tour (1× / 1.5×)',
            '<span class="text-blush">X</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Forensic X-Ray Inspector &amp; telemetry HUD',
            '<span class="text-blush">D</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Open Recruiter Executive Folio Dossier',
            '<span class="text-blush">J / K</span> &nbsp;&nbsp;— Step to next / previous room (0–9 jumps direct)',
            '<span class="text-blush">⌘K / ^K</span> — Open / close Forensic Recon Shell',
            '<span class="text-blush">?</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Open Keyboard Shortcuts Cheat-Sheet modal',
          ].join('<br/>')
        );
      },
    });

    API.registerShellCommand('chase', {
      usage: 'chase',
      description: 'Jump to Atelier stage & launch Fox & Vault Red/Blue sprint',
      handler(_args, ctx) {
        ctx.printLine('<span class="text-phosphor">[STAGE]</span> Cueing Fox &amp; Vault forensic sprint...');
        ctx.closeShell();
        if (typeof API.scrollToSelector === 'function') API.scrollToSelector('#scene-hero');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('benjamin:chase', { detail: { source: 'shell' } }));
        }, 380);
      },
    });

    API.registerShellCommand('lamp', {
      usage: 'lamp',
      description: 'Jump to Atelier stage & cycle Fresnel laboratory spotlight (OFF/WARM/DRAMATIC)',
      handler(_args, ctx) {
        ctx.printLine('<span class="text-blush">[LIGHTING]</span> Cycling Fresnel laboratory spotlight dimmer...');
        ctx.closeShell();
        if (typeof API.scrollToSelector === 'function') API.scrollToSelector('#scene-hero');
        setTimeout(() => {
          document.getElementById('hero-prop-lamp')?.click();
        }, 380);
      },
    });

    API.registerShellCommand('tour', {
      usage: 'tour',
      description: 'Toggle smooth Atelier Auto-Tour through all 9 architectural rooms',
      handler(_args, ctx) {
        ctx.closeShell();
        setTimeout(() => toggleAutoTour(), 140);
        ctx.printLine('<span class="text-phosphor">[TOUR]</span> Toggled Atelier Auto-Tour.');
      },
    });

    API.registerShellCommand('stars', {
      usage: 'stars',
      description: 'Jump to Thames Midnight Observatory & fire a 5-star meteor shower',
      handler(_args, ctx) {
        ctx.printLine('<span class="text-phosphor">[OBSERVATORY]</span> Launching 5-star golden meteor shower over Greenwich...');
        ctx.closeShell();
        if (typeof API.scrollToSelector === 'function') API.scrollToSelector('#scene-end');
        setTimeout(() => {
          if (typeof fireSkyMeteorShower === 'function') fireSkyMeteorShower(5);
        }, 550);
      },
    });
  }

  /* ============================================================================
   * 8B. PHASE 11: STAGE GRAPHIC TRANSITION VEIL & OCHRE INDEX ACTIVE CARD DOT
   * ============================================================================ */

  function initTheatricalFilmChrome() {
    // 1. Full-Screen Expanding Signal Vermilion Dot Wipe (#stage-transition-veil)
    const veil = document.getElementById('stage-transition-veil');
    let lastWipeX = '50%';
    let lastWipeY = '50%';
    let lastWipeAt = 0;
    let isWiping = false;
    let wipeEndTimer = null;
    let wipeWatchdogTimer = null;

    function resetStageVeil() {
      if (wipeEndTimer) {
        clearTimeout(wipeEndTimer);
        wipeEndTimer = null;
      }
      if (wipeWatchdogTimer) {
        clearTimeout(wipeWatchdogTimer);
        wipeWatchdogTimer = null;
      }
      isWiping = false;
      if (veil) {
        veil.classList.remove('is-wiping');
        veil.style.opacity = '';
        veil.style.pointerEvents = 'none';
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && isWiping) resetStageVeil();
    });
    window.addEventListener('pageshow', resetStageVeil);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isWiping) resetStageVeil();
    });

    document.addEventListener(
      'pointerdown',
      (e) => {
        if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
          lastWipeX = `${Math.round(e.clientX)}px`;
          lastWipeY = `${Math.round(e.clientY)}px`;
          lastWipeAt = performance.now();
        }
      },
      { passive: true }
    );

    if (veil && typeof API.scrollToSelector === 'function' && !API._stageWipeWrapped) {
      const origScrollTo = API.scrollToSelector;
      API._stageWipeWrapped = true;
      API.scrollToSelector = function (targetOrSel, opts) {
        try {
          const skipWipe =
            prefersReducedMotion() ||
            isWiping ||
            (opts && opts.noWipe) ||
            (typeof API.getMode === 'function' && API.getMode() === 'read');

          const targetEl =
            typeof targetOrSel === 'string'
              ? document.querySelector(targetOrSel)
              : targetOrSel;

          if (skipWipe || !targetEl) {
            return origScrollTo(targetOrSel, opts);
          }

          const dist = Math.abs(targetEl.getBoundingClientRect().top);
          if (dist < 80) {
            return origScrollTo(targetOrSel, opts);
          }

          isWiping = true;
          const freshClick = performance.now() - lastWipeAt < 900;
          veil.style.setProperty('--wipe-x', freshClick ? lastWipeX : '50%');
          veil.style.setProperty('--wipe-y', freshClick ? lastWipeY : '50%');
          veil.classList.remove('is-wiping');
          void veil.offsetWidth;
          veil.classList.add('is-wiping');

          setTimeout(() => {
            try {
              origScrollTo(targetOrSel, opts);
            } catch (_err) {}
          }, 185);

          if (wipeEndTimer) clearTimeout(wipeEndTimer);
          wipeEndTimer = setTimeout(resetStageVeil, 470);

          // Hard 1200ms failsafe watchdog so rapid clicks can never trap the transition veil
          if (wipeWatchdogTimer) clearTimeout(wipeWatchdogTimer);
          wipeWatchdogTimer = setTimeout(resetStageVeil, 1200);
          return;
        } catch (_err) {
          resetStageVeil();
          return origScrollTo(targetOrSel, opts);
        }
      };
    }

    // 2. Active Room Signal Dot Perched Atop Active Card Inside Ochre Index (#index-active-dot)
    const activeDot = document.getElementById('index-active-dot');
    const overlay = document.getElementById('index-overlay');

    function positionIndexActiveDot() {
      if (!activeDot || !overlay) return;
      const cards = Array.from(overlay.querySelectorAll('.idx-card[data-scene-id]'));
      if (!cards.length) return;

      const rawId = document.body.getAttribute('data-active-scene') || 'scene-hero';
      const mappedId = rawId === 'scene-pan' ? 'scene-about' : rawId;
      const targetSel = `#${mappedId}`;

      let matched = cards.find((c) => c.getAttribute('data-scene-id') === targetSel) || cards[0];
      cards.forEach((c) => c.classList.toggle('is-current-room', c === matched));

      if (!matched) return;
      const x = Math.round(matched.offsetLeft + matched.offsetWidth * 0.5 - 6);
      const y = Math.round(matched.offsetTop - 7);
      activeDot.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1)`;
      activeDot.classList.add('is-positioned');
    }

    window.addEventListener('benjamin:index', (e) => {
      if (e && e.detail && e.detail.open) {
        requestAnimationFrame(() => {
          positionIndexActiveDot();
          setTimeout(positionIndexActiveDot, 120);
        });
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (typeof API.isIndexOpen === 'function' && API.isIndexOpen()) {
          positionIndexActiveDot();
        }
      },
      { passive: true }
    );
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
    initHeroGalleryProps();
    initAboutRubberStamp();
    initMechanicalCipherDial();
    initMagritteBreakRoom();
    initOutroMidnightSky();
    initCursorAndRipple();
    initScrollAndChoreography();
    initAutoTour();
    initTheatricalFilmChrome();
    initRoomMicroInteractions();
    initToastDismissAndCap();
    initKeyboardShortcuts();
    updateReactiveFavicon();

    window.addEventListener('benjamin:clue', updateReactiveFavicon);
  }

  registerShellCommands();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.addEventListener('benjamin:ready', () => {
    boot();
    updateReactiveFavicon();
    if (typeof API.refreshScroll === 'function') API.refreshScroll();
  });
})();
