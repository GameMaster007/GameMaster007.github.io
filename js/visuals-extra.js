/**
 * BENJAMIN.md — Peak Studio Edition Visuals, Three.js Prism/Cryptex,
 * Midnight Sky Canvas, Pinned GSAP ScrollTrigger, Adaptive HUD, Tracking Eye,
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
   * 1. BESPOKE THREE.JS SCULPTURAL FORENSIC PRISM & OBSIDIAN CRYPTEX MONOLITH
   * Positioned cleanly in lower-right third above Travertine floor (0 overlap)
   * Drag-to-orbit + click-to-morph (01 Build / 02 Break / 03 Investigate)
   * ============================================================================ */

  function createCryptexTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#1C1A1B';
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle brushed anodized horizontal hairlines
    ctx.strokeStyle = 'rgba(244, 239, 232, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 8; y < c.height; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }

    // Fine engraved radial forensic calibration ticks
    for (let x = 0; x < c.width; x += 16) {
      const major = x % 64 === 0;
      ctx.strokeStyle = major
        ? 'rgba(244, 239, 232, 0.42)'
        : 'rgba(244, 239, 232, 0.16)';
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, major ? 18 : 30);
      ctx.lineTo(x, major ? 110 : 96);
      ctx.stroke();
    }

    // Etched archival hex markers
    ctx.fillStyle = 'rgba(213, 200, 183, 0.52)';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    const marks = ['0x00', 'SHA', '4D5A', 'DFIR', 'D4C3', '7F45', '256', 'B.MD'];
    marks.forEach((m, idx) => {
      ctx.fillText(m, idx * 64 + 10, 69);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function createContactShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
    grad.addColorStop(0, 'rgba(28, 26, 27, 0.42)');
    grad.addColorStop(0.45, 'rgba(28, 26, 27, 0.18)');
    grad.addColorStop(1, 'rgba(28, 26, 27, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    return new THREE.CanvasTexture(c);
  }

  function renderHero2DFallback(wrap) {
    if (!wrap) return;
    wrap.innerHTML = '';
    const c = document.createElement('canvas');
    c.id = 'hero-webgl-canvas';
    c.className = 'block w-full h-full pointer-events-none';
    wrap.appendChild(c);
    const ctx = c.getContext('2d');
    if (!ctx) return;

    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w >= 1024 ? w * 0.74 : w * 0.5;
      const cy = w >= 1024 ? h * 0.56 : h * 0.5;
      const r = Math.min(w, h) * (w >= 1024 ? 0.17 : 0.16);

      // Soft contact shadow on travertine floor
      const sh = ctx.createRadialGradient(cx, h * 0.77, 4, cx, h * 0.77, r * 1.15);
      sh.addColorStop(0, 'rgba(28, 26, 27, 0.34)');
      sh.addColorStop(1, 'rgba(28, 26, 27, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.77, r * 1.15, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Faceted prism silhouette
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 1.25);
      ctx.lineTo(cx + r * 0.85, cy);
      ctx.lineTo(cx, cy + r * 1.15);
      ctx.lineTo(cx - r * 0.85, cy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(244, 239, 232, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(244, 239, 232, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Living signal heart
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#FC4109';
      ctx.fill();
    }

    draw();
    window.addEventListener('resize', draw);
  }

  function initHeroPrismWebGL() {
    const wrap = document.getElementById('hero-webgl-wrap');
    const canvas = document.getElementById('hero-webgl-canvas');
    const heroSection = document.getElementById('scene-hero');
    const hintEl = document.getElementById('hero-monolith-hint');
    if (!wrap || !canvas || !heroSection) return;

    if (typeof THREE === 'undefined') {
      renderHero2DFallback(wrap);
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (_err) {
      renderHero2DFallback(wrap);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 8.6);
    camera.lookAt(0, -0.1, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    renderer.setClearColor(0x000000, 0);

    // Studio Gallery Lighting Rig
    const ambient = new THREE.AmbientLight(0xf4efe8, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.35);
    keyLight.position.set(5, 6.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5d9dc5, 1.0);
    rimLight.position.set(-6, 3, -3.5);
    scene.add(rimLight);

    const floorBounce = new THREE.DirectionalLight(0xd5c8b7, 0.7);
    floorBounce.position.set(1.5, -5, 3);
    scene.add(floorBounce);

    // Root anchor positioned in lower-right third so hero typography stays 100% clear
    const anchor = new THREE.Group();
    scene.add(anchor);

    const sculpture = new THREE.Group();
    anchor.add(sculpture);

    // 1. Grounded Travertine Floor Contact Shadow
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.35),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2.25;
    shadowPlane.position.set(0, -1.78, 0);
    anchor.add(shadowPlane);

    // 2. Outer Faceted Forensic Crystal Prism
    const prismGeo = new THREE.OctahedronGeometry(1.32, 0);
    prismGeo.scale(0.92, 1.28, 0.92);
    const prismMat = new THREE.MeshStandardMaterial({
      color: 0xeaf0ff,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.24,
      flatShading: true,
      depthWrite: false,
    });
    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    sculpture.add(prismMesh);

    const prismEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(prismGeo),
      new THREE.LineBasicMaterial({
        color: 0xf4efe8,
        transparent: true,
        opacity: 0.58,
      })
    );
    prismMesh.add(prismEdges);

    // 3. Inner Anodized Obsidian Cryptex Core (3 stacked slabs + brushed brass collars)
    const cryptexTex = createCryptexTexture();
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x262427,
      roughness: 0.34,
      metalness: 0.78,
      map: cryptexTex || null,
    });
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xd5c8b7,
      roughness: 0.28,
      metalness: 0.82,
    });

    const slabs = [];
    const slabRadii = [0.5, 0.62, 0.5];
    const slabBaseY = [0.42, 0, -0.42];

    for (let i = 0; i < 3; i++) {
      const slabGroup = new THREE.Group();
      slabGroup.position.y = slabBaseY[i];

      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(slabRadii[i], slabRadii[i], 0.3, 40),
        slabMat
      );
      slabGroup.add(cyl);

      const collarTop = new THREE.Mesh(
        new THREE.TorusGeometry(slabRadii[i] + 0.012, 0.016, 12, 64),
        collarMat
      );
      collarTop.rotation.x = Math.PI / 2;
      collarTop.position.y = 0.145;
      slabGroup.add(collarTop);

      const collarBot = collarTop.clone();
      collarBot.position.y = -0.145;
      slabGroup.add(collarBot);

      sculpture.add(slabGroup);
      slabs.push(slabGroup);
    }

    // 4. Living Signal Vermilion Core Heart + Point Light
    const heartMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 28, 28),
      new THREE.MeshBasicMaterial({ color: 0xfc4109 })
    );
    sculpture.add(heartMesh);

    const heartLight = new THREE.PointLight(0xfc4109, 2.2, 6.5);
    sculpture.add(heartLight);

    // 5. Precision Calibration Orbitals & Scan Ring
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf4efe8,
      transparent: true,
      opacity: 0.42,
    });
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.011, 12, 128),
      outerRingMat
    );
    outerRing.rotation.x = Math.PI / 2.65;
    outerRing.rotation.y = 0.35;
    sculpture.add(outerRing);

    const accentRingMat = new THREE.MeshBasicMaterial({
      color: 0xfc4109,
      transparent: true,
      opacity: 0.55,
    });
    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.008, 12, 128),
      accentRingMat
    );
    accentRing.rotation.x = -Math.PI / 3.2;
    accentRing.rotation.z = 0.4;
    sculpture.add(accentRing);

    // Horizontal laser calibration ring (illuminates in 03 Investigate state)
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0xc8f560,
      transparent: true,
      opacity: 0.0,
    });
    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.014, 10, 96),
      scanRingMat
    );
    scanRing.rotation.x = Math.PI / 2;
    sculpture.add(scanRing);

    // 6. Restrained Archival Dust Motes (36 fine particles)
    const moteCount = 36;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const r = 1.85 + Math.random() * 1.15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      motePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      motePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.85;
      motePos[i * 3 + 2] = r * Math.cos(phi);
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xf4efe8,
      size: 0.036,
      transparent: true,
      opacity: 0.52,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    sculpture.add(motes);

    // 3 Curated Architectural Morph States (Click prism to cycle)
    const states = [
      {
        name: '01 build',
        prismScale: 1.0,
        slabSpread: 1.0,
        slabTilt: 0.0,
        speed: 1.0,
        heartHex: 0xfc4109,
        lightIntensity: 2.1,
        scanOpacity: 0.0,
        ringHex: 0xfc4109,
      },
      {
        name: '02 break',
        prismScale: 1.12,
        slabSpread: 1.72,
        slabTilt: 0.24,
        speed: 1.9,
        heartHex: 0xfc4109,
        lightIntensity: 3.4,
        scanOpacity: 0.0,
        ringHex: 0xfc4109,
      },
      {
        name: '03 investigate',
        prismScale: 0.96,
        slabSpread: 1.18,
        slabTilt: 0.04,
        speed: 1.35,
        heartHex: 0xc8f560,
        lightIntensity: 2.8,
        scanOpacity: 0.78,
        ringHex: 0xc8f560,
      },
    ];
    let stateIndex = 0;
    let curSpread = 1.0;
    let curTilt = 0.0;
    let curPrismScale = 1.0;

    function applyResponsivePlacement() {
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      const aspect = Math.max(1, w) / Math.max(1, h);
      camera.aspect = aspect;

      if (w >= 1280) {
        camera.position.set(0, 0.2, 8.6);
        anchor.position.set(2.35, -0.34, 0);
        anchor.scale.setScalar(1.0);
      } else if (w >= 1024) {
        camera.position.set(0, 0.2, 8.6);
        anchor.position.set(2.05, -0.34, 0);
        anchor.scale.setScalar(0.92);
      } else if (w >= 640) {
        camera.position.set(0, 0.2, 9.0);
        anchor.position.set(0, -0.18, 0);
        anchor.scale.setScalar(0.78);
      } else {
        // Portrait mobile: pull camera back so 0.76-scale sculpture + orbital rings never clip at 375–390px
        camera.position.set(0, 0.2, Math.max(10.6, 5.1 / Math.max(0.42, aspect)));
        anchor.position.set(0, -0.16, 0);
        anchor.scale.setScalar(0.76);
      }

      camera.lookAt(0, -0.1, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    applyResponsivePlacement();
    window.addEventListener('resize', applyResponsivePlacement);

    // Drag-to-orbit + click-to-morph
    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let prevX = 0;
    let prevY = 0;
    let dragDist = 0;
    let dragRotY = -0.35;
    let dragRotX = 0.14;
    let velY = 0;
    let velX = 0;
    let mouseX = 0;
    let mouseY = 0;

    function cyclePrismState() {
      stateIndex = (stateIndex + 1) % states.length;
      const st = states[stateIndex];
      heartMesh.material.color.setHex(st.heartHex);
      heartLight.color.setHex(st.heartHex);
      accentRingMat.color.setHex(st.ringHex);
      velY += 0.08;
      if (hintEl) {
        hintEl.textContent = `${st.name} · drag prism to orbit · click to morph`;
      }
      if (API.SFX && typeof API.SFX.play === 'function') {
        API.SFX.play(
          stateIndex === 1 ? ['D4', 'A4'] : stateIndex === 2 ? ['E5', 'B5'] : ['C5', 'G5']
        );
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      downX = prevX = e.clientX;
      downY = prevY = e.clientY;
      dragDist = 0;
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.32;
        mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.24;
        if (!isDragging) return;
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        prevX = e.clientX;
        prevY = e.clientY;
        dragDist += Math.hypot(dx, dy);
        velY = dx * 0.0085;
        velX = dy * 0.0065;
        dragRotY += velY;
        dragRotX = Math.max(-0.8, Math.min(0.8, dragRotX + velX));
      },
      { passive: true }
    );

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const total = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dragDist < 8 && total < 8) {
        cyclePrismState();
      }
    });

    // Render loop gated by IntersectionObserver so off-screen hero uses zero GPU
    let heroVisible = true;
    let rafId = null;
    const clock = new THREE.Clock();

    function renderFrame() {
      if (!heroVisible || (typeof API.getMode === 'function' && API.getMode() === 'read')) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(renderFrame);

      const t = clock.getElapsedTime();
      const st = states[stateIndex];
      const reduced = prefersReducedMotion();
      const motionMult = reduced ? 0.15 : st.speed;

      if (!isDragging) {
        velY *= 0.93;
        velX *= 0.93;
        dragRotY += velY;
        dragRotX = Math.max(-0.8, Math.min(0.8, dragRotX + velX));
      }

      // Gentle levitation + coupled floor contact shadow breath
      const hoverY = reduced ? 0 : Math.sin(t * 1.15) * 0.09;
      sculpture.position.y = hoverY;
      const shadowScale = 1 - hoverY * 0.45;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);

      // Smooth morph interpolation
      curSpread += (st.slabSpread - curSpread) * 0.07;
      curTilt += (st.slabTilt - curTilt) * 0.07;
      curPrismScale += (st.prismScale - curPrismScale) * 0.07;

      prismMesh.scale.setScalar(curPrismScale);
      prismMesh.rotation.y += 0.0022 * motionMult;

      slabs.forEach((slab, idx) => {
        const dir = idx === 1 ? -1 : 1;
        slab.rotation.y += 0.0042 * dir * motionMult;
        slab.position.y = slabBaseY[idx] * curSpread;
        slab.rotation.z = (idx - 1) * curTilt;
      });

      outerRing.rotation.z -= 0.0028 * motionMult;
      accentRing.rotation.y += 0.0036 * motionMult;
      motes.rotation.y += 0.0012 * motionMult;

      // Living signal heart breath
      const pulse = 1 + Math.sin(t * 2.4) * 0.08;
      heartMesh.scale.setScalar(pulse);
      heartLight.intensity += (st.lightIntensity - heartLight.intensity) * 0.08;

      // Forensic scan ring sweep
      scanRingMat.opacity += (st.scanOpacity - scanRingMat.opacity) * 0.08;
      scanRing.position.y = Math.sin(t * 2.1) * 1.15;
      const sweepScale = Math.max(0.28, 1 - Math.abs(scanRing.position.y) * 0.48);
      scanRing.scale.set(sweepScale, sweepScale, 1);

      // Smooth damped camera/orbit target
      sculpture.rotation.y += (mouseX + dragRotY - sculpture.rotation.y) * 0.08;
      sculpture.rotation.x += (mouseY + dragRotX - sculpture.rotation.x) * 0.08;

      renderer.render(scene, camera);
    }

    function ensureRenderLoop() {
      if (!rafId && heroVisible) {
        clock.getDelta();
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (heroVisible) ensureRenderLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(heroSection);
    }

    window.addEventListener('benjamin:mode', ensureRenderLoop);
    ensureRenderLoop();
  }

  /* ============================================================================
   * 2. LONDON MIDNIGHT SKY CANVAS (#outro-sky-canvas) — ROOM 08 SIGN-OFF
   * Twinkling archival stars, subtle constellation hairlines & crescent moon
   * ============================================================================ */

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

    // Deterministic seeded stars so layout looks artistically balanced
    const stars = [];
    for (let i = 0; i < 110; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      stars.push({
        x: s1 - Math.floor(s1),
        y: (s2 - Math.floor(s2)) * 0.78,
        r: 0.55 + (s3 - Math.floor(s3)) * 1.35,
        phase: (i * 0.73) % (Math.PI * 2),
        speed: 0.55 + (i % 5) * 0.22,
        warm: i % 9 === 0,
      });
    }

    // Subtle geometric constellation near top-left/center sky
    const constellation = [
      [0.14, 0.16],
      [0.21, 0.22],
      [0.28, 0.17],
      [0.36, 0.24],
      [0.43, 0.19],
    ];

    let meteor = null;
    let nextMeteorAt = performance.now() + 4500;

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

      // Deep zenith-to-horizon London midnight gradient
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#101325');
      bg.addColorStop(0.55, '#161A30');
      bg.addColorStop(1, '#1B1F38');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle constellation hairlines
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 239, 232, 0.09)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      constellation.forEach(([cx, cy], idx) => {
        const px = cx * width;
        const py = cy * height;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      constellation.forEach(([cx, cy]) => {
        ctx.fillStyle = 'rgba(244, 239, 232, 0.55)';
        ctx.beginPath();
        ctx.arc(cx * width, cy * height, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Archival twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const twinkle = reduced
          ? 0.58
          : 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        ctx.fillStyle = st.warm
          ? `rgba(243, 196, 208, ${twinkle.toFixed(2)})`
          : `rgba(244, 239, 232, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * width, st.y * height, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Painterly Archival Crescent Moon (upper-right sky)
      const moonX = width >= 768 ? width * 0.84 : width * 0.82;
      const moonY = Math.max(96, height * 0.16);
      const moonR = width >= 768 ? 30 : 21;

      const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.8);
      halo.addColorStop(0, 'rgba(244, 239, 232, 0.16)');
      halo.addColorStop(0.5, 'rgba(243, 196, 208, 0.05)');
      halo.addColorStop(1, 'rgba(22, 26, 48, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Crescent silhouette using offscreen-free composite trick
      ctx.save();
      ctx.fillStyle = '#F4EFE8';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#13172B';
      ctx.beginPath();
      ctx.arc(moonX + moonR * 0.36, moonY - moonR * 0.16, moonR * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rare distant shooting star
      if (!reduced) {
        if (!meteor && now >= nextMeteorAt) {
          meteor = {
            x: width * (0.35 + Math.random() * 0.45),
            y: height * (0.08 + Math.random() * 0.18),
            vx: -7.5,
            vy: 3.1,
            life: 0,
            maxLife: 28,
          };
          nextMeteorAt = now + 8500 + Math.random() * 5000;
        }
        if (meteor) {
          meteor.x += meteor.vx;
          meteor.y += meteor.vy;
          meteor.life += 1;
          const alpha = Math.sin((meteor.life / meteor.maxLife) * Math.PI) * 0.65;
          const grad = ctx.createLinearGradient(
            meteor.x,
            meteor.y,
            meteor.x - meteor.vx * 8,
            meteor.y - meteor.vy * 8
          );
          grad.addColorStop(0, `rgba(244, 239, 232, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(244, 239, 232, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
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
   * 3. TRACKING OCULAR FORENSIC LENS EMBLEM (#hud-eye) & CUSTOM CURSOR
   * ============================================================================ */

  function initTrackingEyeAndCursor() {
    if (!isFinePointer()) return;

    const eyeSvg = document.getElementById('hud-eye');
    const pupil = eyeSvg ? eyeSvg.querySelector('.eye-pupil') : null;

    const cursorWrap = document.getElementById('custom-cursor');
    const cursorPill = document.getElementById('cursor-pill');

    let ptrX = window.innerWidth * 0.5;
    let ptrY = window.innerHeight * 0.5;
    let curX = -100;
    let curY = -100;
    let eyeX = 0;
    let eyeY = 0;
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
      // Smooth cursor pill
      if (cursorWrap) {
        curX += (ptrX - curX) * 0.22;
        curY += (ptrY - curY) * 0.22;
        cursorWrap.style.transform = `translate3d(${curX.toFixed(1)}px, ${(curY - 28).toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      // Smooth ocular pupil tracking
      if (eyeSvg && pupil && !prefersReducedMotion()) {
        const rect = eyeSvg.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const angle = Math.atan2(ptrY - cy, ptrX - cx);
        const dist = Math.min(1, Math.hypot(ptrX - cx, ptrY - cy) / 260);
        const tx = Math.cos(angle) * 3.6 * dist;
        const ty = Math.sin(angle) * 2.1 * dist;
        eyeX += (tx - eyeX) * 0.16;
        eyeY += (ty - eyeY) * 0.16;
        pupil.setAttribute('transform', `translate(${eyeX.toFixed(2)}, ${eyeY.toFixed(2)})`);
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

    // 2. Adaptive HUD Theme, Quiet Breadcrumb, Scroll Cue & Living Signal Dot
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

      // Choreograph persistent living #signal-dot along the right architectural margin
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

    // 3. Dignified GSAP Hero Entrance & Pinned Room 01 Word-by-Word Manifesto
    if (typeof gsap === 'undefined' || prefersReducedMotion()) {
      document.querySelectorAll('#manifesto-scrub .scrub-word').forEach((w) => {
        w.style.opacity = '1';
      });
      return;
    }

    gsap.from('.hero-kicker, .hero-wordmark, .hero-manifesto-line', {
      y: 22,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: 'expo.out',
      clearProps: 'opacity,transform',
    });

    if (typeof ScrollTrigger !== 'undefined') {
      const words = document.querySelectorAll('#manifesto-scrub .scrub-word');
      const aboutRoom = document.getElementById('scene-about');

      if (words.length && aboutRoom) {
        const mm = gsap.matchMedia();

        // Desktop: Pinned Room 01 word-by-word illumination (human-md.ai signature beat)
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

        // Mobile & Tablet: Smooth non-pinned scrub so touch scroll stays effortless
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

      // Allow `I` to both open and close the gallery index
      if (lower === 'i') {
        e.preventDefault();
        if (typeof API.toggleIndex === 'function') API.toggleIndex();
        return;
      }

      // If index overlay is open, ignore scroll/jump shortcuts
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
    initHeroPrismWebGL();
    initOutroMidnightSky();
    initTrackingEyeAndCursor();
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
