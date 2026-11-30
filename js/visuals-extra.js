/**
 * BENJAMIN.md — Visual Polish, Forensic X-Ray Inspector, Kinetic 3D Tilt & Keyboard Nav
 * Owned exclusively by @visuals-dev
 */
(function () {
  'use strict';

  const API = window.BENJAMIN || {};
  let initialized = false;

  /* ============================================================================
   * 1. FORENSIC X-RAY / BLUEPRINT INSPECTOR MODE + LIVE TELEMETRY MICRO-HUD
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
  let cachedDomCount = 0;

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
      '  <span class="xray-hud-metric"><span class="xray-hud-label">CH</span><span id="xray-ch" class="xray-hud-val">00 · BENJAMIN.md</span></span>',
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

  function getActiveChapterLabel() {
    if (typeof API.getMode === 'function' && API.getMode() === 'read') {
      return 'MD · read .md';
    }
    const hudNum = document.getElementById('hud-chapter-num');
    const hudName = document.getElementById('hud-chapter-name');
    if (hudNum && hudName && hudName.textContent.trim()) {
      return `${hudNum.textContent.trim()} · ${hudName.textContent.trim()}`;
    }
    const scenes = document.querySelectorAll('.scene-section');
    const mid = (window.scrollY || 0) + window.innerHeight * 0.4;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (scenes[i].offsetTop <= mid) {
        const num = scenes[i].getAttribute('data-chapter-num') || '00';
        const name = scenes[i].getAttribute('data-chapter-name') || 'BENJAMIN.md';
        return `${num} · ${name}`;
      }
    }
    return '00 · BENJAMIN.md';
  }

  function updateTelemetryOnce(now) {
    if (!telemetryEls) return;

    const dt = lastTickTime ? Math.max(1, now - lastTickTime) : 16.67;
    lastTickTime = now;

    // Viewport dimensions
    const vpText = `${window.innerWidth}×${window.innerHeight}`;
    if (telemetryEls.vp.textContent !== vpText) {
      telemetryEls.vp.textContent = vpText;
    }

    // Scroll Y & smoothed velocity (px/s)
    const curY = window.scrollY || window.pageYOffset || 0;
    const instantVel = (Math.abs(curY - lastScrollY) / dt) * 1000;
    lastScrollY = curY;
    smoothedVelocity = instantVel > smoothedVelocity
      ? smoothedVelocity * 0.45 + instantVel * 0.55
      : smoothedVelocity * 0.82;
    if (smoothedVelocity < 4) smoothedVelocity = 0;

    telemetryEls.y.textContent = `${Math.round(curY)}px`;
    telemetryEls.vel.textContent = `${Math.round(smoothedVelocity)} px/s`;

    // Active chapter
    const chLabel = getActiveChapterLabel();
    if (telemetryEls.ch.textContent !== chLabel) {
      telemetryEls.ch.textContent = chLabel;
    }

    // DOM node count (sampled every 500ms for negligible overhead)
    if (!lastDomSample || now - lastDomSample >= 500) {
      lastDomSample = now;
      cachedDomCount = document.getElementsByTagName('*').length;
      telemetryEls.dom.textContent = String(cachedDomCount);
    }

    // Rolling FPS meter (updated every ~350ms)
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

  function startTelemetry() {
    buildTelemetryHud();
    if (telemetryHudEl) telemetryHudEl.setAttribute('aria-hidden', 'false');
    fpsFrames = 0;
    fpsLastSample = performance.now();
    lastTickTime = fpsLastSample;
    lastScrollY = window.scrollY || 0;
    smoothedVelocity = 0;
    lastDomSample = 0;
    updateTelemetryOnce(fpsLastSample);
    if (!telemetryRafId) {
      telemetryRafId = requestAnimationFrame(telemetryLoop);
    }
  }

  function stopTelemetry() {
    if (telemetryRafId) {
      cancelAnimationFrame(telemetryRafId);
      telemetryRafId = null;
    }
    if (telemetryHudEl) telemetryHudEl.setAttribute('aria-hidden', 'true');
  }

  function setXrayMode(nextState, options) {
    const opts = options || {};
    const next = Boolean(nextState);
    if (next === xrayActive && !opts.force) return xrayActive;

    xrayActive = next;
    document.body.classList.toggle('xray-mode', xrayActive);

    const btn = document.getElementById('xray-toggle-btn');
    if (btn) btn.setAttribute('aria-pressed', String(xrayActive));

    if (xrayActive) startTelemetry();
    else stopTelemetry();

    if (API.SFX && typeof API.SFX.play === 'function') {
      API.SFX.play(xrayActive ? ['E5', 'B5'] : ['B4', 'E4']);
    }
    if (!opts.silent && typeof API.showToast === 'function') {
      API.showToast(
        xrayActive
          ? 'Forensic X-Ray Inspector enabled (press X to exit)'
          : 'Forensic X-Ray Inspector disabled'
      );
    }
    return xrayActive;
  }

  function toggleXrayMode(options) {
    return setXrayMode(!xrayActive, options);
  }

  /* ============================================================================
   * 2. SMOOTH 3D HOVER TILT, RADIAL SPECULAR HIGHLIGHT & MAGNETIC HOVER PULL
   * Automatically disabled when prefers-reduced-motion: reduce or coarse pointer
   * ============================================================================ */

  const TILT_SELECTOR = '[data-tilt], .exhibit-tab, .repo-card, .killchain-card';
  const MAGNETIC_SELECTOR = '[data-magnetic], #brand-pill, #sfx-toggle, #top-chrome button[onclick*="copyText"]';

  const reducedMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const finePointerMQ = window.matchMedia ? window.matchMedia('(pointer: fine)') : null;

  function canRunKineticEffects() {
    const reduced = reducedMotionMQ ? reducedMotionMQ.matches : false;
    const fine = finePointerMQ ? finePointerMQ.matches : true;
    return !reduced && fine;
  }

  // 3D Tilt state map (shared single rAF loop, sleeps when idle)
  const activeTilts = new Map();
  let hoveredTiltCard = null;
  let tiltRafId = null;

  function ensureTiltState(el) {
    let st = activeTilts.get(el);
    if (!st) {
      st = { rx: 0, ry: 0, trx: 0, try_: 0, so: 0, tso: 0, hovering: false };
      activeTilts.set(el, st);
    }
    return st;
  }

  function runTiltLoop() {
    if (!canRunKineticEffects()) {
      clearAllTilts();
      return;
    }

    activeTilts.forEach((st, el) => {
      if (!document.contains(el)) {
        activeTilts.delete(el);
        return;
      }

      st.rx += (st.trx - st.rx) * 0.16;
      st.ry += (st.try_ - st.ry) * 0.16;
      st.so += (st.tso - st.so) * 0.18;

      const settled =
        !st.hovering &&
        Math.abs(st.rx) < 0.03 &&
        Math.abs(st.ry) < 0.03 &&
        st.so < 0.01;

      if (settled) {
        el.removeAttribute('data-tilting');
        el.style.removeProperty('--tilt-rx');
        el.style.removeProperty('--tilt-ry');
        el.style.removeProperty('--specular-o');
        activeTilts.delete(el);
      } else {
        el.setAttribute('data-tilting', 'true');
        el.style.setProperty('--tilt-rx', `${st.rx.toFixed(2)}deg`);
        el.style.setProperty('--tilt-ry', `${st.ry.toFixed(2)}deg`);
        el.style.setProperty('--specular-o', st.so.toFixed(3));
      }
    });

    if (activeTilts.size > 0) {
      tiltRafId = requestAnimationFrame(runTiltLoop);
    } else {
      tiltRafId = null;
    }
  }

  function startTiltLoop() {
    if (!tiltRafId && activeTilts.size > 0) {
      tiltRafId = requestAnimationFrame(runTiltLoop);
    }
  }

  function clearAllTilts() {
    if (tiltRafId) {
      cancelAnimationFrame(tiltRafId);
      tiltRafId = null;
    }
    activeTilts.forEach((_st, el) => {
      el.removeAttribute('data-tilting');
      el.style.removeProperty('--tilt-rx');
      el.style.removeProperty('--tilt-ry');
      el.style.removeProperty('--specular-o');
    });
    activeTilts.clear();
    hoveredTiltCard = null;
  }

  // Magnetic pull state map (shared single rAF loop, sleeps when idle)
  const activeMags = new Map();
  let hoveredMagEl = null;
  let magRafId = null;

  function ensureMagState(el) {
    let st = activeMags.get(el);
    if (!st) {
      st = { x: 0, y: 0, tx: 0, ty: 0, hovering: false };
      activeMags.set(el, st);
    }
    return st;
  }

  function runMagLoop() {
    if (!canRunKineticEffects()) {
      clearAllMags();
      return;
    }

    activeMags.forEach((st, el) => {
      if (!document.contains(el)) {
        activeMags.delete(el);
        return;
      }

      st.x += (st.tx - st.x) * 0.2;
      st.y += (st.ty - st.y) * 0.2;

      const settled = !st.hovering && Math.abs(st.x) < 0.05 && Math.abs(st.y) < 0.05;
      if (settled) {
        el.removeAttribute('data-magnetic-active');
        el.style.removeProperty('--mag-x');
        el.style.removeProperty('--mag-y');
        activeMags.delete(el);
      } else {
        el.setAttribute('data-magnetic-active', 'true');
        el.style.setProperty('--mag-x', `${st.x.toFixed(2)}px`);
        el.style.setProperty('--mag-y', `${st.y.toFixed(2)}px`);
      }
    });

    if (activeMags.size > 0) {
      magRafId = requestAnimationFrame(runMagLoop);
    } else {
      magRafId = null;
    }
  }

  function startMagLoop() {
    if (!magRafId && activeMags.size > 0) {
      magRafId = requestAnimationFrame(runMagLoop);
    }
  }

  function clearAllMags() {
    if (magRafId) {
      cancelAnimationFrame(magRafId);
      magRafId = null;
    }
    activeMags.forEach((_st, el) => {
      el.removeAttribute('data-magnetic-active');
      el.style.removeProperty('--mag-x');
      el.style.removeProperty('--mag-y');
    });
    activeMags.clear();
    hoveredMagEl = null;
  }

  function initKineticDelegation() {
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!canRunKineticEffects()) return;

      const target = e.target && e.target.closest ? e.target : null;

      // 1. 3D Tilt + Radial Specular
      const card = target ? target.closest(TILT_SELECTOR) : null;
      if (hoveredTiltCard && hoveredTiltCard !== card) {
        const prev = activeTilts.get(hoveredTiltCard);
        if (prev) {
          prev.hovering = false;
          prev.trx = 0;
          prev.try_ = 0;
          prev.tso = 0;
          startTiltLoop();
        }
        hoveredTiltCard = null;
      }

      if (card) {
        hoveredTiltCard = card;
        const rect = card.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
          const nx = px - 0.5;
          const ny = py - 0.5;

          const st = ensureTiltState(card);
          st.hovering = true;
          st.trx = -ny * 9;   // Subtle ±4.5° X tilt
          st.try_ = nx * 10;  // Subtle ±5.0° Y tilt
          st.tso = 1;

          card.style.setProperty('--specular-x', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--specular-y', `${(py * 100).toFixed(1)}%`);
          startTiltLoop();
        }
      }

      // 2. Magnetic Hover Pull
      const magEl = target ? target.closest(MAGNETIC_SELECTOR) : null;
      if (hoveredMagEl && hoveredMagEl !== magEl) {
        const prev = activeMags.get(hoveredMagEl);
        if (prev) {
          prev.hovering = false;
          prev.tx = 0;
          prev.ty = 0;
          startMagLoop();
        }
        hoveredMagEl = null;
      }

      if (magEl) {
        hoveredMagEl = magEl;
        const rect = magEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const isChrome = Boolean(magEl.closest('#top-chrome'));
          const maxX = isChrome ? 4 : 7;
          const maxY = isChrome ? 3 : 5;
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;

          const st = ensureMagState(magEl);
          st.hovering = true;
          st.tx = Math.max(-maxX, Math.min(maxX, dx));
          st.ty = Math.max(-maxY, Math.min(maxY, dy));
          startMagLoop();
        }
      }
    }, { passive: true });

    window.addEventListener('blur', () => {
      clearAllTilts();
      clearAllMags();
    });

    document.addEventListener('pointerleave', () => {
      if (hoveredTiltCard) {
        const st = activeTilts.get(hoveredTiltCard);
        if (st) {
          st.hovering = false;
          st.trx = 0;
          st.try_ = 0;
          st.tso = 0;
          startTiltLoop();
        }
        hoveredTiltCard = null;
      }
      if (hoveredMagEl) {
        const st = activeMags.get(hoveredMagEl);
        if (st) {
          st.hovering = false;
          st.tx = 0;
          st.ty = 0;
          startMagLoop();
        }
        hoveredMagEl = null;
      }
    });

    if (reducedMotionMQ && typeof reducedMotionMQ.addEventListener === 'function') {
      reducedMotionMQ.addEventListener('change', () => {
        if (!canRunKineticEffects()) {
          clearAllTilts();
          clearAllMags();
        }
      });
    }
  }

  /* ============================================================================
   * 3. KEYBOARD SHORTCUT SYSTEM & LEGEND (? / X / M / D / 1–9)
   * Strictly ignored when typing in inputs/contentEditable or when a modal is open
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

  function isAnyModalOpen() {
    const shell = document.getElementById('shell-modal');
    if (shell && !shell.classList.contains('hidden')) return true;

    const idx = document.getElementById('index-overlay');
    if (idx && !idx.classList.contains('hidden')) return true;

    if (hasVisibleModalChild('recruiter-modal-root')) return true;
    if (hasVisibleModalChild('ctf-modal-root')) return true;

    const dialogs = document.querySelectorAll('[role="dialog"]');
    for (let i = 0; i < dialogs.length; i++) {
      if (isVisibleElement(dialogs[i])) return true;
    }
    return false;
  }

  function dismissKeysLegend() {
    if (keysLegendTimer) {
      clearTimeout(keysLegendTimer);
      keysLegendTimer = null;
    }
    const existing = document.getElementById('keys-legend-toast');
    if (existing) existing.remove();
  }

  function showKeysLegendToast() {
    const stack = document.getElementById('toast-stack');
    if (!stack) {
      if (typeof API.showToast === 'function') {
        API.showToast('Keys: X (X-Ray) · M (Watch/Read) · D (Dossier) · 1–9 (Scenes) · ⌘K (Shell)');
      }
      return;
    }

    dismissKeysLegend();

    const card = document.createElement('div');
    card.id = 'keys-legend-toast';
    card.className = 'animate-packet-in';
    card.innerHTML = [
      '<div class="flex items-center justify-between gap-4">',
      '  <span class="text-acid font-bold uppercase tracking-wider text-[10px]">KEYBOARD SHORTCUTS</span>',
      '  <button type="button" id="keys-legend-close" class="text-white/50 hover:text-acid text-[10px] cursor-pointer" aria-label="Close shortcuts hint">esc ×</button>',
      '</div>',
      '<div class="keys-legend-grid">',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">X</kbd><span>X-Ray HUD</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">M</kbd><span>Watch / .md</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">D</kbd><span>Dossier</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">1–9</kbd><span>Scenes 01–09</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">⌘K</kbd><span>Forensic Shell</span></div>',
      '  <div class="keys-legend-row"><kbd class="bm-kbd">?</kbd><span>This Legend</span></div>',
      '</div>',
    ].join('');

    card.querySelector('#keys-legend-close')?.addEventListener('click', dismissKeysLegend);
    stack.appendChild(card);

    if (API.SFX && typeof API.SFX.play === 'function') {
      API.SFX.play('F5');
    }

    keysLegendTimer = setTimeout(dismissKeysLegend, 6500);
  }

  function jumpToSceneDigit(digit) {
    const padded = `0${digit}`;
    const section = document.querySelector(`.scene-section[data-chapter-num="${padded}"]`);
    if (!section) return;

    const label = section.getAttribute('data-chapter-name') || section.id;

    if (typeof API.getMode === 'function' && API.getMode() !== 'watch' && typeof API.setViewMode === 'function') {
      API.setViewMode('watch');
    }

    setTimeout(() => {
      const lenis = typeof API.getLenis === 'function' ? API.getLenis() : null;
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(section, { offset: 0 });
      } else {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    }, 30);

    if (API.SFX && typeof API.SFX.play === 'function') {
      API.SFX.play('G5');
    }
    if (typeof API.showToast === 'function') {
      API.showToast(`Scene ${padded} // ${label}`);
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
      if (isAnyModalOpen()) return;

      const key = e.key;
      const lower = key.toLowerCase();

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
            API.showToast(next === 'read' ? 'Switched to Read .md mode' : 'Switched to Watch mode');
          }
        }
        return;
      }

      if (lower === 'd') {
        e.preventDefault();
        const dossierBtn = document.getElementById('dossier-open-btn');
        if (dossierBtn) dossierBtn.click();
        return;
      }

      if (key === '?') {
        e.preventDefault();
        showKeysLegendToast();
        return;
      }

      if (/^[1-9]$/.test(key)) {
        e.preventDefault();
        jumpToSceneDigit(key);
      }
    });
  }

  /* ============================================================================
   * 4. FORENSIC SHELL COMMAND REGISTRATION (xray, keys)
   * ============================================================================ */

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
            ? '<span class="text-acid">[X-RAY ACTIVE]</span> Blueprint grid, 1px dashed telemetry outlines &amp; live FPS/DOM HUD enabled.'
            : '<span class="text-sky-300">[X-RAY STANDBY]</span> Forensic blueprint overlay disengaged.'
        );
      },
    });

    API.registerShellCommand('keys', {
      usage: 'keys',
      description: 'List all keyboard navigation shortcuts',
      handler(_args, ctx) {
        ctx.printLine(
          [
            '<span class="text-acid">Keyboard Shortcuts (active outside modals &amp; text fields):</span>',
            '<span class="text-sky-300">X</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Forensic X-Ray Inspector &amp; telemetry HUD',
            '<span class="text-sky-300">M</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Toggle Watch / Read .md mode',
            '<span class="text-sky-300">D</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Open Recruiter Quick-Brief Dossier',
            '<span class="text-sky-300">1–9</span> &nbsp;&nbsp;&nbsp;&nbsp;— Smoothly jump to scenes 01–09',
            '<span class="text-sky-300">⌘K/^K</span> &nbsp;&nbsp;— Open / close Forensic Recon Shell',
            '<span class="text-sky-300">?</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;— Show floating keyboard shortcut legend',
          ].join('<br/>')
        );
      },
    });
  }

  /* ============================================================================
   * 5. BOOTSTRAP
   * ============================================================================ */

  function boot() {
    if (initialized) return;
    initialized = true;

    buildTelemetryHud();
    document.getElementById('xray-toggle-btn')?.addEventListener('click', () => toggleXrayMode());

    registerShellCommands();
    initKineticDelegation();
    initKeyboardShortcuts();
  }

  // Register commands immediately if window.BENJAMIN is already present
  registerShellCommands();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.addEventListener('benjamin:ready', boot);
})();
