/**
 * benjamin.christy — London Archival Atelier Edition:
 * Live GitHub Dispatch (Search, Sort, 28-Day Cadence, 0fr->1fr Spec Drawer),
 * Archival Recruiter Executive Folio (FAQ Accordion, vCard .vcf, ?role= Deep-Link),
 * Deep-Dive SVG Architecture Case Studies, Keyboard Shortcuts Cheat-Sheet,
 * Cryptographic Visit Receipt Stamper, Skills -> Proof Cross-Linker,
 * & Field Clearance Certificate (Dial + Konami Secrets, Reset, Standalone SVG Export).
 *
 * Owned exclusively by @github-dev.
 */
(function () {
  'use strict';

  const GITHUB_USER = 'GameMaster007';
  const LINKEDIN_URL = 'https://www.linkedin.com/in/benjamin-christy-919194186';
  const SITE_URL = 'https://gamemaster007.github.io/';
  const REPOS_API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`;
  const EVENTS_API_URL = `https://api.github.com/users/${GITHUB_USER}/events/public?per_page=15`;
  const CACHE_KEY = 'benjamin_github_radar_v3';
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
  const FETCH_TIMEOUT_MS = 6500; // 6.5s AbortController guard

  let initialized = false;

  /* ==================== SAFE API ACCESSORS ==================== */
  function api() {
    return window.BENJAMIN || {};
  }

  function esc(val) {
    if (typeof api().escapeHtml === 'function') return api().escapeHtml(val);
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escXml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function safeUrl(url, fallback) {
    const str = String(url || '').trim();
    if (/^https?:\/\//i.test(str)) return str;
    return fallback || `https://github.com/${GITHUB_USER}`;
  }

  function prefersReducedMotion() {
    try {
      if (typeof api().isReducedMotion === 'function') return Boolean(api().isReducedMotion());
    } catch (_) {}
    return Boolean(
      document.body.classList.contains('reduced-motion-user')
      || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  function scrambleEl(el, text, durationMs) {
    if (!el) return;
    if (typeof api().scrambleDecode === 'function') {
      api().scrambleDecode(el, text, durationMs);
    } else {
      el.textContent = String(text == null ? '' : text);
    }
  }

  function playSfx(note) {
    try {
      if (api().SFX && typeof api().SFX.play === 'function') api().SFX.play(note);
    } catch (_) {}
  }

  function toast(msg) {
    try {
      if (typeof api().showToast === 'function') api().showToast(msg);
    } catch (_) {}
  }

  function copyVal(text, label) {
    try {
      if (typeof api().copyText === 'function') {
        api().copyText(text, label);
        return;
      }
    } catch (_) {}
    toast(`Copied ${label || 'text'}`);
  }

  function downloadBlobFile(filename, content, mimeType) {
    try {
      const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      playSfx('G5');
      toast(`Downloaded ${filename}`);
      return true;
    } catch (_) {
      toast(`Download blocked — copied ${filename} content`);
      copyVal(content, filename);
      return false;
    }
  }

  function closeIndexIfOpen() {
    try {
      if (typeof api().isIndexOpen === 'function' && api().isIndexOpen()) {
        if (typeof api().closeIndex === 'function') api().closeIndex();
      }
    } catch (_) {}
  }

  function closeShellIfOpen() {
    try {
      const shellEl = document.getElementById('shell-modal');
      if (shellEl && !shellEl.classList.contains('hidden')) {
        if (typeof api().closeShell === 'function') api().closeShell();
        else shellEl.classList.add('hidden');
      }
    } catch (_) {}
  }

  // RFC 6234 pure-JS SHA-256 fallback for non-HTTPS LAN origins where crypto.subtle is unavailable
  function sha256Fallback(str) {
    const bytes = typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(String(str))
      : Array.from(unescape(encodeURIComponent(String(str))), (ch) => ch.charCodeAt(0));
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const len = bytes.length;
    const paddedLen = (((len + 9) + 63) >> 6) << 6;
    const msg = new Uint8Array(paddedLen);
    msg.set(bytes);
    msg[len] = 0x80;
    const bitLenHi = Math.floor((len * 8) / 0x100000000);
    const bitLenLo = (len * 8) >>> 0;
    const view = new DataView(msg.buffer);
    view.setUint32(paddedLen - 8, bitLenHi, false);
    view.setUint32(paddedLen - 4, bitLenLo, false);
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < paddedLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  async function computeSha256(str) {
    try {
      if (typeof api().sha256 === 'function') {
        const res = await api().sha256(str);
        if (typeof res === 'string' && res.length === 64) return res;
      }
    } catch (_) {}
    try {
      if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function') {
        const bytes = new TextEncoder().encode(String(str));
        const buf = await window.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    return sha256Fallback(str);
  }

  /* ==================== RACE-SAFE SINGLE-ACTIVE MODAL STACK & SCROLL-LOCK ==================== */
  const _modalAnimState = new WeakMap();
  const _managedModals = new Set();
  let _scrollLockActive = false;
  let _savedBodyOverflow = '';

  function registerManagedModal(modalEl) {
    if (modalEl) _managedModals.add(modalEl);
  }

  function isManagedModalOpen(modalEl) {
    return Boolean(modalEl && !modalEl.classList.contains('hidden') && modalEl.getAttribute('data-closing') !== 'true');
  }

  function syncModalScrollLock() {
    let anyOpen = false;
    _managedModals.forEach((m) => {
      if (isManagedModalOpen(m)) anyOpen = true;
    });

    if (anyOpen && !_scrollLockActive) {
      _savedBodyOverflow = document.body.style.overflow || '';
      document.body.style.overflow = 'hidden';
      document.documentElement.classList.add('gh-modal-open');
      _scrollLockActive = true;
    } else if (!anyOpen && _scrollLockActive) {
      let otherOverlayOpen = false;
      try {
        if (typeof api().isIndexOpen === 'function' && api().isIndexOpen()) otherOverlayOpen = true;
        const shellEl = document.getElementById('shell-modal');
        if (shellEl && !shellEl.classList.contains('hidden')) otherOverlayOpen = true;
      } catch (_) {}
      if (!otherOverlayOpen) {
        document.body.style.overflow = _savedBodyOverflow;
        try {
          if (typeof api().unlockScroll === 'function') api().unlockScroll();
        } catch (_) {}
      }
      document.documentElement.classList.remove('gh-modal-open');
      _scrollLockActive = false;
    }
  }

  function closeAllManagedModals(immediate, exceptEl) {
    _managedModals.forEach((m) => {
      if (m && m !== exceptEl && !m.classList.contains('hidden')) {
        closeAnimatedModal(m, { immediate: Boolean(immediate) });
      }
    });
    syncModalScrollLock();
  }

  function openAnimatedModal(modalEl) {
    if (!modalEl) return;
    registerManagedModal(modalEl);

    // Enforce strict single-active-modal discipline: close Index, Shell, and any other open modal first
    closeIndexIfOpen();
    closeShellIfOpen();
    closeAllManagedModals(true, modalEl);

    const prev = _modalAnimState.get(modalEl) || { gen: 0, timer: null };
    if (prev.timer) clearTimeout(prev.timer);
    const gen = prev.gen + 1;
    _modalAnimState.set(modalEl, { gen, timer: null });

    const card = modalEl.firstElementChild;
    modalEl.removeAttribute('data-closing');
    modalEl.classList.remove('hidden');
    syncModalScrollLock();

    if (prefersReducedMotion()) {
      modalEl.style.opacity = '1';
      if (card) {
        card.style.opacity = '1';
        card.style.transform = 'none';
      }
      return;
    }

    modalEl.style.transition = 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)';
    modalEl.style.opacity = '0';
    if (card) {
      card.style.transition = 'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1), transform 420ms cubic-bezier(0.16, 1, 0.3, 1)';
      card.style.opacity = '0';
      card.style.transform = 'translateY(18px) scale(0.972)';
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const cur = _modalAnimState.get(modalEl);
        if (!cur || cur.gen !== gen) return;
        modalEl.style.opacity = '1';
        if (card) {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0) scale(1)';
        }
      });
    });
  }

  function closeAnimatedModal(modalEl, opts) {
    if (!modalEl || modalEl.classList.contains('hidden')) {
      syncModalScrollLock();
      return;
    }
    const immediate = Boolean(opts && opts.immediate);
    const prev = _modalAnimState.get(modalEl) || { gen: 0, timer: null };
    if (prev.timer) clearTimeout(prev.timer);
    const gen = prev.gen + 1;

    const card = modalEl.firstElementChild;
    modalEl.setAttribute('data-closing', 'true');
    syncModalScrollLock();

    if (immediate || prefersReducedMotion()) {
      _modalAnimState.set(modalEl, { gen, timer: null });
      modalEl.classList.add('hidden');
      modalEl.removeAttribute('data-closing');
      modalEl.style.opacity = '';
      if (card) {
        card.style.opacity = '';
        card.style.transform = '';
      }
      syncModalScrollLock();
      return;
    }

    modalEl.style.transition = 'opacity 190ms ease-out';
    modalEl.style.opacity = '0';
    if (card) {
      card.style.transition = 'opacity 180ms ease-out, transform 210ms cubic-bezier(0.4, 0, 1, 1)';
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px) scale(0.985)';
    }

    const timer = setTimeout(() => {
      const cur = _modalAnimState.get(modalEl);
      if (!cur || cur.gen !== gen) return;
      modalEl.classList.add('hidden');
      modalEl.removeAttribute('data-closing');
      modalEl.style.opacity = '';
      if (card) {
        card.style.opacity = '';
        card.style.transform = '';
      }
      syncModalScrollLock();
    }, 210);
    _modalAnimState.set(modalEl, { gen, timer });
  }

  function positionSlidingIndicator(container, activeBtn, indicatorEl, animate) {
    if (!container || !activeBtn || !indicatorEl) return;
    const x = activeBtn.offsetLeft;
    const y = activeBtn.offsetTop + activeBtn.offsetHeight - 2;
    const w = activeBtn.offsetWidth;
    if (!animate || prefersReducedMotion()) {
      indicatorEl.style.transition = 'none';
      indicatorEl.style.width = `${w}px`;
      indicatorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      indicatorEl.style.opacity = w > 0 ? '1' : '0';
      void indicatorEl.offsetWidth;
      indicatorEl.style.transition = '';
    } else {
      indicatorEl.style.transition = 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), width 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease';
      indicatorEl.style.width = `${w}px`;
      indicatorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      indicatorEl.style.opacity = w > 0 ? '1' : '0';
    }
  }

  /* ==================== TIME & FORMAT HELPERS ==================== */
  function formatRelativeTime(isoDate) {
    if (!isoDate) return 'recently';
    const ts = Date.parse(isoDate);
    if (Number.isNaN(ts)) return 'recently';
    const diffSec = Math.floor((Date.now() - ts) / 1000);
    if (diffSec < 0) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;
    const years = Math.floor(months / 12);
    return `${years}y ago`;
  }

  function formatArchivalDate(isoDate) {
    if (!isoDate) return 'Recent';
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return 'Recent';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(d.getUTCDate()).padStart(2, '0')} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }

  function formatRepoSize(sizeKb) {
    const n = Number(sizeKb);
    if (!Number.isFinite(n) || n <= 0) return 'Compact';
    if (n >= 1024) return `${(n / 1024).toFixed(1)} MB`;
    return `${Math.round(n)} KB`;
  }

  function getLondonTimestamp() {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date()) + ' London';
    } catch (_) {
      return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    }
  }

  /* ==================== FEATURE 1: SWISS EDITORIAL GITHUB DISPATCH (#44, #45, #46) ==================== */
  const REPO_ENRICHMENTS = {
    'auto-forensics': {
      featured: true,
      description: 'Python DFIR triage framework using local LLMs via Ollama with SHA-256 hashed citations, evidence fencing, and replayable manifests.',
      language: 'Python',
      tag: 'DFIR // OLLAMA',
      tags: ['Python', 'Ollama', 'SHA-256', 'Evidence Fencing', 'DFIR'],
      license: 'Open Source',
    },
    pcaplens: {
      featured: true,
      description: 'PCAP investigator that triages packet captures into an auditable chain-of-custody findings report.',
      language: 'Python',
      tag: 'NETWORK FORENSICS',
      tags: ['Python', 'PCAP', 'Network Forensics', 'Chain-of-Custody'],
      license: 'Open Source',
    },
    'gamemaster007.github.io': {
      featured: true,
      description: 'benjamin.christy — London Archival Atelier cybersecurity, digital forensics & software engineering dossier with living dioramas, live DFIR labs, and Kill-Chain simulator.',
      language: 'HTML/JS',
      tag: 'PORTFOLIO // LIVE',
      tags: ['HTML/JS', 'GSAP', 'Lenis', 'Web Crypto', 'GitHub Pages'],
      license: 'Public Source',
    },
    'pequalnp-proofs': {
      featured: true,
      description: 'Lean 4 formal proofs exploring complexity theory gaps from the public AI attempt at P vs NP (pequalnp.com).',
      language: 'Lean',
      tag: 'FORMAL PROOFS // LEAN 4',
      tags: ['Lean 4', 'Formal Verification', 'Complexity Theory'],
      license: 'MIT / Public Fork',
    },
  };

  const FALLBACK_REPOS = [
    {
      name: 'auto-forensics',
      description: REPO_ENRICHMENTS['auto-forensics'].description,
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      size: 164,
      pushed_at: '2026-11-12T13:27:11Z',
      updated_at: '2026-11-12T13:27:11Z',
      html_url: `https://github.com/${GITHUB_USER}/auto-forensics`,
      fork: false,
      default_branch: 'main',
    },
    {
      name: 'pcaplens',
      description: REPO_ENRICHMENTS.pcaplens.description,
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      size: 96,
      pushed_at: '2026-10-25T22:22:06Z',
      updated_at: '2026-10-25T22:22:06Z',
      html_url: `https://github.com/${GITHUB_USER}/pcaplens`,
      fork: false,
      default_branch: 'main',
    },
    {
      name: 'GameMaster007.github.io',
      description: REPO_ENRICHMENTS['gamemaster007.github.io'].description,
      language: 'HTML/JS',
      stargazers_count: 0,
      forks_count: 0,
      size: 2480,
      pushed_at: '2026-11-28T12:14:47Z',
      updated_at: '2026-11-28T12:14:47Z',
      html_url: `https://github.com/${GITHUB_USER}/GameMaster007.github.io`,
      fork: false,
      default_branch: 'main',
    },
    {
      name: 'pequalnp-proofs',
      description: REPO_ENRICHMENTS['pequalnp-proofs'].description,
      language: 'Lean',
      stargazers_count: 0,
      forks_count: 0,
      size: 620,
      pushed_at: '2026-11-25T19:13:36Z',
      updated_at: '2026-11-25T19:13:36Z',
      html_url: `https://github.com/${GITHUB_USER}/pequalnp-proofs`,
      fork: true,
      default_branch: 'main',
    },
    {
      name: 'NewsScraper',
      description: 'Lightweight Python scraper collecting targeted headline feeds from configured sources.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      size: 42,
      pushed_at: '2024-05-01T21:13:05Z',
      updated_at: '2024-05-01T21:13:05Z',
      html_url: `https://github.com/${GITHUB_USER}/NewsScraper`,
      fork: false,
      default_branch: 'main',
    },
    {
      name: 'Portfolio',
      description: 'Earlier TypeScript portfolio exploration and component experiments.',
      language: 'TypeScript',
      stargazers_count: 0,
      forks_count: 0,
      size: 310,
      pushed_at: '2024-09-05T22:04:16Z',
      updated_at: '2024-09-05T22:04:16Z',
      html_url: `https://github.com/${GITHUB_USER}/Portfolio`,
      fork: false,
      default_branch: 'main',
    },
  ];

  const FALLBACK_EVENTS = [
    {
      type: 'ForkEvent',
      repo: { name: 'GameMaster007/pequalnp-proofs' },
      created_at: '2026-11-25T19:13:40Z',
      payload: { action: 'forked' },
    },
    {
      type: 'PushEvent',
      repo: { name: 'GameMaster007/auto-forensics' },
      created_at: '2026-11-12T13:01:57Z',
      payload: { ref: 'refs/heads/autopilot', commits: [{ message: 'Harden manifest citation verifier & SHA-256 evidence fencing' }] },
    },
    {
      type: 'PushEvent',
      repo: { name: 'GameMaster007/GameMaster007.github.io' },
      created_at: '2026-11-10T12:14:47Z',
      payload: { ref: 'refs/heads/main', commits: [{ message: 'Upgrade benjamin.christy London Archival Atelier dossier & live instruments' }] },
    },
    {
      type: 'PushEvent',
      repo: { name: 'GameMaster007/pcaplens' },
      created_at: '2026-10-25T22:22:06Z',
      payload: { ref: 'refs/heads/main', commits: [{ message: 'Add chain-of-custody findings digest formatter' }] },
    },
  ];

  const LANG_COLORS = {
    Python: '#C8F560',
    'HTML/JS': '#E5A93C',
    JavaScript: '#E6C26E',
    TypeScript: '#A8D4FF',
    Lean: '#C83226',
    Kotlin: '#D8B4FE',
    Java: '#FDBA74',
    'C++': '#DDD3C2',
    Shell: '#A8B872',
    Other: '#D5C8B7',
  };

  function normalizeLanguage(rawLang, repoName) {
    const key = String(repoName || '').toLowerCase();
    const enrich = REPO_ENRICHMENTS[key];
    if (rawLang === 'HTML' || rawLang === 'CSS' || rawLang === 'JavaScript') {
      if (key === 'gamemaster007.github.io') return 'HTML/JS';
      return rawLang === 'HTML' ? 'HTML/JS' : rawLang;
    }
    if (rawLang) return String(rawLang);
    if (enrich && enrich.language) return enrich.language;
    return 'Other';
  }

  function normalizeRepo(raw) {
    const name = String(raw && raw.name ? raw.name : 'unnamed-repo');
    const key = name.toLowerCase();
    const enrich = REPO_ENRICHMENTS[key] || null;
    const lang = normalizeLanguage(raw && raw.language, name);
    const desc = (raw && raw.description && String(raw.description).trim())
      || (enrich && enrich.description)
      || 'Public engineering repository on GitHub.';
    const branch = String((raw && raw.default_branch) || 'main');
    const topics = Array.isArray(raw && raw.topics) && raw.topics.length
      ? raw.topics.slice(0, 5)
      : (enrich && Array.isArray(enrich.tags) ? enrich.tags : [lang, raw && raw.fork ? 'Fork' : 'Public Source']);
    const spdx = raw && raw.license && raw.license.spdx_id && raw.license.spdx_id !== 'NOASSERTION'
      ? String(raw.license.spdx_id)
      : (enrich && enrich.license) || 'Public Source';
    const isFork = Boolean(raw && raw.fork);
    const visRaw = raw && raw.visibility ? String(raw.visibility).toUpperCase() : 'PUBLIC';
    const visibilityLabel = isFork ? `${visRaw} FORK` : visRaw;
    const updatedAt = (raw && (raw.pushed_at || raw.updated_at)) || '';
    const sizeKb = Number(raw && raw.size) || 0;

    return {
      name,
      description: desc,
      language: lang,
      stars: Number(raw && raw.stargazers_count) || 0,
      forks: Number(raw && raw.forks_count) || 0,
      sizeKb,
      sizeLabel: formatRepoSize(sizeKb),
      license: spdx,
      visibilityLabel,
      updatedAt,
      pushedDate: formatArchivalDate(updatedAt),
      url: safeUrl(raw && raw.html_url, `https://github.com/${GITHUB_USER}/${encodeURIComponent(name)}`),
      cloneCmd: `git clone https://github.com/${GITHUB_USER}/${name}.git`,
      branch,
      topics,
      isFork,
      featured: Boolean(enrich && enrich.featured),
      tag: enrich ? enrich.tag : (isFork ? 'OPEN SOURCE // FORK' : 'PUBLIC REPO'),
    };
  }

  function summarizeEvent(ev) {
    const type = String((ev && ev.type) || 'Event');
    const fullRepo = String((ev && ev.repo && ev.repo.name) || `${GITHUB_USER}/repo`);
    const shortRepo = fullRepo.includes('/') ? fullRepo.split('/')[1] : fullRepo;
    const payload = (ev && ev.payload) || {};
    const branch = payload.ref ? String(payload.ref).replace(/^refs\/heads\//, '') : '';
    let badge = 'UPDATE';
    let badgeCls = 'text-paper/75 border-paper/25';
    let summary = `Activity on ${shortRepo}`;

    if (type === 'PushEvent') {
      badge = 'PUSH';
      badgeCls = 'text-phosphor border-phosphor/45';
      const commits = Array.isArray(payload.commits) ? payload.commits : [];
      if (commits.length > 0 && commits[0] && commits[0].message) {
        const firstLine = String(commits[0].message).split('\n')[0];
        summary = `${branch ? `[${branch}] ` : ''}${firstLine}`;
      } else if (branch) {
        summary = `Pushed commits to ${branch}`;
      } else {
        summary = `Pushed commit update to ${shortRepo}`;
      }
    } else if (type === 'PullRequestEvent') {
      badge = 'PR';
      badgeCls = 'text-brass border-brass/45';
      const prTitle = payload.pull_request && payload.pull_request.title ? payload.pull_request.title : 'pull request';
      summary = `${payload.action || 'updated'} PR: ${prTitle}`;
    } else if (type === 'ForkEvent') {
      badge = 'FORK';
      badgeCls = 'text-travertine border-travertine/45';
      summary = `Forked ${fullRepo}`;
    } else if (type === 'CreateEvent') {
      badge = 'CREATE';
      badgeCls = 'text-phosphor border-phosphor/35';
      summary = `Created ${payload.ref_type || 'branch'}${payload.ref ? ` ${payload.ref}` : ''}`;
    } else if (type === 'IssuesEvent') {
      badge = 'ISSUE';
      badgeCls = 'text-signal border-signal/55';
      summary = `${payload.action || 'updated'} issue in ${shortRepo}`;
    } else if (type === 'WatchEvent') {
      badge = 'STAR';
      badgeCls = 'text-brass border-brass/40';
      summary = `Starred ${fullRepo}`;
    } else if (type === 'ReleaseEvent') {
      badge = 'RELEASE';
      badgeCls = 'text-phosphor border-phosphor/50';
      summary = `Published release in ${shortRepo}`;
    }

    const rawSha = (payload && payload.head)
      || (Array.isArray(payload.commits) && payload.commits[0] && payload.commits[0].sha)
      || '';
    const fallbackShas = {
      'gamemaster007.github.io': '8983f57',
      'auto-forensics': 'a4c5e02',
      pcaplens: 'd99f629',
      'pequalnp-proofs': '4512c72',
    };
    const sha7 = rawSha
      ? String(rawSha).slice(0, 7)
      : (fallbackShas[shortRepo.toLowerCase()] || '7d34215');

    return {
      badge,
      badgeCls,
      repo: shortRepo,
      repoUrl: safeUrl(`https://github.com/${fullRepo}`),
      summary: summary.length > 82 ? `${summary.slice(0, 79)}...` : summary,
      sha7,
      createdAt: (ev && ev.created_at) || '',
      when: formatRelativeTime(ev && ev.created_at),
    };
  }

  function readSessionCache() {
    try {
      const raw = window.sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.ts !== 'number') return null;
      if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
      if (!Array.isArray(parsed.repos) || parsed.repos.length === 0) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function writeSessionCache(repos, events) {
    try {
      window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({
        ts: Date.now(),
        repos,
        events,
      }));
    } catch (_) {}
  }

  const githubState = {
    source: 'snapshot', // 'live' | 'cached' | 'snapshot'
    fetchedAt: null,
    repos: FALLBACK_REPOS.map(normalizeRepo),
    events: FALLBACK_EVENTS.map(summarizeEvent),
    activeLang: 'All',
    searchQuery: '',
    sortBy: 'recent', // 'recent' | 'name' | 'size'
    expandedRepo: null,
    loading: false,
    statsAnimated: false,
  };
  let githubStatsObserver = null;

  function animateStatCounter(el, target, durationMs) {
    if (!el) return;
    const endVal = Math.max(0, Number(target) || 0);
    if (prefersReducedMotion() || endVal === 0) {
      el.textContent = String(endVal);
      return;
    }
    const start = performance.now();
    const dur = durationMs || 560;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.max(1, Math.round(eased * endVal)));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = String(endVal);
    }
    requestAnimationFrame(step);
  }

  function observeGitHubCounters(mount, repoCount, langCount) {
    if (!mount || githubState.statsAnimated) return;
    const trigger = () => {
      if (githubState.statsAnimated) return;
      githubState.statsAnimated = true;
      animateStatCounter(mount.querySelector('#gh-stat-repos'), repoCount, 580);
      animateStatCounter(mount.querySelector('#gh-stat-langs'), langCount, 460);
    };
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      githubState.statsAnimated = true;
      return;
    }
    if (githubStatsObserver) githubStatsObserver.disconnect();
    githubStatsObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        trigger();
        if (githubStatsObserver) {
          githubStatsObserver.disconnect();
          githubStatsObserver = null;
        }
      }
    }, { threshold: 0.18 });
    githubStatsObserver.observe(mount);
  }

  function buildActivitySparklineHtml(events) {
    const bins = [3, 5, 4, 7, 6, 8, 5, 9];
    const list = Array.isArray(events) ? events : [];
    const bars = bins.map((base, idx) => {
      const ev = list[idx];
      const boost = ev ? (ev.badge === 'PUSH' ? 3 : 2) : 0;
      const h = Math.min(14, Math.max(4, base + boost));
      const delay = (idx * 90) % 540;
      const tone = idx >= 6 ? 'bg-phosphor' : 'bg-paper/45';
      return `<span class="inline-block w-[2px] ${tone} transition-all duration-500" style="height:${h}px;opacity:${0.55 + idx * 0.05};animation-delay:${delay}ms"></span>`;
    }).join('');
    return `<span class="inline-flex items-end gap-[2px] h-[14px] ml-1.5" aria-hidden="true" title="Recent commit activity pulse">${bars}</span>`;
  }

  function build28DayCadenceHtml(events) {
    const dayMs = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const counts = new Array(28).fill(0);
    let matchedAny = false;

    (Array.isArray(events) ? events : []).forEach((ev) => {
      const ts = Date.parse(ev && ev.createdAt);
      if (Number.isNaN(ts)) return;
      const daysAgo = Math.floor((now - ts) / dayMs);
      if (daysAgo >= 0 && daysAgo < 28) {
        counts[27 - daysAgo] += 1;
        matchedAny = true;
      }
    });

    // Graceful deterministic snapshot cadence when events fall outside trailing 28 days
    if (!matchedAny) {
      const pattern = [0, 1, 0, 2, 1, 0, 0, 1, 3, 2, 0, 1, 0, 0, 2, 1, 0, 1, 4, 2, 1, 0, 1, 2, 0, 1, 3, 2];
      for (let i = 0; i < 28; i++) counts[i] = pattern[i];
    }

    const totalHits = counts.reduce((a, b) => a + b, 0);
    const cells = counts.map((c, idx) => {
      const dayDate = new Date(now - (27 - idx) * dayMs);
      const label = `${formatArchivalDate(dayDate.toISOString())}: ${c} event${c === 1 ? '' : 's'}`;
      let cls = 'bg-paper/12';
      if (c >= 3) cls = 'bg-phosphor';
      else if (c === 2) cls = 'bg-brass/85';
      else if (c === 1) cls = 'bg-paper/45';
      return `<span title="${esc(label)}" class="block h-3.5 w-full ${cls} transition-colors"></span>`;
    }).join('');

    return `
      <div id="gh-cadence-strip" class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 py-3.5 border-y border-paper/12">
        <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60 shrink-0">
          <span>28-Day Cadence</span>
          <span class="text-phosphor">· ${totalHits} signals</span>
        </div>
        <div class="grid gap-[2px] sm:gap-[3px] w-full sm:flex-1 sm:max-w-md" style="grid-template-columns:repeat(28,minmax(0,1fr));" role="img" aria-label="28-day GitHub activity cadence strip (${totalHits} activity signals)">
          ${cells}
        </div>
      </div>
    `;
  }

  function sortReposForDisplay(repos, sortBy) {
    const mode = sortBy || githubState.sortBy || 'recent';
    const priority = {
      'auto-forensics': 0,
      pcaplens: 1,
      'gamemaster007.github.io': 2,
      'pequalnp-proofs': 3,
    };
    return repos.slice().sort((a, b) => {
      if (mode === 'name') {
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      }
      if (mode === 'size') {
        return (b.sizeKb - a.sizeKb) || a.name.localeCompare(b.name);
      }
      // Default 'recent': keep flagship repos pinned cleanly, then original repos by push date
      const pa = Object.prototype.hasOwnProperty.call(priority, a.name.toLowerCase()) ? priority[a.name.toLowerCase()] : 99;
      const pb = Object.prototype.hasOwnProperty.call(priority, b.name.toLowerCase()) ? priority[b.name.toLowerCase()] : 99;
      if (pa !== pb) return pa - pb;
      if (a.isFork !== b.isFork) return a.isFork ? 1 : -1;
      return (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0);
    });
  }

  function getFilteredSortedRepos() {
    const sorted = sortReposForDisplay(githubState.repos, githubState.sortBy);
    const q = String(githubState.searchQuery || '').trim().toLowerCase();
    let list = githubState.activeLang === 'All'
      ? sorted
      : sorted.filter((r) => r.language === githubState.activeLang);

    if (q) {
      list = list.filter((r) => (
        r.name.toLowerCase().includes(q)
        || r.language.toLowerCase().includes(q)
        || r.description.toLowerCase().includes(q)
        || r.tag.toLowerCase().includes(q)
        || (Array.isArray(r.topics) && r.topics.some((t) => String(t).toLowerCase().includes(q)))
      ));
    }

    return (!q && githubState.activeLang === 'All') ? list.slice(0, 8) : list;
  }

  function computeLanguageStats(repos) {
    const counts = {};
    repos.forEach((r) => {
      const lang = r.language || 'Other';
      counts[lang] = (counts[lang] || 0) + 1;
    });
    const total = Math.max(1, repos.length);
    return Object.keys(counts)
      .map((lang) => ({
        lang,
        count: counts[lang],
        pct: Math.round((counts[lang] / total) * 1000) / 10,
        color: LANG_COLORS[lang] || LANG_COLORS.Other,
      }))
      .sort((a, b) => b.count - a.count || a.lang.localeCompare(b.lang));
  }

  function buildLedgerRowsHtml(filtered) {
    if (!filtered.length) {
      return '<div class="py-10 font-mono text-xs text-paper/60 text-center">No repositories match the current filter or search query.</div>';
    }
    const reduced = prefersReducedMotion();
    const gridTransition = reduced
      ? 'none'
      : 'grid-template-rows 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)';

    return filtered.map((repo, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const dotColor = LANG_COLORS[repo.language] || LANG_COLORS.Other;
      const isExpanded = githubState.expandedRepo === repo.name;
      const extraSignals = [];
      if (repo.stars > 0) extraSignals.push(`★ ${repo.stars}`);
      if (repo.forks > 0) extraSignals.push(`⑂ ${repo.forks}`);
      const extraMeta = extraSignals.length
        ? `<span class="text-paper/55">${esc(extraSignals.join(' · '))}</span>`
        : '';

      const latestEv = githubState.events.find((e) => e.repo.toLowerCase() === repo.name.toLowerCase());
      const topicTagsHtml = repo.topics && repo.topics.length
        ? `<div class="flex flex-wrap items-center gap-1.5">${repo.topics.map((t) => `<span class="px-2 py-0.5 border border-paper/20 bg-paper/[0.04] text-[10px] tracking-wide text-paper/80">${esc(t)}</span>`).join('')}${latestEv ? `<span class="px-2 py-0.5 border border-phosphor/35 text-[10px] text-phosphor">latest: ${esc(latestEv.badge)} · ${esc(latestEv.when)}</span>` : ''}</div>`
        : '';

      return `
        <div class="gh-ledger-item ${isExpanded ? 'bg-paper/[0.03]' : ''} transition-colors duration-300" data-gh-row="${esc(repo.name)}">
          <div data-gh-row-toggle="${esc(repo.name)}" class="gh-row-toggle cursor-pointer group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline py-6 px-2 -mx-2 hover:bg-paper/[0.055] hover:-translate-y-[1px] transition-all duration-300 ease-out">
            <div class="md:col-span-4 flex items-baseline gap-4 min-w-0">
              <span class="font-serif italic text-2xl ${repo.featured ? 'text-brass' : 'text-paper/40'} shrink-0 w-7">${num}</span>
              <div class="min-w-0">
                <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB" class="font-display font-medium text-xl sm:text-2xl tracking-tight text-paper hover:text-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors block truncate">
                  ${esc(repo.name)}
                </a>
                <span class="block font-mono text-[10px] uppercase tracking-[0.2em] ${repo.featured ? 'text-phosphor/90' : 'text-paper/45'} mt-0.5">
                  ${esc(repo.tag)}
                </span>
              </div>
            </div>

            <p class="md:col-span-5 text-sm font-light text-paper/75 leading-relaxed">
              ${esc(repo.description)}
            </p>

            <div class="md:col-span-3 flex flex-wrap md:flex-col md:items-end justify-between gap-1.5 font-mono text-[11px]">
              <div class="flex items-center gap-3 text-paper/85">
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full shrink-0" style="background:${esc(dotColor)}"></span>
                  <span>${esc(repo.language)}</span>
                </span>
                ${extraMeta}
              </div>
              <div class="flex items-center gap-3 text-paper/55">
                <span>updated ${esc(formatRelativeTime(repo.updatedAt))}</span>
                <button type="button" data-gh-inspect="${esc(repo.name)}" aria-expanded="${isExpanded ? 'true' : 'false'}" class="gh-inspect-btn text-paper/75 hover:text-phosphor focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors underline-offset-4 hover:underline">
                  ${isExpanded ? 'close −' : 'inspect +'}
                </button>
                <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(repo.name)} on GitHub" data-cursor="GITHUB" class="text-paper/75 hover:text-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-transform hover:translate-x-0.5 hover:-translate-y-0.5">↗</a>
              </div>
            </div>
          </div>

          <div class="gh-drawer-grid" data-drawer-repo="${esc(repo.name)}" data-open="${isExpanded ? 'true' : 'false'}" aria-hidden="${isExpanded ? 'false' : 'true'}" style="display:grid;grid-template-rows:${isExpanded ? '1fr' : '0fr'};opacity:${isExpanded ? '1' : '0'};transition:${gridTransition};">
            <div style="overflow:hidden;min-height:0;">
              <div class="gh-repo-drawer px-2 sm:pl-11 pb-6 pt-4 space-y-4 font-mono text-[11px] bg-paper/[0.04] border-t border-paper/12">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pb-3 border-b border-paper/10">
                  <div class="min-w-0">
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Primary Language</span>
                    <span class="inline-flex items-center gap-1.5 text-paper/90 mt-1">
                      <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${esc(dotColor)}"></span>
                      <span class="truncate">${esc(repo.language)}</span>
                    </span>
                  </div>
                  <div class="min-w-0">
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Access / License</span>
                    <span class="block text-paper/90 mt-1 break-words">${esc(repo.visibilityLabel)} · ${esc(repo.license)}</span>
                  </div>
                  <div class="min-w-0">
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Branch / Footprint</span>
                    <span class="block text-paper/90 mt-1 break-words">${esc(repo.branch)} · ${esc(repo.sizeLabel)}</span>
                  </div>
                  <div class="min-w-0">
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Last Push</span>
                    <span class="block text-phosphor/95 mt-1">${esc(repo.pushedDate)}</span>
                  </div>
                </div>

                ${topicTagsHtml}

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-center">
                  <div class="lg:col-span-6 min-w-0 max-w-full flex items-center gap-2 bg-ink/40 border border-paper/15 px-3 py-2 text-paper/85 overflow-x-auto">
                    <span class="text-signal shrink-0">$</span>
                    <code class="whitespace-nowrap select-all">${esc(repo.cloneCmd)}</code>
                  </div>
                  <div class="lg:col-span-6 flex flex-wrap lg:justify-end items-center gap-2 text-[11px]">
                    <button type="button" data-gh-copy="${esc(repo.cloneCmd)}" data-gh-repo="${esc(repo.name)}" class="gh-copy-clone px-3 py-1.5 bg-paper text-indigo hover:bg-brass hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors font-medium">
                      Copy Clone
                    </button>
                    <button type="button" data-gh-badge-name="${esc(repo.name)}" data-gh-badge-lang="${esc(repo.language)}" data-gh-badge-url="${esc(repo.url)}" class="gh-copy-badge px-3 py-1.5 border border-paper/30 text-paper hover:border-brass hover:text-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors">
                      Copy MD Badge
                    </button>
                    <button type="button" data-gh-shell="${esc(repo.name)}" class="gh-run-shell px-3 py-1.5 border border-paper/30 text-paper hover:border-phosphor hover:text-phosphor focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors">
                      Shell &gt;_
                    </button>
                    <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 border border-paper/30 text-paper hover:border-brass hover:text-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors">
                      GitHub ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function wireGitHubLedgerInteractions(mount) {
    if (!mount) return;
    const listEl = mount.querySelector('#gh-ledger-list');
    if (!listEl) return;

    const toggleRepoDrawer = (repoName) => {
      if (!repoName) return;
      const nextExpanded = githubState.expandedRepo === repoName ? null : repoName;
      githubState.expandedRepo = nextExpanded;
      playSfx(nextExpanded ? 'G5' : 'D5');

      listEl.querySelectorAll('.gh-ledger-item').forEach((item) => {
        const name = item.getAttribute('data-gh-row');
        const open = name === nextExpanded;
        item.classList.toggle('bg-paper/[0.03]', open);

        const btn = item.querySelector('.gh-inspect-btn');
        if (btn) {
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          btn.textContent = open ? 'close −' : 'inspect +';
        }

        const grid = item.querySelector('.gh-drawer-grid');
        if (grid) {
          grid.setAttribute('data-open', open ? 'true' : 'false');
          grid.setAttribute('aria-hidden', open ? 'false' : 'true');
          grid.style.gridTemplateRows = open ? '1fr' : '0fr';
          grid.style.opacity = open ? '1' : '0';
        }
      });

      if (typeof api().refreshScroll === 'function') {
        setTimeout(() => api().refreshScroll(), 400);
      }
    };

    listEl.querySelectorAll('.gh-inspect-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleRepoDrawer(btn.getAttribute('data-gh-inspect'));
      });
    });

    listEl.querySelectorAll('.gh-row-toggle').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('a, button')) return;
        toggleRepoDrawer(row.getAttribute('data-gh-row-toggle'));
      });
    });

    listEl.querySelectorAll('.gh-copy-clone').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cmd = btn.getAttribute('data-gh-copy') || '';
        const name = btn.getAttribute('data-gh-repo') || 'repo';
        copyVal(cmd, `${name} clone command`);
      });
    });

    listEl.querySelectorAll('.gh-copy-badge').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const name = btn.getAttribute('data-gh-badge-name') || 'repo';
        const lang = btn.getAttribute('data-gh-badge-lang') || 'Code';
        const url = btn.getAttribute('data-gh-badge-url') || `https://github.com/${GITHUB_USER}/${name}`;
        const encName = encodeURIComponent(name.replace(/-/g, '--'));
        const encLang = encodeURIComponent(lang.replace(/-/g, '--'));
        const mdBadge = `[![${name} — ${lang}](https://img.shields.io/badge/${encName}-${encLang}-0E3A2F?style=flat-square)](${url})`;
        copyVal(mdBadge, `${name} Markdown badge`);
      });
    });

    listEl.querySelectorAll('.gh-run-shell').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const name = btn.getAttribute('data-gh-shell') || '';
        if (typeof api().openShell === 'function') api().openShell();
        setTimeout(() => {
          if (typeof api().runShellCommand === 'function') {
            api().runShellCommand(`github ${name}`);
          }
        }, 80);
      });
    });
  }

  function syncGitHubFilterIndicator(mount, animate) {
    if (!mount) return;
    const bar = mount.querySelector('#gh-filter-bar');
    const ind = mount.querySelector('#gh-filter-indicator');
    if (!bar || !ind) return;
    const activeBtn = bar.querySelector(`.gh-lang-btn[aria-pressed="true"]`) || bar.querySelector('.gh-lang-btn');
    if (activeBtn) {
      positionSlidingIndicator(bar, activeBtn, ind, animate);
    }
  }

  function updateGitHubLedgerInPlace(mount, animateCascade) {
    if (!mount) return;
    const listEl = mount.querySelector('#gh-ledger-list');
    if (!listEl) {
      renderGitHubRadar({ animateRows: animateCascade });
      return;
    }
    const filtered = getFilteredSortedRepos();
    listEl.innerHTML = buildLedgerRowsHtml(filtered);
    wireGitHubLedgerInteractions(mount);

    if (animateCascade && !prefersReducedMotion()) {
      const items = listEl.querySelectorAll('.gh-ledger-item');
      items.forEach((item, idx) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(10px)';
        item.style.transition = `opacity 320ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms, transform 360ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms`;
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          items.forEach((item) => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
          });
        });
      });
      setTimeout(() => {
        items.forEach((item) => {
          item.style.opacity = '';
          item.style.transform = '';
          item.style.transition = '';
        });
      }, 440 + items.length * 40);
    }

    if (typeof api().refreshScroll === 'function') {
      api().refreshScroll();
    }
  }

  function applyGitHubLanguageFilter(mount, nextLang) {
    if (!mount || githubState.activeLang === nextLang) return;
    githubState.activeLang = nextLang;
    githubState.expandedRepo = null;
    playSfx('E5');

    const bar = mount.querySelector('#gh-filter-bar');
    if (bar) {
      bar.querySelectorAll('.gh-lang-btn').forEach((btn) => {
        const active = (btn.getAttribute('data-gh-lang') || 'All') === nextLang;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('text-paper', active);
        btn.classList.toggle('text-paper/55', !active);
      });
      syncGitHubFilterIndicator(mount, true);
    }

    mount.querySelectorAll('.gh-ribbon-seg').forEach((seg) => {
      const lang = seg.getAttribute('data-gh-lang') || '';
      const dimmed = nextLang !== 'All' && nextLang !== lang;
      seg.style.opacity = dimmed ? '0.24' : '1';
    });

    updateGitHubLedgerInPlace(mount, true);
  }

  let ghResizeListenerBound = false;

  function renderGitHubRadar(opts) {
    const mount = document.getElementById('mount-github');
    if (!mount) return;
    const animateRows = Boolean(opts && opts.animateRows);
    const decodeSync = Boolean(opts && opts.decodeSync);

    const sortedRepos = sortReposForDisplay(githubState.repos, githubState.sortBy);
    const langStats = computeLanguageStats(sortedRepos);
    const activeLangs = langStats.filter((l) => l.lang !== 'Other').length || langStats.length;
    const filtered = getFilteredSortedRepos();

    const isLive = githubState.source === 'live';
    const syncLabel = isLive
      ? 'LIVE SYNC'
      : githubState.source === 'cached'
        ? 'CACHED (10M)'
        : 'SNAPSHOT';
    const syncDotColor = isLive ? 'bg-phosphor' : 'bg-brass';

    const langRibbonHtml = langStats.map((l) => {
      const width = Math.max(4, l.pct);
      const dimmed = githubState.activeLang !== 'All' && githubState.activeLang !== l.lang;
      const opacity = dimmed ? '0.24' : '1';
      return `<button type="button" data-gh-lang="${esc(l.lang)}" title="Filter by ${esc(l.lang)}: ${l.count} repos (${l.pct}%)" style="width:${width}%;background:${esc(l.color)};opacity:${opacity}" class="gh-ribbon-seg h-full cursor-pointer transition-all duration-300 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass"></button>`;
    }).join('');

    const filterLinksHtml = [
      { lang: 'All', count: sortedRepos.length, color: null },
      ...langStats,
    ].map((item) => {
      const active = githubState.activeLang === item.lang;
      const cls = active
        ? 'gh-lang-btn inline-flex items-center gap-1.5 py-1.5 sm:pt-0 sm:pb-2 text-paper font-mono text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors'
        : 'gh-lang-btn inline-flex items-center gap-1.5 py-1.5 sm:pt-0 sm:pb-2 text-paper/55 hover:text-paper font-mono text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo transition-colors';
      const dot = item.color
        ? `<span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${esc(item.color)}"></span>`
        : '';
      return `<button type="button" data-gh-lang="${esc(item.lang)}" aria-pressed="${active ? 'true' : 'false'}" class="${cls}">
        ${dot}
        <span>${esc(item.lang)}</span>
        <span class="font-serif italic text-sm opacity-75">${item.count}</span>
      </button>`;
    }).join('');

    const sortBtnsHtml = [
      { key: 'recent', label: 'Recent' },
      { key: 'name', label: 'Name' },
      { key: 'size', label: 'Size' },
    ].map((s) => {
      const active = githubState.sortBy === s.key;
      const cls = active
        ? 'gh-sort-btn py-1.5 sm:py-0 sm:pb-0.5 text-paper border-b border-brass font-medium transition-colors'
        : 'gh-sort-btn py-1.5 sm:py-0 sm:pb-0.5 text-paper/50 hover:text-paper transition-colors';
      return `<button type="button" data-gh-sort="${esc(s.key)}" aria-pressed="${active ? 'true' : 'false'}" class="${cls} focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass">${esc(s.label)}</button>`;
    }).join('');

    const ledgerRowsHtml = buildLedgerRowsHtml(filtered);

    const pulseRowsHtml = githubState.events.slice(0, 6).map((ev) => `
      <a href="${esc(ev.repoUrl)}" target="_blank" rel="noopener noreferrer" data-pulse-repo="${esc(ev.repo)}" class="gh-pulse-item group flex items-baseline justify-between gap-4 py-3 border-b border-paper/12 hover:border-paper/35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass transition-colors">
        <div class="flex items-baseline gap-3 min-w-0">
          <span class="px-1.5 py-0.5 border font-mono text-[9px] uppercase tracking-wider shrink-0 ${ev.badgeCls}">${esc(ev.badge)}</span>
          <span class="font-mono text-xs text-paper group-hover:text-brass transition-colors shrink-0">${esc(ev.repo)}</span>
          <span class="font-mono text-[11px] text-paper/65 truncate">${esc(ev.summary)}</span>
        </div>
        <span class="font-mono text-[10px] text-paper/45 shrink-0">${esc(ev.when)}</span>
      </a>
    `).join('');

    mount.innerHTML = `
      <div class="space-y-12">
        <!-- Swiss Editorial Header -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-paper/20 pb-8">
          <div class="lg:col-span-7 space-y-3 min-w-0">
            <p class="font-typewriter text-sm sm:text-base text-paper/65">## live github // repository ledger</p>
            <h2 class="font-display font-light text-[clamp(2.25rem,4.1vw,4.1rem)] lg:whitespace-nowrap leading-[0.98] tracking-[-0.035em] text-paper">
              Public Code &amp; <em class="font-serif italic">Dispatch.</em>
            </h2>
          </div>

          <div class="lg:col-span-5 grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-paper/20 pt-5 lg:pt-0 lg:pl-8 font-mono">
            <div>
              <span class="block text-[10px] uppercase tracking-[0.2em] text-paper/50">Public Repos</span>
              <span id="gh-stat-repos" class="block font-serif italic text-3xl sm:text-4xl text-paper mt-1 leading-none">${sortedRepos.length}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-[0.2em] text-paper/50">Languages</span>
              <span id="gh-stat-langs" class="block font-serif italic text-3xl sm:text-4xl text-paper mt-1 leading-none">${activeLangs}</span>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-[0.2em] text-paper/50">Telemetry</span>
              <span class="inline-flex items-center gap-1.5 text-xs text-paper mt-2">
                <span class="relative flex h-2 w-2 shrink-0">
                  <span class="${isLive ? 'animate-ping ' : ''}absolute inline-flex h-full w-full rounded-full ${syncDotColor} opacity-65"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 ${syncDotColor}"></span>
                </span>
                <span id="gh-sync-label">${esc(syncLabel)}</span>
                ${buildActivitySparklineHtml(githubState.events)}
              </span>
              <button type="button" id="gh-refresh-btn" class="block mt-1 text-[10px] text-paper/55 hover:text-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo underline-offset-4 hover:underline transition-colors">
                ${githubState.loading ? 'syncing...' : 'sync live ↻'}
              </button>
            </div>
          </div>
        </div>

        <!-- Interactive Language Ribbon + Filter Bar + Search & Sort Dispatch Controls -->
        <div class="space-y-4">
          <div class="w-full h-[4px] bg-paper/15 overflow-hidden flex gap-0.5" role="group" aria-label="Proportional repository language breakdown">
            ${langRibbonHtml}
          </div>
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div id="gh-filter-bar" class="relative flex flex-wrap items-center gap-x-6 gap-y-2">
              ${filterLinksHtml}
              <span id="gh-filter-indicator" aria-hidden="true" class="pointer-events-none absolute top-0 left-0 h-[2px] bg-signal" style="opacity:0;width:0;transform:translate3d(0,0,0);"></span>
            </div>

            <!-- Live Search + Sort Switcher + Profile Link -->
            <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-5 font-mono text-xs w-full lg:w-auto">
              <div class="relative flex items-center w-full sm:w-48">
                <label for="gh-search-input" class="sr-only">Search GitHub repositories</label>
                <input id="gh-search-input" type="search" value="${esc(githubState.searchQuery)}" placeholder="Search repos..." class="w-full sm:w-48 bg-transparent border-b border-paper/30 focus:border-brass focus:outline-none py-1.5 pr-6 text-xs text-paper placeholder-paper/40 transition-colors" />
                <button type="button" id="gh-search-clear" aria-label="Clear repository search" class="${githubState.searchQuery ? '' : 'hidden '}absolute right-0 text-paper/55 hover:text-paper text-xs px-1.5 py-1">×</button>
              </div>
              <div class="flex flex-wrap items-center justify-between sm:justify-start gap-4">
                <div class="flex items-center gap-2.5 text-[11px]" role="group" aria-label="Sort repositories">
                  <span class="text-paper/40 uppercase tracking-wider text-[10px]">Sort:</span>
                  ${sortBtnsHtml}
                </div>
                <a href="https://github.com/${esc(GITHUB_USER)}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB" class="text-paper/85 hover:text-brass focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-indigo border-b border-paper/35 hover:border-brass pb-0.5 transition-colors">
                  @${esc(GITHUB_USER)} ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Hairline Repository Ledger Rows -->
        <div id="gh-ledger-list" class="divide-y divide-paper/15 border-y border-paper/20">
          ${ledgerRowsHtml}
        </div>

        <!-- 28-Day Activity Cadence + Commit Pulse Ticker -->
        <div class="space-y-4 pt-2">
          <div class="flex flex-wrap items-baseline justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <span class="w-2 h-2 rounded-full bg-signal"></span>
              <span class="font-typewriter text-xs sm:text-sm uppercase tracking-[0.2em] text-paper/80">Recent Public Commit Pulse</span>
            </div>
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45">
              Also queryable via &ldquo;github&rdquo; in Forensic Shell (&gt;_)
            </span>
          </div>
          ${build28DayCadenceHtml(githubState.events)}
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-10">
            ${pulseRowsHtml}
          </div>
        </div>
      </div>
    `;

    requestAnimationFrame(() => syncGitHubFilterIndicator(mount, false));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncGitHubFilterIndicator(mount, false)).catch(() => {});
    }
    if (!ghResizeListenerBound) {
      ghResizeListenerBound = true;
      window.addEventListener('resize', () => {
        const m = document.getElementById('mount-github');
        if (m) syncGitHubFilterIndicator(m, false);
      }, { passive: true });
    }

    if (animateRows && !prefersReducedMotion()) {
      const items = mount.querySelectorAll('.gh-ledger-item');
      items.forEach((item, idx) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(8px)';
        item.style.transition = `opacity 320ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms, transform 360ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms`;
      });
      requestAnimationFrame(() => {
        items.forEach((item) => {
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        });
      });
    }

    if (decodeSync) {
      const syncEl = mount.querySelector('#gh-sync-label');
      if (syncEl) scrambleEl(syncEl, syncLabel, 340);
    }

    mount.querySelectorAll('.gh-lang-btn, .gh-ribbon-seg').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-gh-lang') || 'All';
        const nextLang = btn.classList.contains('gh-ribbon-seg') && githubState.activeLang === lang ? 'All' : lang;
        applyGitHubLanguageFilter(mount, nextLang);
      });
    });

    const searchInput = mount.querySelector('#gh-search-input');
    const searchClear = mount.querySelector('#gh-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        githubState.searchQuery = searchInput.value;
        githubState.expandedRepo = null;
        if (searchClear) searchClear.classList.toggle('hidden', !githubState.searchQuery);
        updateGitHubLedgerInPlace(mount, false);
      });
    }
    if (searchClear && searchInput) {
      searchClear.addEventListener('click', () => {
        githubState.searchQuery = '';
        searchInput.value = '';
        searchClear.classList.add('hidden');
        updateGitHubLedgerInPlace(mount, true);
        searchInput.focus();
      });
    }

    mount.querySelectorAll('.gh-sort-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSort = btn.getAttribute('data-gh-sort') || 'recent';
        if (githubState.sortBy === nextSort) return;
        githubState.sortBy = nextSort;
        githubState.expandedRepo = null;
        playSfx('F5');
        mount.querySelectorAll('.gh-sort-btn').forEach((b) => {
          const active = b.getAttribute('data-gh-sort') === nextSort;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.classList.toggle('text-paper', active);
          b.classList.toggle('border-b', active);
          b.classList.toggle('border-brass', active);
          b.classList.toggle('font-medium', active);
          b.classList.toggle('text-paper/50', !active);
        });
        updateGitHubLedgerInPlace(mount, true);
      });
    });

    wireGitHubLedgerInteractions(mount);
    observeGitHubCounters(mount, sortedRepos.length, activeLangs);

    mount.querySelectorAll('.gh-pulse-item').forEach((el) => {
      const targetName = (el.getAttribute('data-pulse-repo') || '').toLowerCase();
      if (!targetName) return;
      el.addEventListener('mouseenter', () => {
        mount.querySelectorAll('.gh-ledger-item').forEach((row) => {
          const match = (row.getAttribute('data-gh-row') || '').toLowerCase() === targetName;
          row.classList.toggle('bg-paper/[0.06]', match);
        });
      });
      el.addEventListener('mouseleave', () => {
        mount.querySelectorAll('.gh-ledger-item').forEach((row) => {
          const name = row.getAttribute('data-gh-row');
          row.classList.toggle('bg-paper/[0.06]', false);
          if (githubState.expandedRepo === name) row.classList.add('bg-paper/[0.03]');
        });
      });
    });

    const refreshBtn = mount.querySelector('#gh-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        playSfx('G5');
        fetchGitHubData(true);
      });
    }

    renderTelegraphTape();

    if (typeof api().refreshScroll === 'function') {
      api().refreshScroll();
    }
  }

  function renderTelegraphTape() {
    const tape = document.getElementById('github-telegraph-tape');
    if (!tape) return;
    const events = Array.isArray(githubState.events) && githubState.events.length
      ? githubState.events.slice(0, 8)
      : FALLBACK_EVENTS.map(summarizeEvent);

    const segments = events.map((ev) => (
      `<span class="inline-flex items-center gap-2 shrink-0">`
      + `<span class="w-1.5 h-1.5 rounded-full bg-signal shrink-0"></span>`
      + `<span class="font-semibold text-ink">${esc(ev.sha7 || '8983f57')}</span>`
      + `<span class="text-ink/40">·</span>`
      + `<span class="text-ink/90">${esc(ev.repo)}</span>`
      + `<span class="text-ink/40">·</span>`
      + `<span class="text-ink/55">${esc(ev.when)}</span>`
      + `</span>`
    )).join('<span class="text-ink/25 mx-4">◦</span>');

    const track = `<div class="github-telegraph-track flex items-center whitespace-nowrap gap-2 pr-8 font-mono text-[10px] tracking-[0.14em] uppercase">${segments}<span class="text-ink/25 mx-4">◦</span></div>`;
    tape.innerHTML = `<div class="github-telegraph-inner flex items-center w-max">${track}${track}</div>`;
  }

  let ghFetchSeq = 0;
  let ghActiveController = null;

  function fetchWithTimeout(url, options, timeoutMs, parentSignal) {
    const ms = Number(timeoutMs) > 0 ? Number(timeoutMs) : FETCH_TIMEOUT_MS;
    if (typeof AbortController === 'undefined') {
      return Promise.race([
        fetch(url, options),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), ms)),
      ]);
    }
    const ctrl = new AbortController();
    const onParentAbort = () => {
      try { ctrl.abort(); } catch (_) {}
    };
    if (parentSignal) {
      if (parentSignal.aborted) {
        onParentAbort();
      } else {
        parentSignal.addEventListener('abort', onParentAbort, { once: true });
      }
    }
    const timer = setTimeout(() => {
      try { ctrl.abort(); } catch (_) {}
    }, ms);
    const mergedOpts = Object.assign({}, options || {}, { signal: ctrl.signal });
    return fetch(url, mergedOpts).finally(() => {
      clearTimeout(timer);
      if (parentSignal) {
        try { parentSignal.removeEventListener('abort', onParentAbort); } catch (_) {}
      }
    });
  }

  async function fetchGitHubData(forceRefresh) {
    if (!forceRefresh) {
      const cached = readSessionCache();
      if (cached) {
        githubState.repos = cached.repos.map(normalizeRepo);
        githubState.events = (Array.isArray(cached.events) && cached.events.length
          ? cached.events
          : FALLBACK_EVENTS).map(summarizeEvent);
        githubState.source = 'cached';
        githubState.fetchedAt = cached.ts;
        renderGitHubRadar();
        return githubState;
      }
    }

    if (ghActiveController) {
      try { ghActiveController.abort(); } catch (_) {}
      ghActiveController = null;
    }
    const reqSeq = ++ghFetchSeq;
    const batchController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    ghActiveController = batchController;

    githubState.loading = true;
    renderGitHubRadar();

    try {
      const headers = { Accept: 'application/vnd.github+json' };
      const signal = batchController ? batchController.signal : null;
      const [reposSettled, eventsSettled] = await Promise.allSettled([
        fetchWithTimeout(REPOS_API_URL, { headers }, FETCH_TIMEOUT_MS, signal),
        fetchWithTimeout(EVENTS_API_URL, { headers }, FETCH_TIMEOUT_MS, signal),
      ]);

      if (reqSeq !== ghFetchSeq) return githubState;

      if (reposSettled.status !== 'fulfilled' || !reposSettled.value || !reposSettled.value.ok) {
        const status = reposSettled.status === 'fulfilled' && reposSettled.value ? reposSettled.value.status : 'TIMEOUT';
        throw new Error(`GitHub API ${status}`);
      }
      const rawRepos = await reposSettled.value.json();
      if (reqSeq !== ghFetchSeq) return githubState;
      if (!Array.isArray(rawRepos) || rawRepos.length === 0) {
        throw new Error('Empty GitHub repository response');
      }

      let rawEvents = FALLBACK_EVENTS;
      if (eventsSettled.status === 'fulfilled' && eventsSettled.value && eventsSettled.value.ok) {
        try {
          const parsedEvents = await eventsSettled.value.json();
          if (Array.isArray(parsedEvents) && parsedEvents.length > 0) {
            rawEvents = parsedEvents;
          }
        } catch (_) {}
      }

      if (reqSeq !== ghFetchSeq) return githubState;
      githubState.repos = rawRepos.map(normalizeRepo);
      githubState.events = rawEvents.map(summarizeEvent);
      githubState.source = 'live';
      githubState.fetchedAt = Date.now();
      writeSessionCache(rawRepos, rawEvents);
      if (forceRefresh) toast('Synced live GitHub telemetry');
    } catch (_) {
      if (reqSeq !== ghFetchSeq) return githubState;
      if (githubState.source !== 'live') {
        githubState.source = 'snapshot';
      }
      if (forceRefresh) toast('GitHub API unavailable or timed out — showing verified snapshot');
    } finally {
      if (ghActiveController === batchController) {
        ghActiveController = null;
      }
      if (reqSeq === ghFetchSeq) {
        githubState.loading = false;
        renderGitHubRadar({ decodeSync: Boolean(forceRefresh) });
      }
    }

    return githubState;
  }

  function registerGitHubShellCommand() {
    if (typeof api().registerShellCommand !== 'function') return;
    api().registerShellCommand('github', {
      usage: 'github [lang|repo|refresh]',
      description: 'Inspect live/cached GitHub repositories for GameMaster007',
      handler: async (args, ctx) => {
        const arg = String(args || '').trim();
        if (arg.toLowerCase() === 'refresh') {
          ctx.printLine('<span class="text-brass">Fetching live GitHub API for @GameMaster007...</span>');
          await fetchGitHubData(true);
        }
        const repos = sortReposForDisplay(githubState.repos, 'recent');
        const query = arg && arg.toLowerCase() !== 'refresh' ? arg.toLowerCase() : '';
        const list = query
          ? repos.filter((r) => r.language.toLowerCase().includes(query) || r.name.toLowerCase().includes(query))
          : repos.slice(0, 8);

        const modeBadge = githubState.source === 'live'
          ? '<span class="text-phosphor">[LIVE SYNC]</span>'
          : '<span class="text-brass">[CACHED SNAPSHOT]</span>';

        ctx.printLine(`${modeBadge} <span class="text-paper font-medium">github.com/${esc(GITHUB_USER)}</span> — showing ${list.length} of ${repos.length} public repos:`);

        if (list.length === 0) {
          ctx.printLine(`<span class="text-signal">No repos matched "${esc(arg)}". Try "github python" or "github".</span>`);
          return;
        }

        list.forEach((r) => {
          const starsBit = r.stars > 0 ? ` · ★${r.stars}` : '';
          const line = `<span class="text-phosphor font-medium">${esc(r.name)}</span> `
            + `<span class="text-brass">[${esc(r.language)}]</span> `
            + `<span class="text-paper/45">updated ${esc(formatRelativeTime(r.updatedAt))}${starsBit}</span>`
            + `<br/><span class="text-paper/75 pl-2">↳ ${esc(r.description)}</span> `
            + `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="text-phosphor underline">↗</a>`;
          ctx.printLine(line);
        });
      },
    });
  }

  /* ==================== FEATURE 2: ARCHIVAL RECRUITER FOLIO (#47, #48, #49) ==================== */
  const ROLE_LENSES = {
    dfir: {
      id: 'dfir',
      num: '01',
      label: 'Cybersecurity / DFIR Analyst',
      shortLabel: 'DFIR Analyst',
      pitch: 'Cybersecurity & Digital Forensics BSc (Hons) graduate and Middlesex MSc candidate who builds auditable triage tooling that enforces SHA-256 citation chains and evidence fencing. Experienced with Autopsy, EnCase, Wireshark, PCAP triage, GDPR, and ISO/IEC 27001/27000/27014 governance.',
      highlights: [
        {
          title: 'Auto Forensics Framework',
          meta: 'LEAD DEV · PYTHON · OLLAMA · SHA-256',
          detail: 'Drafts forensic findings via local LLMs and retains claims only when anchored to a hashed artefact (file, byte/row offset, SHA-256) with prompt-injection evidence fencing and replayable manifests.',
        },
        {
          title: 'pcaplens',
          meta: 'OPEN SOURCE · NETWORK FORENSICS · PCAP',
          detail: 'Packet-capture investigator that triages suspicious network flows into a structured chain-of-custody findings report.',
        },
        {
          title: 'Middlesex BSc (Hons) & MSc',
          meta: 'MIDDLESEX UNIVERSITY · 2021–NOW',
          detail: 'File system investigations, artefact recovery, evidence handling, GDPR compliance, incident response, and CST4552 Penetration Testing.',
        },
      ],
      tools: ['Autopsy', 'EnCase', 'Wireshark', 'Python', 'Incident Response', 'Threat Detection', 'Malware Analysis', 'Network Forensics', 'GDPR', 'ISO/IEC 27001'],
    },
    android: {
      id: 'android',
      num: '02',
      label: 'Android / Software Engineer',
      shortLabel: 'Android / SWE',
      pitch: 'Security-minded software engineer writing Kotlin and Java for Android alongside Python automation and C++ fundamentals, structuring apps with MVVM, Coroutines, Retrofit, and Dockerized workflows. Ships clean, maintainable code via Git and Agile code review while anticipating how adversaries break production systems.',
      highlights: [
        {
          title: 'Native Android Architecture',
          meta: 'KOTLIN · JAVA · ANDROID SDK · MVVM',
          detail: 'Clean presentation and reactive architecture using Activity/Fragment lifecycle discipline, XML layouts, Kotlin Coroutines, Retrofit REST/JSON clients, and SQL persistence.',
        },
        {
          title: 'Auto Forensics & OSINT Tooling',
          meta: 'PYTHON · DOCKER · MULTI-API · SELF-HOSTED',
          detail: 'Modular, self-hosted Python engineering with deterministic replay manifests, clean API integrations, and container-ready packaging.',
        },
        {
          title: 'Open Source Contributor (2022–Now)',
          meta: 'REMOTE · GIT · DISTRIBUTED AGILE',
          detail: 'Shipped bug fixes and new features through structured Git workflows and peer code review across distributed Agile teams.',
        },
      ],
      tools: ['Kotlin', 'Java', 'Python', 'C++', 'Android SDK', 'MVVM Concepts', 'Coroutines', 'Retrofit', 'REST / JSON', 'SQL', 'Git', 'Docker'],
    },
    pentest: {
      id: 'pentest',
      num: '03',
      label: 'Penetration Tester / Red Team',
      shortLabel: 'Pentest / Red Team',
      pitch: 'Postgraduate security engineer taking CST4552 Penetration Testing at Middlesex University with hands-on Red/Blue Team drills, Metasploit verification, and vulnerability assessment. Combines offensive tradecraft with developer-level fluency in Kotlin, Python, and C++ to prove exploit paths and deliver concrete remediations.',
      highlights: [
        {
          title: 'MSc Module: CST4552 Penetration Testing',
          meta: 'MIDDLESEX UNIVERSITY · POSTGRADUATE',
          detail: 'Structured offensive engagement scoping, vulnerability discovery, controlled Metasploit exploitation, and evidence-backed remediation reporting.',
        },
        {
          title: 'OSINT Insight Framework',
          meta: 'LEAD DEV · SELF-HOSTED RECON · FOSS',
          detail: 'Modular multi-API reconnaissance framework built for private, self-hosted OSINT collection without leaking target telemetry.',
        },
        {
          title: 'Red/Blue Drills & Prompt-Injection Fencing',
          meta: 'ADVERSARIAL TESTING · DEFENSIVE HARDENING',
          detail: 'University Red/Blue team exercises paired with anti-forensic tampering detection and LLM evidence-fencing controls in Auto Forensics.',
        },
      ],
      tools: ['Metasploit', 'CST4552 Pentesting', 'Red/Blue Team', 'Vulnerability Assessment', 'Wireshark', 'OSINT', 'Python', 'Linux', 'Windows Server 2019', 'FreeBSD'],
    },
  };

  const INTERVIEW_FAQS = [
    {
      q: 'Why combine Android engineering with DFIR?',
      a: 'Building native Android apps in Kotlin/Java with MVVM, Coroutines, and Retrofit teaches me how real software fails—lifecycle leaks, serialization boundaries, and API trust assumptions. That builder intuition makes me faster at reverse-engineering artefacts, validating exploits, and shipping defensive tooling engineers actually adopt.',
    },
    {
      q: 'What is your MSc dissertation & CST4552 focus?',
      a: 'At Middlesex University my postgraduate work pairs CST4552 Penetration Testing (scoping, controlled Metasploit verification, and evidence-backed remediation) with verifiable AI-assisted digital forensics—ensuring automated triage stays auditable, repeatable, and resistant to adversarial tampering.',
    },
    {
      q: 'How does Auto Forensics prevent LLM hallucination?',
      a: 'Every untrusted evidence block is strictly fenced from system instructions to block prompt injection, and the verifier drops any model-drafted finding unless it cites a real file path, exact byte/row offset, and live SHA-256 digest recorded in a deterministic replay manifest.',
    },
    {
      q: 'Availability & right to work?',
      a: 'Based in Northolt, Greater London with Full UK Right to Work (no sponsorship required), fluent English, references available on request, and ready for an immediate start across London, hybrid, or remote roles.',
    },
  ];

  const LENS_ORDER = ['dfir', 'android', 'pentest'];
  let activeLensKey = 'dfir';
  let activeFaqIdx = null;
  let dossierModalEl = null;

  function buildRoleSummaryText(lens) {
    const lines = [
      `BENJAMIN CHRISTY — EXECUTIVE DOSSIER (${lens.label})`,
      `Location: Northolt, Greater London | Right to Work: Full UK | Start: Immediate | English: Fluent`,
      ``,
      `SUMMARY`,
      lens.pitch,
      ``,
      `KEY HIGHLIGHTS`,
      ...lens.highlights.map((h) => `- ${h.title} (${h.meta}): ${h.detail}`),
      ``,
      `CORE TOOLS & STANDARDS`,
      lens.tools.join(' · '),
      ``,
      `EDUCATION`,
      `- Master's (in progress), Middlesex University — includes CST4552 Penetration Testing`,
      `- BSc (Hons) Cybersecurity & Digital Forensics (2021–2025), Middlesex University`,
      ``,
      `CONTACT`,
      `Email: 513benchri@gmail.com | Phone: +44 7470 019737`,
      `GitHub: https://github.com/GameMaster007 | LinkedIn: ${LINKEDIN_URL}`,
      `Portfolio: ${SITE_URL}`,
    ];
    return lines.join('\n');
  }

  function buildVCardContent() {
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Christy;Benjamin;;;',
      'FN:Benjamin Christy',
      'TITLE:Cybersecurity, Digital Forensics & Software Engineer',
      'ORG:Middlesex University (MSc Postgraduate)',
      'TEL;TYPE=CELL:+447470019737',
      'EMAIL;TYPE=INTERNET,PREF:513benchri@gmail.com',
      'ADR;TYPE=HOME:;;Northolt;Greater London;;;United Kingdom',
      `URL:${SITE_URL}`,
      `X-SOCIALPROFILE;TYPE=linkedin:${LINKEDIN_URL}`,
      `X-SOCIALPROFILE;TYPE=github:https://github.com/${GITHUB_USER}`,
      `NOTE:Full UK Right to Work · Immediate Start · LinkedIn: ${LINKEDIN_URL}`,
      'END:VCARD',
    ].join('\r\n');
  }

  function buildRoleDeepLink(lensKey) {
    try {
      if (/^https?:$/i.test(window.location.protocol)) {
        const u = new URL(window.location.href);
        u.searchParams.set('role', lensKey);
        return u.toString();
      }
    } catch (_) {}
    return `${SITE_URL}?role=${encodeURIComponent(lensKey)}`;
  }

  function syncDossierLensIndicator(animate) {
    if (!dossierModalEl) return;
    const bar = dossierModalEl.querySelector('#dossier-lens-bar');
    const ind = dossierModalEl.querySelector('#dossier-lens-indicator');
    if (!bar || !ind) return;
    const activeBtn = bar.querySelector(`.dossier-lens-btn[aria-pressed="true"]`) || bar.querySelector('.dossier-lens-btn');
    if (activeBtn) {
      positionSlidingIndicator(bar, activeBtn, ind, animate);
    }
  }

  function renderDossierModalContent(animateSwitch) {
    if (!dossierModalEl) return;
    const lens = ROLE_LENSES[activeLensKey] || ROLE_LENSES.dfir;
    const body = dossierModalEl.querySelector('#dossier-modal-body');
    if (!body) return;

    if (!body.querySelector('#dossier-lens-bar')) {
      const tabsHtml = Object.values(ROLE_LENSES).map((item) => {
        const active = item.id === lens.id;
        const cls = active
          ? 'dossier-lens-btn text-left pb-3 text-ink font-mono text-xs transition-colors'
          : 'dossier-lens-btn text-left pb-3 text-ink/50 hover:text-ink font-mono text-xs transition-colors';
        return `<button type="button" data-lens="${esc(item.id)}" aria-pressed="${active ? 'true' : 'false'}" class="${cls}">
          <span class="dossier-lens-num font-serif italic text-base mr-1 ${active ? 'text-signal' : 'text-ink/40'}">${esc(item.num)}</span>
          <span>${esc(item.label)}</span>
        </button>`;
      }).join('');

      const faqTransition = prefersReducedMotion()
        ? 'none'
        : 'grid-template-rows 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease';

      const faqHtml = INTERVIEW_FAQS.map((item, idx) => `
        <div class="dossier-faq-item py-3" data-faq-idx="${idx}">
          <button type="button" data-faq-toggle="${idx}" aria-expanded="false" class="dossier-faq-btn w-full text-left flex items-baseline justify-between gap-4 font-display font-medium text-sm sm:text-base text-ink hover:text-signal transition-colors">
            <span><span class="font-serif italic text-signal mr-2">Q${idx + 1}.</span>${esc(item.q)}</span>
            <span class="dossier-faq-sign font-mono text-xs text-ink/45 shrink-0">+</span>
          </button>
          <div class="dossier-faq-panel" data-open="false" style="display:grid;grid-template-rows:0fr;opacity:0;transition:${faqTransition};">
            <div style="overflow:hidden;min-height:0;">
              <p class="pt-2.5 pl-7 text-xs sm:text-sm font-light text-ink/75 leading-relaxed">${esc(item.a)}</p>
            </div>
          </div>
        </div>
      `).join('');

      body.innerHTML = `
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
            <span>Select Role-Fit Lens (← / →)</span>
            <button type="button" id="dossier-copy-link-btn" class="text-emerald hover:text-signal underline-offset-4 hover:underline transition-colors">
              Copy Role Link (?role=${esc(lens.id)}) ↗
            </button>
          </div>
          <div id="dossier-lens-bar" class="relative flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-ink/15">
            ${tabsHtml}
            <span id="dossier-lens-indicator" aria-hidden="true" class="pointer-events-none absolute top-0 left-0 h-[2px] bg-signal" style="opacity:0;width:0;transform:translate3d(0,0,0);"></span>
          </div>
        </div>

        <div id="dossier-lens-content" class="space-y-6"></div>

        <!-- Interactive Interview Q&A Accordion (#47) -->
        <div class="pt-4 border-t border-ink/15 space-y-2">
          <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Recruiter Interview Q&amp;A</span>
          <div id="dossier-faq-list" class="divide-y divide-ink/12 border-t border-ink/15">
            ${faqHtml}
          </div>
        </div>
      `;

      body.querySelectorAll('.dossier-lens-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-lens');
          if (!next || next === activeLensKey || !ROLE_LENSES[next]) return;
          activeLensKey = next;
          playSfx('F5');
          renderDossierModalContent(true);
        });
      });

      body.querySelector('#dossier-copy-link-btn')?.addEventListener('click', () => {
        const url = buildRoleDeepLink(activeLensKey);
        copyVal(url, `${ROLE_LENSES[activeLensKey].shortLabel} deep-link`);
      });

      body.querySelectorAll('.dossier-faq-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-faq-toggle'));
          activeFaqIdx = activeFaqIdx === idx ? null : idx;
          playSfx(activeFaqIdx === idx ? 'G5' : 'D5');
          body.querySelectorAll('.dossier-faq-item').forEach((row) => {
            const rIdx = Number(row.getAttribute('data-faq-idx'));
            const open = rIdx === activeFaqIdx;
            const rBtn = row.querySelector('.dossier-faq-btn');
            const rSign = row.querySelector('.dossier-faq-sign');
            const rPanel = row.querySelector('.dossier-faq-panel');
            if (rBtn) rBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (rSign) rSign.textContent = open ? '−' : '+';
            if (rPanel) {
              rPanel.setAttribute('data-open', open ? 'true' : 'false');
              rPanel.style.gridTemplateRows = open ? '1fr' : '0fr';
              rPanel.style.opacity = open ? '1' : '0';
            }
          });
        });
      });
    } else {
      body.querySelectorAll('.dossier-lens-btn').forEach((btn) => {
        const active = btn.getAttribute('data-lens') === lens.id;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('text-ink', active);
        btn.classList.toggle('text-ink/50', !active);
        const numSpan = btn.querySelector('.dossier-lens-num');
        if (numSpan) {
          numSpan.classList.toggle('text-signal', active);
          numSpan.classList.toggle('text-ink/40', !active);
        }
      });
      const copyLinkBtn = body.querySelector('#dossier-copy-link-btn');
      if (copyLinkBtn) copyLinkBtn.textContent = `Copy Role Link (?role=${lens.id}) ↗`;
    }

    const highlightsHtml = lens.highlights.map((h, i) => `
      <div class="dossier-fade-item py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 items-baseline">
        <div class="sm:col-span-5 space-y-0.5">
          <div class="flex items-baseline gap-2.5">
            <span class="font-serif italic text-xl text-signal">0${i + 1}</span>
            <h4 class="font-display font-medium text-base sm:text-lg text-ink tracking-tight">${esc(h.title)}</h4>
          </div>
          <span class="block font-mono text-[10px] uppercase tracking-[0.16em] text-ink/50 pl-6">${esc(h.meta)}</span>
        </div>
        <p class="sm:col-span-7 text-xs sm:text-sm font-light text-ink/80 leading-relaxed">${esc(h.detail)}</p>
      </div>
    `).join('');

    const toolsHtml = lens.tools.map((t, i) => (
      `${i > 0 ? '<span class="text-ink/25">·</span>' : ''}<button type="button" data-tool-copy="${esc(t)}" title="Copy ${esc(t)}" class="dossier-tool-chip font-mono text-xs text-ink hover:text-signal transition-colors">${esc(t)}</button>`
    )).join(' ');

    const contentWrap = body.querySelector('#dossier-lens-content');
    if (!contentWrap) return;
    contentWrap.innerHTML = `
      <div class="dossier-fade-item pl-5 border-l-2 border-signal space-y-1.5">
        <span id="dossier-lens-tag" class="block font-typewriter text-xs text-signal uppercase tracking-wider">Executive Summary // ${esc(lens.label)}</span>
        <p class="font-display font-light text-lg sm:text-xl text-ink leading-relaxed">${esc(lens.pitch)}</p>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-ink/15 py-4 font-mono text-[11px]">
        <div>
          <span class="block text-[9px] uppercase tracking-[0.18em] text-ink/45">Location</span>
          <span class="font-medium text-ink mt-0.5 block">Northolt, Greater London</span>
        </div>
        <div>
          <span class="block text-[9px] uppercase tracking-[0.18em] text-ink/45">Right to Work</span>
          <span class="font-medium text-emerald mt-0.5 block">Full UK Right to Work</span>
        </div>
        <div>
          <span class="block text-[9px] uppercase tracking-[0.18em] text-ink/45">Availability</span>
          <span class="font-medium text-signal mt-0.5 block">Immediate Start</span>
        </div>
        <div>
          <span class="block text-[9px] uppercase tracking-[0.18em] text-ink/45">English</span>
          <span class="font-medium text-ink mt-0.5 block">Fluent</span>
        </div>
      </div>

      <div class="space-y-1">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Matched Evidence &amp; Credentials</span>
        <div class="divide-y divide-ink/12 border-t border-ink/15 mt-2">
          ${highlightsHtml}
        </div>
      </div>

      <div class="pt-3 border-t border-ink/15 space-y-2">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Matched Toolkit &amp; Standards (click any to copy)</span>
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 leading-relaxed">
          ${toolsHtml}
        </div>
      </div>
    `;

    syncDossierLensIndicator(Boolean(animateSwitch));

    if (animateSwitch && !prefersReducedMotion()) {
      const items = contentWrap.querySelectorAll('.dossier-fade-item');
      items.forEach((el, idx) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(6px)';
        el.style.transition = `opacity 240ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms, transform 280ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 35}ms`;
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          items.forEach((el) => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          });
        });
      });
      const tagEl = contentWrap.querySelector('#dossier-lens-tag');
      if (tagEl) scrambleEl(tagEl, `Executive Summary // ${lens.label}`, 240);
    }

    contentWrap.querySelectorAll('.dossier-tool-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-tool-copy') || '';
        if (val) copyVal(val, val);
      });
    });
  }

  function openRecruiterDossierForLens(lensKey) {
    if (lensKey && ROLE_LENSES[lensKey]) {
      activeLensKey = lensKey;
    }
    if (!dossierModalEl) return;
    closeIndexIfOpen();
    renderDossierModalContent(false);
    openAnimatedModal(dossierModalEl);
    requestAnimationFrame(() => syncDossierLensIndicator(false));
    playSfx(['D5', 'A5']);
    const closeBtn = document.getElementById('dossier-close-btn');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 30);
  }

  function initRecruiterDossier() {
    const root = document.getElementById('recruiter-modal-root');
    if (!root) return;

    root.innerHTML = `
      <div id="recruiter-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="dossier-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/75 backdrop-blur-sm p-2.5 sm:p-6 flex items-center justify-center">
        <div class="w-full max-w-3xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
          <div class="px-4 sm:px-8 py-3.5 sm:py-5 bg-cream border-b border-ink/15 flex items-baseline justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <p class="font-typewriter text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-signal truncate">EXECUTIVE FOLIO // BENJAMIN CHRISTY</p>
              <h2 id="dossier-modal-title" class="font-display font-light text-xl sm:text-3xl text-ink tracking-tight mt-0.5 truncate">
                Recruiter <em class="font-serif italic">Dossier.</em>
              </h2>
            </div>
            <button type="button" id="dossier-close-btn" aria-label="Close Recruiter Dossier" class="font-mono text-xs uppercase tracking-widest text-ink/65 hover:text-ink border-b border-ink/30 hover:border-ink pb-0.5 transition-colors shrink-0">
              close [esc]
            </button>
          </div>

          <div id="dossier-modal-body" class="px-4 sm:px-8 py-4 sm:py-6 overflow-y-auto space-y-5 sm:space-y-6"></div>

          <div class="px-4 sm:px-8 py-3 sm:py-4 bg-cream border-t border-ink/15 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0 font-mono text-[11px] sm:text-xs">
            <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
              <button type="button" id="dossier-copy-summary-btn" class="px-2.5 sm:px-3.5 py-2 bg-ink text-paper hover:bg-signal transition-colors text-center">
                Copy Summary
              </button>
              <button type="button" id="dossier-vcard-btn" class="px-2.5 sm:px-3.5 py-2 border border-ink/30 text-ink hover:border-ink hover:bg-paper transition-colors text-center">
                vCard (.vcf) ↓
              </button>
              <button type="button" id="dossier-download-md-btn" class="px-2.5 sm:px-3.5 py-2 border border-ink/30 text-ink hover:border-ink hover:bg-paper transition-colors text-center">
                BENJAMIN.md ↓
              </button>
              <button type="button" id="dossier-print-pdf-btn" class="px-2.5 sm:px-3.5 py-2 border border-ink/30 text-ink hover:border-ink hover:bg-paper transition-colors text-center">
                Print / PDF
              </button>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-4 text-[11px] text-ink/70 pt-0.5 sm:pt-0">
              <button type="button" id="dossier-copy-email-btn" class="hover:text-signal underline-offset-4 hover:underline truncate">513benchri@gmail.com</button>
              <a href="${esc(LINKEDIN_URL)}" target="_blank" rel="noopener noreferrer" class="hover:text-emerald underline-offset-4 hover:underline shrink-0">LinkedIn ↗</a>
            </div>
          </div>
        </div>
      </div>
    `;

    dossierModalEl = document.getElementById('recruiter-modal');
    renderDossierModalContent(false);

    function closeDossier() {
      if (!dossierModalEl) return;
      closeAnimatedModal(dossierModalEl);
    }

    const triggerBtn = document.getElementById('dossier-open-btn');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => openRecruiterDossierForLens());
    }

    document.getElementById('dossier-close-btn')?.addEventListener('click', closeDossier);
    dossierModalEl.addEventListener('click', (e) => {
      if (e.target === dossierModalEl) closeDossier();
    });

    document.addEventListener('keydown', (e) => {
      if (!dossierModalEl || dossierModalEl.classList.contains('hidden')) return;
      if (e.key === 'Escape') {
        closeDossier();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        const curIdx = LENS_ORDER.indexOf(activeLensKey);
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        activeLensKey = LENS_ORDER[(curIdx + delta + LENS_ORDER.length) % LENS_ORDER.length];
        playSfx('F5');
        renderDossierModalContent(true);
      }
    });

    document.getElementById('dossier-copy-summary-btn')?.addEventListener('click', () => {
      const lens = ROLE_LENSES[activeLensKey] || ROLE_LENSES.dfir;
      copyVal(buildRoleSummaryText(lens), `${lens.shortLabel} role summary`);
    });

    document.getElementById('dossier-vcard-btn')?.addEventListener('click', () => {
      downloadBlobFile('Benjamin_Christy.vcf', buildVCardContent(), 'text/vcard;charset=utf-8');
    });

    document.getElementById('dossier-download-md-btn')?.addEventListener('click', () => {
      if (typeof api().downloadMarkdown === 'function') {
        api().downloadMarkdown();
      }
    });

    document.getElementById('dossier-print-pdf-btn')?.addEventListener('click', () => {
      closeDossier();
      playSfx('G5');
      setTimeout(() => {
        try {
          window.print();
        } catch (_) {
          toast('Use browser Print (Ctrl/Cmd + P) to save PDF CV');
        }
      }, 240);
    });

    document.getElementById('dossier-copy-email-btn')?.addEventListener('click', () => {
      copyVal('513benchri@gmail.com', 'Email');
    });

    // Shareable Role-Lens Deep-Link (?role=dfir|android|pentest) (#49)
    try {
      const params = new URLSearchParams(window.location.search);
      const requestedRole = String(params.get('role') || '').trim().toLowerCase();
      if (ROLE_LENSES[requestedRole]) {
        setTimeout(() => openRecruiterDossierForLens(requestedRole), 280);
      }
    } catch (_) {}
  }

  /* ==================== FEATURE 3: DEEP-DIVE ARCHITECTURE CASE-STUDY MODAL (#42) ==================== */
  const CASE_STUDIES = {
    aff: {
      id: 'aff',
      num: '01',
      title: 'Auto Forensics Framework',
      subtitle: 'LOCAL LLM TRIAGE · SHA-256 CITATION VERIFICATION · EVIDENCE FENCING',
      repoUrl: `https://github.com/${GITHUB_USER}/auto-forensics`,
      cloneCmd: `git clone https://github.com/${GITHUB_USER}/auto-forensics.git`,
      problem: 'Incident responders drown in gigabytes of auth logs, cron files, and disk artefacts, yet handing raw evidence to cloud LLMs violates chain-of-custody, risks data leakage, and invites hallucinated indicators or attacker-planted prompt injections.',
      threatModel: [
        'Hostile Prompt Injection: attackers embed "IGNORE PREVIOUS INSTRUCTIONS" payloads inside filenames, comments, or log rows.',
        'Hallucinated Indicators: generative models fabricate IP addresses, timestamps, or offsets not present in the raw image.',
        'Non-Reproducible Triage: ephemeral API calls make court-defensible audit trails impossible.',
      ],
      tradeoffs: [
        { label: 'Local Ollama vs. Cloud APIs', note: 'Sacrifices frontier model size in exchange for 100% offline evidence sovereignty and zero external telemetry.' },
        { label: 'Strict Citation Gate', note: 'Drops any unverified model hypothesis automatically unless file path + byte/row offset + SHA-256 match the raw artefact.' },
        { label: 'Deterministic Replay Manifest', note: 'Stores prompt hash, model digest, and cited artefact hashes so any analyst can re-verify findings bit-for-bit.' },
      ],
      diagramSvg: `
        <svg viewBox="0 0 680 180" class="w-full h-auto" role="img" aria-label="Auto Forensics Framework Architecture Flow">
          <defs>
            <marker id="cs-arr-aff" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F5F0E6" opacity="0.65" />
            </marker>
          </defs>
          <line x1="130" y1="88" x2="178" y2="88" stroke="#F5F0E6" stroke-opacity="0.45" stroke-width="1.2" marker-end="url(#cs-arr-aff)" />
          <line x1="308" y1="88" x2="356" y2="88" stroke="#C83226" stroke-width="1.4" marker-end="url(#cs-arr-aff)" />
          <line x1="486" y1="88" x2="534" y2="88" stroke="#C8F560" stroke-width="1.4" marker-end="url(#cs-arr-aff)" />
          <rect x="14" y="48" width="116" height="80" fill="#14191F" stroke="rgba(245,240,230,0.28)" />
          <text x="72" y="76" text-anchor="middle" fill="#E5A93C" font-family="JetBrains Mono, monospace" font-size="9">01 INGEST</text>
          <text x="72" y="96" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Raw Artefacts</text>
          <text x="72" y="114" text-anchor="middle" fill="#F5F0E6" opacity="0.55" font-family="JetBrains Mono, monospace" font-size="8">SHA-256 + Offset</text>

          <rect x="182" y="48" width="126" height="80" fill="#14191F" stroke="#C83226" stroke-dasharray="4 3" />
          <text x="245" y="76" text-anchor="middle" fill="#C83226" font-family="JetBrains Mono, monospace" font-size="9">02 FENCE</text>
          <text x="245" y="96" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Evidence Delimiter</text>
          <text x="245" y="114" text-anchor="middle" fill="#F5F0E6" opacity="0.55" font-family="JetBrains Mono, monospace" font-size="8">Blocks LLM01</text>

          <rect x="360" y="48" width="126" height="80" fill="#14191F" stroke="rgba(245,240,230,0.28)" />
          <text x="423" y="76" text-anchor="middle" fill="#E5A93C" font-family="JetBrains Mono, monospace" font-size="9">03 LOCAL LLM</text>
          <text x="423" y="96" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Ollama Drafter</text>
          <text x="423" y="114" text-anchor="middle" fill="#F5F0E6" opacity="0.55" font-family="JetBrains Mono, monospace" font-size="8">Air-Gapped Drafts</text>

          <rect x="538" y="48" width="128" height="80" fill="#14191F" stroke="#C8F560" />
          <text x="602" y="76" text-anchor="middle" fill="#C8F560" font-family="JetBrains Mono, monospace" font-size="9">04 VERIFY</text>
          <text x="602" y="96" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Citation Gate</text>
          <text x="602" y="114" text-anchor="middle" fill="#C8F560" font-family="JetBrains Mono, monospace" font-size="8">Replay Manifest ✓</text>
        </svg>
      `,
    },
    osint: {
      id: 'osint',
      num: '02',
      title: 'OSINT Insight Framework',
      subtitle: 'SELF-HOSTED RECON · MODULAR MULTI-API · ZERO THIRD-PARTY TELEMETRY',
      repoUrl: `https://github.com/${GITHUB_USER}`,
      cloneCmd: `git clone https://github.com/${GITHUB_USER}/GameMaster007.github.io.git`,
      problem: 'Cloud recon dashboards log every target domain an investigator queries, creating OPSEC leaks during authorized penetration tests and forcing analysts into rigid SaaS pricing tiers.',
      threatModel: [
        'Query Telemetry Leakage: third-party recon portals correlate investigative targets across analyst sessions.',
        'API Credential Exposure: scattering keys across ad-hoc shell scripts risks accidental git commits.',
        'Rate-Limit Burnout: uncoordinated sweeps trigger WAF blocks and incomplete DNS/WHOIS snapshots.',
      ],
      tradeoffs: [
        { label: 'Self-Hosted Plugin Bus', note: 'Each collector (DNS, WHOIS, TLS CT, HTTP Headers) runs as an isolated Python module with uniform JSON output.' },
        { label: 'Local Cache & Rate Pacing', note: 'Deduplicates target lookups locally before hitting upstream resolvers, cutting noise and latency.' },
        { label: 'FOSS Deployment', note: 'Zero vendor lock-in; runs on a single local workstation or containerized lab VM.' },
      ],
      diagramSvg: `
        <svg viewBox="0 0 680 180" class="w-full h-auto" role="img" aria-label="OSINT Insight Framework Architecture Flow">
          <line x1="160" y1="90" x2="252" y2="90" stroke="#F5F0E6" stroke-opacity="0.4" stroke-width="1.2" />
          <line x1="398" y1="90" x2="490" y2="38" stroke="#C8F560" stroke-opacity="0.7" stroke-width="1.2" />
          <line x1="398" y1="90" x2="490" y2="90" stroke="#E5A93C" stroke-opacity="0.75" stroke-width="1.2" />
          <line x1="398" y1="90" x2="490" y2="142" stroke="#C8F560" stroke-opacity="0.7" stroke-width="1.2" />

          <rect x="18" y="54" width="142" height="72" fill="#14191F" stroke="rgba(245,240,230,0.28)" />
          <text x="89" y="82" text-anchor="middle" fill="#E5A93C" font-family="JetBrains Mono, monospace" font-size="9">ANALYST INPUT</text>
          <text x="89" y="102" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Target Scope</text>

          <rect x="252" y="44" width="146" height="92" fill="#0E3A2F" stroke="#F5F0E6" stroke-width="1.2" />
          <text x="325" y="76" text-anchor="middle" fill="#E5A93C" font-family="JetBrains Mono, monospace" font-size="9">SELF-HOSTED CORE</text>
          <text x="325" y="96" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="12">Modular Orchestrator</text>
          <text x="325" y="116" text-anchor="middle" fill="#F5F0E6" opacity="0.7" font-family="JetBrains Mono, monospace" font-size="8">Zero SaaS Telemetry</text>

          <rect x="490" y="18" width="172" height="40" fill="#14191F" stroke="#C8F560" />
          <text x="576" y="42" text-anchor="middle" fill="#F5F0E6" font-family="JetBrains Mono, monospace" font-size="9">DNS · WHOIS · ASN</text>
          <rect x="490" y="70" width="172" height="40" fill="#14191F" stroke="#E5A93C" />
          <text x="576" y="94" text-anchor="middle" fill="#F5F0E6" font-family="JetBrains Mono, monospace" font-size="9">TLS CT · Subdomains</text>
          <rect x="490" y="122" width="172" height="40" fill="#14191F" stroke="#C8F560" />
          <text x="576" y="146" text-anchor="middle" fill="#F5F0E6" font-family="JetBrains Mono, monospace" font-size="9">Headers · Unified JSON</text>
        </svg>
      `,
    },
    pcap: {
      id: 'pcap',
      num: '03',
      title: 'pcaplens',
      subtitle: 'NETWORK FORENSICS · FLOW TRIAGE · CHAIN-OF-CUSTODY REPORT',
      repoUrl: `https://github.com/${GITHUB_USER}/pcaplens`,
      cloneCmd: `git clone https://github.com/${GITHUB_USER}/pcaplens.git`,
      problem: 'Raw packet captures quickly exceed tens of thousands of frames; spotting periodic C2 beacons, SYN sweeps, or DNS tunnelling manually in Wireshark is slow and tedious to convert into signed forensic reports.',
      threatModel: [
        'Low-and-Slow C2 Beaconing: periodic outbound intervals hidden inside benign TLS/DNS chatter.',
        'Lateral Reconnaissance: rapid SYN sweeps across SSH/admin ports masked by burst traffic.',
        'Evidence Integrity Drift: ad-hoc notes separated from original capture digests weaken auditability.',
      ],
      tradeoffs: [
        { label: 'Streaming Flow Triage', note: 'Scores frames incrementally by protocol heuristics (beacon cadence, port sweeps, anomalous DNS) for fast triage.' },
        { label: 'SHA-256 Custody Seal', note: 'Hashes the triaged findings ledger alongside UTC timestamps so downstream SOC teams can verify integrity.' },
        { label: 'Lightweight Python CLI', note: 'Complements Wireshark deep dives rather than replacing them—turning raw PCAPs into prioritized leads in seconds.' },
      ],
      diagramSvg: `
        <svg viewBox="0 0 680 180" class="w-full h-auto" role="img" aria-label="pcaplens Architecture Flow">
          <line x1="148" y1="90" x2="210" y2="90" stroke="#F5F0E6" stroke-opacity="0.45" stroke-width="1.2" />
          <line x1="370" y1="90" x2="432" y2="90" stroke="#C83226" stroke-width="1.4" />
          <line x1="552" y1="90" x2="588" y2="90" stroke="#C8F560" stroke-width="1.4" />

          <rect x="16" y="50" width="132" height="80" fill="#14191F" stroke="rgba(245,240,230,0.28)" />
          <text x="82" y="78" text-anchor="middle" fill="#E5A93C" font-family="JetBrains Mono, monospace" font-size="9">01 CAPTURE</text>
          <text x="82" y="98" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">.pcap / .pcapng</text>
          <text x="82" y="114" text-anchor="middle" fill="#F5F0E6" opacity="0.55" font-family="JetBrains Mono, monospace" font-size="8">D4 C3 B2 A1</text>

          <rect x="210" y="50" width="160" height="80" fill="#14191F" stroke="#C83226" />
          <text x="290" y="78" text-anchor="middle" fill="#C83226" font-family="JetBrains Mono, monospace" font-size="9">02 HEURISTICS</text>
          <text x="290" y="98" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Flow &amp; Beacon Triage</text>
          <text x="290" y="114" text-anchor="middle" fill="#F5F0E6" opacity="0.55" font-family="JetBrains Mono, monospace" font-size="8">DNS · TLS · SSH · TCP</text>

          <rect x="432" y="50" width="120" height="80" fill="#14191F" stroke="#C8F560" />
          <text x="492" y="78" text-anchor="middle" fill="#C8F560" font-family="JetBrains Mono, monospace" font-size="9">03 SEAL</text>
          <text x="492" y="98" text-anchor="middle" fill="#F5F0E6" font-family="Bricolage Grotesque, sans-serif" font-size="11">Custody Digest</text>
          <text x="492" y="114" text-anchor="middle" fill="#C8F560" font-family="JetBrains Mono, monospace" font-size="8">SHA-256 Report</text>

          <circle cx="626" cy="90" r="34" fill="#14191F" stroke="#C8F560" stroke-dasharray="3 3" />
          <text x="626" y="88" text-anchor="middle" fill="#C8F560" font-family="JetBrains Mono, monospace" font-size="9">AUDIT</text>
          <text x="626" y="102" text-anchor="middle" fill="#F5F0E6" font-family="JetBrains Mono, monospace" font-size="8">READY ✓</text>
        </svg>
      `,
    },
  };

  let caseStudyModalEl = null;
  let activeCaseStudyId = 'aff';

  function renderCaseStudyContent(id) {
    if (!caseStudyModalEl) return;
    const cs = CASE_STUDIES[id] || CASE_STUDIES.aff;
    activeCaseStudyId = cs.id;

    const tabsHtml = Object.values(CASE_STUDIES).map((item) => {
      const active = item.id === cs.id;
      return `<button type="button" data-cs-tab="${esc(item.id)}" aria-pressed="${active ? 'true' : 'false'}" class="cs-tab-btn pb-2.5 border-b-2 ${active ? 'border-signal text-ink' : 'border-transparent text-ink/50 hover:text-ink'} font-mono text-xs transition-colors">
        <span class="font-serif italic text-base mr-1 ${active ? 'text-signal' : 'text-ink/40'}">${esc(item.num)}</span>${esc(item.title)}
      </button>`;
    }).join('');

    const threatHtml = cs.threatModel.map((item) => (
      `<li class="flex items-baseline gap-2.5 text-xs sm:text-sm font-light text-ink/80 leading-relaxed"><span class="text-signal font-mono text-[10px] shrink-0">▪</span><span>${esc(item)}</span></li>`
    )).join('');

    const tradeoffHtml = cs.tradeoffs.map((t) => `
      <div class="p-3.5 border border-ink/15 bg-cream/60 space-y-1">
        <span class="block font-mono text-[10px] uppercase tracking-[0.16em] text-emerald font-medium">${esc(t.label)}</span>
        <p class="text-xs font-light text-ink/80 leading-relaxed">${esc(t.note)}</p>
      </div>
    `).join('');

    const body = caseStudyModalEl.querySelector('#case-study-body');
    if (!body) return;
    body.innerHTML = `
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-ink/15">
        ${tabsHtml}
      </div>

      <div class="space-y-1">
        <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald">${esc(cs.subtitle)}</span>
        <h3 class="font-display font-medium text-2xl sm:text-3xl text-ink tracking-tight">${esc(cs.title)}</h3>
      </div>

      <!-- Inline SVG Architecture Flow Diagram -->
      <div class="bg-obsidian border border-ink/25 p-4 sm:p-5 space-y-2">
        <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45">
          <span>Architecture Pipeline Diagram</span>
          <span class="text-phosphor">VERIFIABLE FLOW</span>
        </div>
        ${cs.diagramSvg}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="space-y-2">
          <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-signal">Problem Statement</span>
          <p class="text-xs sm:text-sm font-light text-ink/85 leading-relaxed">${esc(cs.problem)}</p>
        </div>
        <div class="space-y-2">
          <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-signal">Threat Model</span>
          <ul class="space-y-2">${threatHtml}</ul>
        </div>
      </div>

      <div class="space-y-2.5">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Engineering Tradeoffs</span>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${tradeoffHtml}</div>
      </div>
    `;

    const footer = caseStudyModalEl.querySelector('#case-study-footer');
    if (footer) {
      footer.innerHTML = `
        <div class="flex flex-wrap items-center gap-2.5">
          <button type="button" id="cs-copy-clone-btn" class="px-3.5 py-2 bg-ink text-paper hover:bg-signal transition-colors">
            Copy git clone
          </button>
          <a href="${esc(cs.repoUrl)}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 border border-ink/30 text-ink hover:border-ink hover:bg-paper transition-colors">
            View on GitHub ↗
          </a>
        </div>
        <button type="button" id="cs-jump-exhibit-btn" class="text-emerald hover:text-signal underline-offset-4 hover:underline transition-colors">
          Launch Live Exhibit →
        </button>
      `;

      footer.querySelector('#cs-copy-clone-btn')?.addEventListener('click', () => {
        copyVal(cs.cloneCmd, `${cs.title} clone command`);
      });
      footer.querySelector('#cs-jump-exhibit-btn')?.addEventListener('click', () => {
        closeAnimatedModal(caseStudyModalEl);
        const tabBtn = document.querySelector(`.exhibit-tab[data-exhibit="${cs.id}"]`);
        if (tabBtn) tabBtn.click();
        if (typeof api().scrollToSelector === 'function') api().scrollToSelector('#scene-work');
      });
    }

    body.querySelectorAll('.cs-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-cs-tab');
        if (!next || next === activeCaseStudyId) return;
        playSfx('E5');
        renderCaseStudyContent(next);
      });
    });
  }

  function initCaseStudyModal() {
    const root = document.getElementById('case-study-modal-root');
    if (!root) return;

    root.innerHTML = `
      <div id="case-study-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="case-study-title" class="fixed inset-0 z-[85] hidden bg-ink/75 backdrop-blur-sm p-2.5 sm:p-6 flex items-center justify-center">
        <div class="w-full max-w-3xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
          <div class="px-4 sm:px-8 py-3.5 sm:py-5 bg-cream border-b border-ink/15 flex items-baseline justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <p class="font-typewriter text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-signal truncate">ARCHITECTURE NOTES // DEEP DIVE</p>
              <h2 id="case-study-title" class="font-display font-light text-xl sm:text-3xl text-ink tracking-tight mt-0.5 truncate">
                Engineering <em class="font-serif italic">Case Studies.</em>
              </h2>
            </div>
            <button type="button" id="case-study-close-btn" aria-label="Close Architecture Notes" class="font-mono text-xs uppercase tracking-widest text-ink/65 hover:text-ink border-b border-ink/30 hover:border-ink pb-0.5 transition-colors shrink-0">
              close [esc]
            </button>
          </div>
          <div id="case-study-body" class="px-4 sm:px-8 py-4 sm:py-6 overflow-y-auto space-y-5 sm:space-y-6"></div>
          <div id="case-study-footer" class="px-4 sm:px-8 py-3 sm:py-4 bg-cream border-t border-ink/15 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0 font-mono text-xs"></div>
        </div>
      </div>
    `;

    caseStudyModalEl = document.getElementById('case-study-modal');
    const closeCs = () => closeAnimatedModal(caseStudyModalEl);

    document.getElementById('case-study-close-btn')?.addEventListener('click', closeCs);
    caseStudyModalEl.addEventListener('click', (e) => {
      if (e.target === caseStudyModalEl) closeCs();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && caseStudyModalEl && !caseStudyModalEl.classList.contains('hidden')) {
        closeCs();
      }
    });

    window.addEventListener('benjamin:open-case-study', (e) => {
      const id = (e && e.detail && e.detail.id) || 'aff';
      closeIndexIfOpen();
      renderCaseStudyContent(id);
      openAnimatedModal(caseStudyModalEl);
      playSfx(['E5', 'G5']);
      setTimeout(() => document.getElementById('case-study-close-btn')?.focus(), 30);
    });
  }

  /* ==================== FEATURE 4: KEYBOARD SHORTCUTS CHEAT-SHEET MODAL (#43) ==================== */
  let shortcutsModalEl = null;

  function initShortcutsModal() {
    const root = document.getElementById('shortcuts-modal-root');
    if (!root) return;

    const groups = [
      {
        title: 'Navigation',
        items: [
          { key: '0 – 8', desc: 'Jump directly to Rooms 00–08', tryId: null },
          { key: 'I', desc: 'Open / close Architectural Charcoal Index', tryId: 'index' },
          { key: 'M', desc: 'Switch Tour Diorama ↔ Plain .md', tryId: 'mode' },
          { key: 'P', desc: 'Start / pause Cinema Auto-Tour', tryId: 'tour' },
        ],
      },
      {
        title: 'Labs & Tools',
        items: [
          { key: '⌘K / Ctrl+K', desc: 'Open Interactive Forensic Shell', tryId: 'shell' },
          { key: 'D', desc: 'Open Recruiter Executive Folio', tryId: 'dossier' },
          { key: 'X', desc: 'Toggle Forensic X-Ray Blueprint', tryId: 'xray' },
          { key: '?', desc: 'Open this shortcuts reference', tryId: null },
        ],
      },
      {
        title: 'Living Atmosphere & Secrets',
        items: [
          { key: 'Fox & Vault', desc: 'Inspect sculpted fox & field mouse oak vault', tryId: 'chase' },
          { key: 'Fresnel Lamp', desc: '3-state studio spotlight (Off/Warm/Dramatic)', tryId: 'lamp' },
          { key: 'Astrolabe', desc: 'Click Greenwich brass sphere for star shower', tryId: 'astrolabe' },
          { key: '↑↑↓↓←→←→BA', desc: 'Konami Code atelier celebration & secret stamp', tryId: null },
        ],
      },
    ];

    const groupsHtml = groups.map((g) => `
      <div class="space-y-2.5">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-signal">${esc(g.title)}</span>
        <div class="divide-y divide-ink/12 border-t border-ink/15">
          ${g.items.map((it) => `
            <div class="py-2.5 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <kbd class="px-2 py-0.5 bg-cream border border-ink/25 font-mono text-[11px] font-medium text-ink shrink-0">${esc(it.key)}</kbd>
                <span class="text-xs font-light text-ink/80 truncate">${esc(it.desc)}</span>
              </div>
              ${it.tryId ? `<button type="button" data-sc-try="${esc(it.tryId)}" class="sc-try-btn font-mono text-[10px] uppercase tracking-wider text-emerald hover:text-signal border-b border-emerald/35 hover:border-signal pb-0.5 shrink-0 transition-colors">Try</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    root.innerHTML = `
      <div id="shortcuts-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="shortcuts-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/75 backdrop-blur-sm p-2.5 sm:p-6 flex items-center justify-center">
        <div class="w-full max-w-3xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
          <div class="px-4 sm:px-8 py-3.5 sm:py-5 bg-cream border-b border-ink/15 flex items-baseline justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <p class="font-typewriter text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-signal truncate">FIELD MANUAL // CONTROLS</p>
              <h2 id="shortcuts-modal-title" class="font-display font-light text-xl sm:text-3xl text-ink tracking-tight mt-0.5 truncate">
                Keyboard <em class="font-serif italic">Shortcuts.</em>
              </h2>
            </div>
            <button type="button" id="shortcuts-close-btn" aria-label="Close Keyboard Shortcuts" class="font-mono text-xs uppercase tracking-widest text-ink/65 hover:text-ink border-b border-ink/30 hover:border-ink pb-0.5 transition-colors shrink-0">
              close [esc]
            </button>
          </div>
          <div class="px-4 sm:px-8 py-4 sm:py-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            ${groupsHtml}
          </div>
        </div>
      </div>
    `;

    shortcutsModalEl = document.getElementById('shortcuts-modal');
    const closeSc = () => closeAnimatedModal(shortcutsModalEl);

    document.getElementById('shortcuts-close-btn')?.addEventListener('click', closeSc);
    shortcutsModalEl.addEventListener('click', (e) => {
      if (e.target === shortcutsModalEl) closeSc();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && shortcutsModalEl && !shortcutsModalEl.classList.contains('hidden')) {
        closeSc();
      }
    });

    shortcutsModalEl.querySelectorAll('.sc-try-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-sc-try');
        closeSc();
        setTimeout(() => {
          if (act === 'index' && typeof api().openIndex === 'function') api().openIndex();
          else if (act === 'mode' && typeof api().setViewMode === 'function') {
            api().setViewMode(api().getMode && api().getMode() === 'watch' ? 'read' : 'watch');
          } else if (act === 'tour') document.getElementById('auto-tour-btn')?.click();
          else if (act === 'shell' && typeof api().openShell === 'function') api().openShell();
          else if (act === 'dossier') openRecruiterDossierForLens();
          else if (act === 'xray') document.getElementById('xray-toggle-btn')?.click();
          else if (act === 'chase') {
            if (typeof api().scrollToSelector === 'function') api().scrollToSelector('#scene-hero');
            setTimeout(() => document.getElementById('hero-prop-figure')?.click(), 380);
          } else if (act === 'lamp') {
            if (typeof api().scrollToSelector === 'function') api().scrollToSelector('#scene-hero');
            setTimeout(() => document.getElementById('hero-prop-lamp')?.click(), 380);
          } else if (act === 'astrolabe') {
            if (typeof api().scrollToSelector === 'function') api().scrollToSelector('#scene-end');
            setTimeout(() => document.getElementById('outro-astrolabe-wrap')?.click(), 420);
          }
        }, 160);
      });
    });

    window.addEventListener('benjamin:open-shortcuts', () => {
      closeIndexIfOpen();
      openAnimatedModal(shortcutsModalEl);
      playSfx('E5');
      setTimeout(() => document.getElementById('shortcuts-close-btn')?.focus(), 30);
    });
  }

  /* ==================== FEATURE 5: CRYPTOGRAPHIC VISIT RECEIPT (#50) ==================== */
  function initVisitReceiptStamper() {
    const mount = document.getElementById('mount-evidence-stamp');
    if (!mount) return;

    mount.innerHTML = `
      <div class="space-y-4 font-mono text-xs">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div class="space-y-1">
            <span class="block text-[10px] uppercase tracking-[0.2em] text-paper/50">Archival Visit Receipt // SHA-256 Proof of Inspection</span>
            <p class="font-display font-light text-sm text-paper/75">Stamp a signed cryptographic receipt of your visit to benjamin.christy.</p>
          </div>
          <form id="evidence-stamp-form" class="flex flex-col sm:flex-row sm:flex-nowrap sm:items-center gap-3 w-full sm:w-auto">
            <label for="stamp-visitor-input" class="sr-only">Optional name or initials</label>
            <input id="stamp-visitor-input" type="text" maxlength="48" placeholder="Your name / initials (optional)" class="w-full sm:w-52 bg-transparent border-b border-paper/30 focus:border-brass focus:outline-none py-1.5 text-xs text-paper placeholder-paper/40" />
            <button type="submit" id="stamp-generate-btn" class="px-4 py-2 sm:py-1.5 border border-paper/35 text-paper hover:border-phosphor hover:text-phosphor transition-colors shrink-0">
              Stamp Visit Receipt
            </button>
          </form>
        </div>
        <div id="evidence-stamp-output" class="hidden border border-paper/15 bg-obsidian/80 p-5 space-y-3"></div>
      </div>
    `;

    const form = mount.querySelector('#evidence-stamp-form');
    const input = mount.querySelector('#stamp-visitor-input');
    const out = mount.querySelector('#evidence-stamp-output');
    if (!form || !out) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      syncExistingClues();
      const visitor = (input && input.value.trim()) || 'Anonymous Inspector';
      const issuedUtc = new Date().toISOString();
      const londonNow = getLondonTimestamp();
      const startTs = typeof api().getStartTime === 'function' ? api().getStartTime() : Date.now();
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTs) / 1000));
      const totalClues = unlockedClues.size + (bonusDialUnlocked ? 1 : 0) + (bonusKonamiUnlocked ? 1 : 0);

      const payload = `benjamin.christy|VISIT_RECEIPT|${visitor}|${issuedUtc}|${londonNow}|clues=${totalClues}|dur=${elapsedSec}s`;
      const digest = await computeSha256(payload);
      const receiptId = `RCP-${digest.slice(0, 4).toUpperCase()}-${digest.slice(4, 8).toUpperCase()}`;

      const plainReceipt = [
        '==================================================',
        '  benjamin.christy — LONDON ATELIER VISIT RECEIPT',
        '==================================================',
        `Receipt ID   : ${receiptId}`,
        `Inspector    : ${visitor}`,
        `London Time  : ${londonNow}`,
        `Issued (UTC) : ${issuedUtc}`,
        `Clues Logged : ${unlockedClues.size}/5 core${bonusDialUnlocked ? ' + Dial ★' : ''}${bonusKonamiUnlocked ? ' + Konami ★' : ''}`,
        `Session Span : ${elapsedSec}s`,
        `SHA-256 Hash : ${digest}`,
        `Portfolio    : ${SITE_URL}`,
        '==================================================',
      ].join('\n');

      out.classList.remove('hidden');
      out.innerHTML = `
        <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-paper/12 pb-2.5">
          <span class="text-[10px] uppercase tracking-[0.2em] text-phosphor">RECEIPT STAMPED · <span id="stamp-rcp-id">${esc(receiptId)}</span></span>
          <span class="text-[10px] text-paper/55">${esc(londonNow)}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
          <div><span class="block text-[9px] uppercase text-paper/45">Inspector</span><span class="text-paper">${esc(visitor)}</span></div>
          <div><span class="block text-[9px] uppercase text-paper/45">Clues Verified</span><span class="text-brass">${unlockedClues.size}/5${bonusDialUnlocked || bonusKonamiUnlocked ? ' + ★' : ''}</span></div>
          <div><span class="block text-[9px] uppercase text-paper/45">Session Duration</span><span class="text-paper">${elapsedSec}s</span></div>
        </div>
        <div class="space-y-1">
          <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">SHA-256 Verification Digest</span>
          <p id="stamp-digest-el" class="text-[11px] text-phosphor break-all select-all p-2.5 bg-midnight/90 border border-paper/10">${esc(digest)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 pt-1">
          <button type="button" id="stamp-copy-btn" class="px-3.5 py-1.5 bg-phosphor text-ink font-medium hover:bg-paper transition-colors">Copy Receipt</button>
          <button type="button" id="stamp-download-btn" class="px-3.5 py-1.5 border border-paper/25 text-paper hover:border-paper transition-colors">Download .txt ↓</button>
        </div>
      `;

      scrambleEl(out.querySelector('#stamp-rcp-id'), receiptId, 280);
      scrambleEl(out.querySelector('#stamp-digest-el'), digest, 480);
      playSfx(['E5', 'G5', 'B5']);

      out.querySelector('#stamp-copy-btn')?.addEventListener('click', () => copyVal(plainReceipt, 'Visit Receipt'));
      out.querySelector('#stamp-download-btn')?.addEventListener('click', () => {
        downloadBlobFile('BENJAMIN_Visit_Receipt.txt', plainReceipt, 'text/plain;charset=utf-8');
      });

      if (typeof api().refreshScroll === 'function') api().refreshScroll();
    });
  }

  /* ==================== FEATURE 6: SKILLS -> PROOF CROSS-LINKER (#51) ==================== */
  const SKILL_PROOFS = {
    Kotlin: { label: 'Room 02 Build & Native Android', proof: 'Primary language for reactive Android apps structured with MVVM, Coroutines, and Retrofit.', target: '#scene-build' },
    Java: { label: 'Room 02 Build & Native Android', proof: 'Production Android SDK & JVM fundamentals built for resilient mobile lifecycles.', target: '#scene-build' },
    Python: { label: 'Auto Forensics & pcaplens', proof: 'Powers Auto Forensics (Ollama + SHA-256 citation verification), OSINT Insight, and pcaplens.', target: '#scene-work', exhibit: 'aff' },
    'C++': { label: 'Middlesex BSc (Hons) Systems', proof: 'Low-level systems & memory fundamentals applied during BSc Cybersecurity & Digital Forensics.', target: '#scene-log' },
    JavaScript: { label: 'benjamin.christy Live Instruments', proof: 'Client-side Web Crypto SHA-256, Entropy Inspector, Kill-Chain Workbench, and GitHub Dispatch.', target: '#scene-github' },
    PHP: { label: 'Web Application Engineering & Audit', proof: 'Server-side web application development and security review fundamentals.', target: '#scene-build' },
    SQL: { label: 'Structured Evidence & Persistence', proof: 'Relational schema design, log querying, and Android local storage architecture.', target: '#scene-build' },
    'Android SDK': { label: 'Room 02 Isometric Build Stack', proof: 'Layer 01 presentation engineering across Activities, Fragments, and native SDK APIs.', target: '#scene-build' },
    'Activity Lifecycle': { label: 'Room 02 Isometric Build Stack', proof: 'State-safe Android Activity & Fragment lifecycle orchestration under rotation and process death.', target: '#scene-build' },
    'XML Layouts': { label: 'Room 02 Isometric Build Stack', proof: 'Responsive native Android UI hierarchies engineered for clarity and smooth rendering.', target: '#scene-build' },
    Coroutines: { label: 'Room 02 Isometric Build Stack', proof: 'Structured Kotlin concurrency keeping I/O and network operations off the main thread.', target: '#scene-build' },
    'MVVM Concepts': { label: 'Room 02 Isometric Build Stack', proof: 'Clean separation of UI state, ViewModels, and typed repositories for testable mobile apps.', target: '#scene-build' },
    Retrofit: { label: 'Room 02 Isometric Build Stack', proof: 'Typed REST API clients with strict deserialization boundaries and error handling.', target: '#scene-build' },
    'REST / JSON': { label: 'OSINT Insight & Android Stack', proof: 'Multi-API JSON collectors in OSINT Insight and typed mobile API integrations.', target: '#scene-work', exhibit: 'osint' },
    Git: { label: 'Open Source Contributor (2022–Now)', proof: 'Shipped features and bug fixes via pull requests, code review, and distributed Agile Git workflows.', target: '#scene-github' },
    Docker: { label: 'Self-Hosted Tooling Delivery', proof: 'Containerized, reproducible deployment pipelines for self-hosted OSINT and DFIR tools.', target: '#scene-build' },
    Autopsy: { label: 'Room 04 Darkroom & BSc DFIR', proof: 'Disk image investigations, deleted file recovery, and timeline reconstruction at Middlesex.', target: '#scene-investigate', darkroomTab: 'carver' },
    EnCase: { label: 'Middlesex BSc Digital Forensics', proof: 'Court-admissible evidence acquisition, verification hashing, and artefact recovery.', target: '#scene-investigate', darkroomTab: 'carver' },
    Wireshark: { label: 'pcaplens & Network Forensics', proof: 'Deep packet inspection paired with pcaplens automated flow triage and custody digests.', target: '#scene-work', exhibit: 'pcap' },
    Metasploit: { label: 'MSc CST4552 Penetration Testing', proof: 'Controlled exploitation, scoping, and proof-of-concept verification in Middlesex MSc labs.', target: '#scene-break' },
    'Incident Response': { label: 'Room 05 Red vs. Blue Kill-Chain', proof: 'Live multi-stage containment playbooks across perimeter, API, server, and evidence vault.', target: '#scene-killchain' },
    'Threat Detection': { label: 'Room 05 Kill-Chain & pcaplens', proof: 'MITRE ATT&CK signal detection across brute-force, LLM prompt injection, and C2 beacons.', target: '#scene-killchain' },
    'Malware Analysis': { label: 'Room 04 File Hasher & Entropy Lab', proof: 'Magic-byte masquerading detection, Shannon entropy packing analysis, and hex inspection.', target: '#scene-investigate', darkroomTab: 'hasher' },
    'Network Forensics': { label: 'Exhibit 03: pcaplens', proof: 'Triaging packet captures into SHA-256 signed chain-of-custody findings reports.', target: '#scene-work', exhibit: 'pcap' },
    'Vulnerability Assessment': { label: 'Room 03 Break (Legally)', proof: 'Systematic attack-surface probing, risk triage, and evidence-backed remediation.', target: '#scene-break' },
    'Red/Blue Team': { label: 'Room 05 Kill-Chain Workbench', proof: 'Adversarial attack/defence drills from Middlesex BSc & MSc brought to life in Room 05.', target: '#scene-killchain' },
    'Windows 10/11': { label: 'Endpoint Forensics & Hardening', proof: 'Endpoint artefact analysis, registry/event triage, and workstation administration.', target: '#scene-investigate', darkroomTab: 'hasher' },
    'Windows Server 2019': { label: 'Enterprise Systems & AD Practice', proof: 'Server administration, authentication log auditing, and domain hardening drills.', target: '#scene-killchain' },
    Linux: { label: 'DFIR Tooling & Forensic Shell', proof: 'Daily driver for Python DFIR pipelines, ELF binary inspection, and shell triage.', target: '#scene-investigate', darkroomTab: 'carver' },
    macOS: { label: 'Cross-Platform Engineering', proof: 'Unix development workflows, Docker containers, and multi-OS security testing.', target: '#scene-log' },
    FreeBSD: { label: 'Hardened Unix Systems', proof: 'Hands-on Unix networking, packet filtering, and security-focused server administration.', target: '#scene-log' },
    'Microsoft 365': { label: 'Enterprise Identity & Governance', proof: 'Cloud productivity administration, audit logs, and security posture fundamentals.', target: '#scene-log' },
    'Azure AD': { label: 'Identity & Access Controls', proof: 'Directory authentication, conditional access concepts, and enterprise IAM fundamentals.', target: '#scene-log' },
    'AWS & Azure Basics': { label: 'Cloud Infrastructure Security', proof: 'Foundational cloud compute, IAM least-privilege, and network boundary security.', target: '#scene-log' },
    GDPR: { label: 'Middlesex BSc Evidence Governance', proof: 'Lawful data minimization, privacy-by-design, and compliant forensic evidence handling.', target: '#scene-log' },
    'ISO/IEC 27001': { label: 'Information Security Governance', proof: 'ISMS risk controls, auditability, and security management frameworks studied at Middlesex.', target: '#scene-log' },
    'ISO/IEC 27000': { label: 'Security Standards Vocabulary', proof: 'Foundational information security principles, CIA triad governance, and compliance alignment.', target: '#scene-log' },
    'ISO/IEC 27014': { label: 'Governance of Information Security', proof: 'Board-level security oversight, accountability chains, and measurable control evaluation.', target: '#scene-log' },
  };

  function initSkillProofCrossLinker() {
    const bar = document.getElementById('skill-proof-bar');
    if (!bar) return;

    function handleSkillSelect(skill) {
      if (!skill) return;
      const entry = SKILL_PROOFS[skill] || {
        label: 'Verified Capability',
        proof: `Applied across Benjamin Christy's cybersecurity, DFIR, and software engineering projects.`,
        target: '#scene-work',
      };

      bar.classList.remove('hidden');
      bar.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 bg-ink text-paper text-[10px] uppercase tracking-wider">${esc(skill)}</span>
              <span class="text-emerald font-medium">${esc(entry.label)}</span>
            </div>
            <p class="font-display font-light text-sm text-ink/85">${esc(entry.proof)}</p>
          </div>
          <div class="flex items-center gap-4 shrink-0">
            <button type="button" id="skill-proof-jump" class="text-signal hover:text-ink border-b border-signal/50 hover:border-ink pb-0.5 font-medium transition-colors">
              Jump to proof →
            </button>
            <button type="button" id="skill-proof-close" aria-label="Dismiss skill proof" class="text-ink/50 hover:text-ink text-sm px-1">×</button>
          </div>
        </div>
      `;

      playSfx('E5');

      bar.querySelector('#skill-proof-jump')?.addEventListener('click', () => {
        if (entry.darkroomTab && typeof api().selectDarkroomTab === 'function') {
          api().selectDarkroomTab(entry.darkroomTab);
        }
        if (entry.exhibit) {
          document.querySelector(`.exhibit-tab[data-exhibit="${entry.exhibit}"]`)?.click();
        }
        if (entry.target && typeof api().scrollToSelector === 'function') {
          api().scrollToSelector(entry.target);
        }
      });

      bar.querySelector('#skill-proof-close')?.addEventListener('click', () => {
        bar.classList.add('hidden');
        document.querySelectorAll('.tk-chip.skill-active').forEach((c) => {
          c.classList.remove('skill-active');
          c.setAttribute('aria-pressed', 'false');
        });
      });
    }

    if (typeof api().addSkillChipHooks === 'function') {
      api().addSkillChipHooks((skill) => handleSkillSelect(skill));
    } else {
      window.addEventListener('benjamin:skill-select', (e) => {
        if (e && e.detail && e.detail.skill) handleSkillSelect(e.detail.skill);
      });
    }
  }

  /* ==================== FEATURE 7: FIELD CLEARANCE & SVG CERTIFICATE (#52, #53) ==================== */
  const MILESTONES = [
    {
      id: 'carver',
      title: 'Carved 4 Hex Artefacts',
      section: '#scene-investigate',
      darkroomTab: 'carver',
      actionLabel: 'Open Hex Carver →',
      hint: 'Locate all 4 magic-byte headers (PCAP, ZIP/APK, ELF, JPEG) on the Room 04 light-table to seal the raw disk bundle.',
    },
    {
      id: 'hasher',
      title: 'Analyzed File Entropy & Magic Bytes',
      section: '#scene-investigate',
      darkroomTab: 'hasher',
      actionLabel: 'Open File Hasher →',
      hint: 'Switch to Tab 02 in Room 04 and drop a file or inspect the spoofed .pdf sample in the File Hasher & Entropy Lab.',
    },
    {
      id: 'killchain',
      title: 'Contained Kill-Chain Attack',
      section: '#scene-killchain',
      actionLabel: 'Open Kill-Chain Lab →',
      hint: 'Launch a Red Team attack scenario and deploy the matching Blue Team countermeasure in Room 05.',
    },
    {
      id: 'fracture',
      title: 'Stress-Tested & Re-Hardened Surface',
      section: '#scene-break',
      actionLabel: 'Open Kintsugi Vault →',
      hint: 'Fracture slabs in the Room 03 Portland limestone kintsugi wall to reveal breach telemetry, then click "restore symmetry ↺".',
    },
    {
      id: 'shell',
      title: 'Ran Forensic Shell Recon / CTF',
      section: null,
      actionType: 'shell',
      actionLabel: 'Open Shell (>_) →',
      hint: 'Open the Forensic Shell (>_ or Cmd/Ctrl+K) and run "nmap benjamin" or "ctf".',
    },
  ];

  const SECRET_DIAL_CLUE = 'dial';
  const SECRET_KONAMI_CLUE = 'konami';
  const MILESTONE_IDS = new Set(MILESTONES.map((m) => m.id));
  const unlockedClues = new Set();
  let bonusDialUnlocked = false;
  let bonusKonamiUnlocked = false;
  const certState = {
    tier: null,
    clueKey: '',
    issuedAt: '',
    certId: '',
    hash: '',
  };
  let clearanceModalEl = null;

  function bonusCount() {
    return (bonusDialUnlocked ? 1 : 0) + (bonusKonamiUnlocked ? 1 : 0);
  }

  function syncExistingClues() {
    unlockedClues.clear();
    bonusDialUnlocked = false;
    bonusKonamiUnlocked = false;
    const store = api()._clues;
    if (store && typeof store.forEach === 'function') {
      store.forEach((id) => {
        const norm = String(id || '').trim().toLowerCase();
        if (MILESTONE_IDS.has(norm)) unlockedClues.add(norm);
        if (norm === SECRET_DIAL_CLUE) bonusDialUnlocked = true;
        if (norm === SECRET_KONAMI_CLUE) bonusKonamiUnlocked = true;
      });
    }
  }

  function getClearanceTier(count) {
    if (count >= 5) return { name: 'LEAD INVESTIGATOR', badgeCls: 'bg-phosphor text-ink', unlocked: true };
    if (count >= 3) return { name: 'ANALYST', badgeCls: 'bg-brass text-ink', unlocked: true };
    return { name: 'RECON TRAINEE', badgeCls: 'bg-ink/10 text-ink/70', unlocked: false };
  }

  async function ensureCertificateHash() {
    const count = unlockedClues.size;
    const tierInfo = getClearanceTier(count);
    if (!tierInfo.unlocked) {
      certState.tier = null;
      certState.clueKey = '';
      certState.hash = '';
      return;
    }
    const allIds = Array.from(unlockedClues).sort();
    if (bonusDialUnlocked) allIds.push(SECRET_DIAL_CLUE);
    if (bonusKonamiUnlocked) allIds.push(SECRET_KONAMI_CLUE);
    const sorted = allIds.join(',');
    const key = `${tierInfo.name}|${sorted}`;
    if (certState.clueKey === key && certState.hash) return;

    const issuedAt = new Date().toISOString();
    const bonusTag = `${bonusDialUnlocked ? '+DIAL' : ''}${bonusKonamiUnlocked ? '+KONAMI' : ''}`;
    const payload = `benjamin.christy|FIELD_CLEARANCE|${tierInfo.name}|${count}/5${bonusTag}|${sorted}|${issuedAt}`;
    const digest = await computeSha256(payload);
    certState.tier = tierInfo.name;
    certState.clueKey = key;
    certState.issuedAt = issuedAt;
    certState.hash = digest;
    certState.certId = `CLR-${digest.slice(0, 4).toUpperCase()}-${digest.slice(4, 8).toUpperCase()}`;
  }

  function buildStandaloneSvgCertificate() {
    const bCount = bonusCount();
    const cluesStr = `${unlockedClues.size} / ${MILESTONES.length} CORE CLUES${bCount > 0 ? ` + ${bCount} SECRET STAMP${bCount > 1 ? 'S' : ''}` : ''}`;
    const utcStr = `${certState.issuedAt.replace('T', ' ').slice(0, 19)} UTC`;
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <rect width="960" height="540" fill="#0E3A2F" />
  <rect x="24" y="24" width="912" height="492" fill="none" stroke="#F5F0E6" stroke-opacity="0.24" stroke-width="1.5" />
  <rect x="34" y="34" width="892" height="472" fill="none" stroke="#E5A93C" stroke-opacity="0.22" stroke-width="1" />

  <text x="64" y="92" fill="#E5A93C" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" letter-spacing="3">BENJAMIN.CHRISTY // LONDON ARCHIVAL ATELIER // SHA-256</text>
  <text x="64" y="152" fill="#F5F0E6" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="46">Field Clearance Certificate</text>

  <line x1="64" y1="184" x2="730" y2="184" stroke="#F5F0E6" stroke-opacity="0.22" stroke-width="1" />

  <text x="64" y="226" fill="#F5F0E6" fill-opacity="0.55" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2">CLEARANCE TIER</text>
  <text x="64" y="256" fill="#C8F560" font-family="ui-monospace, monospace" font-size="22" font-weight="700">${escXml(certState.tier)}</text>

  <text x="340" y="226" fill="#F5F0E6" fill-opacity="0.55" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2">CERTIFICATE ID</text>
  <text x="340" y="256" fill="#E5A93C" font-family="ui-monospace, monospace" font-size="20">${escXml(certState.certId)}</text>

  <text x="580" y="226" fill="#F5F0E6" fill-opacity="0.55" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2">ISSUED</text>
  <text x="580" y="256" fill="#F5F0E6" font-family="ui-monospace, monospace" font-size="16">${escXml(utcStr)}</text>

  <text x="64" y="314" fill="#F5F0E6" fill-opacity="0.55" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2">VERIFIED MILESTONES</text>
  <text x="64" y="340" fill="#F5F0E6" font-family="ui-monospace, monospace" font-size="15">${escXml(cluesStr)}</text>

  <rect x="64" y="376" width="832" height="68" fill="#14191F" stroke="#E5A93C" stroke-opacity="0.45" />
  <text x="82" y="398" fill="#F5F0E6" fill-opacity="0.55" font-family="ui-monospace, monospace" font-size="10" letter-spacing="2">SHA-256 VERIFICATION DIGEST</text>
  <text x="82" y="426" fill="#C8F560" font-family="ui-monospace, monospace" font-size="14">${escXml(certState.hash)}</text>

  <text x="64" y="482" fill="#F5F0E6" fill-opacity="0.6" font-family="ui-monospace, monospace" font-size="11">BENJAMIN CHRISTY · NORTHOLT, LONDON · https://gamemaster007.github.io/</text>

  <!-- Lacquer Crimson Archival Wax Seal -->
  <g transform="translate(830, 128) rotate(-9)">
    <circle cx="0" cy="0" r="64" fill="#C83226" />
    <circle cx="0" cy="0" r="55" fill="none" stroke="#F5F0E6" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.88" />
    <circle cx="0" cy="0" r="44" fill="none" stroke="#F5F0E6" stroke-width="1" opacity="0.72" />
    <text x="0" y="-12" text-anchor="middle" fill="#F5F0E6" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="2">SEALED</text>
    <text x="0" y="8" text-anchor="middle" fill="#F5F0E6" font-family="Georgia, serif" font-style="italic" font-size="20">SHA-256</text>
    <text x="0" y="25" text-anchor="middle" fill="#F5F0E6" font-family="ui-monospace, monospace" font-size="8.5" letter-spacing="1.4">LONDON ATELIER</text>
  </g>
</svg>`;
  }

  function renderClearanceHudPill(justUnlocked) {
    const slot = document.getElementById('clearance-hud-slot');
    if (!slot) return;
    const count = unlockedClues.size;
    const total = MILESTONES.length;
    const bCount = bonusCount();
    const bonusSuffix = bCount > 0 ? ` (+${bCount} ★)` : '';

    const dotCls = count >= 5 || bCount > 0
      ? 'bg-signal'
      : count >= 3
        ? 'bg-phosphor'
        : count >= 1
          ? 'bg-brass'
          : 'bg-paper/45';

    slot.innerHTML = `
      <button type="button" id="clearance-hud-btn" title="Open Field Investigation Clearance Tracker" class="inline-flex items-center gap-2 font-mono text-xs font-medium text-paper hover:text-brass underline-offset-4 hover:underline transition-colors">
        <span class="w-2 h-2 rounded-full ${dotCls} shrink-0"></span>
        <span>Field Clues: ${count}/${total}${bonusSuffix}</span>
      </button>
    `;

    const btn = slot.querySelector('#clearance-hud-btn');
    if (btn) {
      btn.addEventListener('click', openClearanceModal);
      if (justUnlocked) {
        btn.classList.add('text-brass');
        setTimeout(() => btn.classList.remove('text-brass'), 900);
      }
    }
  }

  async function renderClearanceModalBody(animateDecode) {
    if (!clearanceModalEl) return;
    const body = clearanceModalEl.querySelector('#clearance-modal-body');
    if (!body) return;

    const count = unlockedClues.size;
    const total = MILESTONES.length;
    const bCount = bonusCount();
    const pct = Math.round((count / total) * 100);
    const tierInfo = getClearanceTier(count);

    if (tierInfo.unlocked) {
      await ensureCertificateHash();
    }

    const milestonesHtml = MILESTONES.map((m, idx) => {
      const done = unlockedClues.has(m.id);
      const statusEl = done
        ? '<span class="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald font-medium shrink-0">Verified ✓</span>'
        : `<button type="button" data-clue-jump="${esc(m.id)}" class="clearance-jump-btn font-mono text-[11px] text-ink hover:text-signal border-b border-ink/35 hover:border-signal pb-0.5 transition-colors shrink-0">${esc(m.actionLabel)}</button>`;

      return `
        <div class="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
          <div class="space-y-1 min-w-0">
            <div class="flex items-baseline gap-3">
              <span class="font-serif italic text-xl ${done ? 'text-emerald' : 'text-signal'}">0${idx + 1}</span>
              <h4 class="font-display font-medium text-base ${done ? 'text-ink' : 'text-ink/85'}">${esc(m.title)}</h4>
            </div>
            <p class="font-mono text-[11px] text-ink/60 leading-relaxed pl-7">
              ${done ? 'Milestone verified & cryptographically logged in session evidence.' : esc(m.hint)}
            </p>
          </div>
          ${statusEl}
        </div>
      `;
    }).join('');

    let certSectionHtml = '';
    if (tierInfo.unlocked && certState.hash) {
      certSectionHtml = `
        <div class="relative bg-emerald text-paper border border-ink/25 p-6 space-y-5 overflow-hidden">
          <div id="clearance-wax-seal" aria-hidden="true" class="pointer-events-none select-none absolute -top-2 right-4 sm:right-6 w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
            <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-[0_6px_14px_rgba(200,50,38,0.45)]">
              <circle cx="50" cy="50" r="44" fill="#C83226" />
              <circle cx="50" cy="50" r="38" fill="none" stroke="#F5F0E6" stroke-width="1.2" stroke-dasharray="2.5 2.5" opacity="0.85" />
              <circle cx="50" cy="50" r="30" fill="none" stroke="#F5F0E6" stroke-width="1" opacity="0.7" />
              <text x="50" y="42" text-anchor="middle" fill="#F5F0E6" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" letter-spacing="1.4">SEALED</text>
              <text x="50" y="55" text-anchor="middle" fill="#F5F0E6" font-family="Instrument Serif, serif" font-style="italic" font-size="14">SHA-256</text>
              <text x="50" y="66" text-anchor="middle" fill="#F5F0E6" font-family="JetBrains Mono, monospace" font-size="6.5" letter-spacing="1.2">ATELIER</text>
            </svg>
          </div>

          <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-paper/15 pb-4 pr-20 sm:pr-24">
            <div>
              <span class="block font-typewriter text-[11px] uppercase tracking-[0.18em] text-brass">SHA-256 Signed Credential</span>
              <h3 class="font-serif italic text-2xl sm:text-3xl text-paper mt-0.5">London Atelier Field Clearance Certificate</h3>
            </div>
            <span class="px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider ${tierInfo.badgeCls}">
              ${esc(tierInfo.name)}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-paper/12 pb-4 font-mono text-[11px]">
            <div>
              <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Certificate ID</span>
              <span id="clearance-cert-id" class="text-brass mt-1 block">${esc(certState.certId)}</span>
            </div>
            <div>
              <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Milestones Verified</span>
              <span class="text-phosphor mt-1 block">${count} / ${total} CLUES${bCount > 0 ? ` + ${bCount} ★` : ''}</span>
            </div>
            <div>
              <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Issued (UTC)</span>
              <span class="text-paper mt-1 block">${esc(certState.issuedAt.replace('T', ' ').slice(0, 19))}Z</span>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between font-mono text-[10px]">
              <span class="text-paper/45 uppercase tracking-[0.18em]">SHA-256 Verification Hash</span>
              <span class="text-phosphor">INTEGRITY SEALED ✓</span>
            </div>
            <p id="clearance-cert-hash" class="font-mono text-[11px] text-phosphor break-all select-all p-3 bg-obsidian border border-paper/15">${esc(certState.hash)}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 font-mono text-xs pt-1">
            <button type="button" id="clearance-copy-hash-btn" class="px-3.5 py-2 bg-phosphor text-ink font-medium hover:bg-paper transition-colors">
              Copy Hash
            </button>
            <button type="button" id="clearance-copy-cert-btn" class="px-3.5 py-2 border border-paper/25 text-paper hover:border-paper transition-colors">
              Copy Signed Text
            </button>
            <button type="button" id="clearance-download-svg-btn" class="px-3.5 py-2 bg-signal text-paper hover:bg-paper hover:text-ink transition-colors font-medium">
              Download SVG Certificate ↓
            </button>
          </div>
        </div>
      `;
    } else {
      const needed = Math.max(1, 3 - count);
      certSectionHtml = `
        <div class="p-5 border border-dashed border-ink/25 bg-cream/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1">
            <span class="font-typewriter text-[11px] uppercase tracking-[0.18em] text-signal">Certificate Locked</span>
            <p class="text-xs sm:text-sm font-light text-ink/80">
              Verify <strong class="font-medium text-ink">${needed} more clue${needed === 1 ? '' : 's'}</strong> to mint your SHA-256 signed <strong class="font-medium text-ink">ANALYST</strong> certificate (or all 5 for <strong class="font-medium text-ink">LEAD INVESTIGATOR</strong>).
            </p>
          </div>
          <span class="font-serif italic text-2xl text-ink/60 shrink-0">${count} / 3</span>
        </div>
      `;
    }

    const bonusSecretsHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="p-3.5 border ${bonusDialUnlocked ? 'border-signal/60 bg-signal/[0.06]' : 'border-dashed border-ink/20 bg-cream/40'} space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-display font-medium text-sm text-ink"><span class="font-serif italic text-signal mr-1.5">★</span>Brass Cipher Dial</span>
            ${bonusDialUnlocked
              ? '<span class="px-2 py-0.5 bg-signal text-paper font-mono text-[9px] uppercase">SEALED ★</span>'
              : '<button type="button" id="clearance-jump-dial" class="font-mono text-[10px] text-emerald hover:text-signal underline-offset-4 hover:underline">Room 01 →</button>'}
          </div>
          <p class="font-mono text-[10px] text-ink/60 leading-relaxed">
            ${bonusDialUnlocked ? '360° mechanical brass dial alignment unlocked & stamped.' : 'Spin Room 01 brass dial a full 360° to crack the hidden hash.'}
          </p>
        </div>
        <div class="p-3.5 border ${bonusKonamiUnlocked ? 'border-signal/60 bg-signal/[0.06]' : 'border-dashed border-ink/20 bg-cream/40'} space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-display font-medium text-sm text-ink"><span class="font-serif italic text-signal mr-1.5">★</span>Konami Easter Egg</span>
            ${bonusKonamiUnlocked
              ? '<span class="px-2 py-0.5 bg-signal text-paper font-mono text-[9px] uppercase">SEALED ★</span>'
              : '<span class="font-mono text-[10px] text-ink/45">↑↑↓↓←→←→BA</span>'}
          </div>
          <p class="font-mono text-[10px] text-ink/60 leading-relaxed">
            ${bonusKonamiUnlocked ? 'Classic studio Konami sequence unlocked & stamped.' : 'Enter the classic Konami key sequence anywhere on the page.'}
          </p>
        </div>
      </div>
    `;

    body.innerHTML = `
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
          <span class="text-ink/70 uppercase tracking-[0.16em]">Field Progress: ${count} / ${total}${bCount > 0 ? ` (+${bCount} SECRET)` : ''}</span>
          <div class="flex items-center gap-3">
            <span class="px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${tierInfo.badgeCls}">Tier: ${esc(tierInfo.name)}</span>
            ${(count > 0 || bCount > 0) ? '<button type="button" id="clearance-reset-btn" class="text-[10px] uppercase tracking-wider text-ink/50 hover:text-signal underline-offset-4 hover:underline transition-colors">Reset Investigation</button>' : ''}
          </div>
        </div>
        <div class="w-full h-[3px] bg-ink/15 overflow-hidden">
          <div id="clearance-progress-fill" style="width:${animateDecode && !prefersReducedMotion() ? 0 : pct}%" class="h-full bg-signal transition-all duration-500"></div>
        </div>
      </div>

      ${certSectionHtml}

      ${bonusSecretsHtml}

      <div class="space-y-1">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Investigation Milestones (persisted locally)</span>
        <div class="divide-y divide-ink/12 border-t border-ink/15 mt-2">
          ${milestonesHtml}
        </div>
      </div>
    `;

    if (animateDecode) {
      requestAnimationFrame(() => {
        const fill = body.querySelector('#clearance-progress-fill');
        if (fill) fill.style.width = `${pct}%`;
      });
      if (tierInfo.unlocked && certState.hash) {
        const idEl = body.querySelector('#clearance-cert-id');
        const hashEl = body.querySelector('#clearance-cert-hash');
        const sealEl = body.querySelector('#clearance-wax-seal');
        if (idEl) scrambleEl(idEl, certState.certId, 340);
        if (hashEl) scrambleEl(hashEl, certState.hash, 540);
        if (sealEl) {
          if (prefersReducedMotion()) {
            sealEl.style.transform = 'rotate(-9deg)';
          } else {
            sealEl.style.opacity = '0';
            sealEl.style.transform = 'scale(1.9) rotate(-24deg) translateY(-10px)';
            sealEl.style.transition = 'opacity 260ms ease-out 140ms, transform 480ms cubic-bezier(0.22, 1.35, 0.36, 1) 140ms';
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                sealEl.style.opacity = '1';
                sealEl.style.transform = 'scale(1) rotate(-9deg) translateY(0)';
              });
            });
          }
        }
      }
    } else {
      const sealEl = body.querySelector('#clearance-wax-seal');
      if (sealEl) sealEl.style.transform = 'rotate(-9deg)';
    }

    body.querySelector('#clearance-jump-dial')?.addEventListener('click', () => {
      closeClearanceModal();
      playSfx('E5');
      if (typeof api().scrollToSelector === 'function') api().scrollToSelector('#scene-about');
    });

    body.querySelector('#clearance-reset-btn')?.addEventListener('click', () => {
      if (typeof api().resetClues === 'function') {
        api().resetClues();
      } else {
        unlockedClues.clear();
        bonusDialUnlocked = false;
        bonusKonamiUnlocked = false;
        certState.clueKey = '';
        certState.hash = '';
        renderClearanceHudPill(false);
        renderClearanceModalBody(false);
      }
      playSfx('C5');
      toast('Investigation clues reset');
    });

    body.querySelectorAll('.clearance-jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clueId = btn.getAttribute('data-clue-jump');
        const m = MILESTONES.find((item) => item.id === clueId);
        if (!m) return;
        closeClearanceModal();
        playSfx('E5');
        if (m.actionType === 'shell') {
          if (typeof api().openShell === 'function') api().openShell();
        } else {
          if (m.darkroomTab && typeof api().selectDarkroomTab === 'function') {
            api().selectDarkroomTab(m.darkroomTab);
          }
          if (m.section) {
            if (typeof api().scrollToSelector === 'function') api().scrollToSelector(m.section);
            else document.querySelector(m.section)?.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });

    body.querySelector('#clearance-copy-hash-btn')?.addEventListener('click', () => {
      copyVal(certState.hash, 'Verification SHA-256 hash');
    });

    body.querySelector('#clearance-copy-cert-btn')?.addEventListener('click', () => {
      const clueList = Array.from(unlockedClues).sort();
      if (bonusDialUnlocked) clueList.push('dial (secret)');
      if (bonusKonamiUnlocked) clueList.push('konami (secret)');
      const certText = [
        '=== benjamin.christy — FIELD CLEARANCE CERTIFICATE ===',
        `Certificate ID : ${certState.certId}`,
        `Clearance Tier : ${certState.tier}`,
        `Milestones     : ${unlockedClues.size}/5${bCount > 0 ? ` + ${bCount} ★ Secret` : ''} (${clueList.join(', ')})`,
        `Issued (UTC)   : ${certState.issuedAt}`,
        `SHA-256 Digest : ${certState.hash}`,
        `Portfolio      : ${SITE_URL}`,
      ].join('\n');
      copyVal(certText, 'Signed Clearance Certificate');
    });

    body.querySelector('#clearance-download-svg-btn')?.addEventListener('click', () => {
      downloadBlobFile('BENJAMIN_Clearance_Certificate.svg', buildStandaloneSvgCertificate(), 'image/svg+xml;charset=utf-8');
    });
  }

  function openClearanceModal() {
    if (!clearanceModalEl) return;
    closeIndexIfOpen();
    syncExistingClues();
    openAnimatedModal(clearanceModalEl);
    playSfx(['E5', 'B5']);
    renderClearanceModalBody(true);
    const closeBtn = document.getElementById('clearance-close-btn');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 30);
  }

  function closeClearanceModal() {
    if (!clearanceModalEl) return;
    closeAnimatedModal(clearanceModalEl);
  }

  function registerClearanceShellCommand() {
    if (typeof api().registerShellCommand !== 'function') return;
    api().registerShellCommand('clearance', {
      usage: 'clearance [open|reset]',
      description: 'Inspect Field Investigation Clearance clues & SHA-256 certificate',
      handler: async (args, ctx) => {
        const sub = String(args || '').trim().toLowerCase();
        if (sub === 'reset' && typeof api().resetClues === 'function') {
          api().resetClues();
          ctx.printLine('<span class="text-signal">Cleared all investigation clues.</span>');
          return;
        }
        syncExistingClues();
        if (sub === 'open') {
          ctx.closeShell();
          openClearanceModal();
          return;
        }
        const count = unlockedClues.size;
        const bCount = bonusCount();
        const tier = getClearanceTier(count);
        ctx.printLine(`<span class="text-phosphor">[FIELD CLEARANCE]</span> <span class="text-paper font-medium">${count}/${MILESTONES.length} clues verified${bCount > 0 ? ` (+${bCount} ★ secret)` : ''}</span> · Tier: <span class="text-brass">${esc(tier.name)}</span>`);
        MILESTONES.forEach((m) => {
          const ok = unlockedClues.has(m.id);
          ctx.printLine(`${ok ? '<span class="text-phosphor">[✓]</span>' : '<span class="text-paper/35">[ ]</span>'} <span class="${ok ? 'text-paper' : 'text-paper/55'}">${esc(m.title)}</span>`);
        });
        ctx.printLine(`${bonusDialUnlocked ? '<span class="text-signal">[★]</span>' : '<span class="text-paper/35">[·]</span>'} <span class="${bonusDialUnlocked ? 'text-brass' : 'text-paper/45'}">Bonus Secret: Mechanical Brass Cipher Dial (Room 01)</span>`);
        ctx.printLine(`${bonusKonamiUnlocked ? '<span class="text-signal">[★]</span>' : '<span class="text-paper/35">[·]</span>'} <span class="${bonusKonamiUnlocked ? 'text-brass' : 'text-paper/45'}">Bonus Secret: Konami Code Celebration</span>`);
        if (tier.unlocked) {
          await ensureCertificateHash();
          ctx.printLine(`<span class="text-phosphor">Cert ${esc(certState.certId)} SHA-256:</span> <span class="text-paper/85 break-all">${esc(certState.hash)}</span>`);
        } else {
          ctx.printLine('<span class="text-paper/50">Unlock 3+ clues to mint a SHA-256 certificate, or run "clearance open" to inspect hints.</span>');
        }
      },
    });
  }

  function initFieldClearance() {
    const modalRoot = document.getElementById('ctf-modal-root');
    if (modalRoot) {
      modalRoot.innerHTML = `
        <div id="clearance-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="clearance-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/75 backdrop-blur-sm p-2.5 sm:p-6 flex items-center justify-center">
          <div class="w-full max-w-2xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
            <div class="px-4 sm:px-8 py-3.5 sm:py-5 bg-cream border-b border-ink/15 flex items-baseline justify-between gap-3 shrink-0">
              <div class="min-w-0">
                <p class="font-typewriter text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-signal truncate">FIELD INVESTIGATION CLEARANCE</p>
                <h2 id="clearance-modal-title" class="font-display font-light text-xl sm:text-3xl text-ink tracking-tight mt-0.5 truncate">
                  Milestones &amp; <em class="font-serif italic">Certificate.</em>
                </h2>
              </div>
              <button type="button" id="clearance-close-btn" aria-label="Close Clearance Tracker" class="font-mono text-xs uppercase tracking-widest text-ink/65 hover:text-ink border-b border-ink/30 hover:border-ink pb-0.5 transition-colors shrink-0">
                close [esc]
              </button>
            </div>
            <div id="clearance-modal-body" class="px-4 sm:px-8 py-4 sm:py-6 overflow-y-auto space-y-5 sm:space-y-6"></div>
          </div>
        </div>
      `;

      clearanceModalEl = document.getElementById('clearance-modal');
      document.getElementById('clearance-close-btn')?.addEventListener('click', closeClearanceModal);
      clearanceModalEl.addEventListener('click', (e) => {
        if (e.target === clearanceModalEl) closeClearanceModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && clearanceModalEl && !clearanceModalEl.classList.contains('hidden')) {
          closeClearanceModal();
        }
      });
    }

    syncExistingClues();
    renderClearanceHudPill(false);

    window.addEventListener('benjamin:clue', async (e) => {
      const detail = (e && e.detail) || {};
      if (detail.reset) {
        unlockedClues.clear();
        bonusDialUnlocked = false;
        bonusKonamiUnlocked = false;
        certState.tier = null;
        certState.clueKey = '';
        certState.hash = '';
        renderClearanceHudPill(false);
        if (clearanceModalEl && !clearanceModalEl.classList.contains('hidden')) {
          renderClearanceModalBody(false);
        }
        return;
      }

      const norm = String(detail.id || '').trim().toLowerCase();
      const isCore = MILESTONE_IDS.has(norm);
      const isDial = norm === SECRET_DIAL_CLUE;
      const isKonami = norm === SECRET_KONAMI_CLUE;
      if (!isCore && !isDial && !isKonami) return;

      let wasNew = false;
      if (isCore) {
        wasNew = !unlockedClues.has(norm);
        unlockedClues.add(norm);
      } else if (isDial) {
        wasNew = !bonusDialUnlocked;
        bonusDialUnlocked = true;
      } else if (isKonami) {
        wasNew = !bonusKonamiUnlocked;
        bonusKonamiUnlocked = true;
      }

      renderClearanceHudPill(wasNew);
      if (unlockedClues.size >= 3) {
        await ensureCertificateHash();
      }
      if (wasNew && isCore && (unlockedClues.size === 3 || unlockedClues.size === 5)) {
        const tier = getClearanceTier(unlockedClues.size);
        toast(`Clearance unlocked: ${tier.name} (${unlockedClues.size}/5) — open Index → Field Clues`);
      } else if (wasNew && isDial) {
        toast('Bonus secret stamp unlocked: Mechanical Brass Cipher Dial (★)');
      } else if (wasNew && isKonami) {
        toast('Bonus secret stamp unlocked: Konami Easter Egg (★)');
      }

      if (clearanceModalEl && !clearanceModalEl.classList.contains('hidden')) {
        renderClearanceModalBody(true);
      }
    });
  }

  /* ==================== FEATURE 8: GLOBAL SPOTLIGHT QUICK-JUMP NAVIGATOR ==================== */
  let spotlightModalEl = null;

  function fuzzyScore(query, text) {
    const q = String(query || '').trim().toLowerCase();
    const t = String(text || '').toLowerCase();
    if (!q) return 1;
    const subIdx = t.indexOf(q);
    if (subIdx !== -1) return 100 - subIdx;
    let qi = 0;
    let score = 0;
    let streak = 0;
    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
      if (t[ti] === q[qi]) {
        qi++;
        streak++;
        score += 10 + streak * 3;
      } else {
        streak = 0;
      }
    }
    return qi === q.length ? score : 0;
  }

  function initSpotlightNavigator() {
    const root = document.getElementById('spotlight-modal-root');
    if (!root) return;

    const actions = [
      // All 11 Architectural Atelier Rooms (00..08 + 01B Specimens + Ledger & Observatory)
      { id: 'room-00', group: 'Rooms', title: '00 — The Atelier (Hero Stage)', hint: 'Fox & Vault, Fresnel Lamp, Gallery Wall', keywords: 'hero top home start atelier fox vault lamp clock emerald', run: () => api().scrollToSelector && api().scrollToSelector('#scene-hero') },
      { id: 'room-01', group: 'Rooms', title: '01 — Field Dossier (Manifesto)', hint: 'Brass Cipher Dial & Archival Stamp', keywords: 'about dossier manifesto bio gear dial stamp', run: () => api().scrollToSelector && api().scrollToSelector('#scene-about') },
      { id: 'room-01b', group: 'Rooms', title: '01B — Atelier Specimens (Horizontal Pan)', hint: 'Terracotta Rust Workbench Pan & Curated Props', keywords: 'pan specimens terracotta horizontal gallery workbench', run: () => api().scrollToSelector && api().scrollToSelector('#scene-pan') },
      { id: 'room-02', group: 'Rooms', title: '02 — The Workbench (Build · Kotlin / MVVM)', hint: 'Isometric Slabs & MVVM Simulator', keywords: 'build workbench android kotlin java mvvm coroutines retrofit', run: () => api().scrollToSelector && api().scrollToSelector('#scene-build') },
      { id: 'room-03', group: 'Rooms', title: '03 — Break (Legally) — Kintsugi Vault', hint: 'CST4552, Portland Limestone Fracture Grid & Hotspots', keywords: 'break pentest kintsugi vault limestone fracture cst4552 lock', run: () => api().scrollToSelector && api().scrollToSelector('#scene-break') },
      { id: 'room-04', group: 'Rooms', title: '04 — Darkroom Forensics (Hex Carver & Hasher)', hint: 'SHA-256, Entropy, Avalanche Matrix', keywords: 'investigate darkroom hex carver hasher entropy sha256', run: () => api().scrollToSelector && api().scrollToSelector('#scene-investigate') },
      { id: 'room-05', group: 'Rooms', title: '05 — Kill-Chain Lab (Red vs. Blue)', hint: 'MITRE ATT&CK Topology & Breach Drill', keywords: 'killchain red blue mitre breach drill soc', run: () => api().scrollToSelector && api().scrollToSelector('#scene-killchain') },
      { id: 'room-06', group: 'Rooms', title: '06 — Selected Exhibits (3 Live Works)', hint: 'Auto Forensics, OSINT Insight, pcaplens', keywords: 'projects work exhibits aff osint pcaplens', run: () => api().scrollToSelector && api().scrollToSelector('#scene-work') },
      { id: 'room-07', group: 'Rooms', title: '07 — GitHub Dispatch (Prussian Indigo)', hint: '@GameMaster007 Repos, Search & Telegraph Tape', keywords: 'github repos code commits dispatch indigo', run: () => api().scrollToSelector && api().scrollToSelector('#scene-github') },
      { id: 'room-08a', group: 'Rooms', title: '08 — Archival Ledger (Skills & Middlesex)', hint: '38 Interactive Skills & Education', keywords: 'ledger skills toolkit middlesex bsc msc education', run: () => api().scrollToSelector && api().scrollToSelector('#scene-log') },
      { id: 'room-08b', group: 'Rooms', title: '— benjamin. (Thames Midnight Observatory)', hint: 'Greenwich Brass Astrolabe, Visit Receipt & Contact', keywords: 'end contact email phone linkedin astrolabe observatory sky receipt', run: () => api().scrollToSelector && api().scrollToSelector('#scene-end') },

      // Case Studies
      { id: 'cs-aff', group: 'Case Studies', title: 'Case Study: Auto Forensics Framework', hint: 'Problem, Threat Model & SVG Pipeline', keywords: 'case study architecture auto forensics ollama aff', run: () => api().openCaseStudy && api().openCaseStudy('aff') },
      { id: 'cs-osint', group: 'Case Studies', title: 'Case Study: OSINT Insight Framework', hint: 'Self-Hosted Multi-API Recon Architecture', keywords: 'case study architecture osint recon dns whois', run: () => api().openCaseStudy && api().openCaseStudy('osint') },
      { id: 'cs-pcap', group: 'Case Studies', title: 'Case Study: pcaplens', hint: 'PCAP Flow Triage & Custody Digest', keywords: 'case study architecture pcaplens wireshark network', run: () => api().openCaseStudy && api().openCaseStudy('pcap') },

      // Labs & Modals
      { id: 'lab-dossier', group: 'Labs & Modals', title: 'Open Recruiter Executive Dossier', hint: 'Role-Fit Lenses, Interview Q&A, vCard & PDF', keywords: 'recruiter dossier cv resume hire role dfir android pentest', run: () => openRecruiterDossierForLens() },
      { id: 'lab-hasher', group: 'Labs & Modals', title: 'Launch File Hasher & Entropy Lab', hint: 'Triple-Hash, Byte Search, Strings & Avalanche', keywords: 'file hasher entropy crc32 sha1 avalanche', run: () => { if (api().selectDarkroomTab) api().selectDarkroomTab('hasher'); if (api().scrollToSelector) api().scrollToSelector('#scene-investigate'); } },
      { id: 'lab-drill', group: 'Labs & Modals', title: 'Run Kill-Chain Live Breach Drill', hint: '4-Wave Real-Time SOC Containment Drill', keywords: 'breach drill killchain wave timer game', run: () => { if (api().scrollToSelector) api().scrollToSelector('#scene-killchain'); setTimeout(() => document.getElementById('kc-drill-btn')?.click(), 450); } },
      { id: 'lab-shell', group: 'Labs & Modals', title: 'Open Interactive Forensic Shell (>_)', hint: 'nmap, ctf, jwt, cidr, base64, github, avalanche', keywords: 'shell terminal console cmd k cli', run: () => api().openShell && api().openShell() },
      { id: 'lab-read', group: 'Labs & Modals', title: 'Toggle Tour Diorama ↔ Plain .md Mode', hint: 'Plain-text BENJAMIN.md with search & Paper mode', keywords: 'read md markdown plain text tour mode', run: () => api().setViewMode && api().setViewMode(api().getMode && api().getMode() === 'watch' ? 'read' : 'watch') },
      { id: 'lab-index', group: 'Labs & Modals', title: 'Open Architectural Charcoal Index', hint: '12 Curated Specimen Cards & Utility Controls', keywords: 'index gallery charcoal cards menu navigation', run: () => api().openIndex && api().openIndex() },
      { id: 'lab-keys', group: 'Labs & Modals', title: 'Open Keyboard Shortcuts Cheat-Sheet', hint: 'All keyboard bindings & 1-click Try actions', keywords: 'shortcuts keys help hotkeys ?', run: () => api().openShortcuts && api().openShortcuts() },
      { id: 'lab-clearance', group: 'Labs & Modals', title: 'Open Field Clearance & SHA-256 Certificate', hint: '5 Investigation Clues, Secrets & SVG Export', keywords: 'clearance certificate clues ctf badge svg', run: () => openClearanceModal() },

      // Delight & Studio Actions
      { id: 'act-lamp', group: 'Studio Actions', title: 'Toggle Fresnel Studio Spotlight', hint: 'Cycle Off → Warm Studio → Dramatic Spotlight', keywords: 'lamp fresnel light dimmer spotlight hero', run: () => { if (api().scrollToSelector) api().scrollToSelector('#scene-hero'); setTimeout(() => document.getElementById('hero-prop-lamp')?.click(), 380); } },
      { id: 'act-plane', group: 'Studio Actions', title: 'Launch Origami Paper Airplane', hint: 'Fly paper plane across the British Racing Emerald sky', keywords: 'airplane plane origami fly hero toy', run: () => { if (api().scrollToSelector) api().scrollToSelector('#scene-hero'); setTimeout(() => document.getElementById('hero-paper-plane')?.click(), 380); } },
      { id: 'act-chase', group: 'Studio Actions', title: 'Inspect Fox & Vault Diorama', hint: 'Trigger the sculpted red fox & field mouse oak vault', keywords: 'fox mouse vault diorama oak door toy', run: () => { if (api().scrollToSelector) api().scrollToSelector('#scene-hero'); setTimeout(() => document.getElementById('hero-prop-figure')?.click(), 380); } },
      { id: 'act-astrolabe', group: 'Studio Actions', title: 'Inspect Greenwich Brass Astrolabe', hint: 'Jump to Thames Midnight Observatory & launch star shower', keywords: 'astrolabe brass greenwich stars observatory sky toy', run: () => { if (api().scrollToSelector) api().scrollToSelector('#scene-end'); setTimeout(() => document.getElementById('outro-astrolabe-wrap')?.click(), 420); } },
      { id: 'act-tour', group: 'Studio Actions', title: 'Start / Pause Cinema Auto-Tour', hint: 'Cruise smoothly through all archival atelier rooms', keywords: 'tour autoplay cinema cruise movie p', run: () => document.getElementById('auto-tour-btn')?.click() },
      { id: 'act-lighting', group: 'Studio Actions', title: 'Cycle Gallery Lighting Atmosphere', hint: 'Daylight Studio → Golden Hour → High-Contrast', keywords: 'lighting golden hour contrast theme atmosphere l', run: () => api().cycleLighting && api().cycleLighting() },
      { id: 'act-email', group: 'Studio Actions', title: 'Copy Email (513benchri@gmail.com)', hint: '1-click clipboard copy', keywords: 'copy email contact mailto', run: () => copyVal('513benchri@gmail.com', 'Email') },
      { id: 'act-vcard', group: 'Studio Actions', title: 'Download Contact vCard (.vcf)', hint: 'Save Benjamin_Christy.vcf to contacts', keywords: 'vcard vcf contact download phone', run: () => downloadBlobFile('Benjamin_Christy.vcf', buildVCardContent(), 'text/vcard;charset=utf-8') },
      { id: 'act-md', group: 'Studio Actions', title: 'Download BENJAMIN.md', hint: 'Save plain-text Markdown dossier file', keywords: 'download markdown md cv file', run: () => api().downloadMarkdown && api().downloadMarkdown() },
    ];

    root.innerHTML = `
      <div id="spotlight-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Spotlight Quick-Jump Navigator" class="fixed inset-0 z-[88] hidden bg-ink/70 backdrop-blur-sm p-2.5 sm:p-6 flex items-start justify-center pt-5 sm:pt-[10vh]">
        <div class="w-full max-w-xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[86dvh] sm:max-h-[76dvh]">
          <div class="px-4 sm:px-5 py-3.5 bg-cream border-b border-ink/15 flex items-center gap-3 shrink-0">
            <span class="font-mono text-xs text-signal font-semibold shrink-0">⌘</span>
            <label for="spotlight-input" class="sr-only">Search rooms, labs, case studies, or studio actions</label>
            <input id="spotlight-input" type="text" autocomplete="off" spellcheck="false" placeholder="Jump to room, lab, case study, or studio action..." class="w-full min-w-0 bg-transparent focus:outline-none font-mono text-xs sm:text-sm text-ink placeholder-ink/45" />
            <span id="spotlight-count" class="font-mono text-[10px] text-ink/45 shrink-0">${actions.length}</span>
            <button type="button" id="spotlight-close-btn" aria-label="Close Spotlight Navigator" class="font-mono text-[10px] uppercase tracking-wider text-ink/55 hover:text-ink border-b border-ink/30 shrink-0">esc</button>
          </div>
          <div id="spotlight-results" role="listbox" class="overflow-y-auto divide-y divide-ink/10 py-1"></div>
          <div class="px-4 sm:px-5 py-2.5 bg-cream border-t border-ink/15 flex items-center justify-between font-mono text-[10px] text-ink/50 shrink-0">
            <span>↑↓ navigate · enter run · esc close</span>
            <span>SPOTLIGHT // benjamin.christy</span>
          </div>
        </div>
      </div>
    `;

    spotlightModalEl = document.getElementById('spotlight-modal');
    const inputEl = document.getElementById('spotlight-input');
    const listEl = document.getElementById('spotlight-results');
    const countEl = document.getElementById('spotlight-count');
    let filteredActions = actions.slice();
    let selectedIdx = 0;

    function closeSpotlight() {
      if (!spotlightModalEl) return;
      closeAnimatedModal(spotlightModalEl);
    }

    function executeAction(action) {
      if (!action) return;
      closeSpotlight();
      playSfx('G5');
      setTimeout(() => {
        try { action.run(); } catch (_) {}
      }, 90);
    }

    function renderResults() {
      if (!listEl) return;
      const q = (inputEl && inputEl.value) || '';
      filteredActions = actions
        .map((a) => ({
          action: a,
          score: fuzzyScore(q, `${a.title} ${a.hint} ${a.group} ${a.keywords}`),
        }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.action);

      if (selectedIdx >= filteredActions.length) selectedIdx = 0;
      if (countEl) countEl.textContent = String(filteredActions.length);

      if (!filteredActions.length) {
        listEl.innerHTML = `<div class="px-5 py-8 font-mono text-xs text-ink/50 text-center">No matching rooms or actions for &ldquo;${esc(q)}&rdquo;.</div>`;
        return;
      }

      listEl.innerHTML = filteredActions.map((item, idx) => {
        const active = idx === selectedIdx;
        return `
          <button type="button" role="option" aria-selected="${active ? 'true' : 'false'}" data-sp-idx="${idx}" class="sp-row w-full text-left px-5 py-3 flex items-baseline justify-between gap-4 transition-colors ${active ? 'bg-ink text-paper' : 'hover:bg-cream text-ink'}">
            <div class="min-w-0">
              <div class="flex items-baseline gap-2.5">
                <span class="sp-group font-mono text-[9px] uppercase tracking-[0.18em] ${active ? 'text-phosphor' : 'text-signal'} shrink-0">${esc(item.group)}</span>
                <span class="font-display font-medium text-sm truncate">${esc(item.title)}</span>
              </div>
              <p class="sp-hint font-mono text-[10px] ${active ? 'text-paper/65' : 'text-ink/50'} truncate mt-0.5">${esc(item.hint)}</p>
            </div>
            <span class="sp-enter font-mono text-[10px] ${active ? 'text-brass' : 'text-ink/35'} shrink-0">↵</span>
          </button>
        `;
      }).join('');

      listEl.querySelectorAll('.sp-row').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          const idx = Number(btn.getAttribute('data-sp-idx'));
          if (!Number.isNaN(idx) && idx !== selectedIdx) {
            selectedIdx = idx;
            updateActiveHighlight();
          }
        });
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-sp-idx'));
          executeAction(filteredActions[idx]);
        });
      });
    }

    function updateActiveHighlight() {
      if (!listEl) return;
      listEl.querySelectorAll('.sp-row').forEach((btn, idx) => {
        const active = idx === selectedIdx;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.classList.toggle('bg-ink', active);
        btn.classList.toggle('text-paper', active);
        btn.classList.toggle('text-ink', !active);
        btn.classList.toggle('hover:bg-cream', !active);

        const grp = btn.querySelector('.sp-group');
        if (grp) {
          grp.classList.toggle('text-phosphor', active);
          grp.classList.toggle('text-signal', !active);
        }
        const hint = btn.querySelector('.sp-hint');
        if (hint) {
          hint.classList.toggle('text-paper/65', active);
          hint.classList.toggle('text-ink/50', !active);
        }
        const ent = btn.querySelector('.sp-enter');
        if (ent) {
          ent.classList.toggle('text-brass', active);
          ent.classList.toggle('text-ink/35', !active);
        }
        if (active) btn.scrollIntoView({ block: 'nearest' });
      });
    }

    function openSpotlightModal() {
      if (!spotlightModalEl) return;
      closeIndexIfOpen();
      if (inputEl) inputEl.value = '';
      selectedIdx = 0;
      renderResults();
      openAnimatedModal(spotlightModalEl);
      playSfx('E5');
      setTimeout(() => inputEl && inputEl.focus(), 40);
    }

    inputEl?.addEventListener('input', () => {
      selectedIdx = 0;
      renderResults();
    });

    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredActions.length) {
          selectedIdx = (selectedIdx + 1) % filteredActions.length;
          renderResults();
          listEl?.querySelector(`.sp-row[data-sp-idx="${selectedIdx}"]`)?.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredActions.length) {
          selectedIdx = (selectedIdx - 1 + filteredActions.length) % filteredActions.length;
          renderResults();
          listEl?.querySelector(`.sp-row[data-sp-idx="${selectedIdx}"]`)?.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeAction(filteredActions[selectedIdx]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSpotlight();
      }
    });

    document.getElementById('spotlight-close-btn')?.addEventListener('click', closeSpotlight);
    spotlightModalEl.addEventListener('click', (e) => {
      if (e.target === spotlightModalEl) closeSpotlight();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && spotlightModalEl && !spotlightModalEl.classList.contains('hidden')) {
        closeSpotlight();
      }
    });

    window.addEventListener('benjamin:open-spotlight', openSpotlightModal);
  }

  /* ==================== FEATURE 9: STUDIO TOYS DISCOVERY HUD (#toys-hud-slot) ==================== */
  const STUDIO_TOYS_TOTAL = 10;

  function initStudioToysHud() {
    const slot = document.getElementById('toys-hud-slot');
    if (!slot) return;

    function getToyState() {
      const list = typeof api().getToys === 'function' ? api().getToys() : [];
      const labels = (api()._toyLabels && typeof api()._toyLabels === 'object') ? api()._toyLabels : {};
      return { list: Array.isArray(list) ? list : [], labels };
    }

    function renderToysPill(justFound) {
      const { list } = getToyState();
      const count = list.length;
      const shown = Math.min(STUDIO_TOYS_TOTAL, count);
      const dotCls = shown >= STUDIO_TOYS_TOTAL
        ? 'bg-signal'
        : shown >= 4
          ? 'bg-phosphor'
          : shown >= 1
            ? 'bg-brass'
            : 'bg-paper/45';

      slot.innerHTML = `
        <button type="button" id="toys-hud-btn" title="Hidden interactive atelier props discovered across benjamin.christy" class="inline-flex items-center gap-2 font-mono text-xs font-medium text-paper hover:text-brass underline-offset-4 hover:underline transition-colors">
          <span class="w-2 h-2 rounded-full ${dotCls} shrink-0"></span>
          <span>Studio Toys: ${shown}/${STUDIO_TOYS_TOTAL}</span>
        </button>
      `;

      const btn = slot.querySelector('#toys-hud-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          const st = getToyState();
          playSfx('E5');
          if (st.list.length === 0) {
            toast(`Studio Toys: 0/${STUDIO_TOYS_TOTAL} — click the Atelier wall frames, brass clock, paper plane, Fresnel lamp, Room 01 stamp, or Room 03 vault props!`);
          } else {
            const names = st.list.slice(0, 4).map((id) => st.labels[id] || id).join(', ');
            const more = st.list.length > 4 ? ` +${st.list.length - 4} more` : '';
            toast(`Studio Toys: ${Math.min(STUDIO_TOYS_TOTAL, st.list.length)}/${STUDIO_TOYS_TOTAL} discovered (${names}${more})`);
          }
        });
        if (justFound) {
          btn.classList.add('text-brass');
          setTimeout(() => btn.classList.remove('text-brass'), 900);
        }
      }
    }

    renderToysPill(false);
    window.addEventListener('benjamin:toy', (e) => {
      const isNew = Boolean(e && e.detail && e.detail.isNew);
      renderToysPill(isNew);
    });
  }

  /* ==================== BOOTSTRAP ==================== */
  function initAll() {
    if (initialized) return;
    initialized = true;

    renderGitHubRadar();
    registerGitHubShellCommand();
    registerClearanceShellCommand();
    fetchGitHubData(false);

    initRecruiterDossier();
    initCaseStudyModal();
    initShortcutsModal();
    initSpotlightNavigator();
    initVisitReceiptStamper();
    initSkillProofCrossLinker();
    initFieldClearance();
    initStudioToysHud();

    // Register all modals with the single-active-modal stack & coordinate with Index / Shell
    [dossierModalEl, caseStudyModalEl, shortcutsModalEl, clearanceModalEl, spotlightModalEl].forEach(registerManagedModal);
    window.addEventListener('benjamin:index', (e) => {
      if (e && e.detail && e.detail.open) closeAllManagedModals(true);
    });
    window.addEventListener('benjamin:close-modals', () => closeAllManagedModals(true));
    document.getElementById('shell-open-btn')?.addEventListener('click', () => closeAllManagedModals(true));
    document.getElementById('index-shell-btn')?.addEventListener('click', () => closeAllManagedModals(true));
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && String(e.key || '').toLowerCase() === 'k') {
        closeAllManagedModals(true);
      }
    }, true);

    if (window.BENJAMIN) {
      if (typeof window.BENJAMIN.openDossier !== 'function') {
        window.BENJAMIN.openDossier = openRecruiterDossierForLens;
      }
      if (typeof window.BENJAMIN.openRecruiterModal !== 'function') {
        window.BENJAMIN.openRecruiterModal = openRecruiterDossierForLens;
      }
      if (typeof window.BENJAMIN.closeAllModals !== 'function') {
        window.BENJAMIN.closeAllModals = () => closeAllManagedModals(true);
      }
    }
  }

  if (window.BENJAMIN && window.BENJAMIN.isReady) {
    initAll();
  } else {
    window.addEventListener('benjamin:ready', initAll, { once: true });
    if (document.readyState === 'complete') {
      setTimeout(initAll, 50);
    }
  }
})();
