/**
 * BENJAMIN.md — Peak Studio Edition (Phase 4: Living Diorama & Deep Interactivity):
 * Live GitHub Editorial Ledger, Archival Recruiter Folio & Field Clearance Certificate
 * Owned exclusively by @github-dev.
 *
 * Mounts:
 *  - #mount-github         : Swiss Editorial Repository Ledger in Room 07A (#scene-github, bg-cobalt)
 *                            with interactive language ribbon, accordion repo quick-inspect drawer,
 *                            commit pulse strip, and `github` shell command
 *  - #recruiter-modal-root : Archival Paper Executive Folio Modal (triggered by #dossier-open-btn,
 *                            keyboard ArrowLeft/ArrowRight lens switching, smooth folio transitions)
 *  - #clearance-hud-slot   : Quiet utility trigger inside Ochre Index gallery floor (#index-overlay)
 *  - #ctf-modal-root       : Field Investigation Clearance Modal & real SHA-256 Signed Certificate
 *                            with hardware-cipher `scrambleDecode` + `clearance` shell command
 */
(function () {
  'use strict';

  const GITHUB_USER = 'GameMaster007';
  const LINKEDIN_URL = 'https://www.linkedin.com/in/benjamin-christy-919194186';
  const REPOS_API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`;
  const EVENTS_API_URL = `https://api.github.com/users/${GITHUB_USER}/events/public?per_page=8`;
  const CACHE_KEY = 'benjamin_github_radar_v2';
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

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

  function safeUrl(url, fallback) {
    const str = String(url || '').trim();
    if (/^https?:\/\//i.test(str)) return str;
    return fallback || `https://github.com/${GITHUB_USER}`;
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

  function closeIndexIfOpen() {
    try {
      if (typeof api().isIndexOpen === 'function' && api().isIndexOpen()) {
        if (typeof api().closeIndex === 'function') api().closeIndex();
      }
    } catch (_) {}
  }

  async function computeSha256(str) {
    if (typeof api().sha256 === 'function') {
      return api().sha256(str);
    }
    if (window.crypto && window.crypto.subtle) {
      const bytes = new TextEncoder().encode(String(str));
      const buf = await window.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return '0'.repeat(64);
  }

  const _modalAnimState = new WeakMap();

  function openAnimatedModal(modalEl) {
    if (!modalEl) return;
    const prev = _modalAnimState.get(modalEl) || { gen: 0, timer: null };
    if (prev.timer) clearTimeout(prev.timer);
    const gen = prev.gen + 1;
    _modalAnimState.set(modalEl, { gen, timer: null });

    const card = modalEl.firstElementChild;
    modalEl.classList.remove('hidden');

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

  function closeAnimatedModal(modalEl) {
    if (!modalEl || modalEl.classList.contains('hidden')) return;
    const prev = _modalAnimState.get(modalEl) || { gen: 0, timer: null };
    if (prev.timer) clearTimeout(prev.timer);
    const gen = prev.gen + 1;

    const card = modalEl.firstElementChild;
    if (prefersReducedMotion()) {
      _modalAnimState.set(modalEl, { gen, timer: null });
      modalEl.classList.add('hidden');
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
      modalEl.style.opacity = '';
      if (card) {
        card.style.opacity = '';
        card.style.transform = '';
      }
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
      // Force layout commit so subsequent glides animate smoothly
      void indicatorEl.offsetWidth;
      indicatorEl.style.transition = '';
    } else {
      indicatorEl.style.transition = 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), width 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease';
      indicatorEl.style.width = `${w}px`;
      indicatorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      indicatorEl.style.opacity = w > 0 ? '1' : '0';
    }
  }

  /* ==================== RELATIVE TIME HELPER ==================== */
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

  /* ==================== FEATURE 1: SWISS EDITORIAL GITHUB LEDGER ==================== */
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
      description: 'BENJAMIN.md — Sculptural cybersecurity, digital forensics & software engineering dossier with living dioramas, live DFIR labs, and Kill-Chain simulator.',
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
      payload: { ref: 'refs/heads/main', commits: [{ message: 'Upgrade BENJAMIN.md studio dossier & live instruments' }] },
    },
    {
      type: 'PushEvent',
      repo: { name: 'GameMaster007/pcaplens' },
      created_at: '2026-10-25T22:22:06Z',
      payload: { ref: 'refs/heads/main', commits: [{ message: 'Add chain-of-custody findings digest formatter' }] },
    },
  ];

  // Painterly editorial swatch palette (harmonized with #0B41C2 Deep Cobalt wall)
  const LANG_COLORS = {
    Python: '#C8F560',
    'HTML/JS': '#F3C4D0',
    JavaScript: '#E6C26E',
    TypeScript: '#A8D4FF',
    Lean: '#FC4109',
    Kotlin: '#D8B4FE',
    Java: '#FDBA74',
    'C++': '#F9A8D4',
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

    return {
      name,
      description: desc,
      language: lang,
      stars: Number(raw && raw.stargazers_count) || 0,
      forks: Number(raw && raw.forks_count) || 0,
      sizeLabel: formatRepoSize(raw && raw.size),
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
      badgeCls = 'text-blush border-blush/45';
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
      badgeCls = 'text-blush border-blush/40';
      summary = `Starred ${fullRepo}`;
    } else if (type === 'ReleaseEvent') {
      badge = 'RELEASE';
      badgeCls = 'text-phosphor border-phosphor/50';
      summary = `Published release in ${shortRepo}`;
    }

    return {
      badge,
      badgeCls,
      repo: shortRepo,
      repoUrl: safeUrl(`https://github.com/${fullRepo}`),
      summary: summary.length > 82 ? `${summary.slice(0, 79)}...` : summary,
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

  function sortReposForDisplay(repos) {
    const priority = {
      'auto-forensics': 0,
      pcaplens: 1,
      'gamemaster007.github.io': 2,
      'pequalnp-proofs': 3,
    };
    return repos.slice().sort((a, b) => {
      const pa = Object.prototype.hasOwnProperty.call(priority, a.name.toLowerCase()) ? priority[a.name.toLowerCase()] : 99;
      const pb = Object.prototype.hasOwnProperty.call(priority, b.name.toLowerCase()) ? priority[b.name.toLowerCase()] : 99;
      if (pa !== pb) return pa - pb;
      if (a.isFork !== b.isFork) return a.isFork ? 1 : -1;
      return (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0);
    });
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
      return '<div class="py-10 font-mono text-xs text-paper/60 text-center">No repositories match this language filter.</div>';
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
            <!-- Index & Repo Identity -->
            <div class="md:col-span-4 flex items-baseline gap-4 min-w-0">
              <span class="font-serif italic text-2xl ${repo.featured ? 'text-blush' : 'text-paper/40'} shrink-0 w-7">${num}</span>
              <div class="min-w-0">
                <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB" class="font-display font-medium text-xl sm:text-2xl tracking-tight text-paper hover:text-blush focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors block truncate">
                  ${esc(repo.name)}
                </a>
                <span class="block font-mono text-[10px] uppercase tracking-[0.2em] ${repo.featured ? 'text-phosphor/90' : 'text-paper/45'} mt-0.5">
                  ${esc(repo.tag)}
                </span>
              </div>
            </div>

            <!-- Editorial Description -->
            <p class="md:col-span-5 text-sm font-light text-paper/75 leading-relaxed">
              ${esc(repo.description)}
            </p>

            <!-- Language, Recency & Quick-Inspect / Link -->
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
                <button type="button" data-gh-inspect="${esc(repo.name)}" aria-expanded="${isExpanded ? 'true' : 'false'}" class="gh-inspect-btn text-paper/75 hover:text-phosphor focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors underline-offset-4 hover:underline">
                  ${isExpanded ? 'close −' : 'inspect +'}
                </button>
                <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(repo.name)} on GitHub" data-cursor="GITHUB" class="text-paper/75 hover:text-blush focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-transform hover:translate-x-0.5 hover:-translate-y-0.5">↗</a>
              </div>
            </div>
          </div>
          <!-- Butter-smooth CSS Grid 0fr -> 1fr Non-Redundant Specimen Drawer -->
          <div class="gh-drawer-grid" data-drawer-repo="${esc(repo.name)}" data-open="${isExpanded ? 'true' : 'false'}" aria-hidden="${isExpanded ? 'false' : 'true'}" style="display:grid;grid-template-rows:${isExpanded ? '1fr' : '0fr'};opacity:${isExpanded ? '1' : '0'};transition:${gridTransition};">
            <div style="overflow:hidden;min-height:0;">
              <div class="gh-repo-drawer px-2 sm:pl-11 pb-6 pt-4 space-y-4 font-mono text-[11px] bg-paper/[0.04] border-t border-paper/12">
                <!-- 4-Column Engineering Spec Strip (Zero Redundant Description) -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-3 border-b border-paper/10">
                  <div>
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Primary Language</span>
                    <span class="inline-flex items-center gap-1.5 text-paper/90 mt-1">
                      <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${esc(dotColor)}"></span>
                      <span>${esc(repo.language)}</span>
                    </span>
                  </div>
                  <div>
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Access / License</span>
                    <span class="block text-paper/90 mt-1">${esc(repo.visibilityLabel)} · ${esc(repo.license)}</span>
                  </div>
                  <div>
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Branch / Footprint</span>
                    <span class="block text-paper/90 mt-1">${esc(repo.branch)} · ${esc(repo.sizeLabel)}</span>
                  </div>
                  <div>
                    <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Last Push</span>
                    <span class="block text-phosphor/95 mt-1">${esc(repo.pushedDate)}</span>
                  </div>
                </div>

                ${topicTagsHtml}

                <!-- Clone Command + Actions -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  <div class="lg:col-span-7 flex items-center gap-2 bg-ink/40 border border-paper/15 px-3 py-2 text-paper/85 overflow-x-auto">
                    <span class="text-signal shrink-0">$</span>
                    <code class="truncate select-all">${esc(repo.cloneCmd)}</code>
                  </div>
                  <div class="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5 text-[11px]">
                    <button type="button" data-gh-copy="${esc(repo.cloneCmd)}" data-gh-repo="${esc(repo.name)}" class="gh-copy-clone px-3 py-1.5 bg-paper text-cobalt hover:bg-blush hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors font-medium">
                      Copy Clone
                    </button>
                    <button type="button" data-gh-shell="${esc(repo.name)}" class="gh-run-shell px-3 py-1.5 border border-paper/30 text-paper hover:border-phosphor hover:text-phosphor focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors">
                      Shell &gt;_
                    </button>
                    <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 border border-paper/30 text-paper hover:border-blush hover:text-blush focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors">
                      Open on GitHub ↗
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

  function applyGitHubLanguageFilter(mount, nextLang) {
    if (!mount || githubState.activeLang === nextLang) return;
    githubState.activeLang = nextLang;
    githubState.expandedRepo = null;
    playSfx('E5');

    // Update filter buttons in place so sliding underline glides smoothly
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

    // Update language ribbon opacity smoothly
    mount.querySelectorAll('.gh-ribbon-seg').forEach((seg) => {
      const lang = seg.getAttribute('data-gh-lang') || '';
      const dimmed = nextLang !== 'All' && nextLang !== lang;
      seg.style.opacity = dimmed ? '0.24' : '1';
    });

    // Re-render only ledger rows with crisp staggered cascade
    const listEl = mount.querySelector('#gh-ledger-list');
    if (!listEl) {
      renderGitHubRadar({ animateRows: true });
      return;
    }
    const sortedRepos = sortReposForDisplay(githubState.repos);
    const filtered = nextLang === 'All'
      ? sortedRepos.slice(0, 8)
      : sortedRepos.filter((r) => r.language === nextLang);
    listEl.innerHTML = buildLedgerRowsHtml(filtered);
    wireGitHubLedgerInteractions(mount);

    if (!prefersReducedMotion()) {
      const items = listEl.querySelectorAll('.gh-ledger-item');
      items.forEach((item, idx) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(10px)';
        item.style.transition = `opacity 340ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 38}ms, transform 380ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 38}ms`;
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
      }, 450 + items.length * 40);
    }

    if (typeof api().refreshScroll === 'function') {
      api().refreshScroll();
    }
  }

  let ghResizeListenerBound = false;

  function renderGitHubRadar(opts) {
    const mount = document.getElementById('mount-github');
    if (!mount) return;
    const animateRows = Boolean(opts && opts.animateRows);
    const decodeSync = Boolean(opts && opts.decodeSync);

    const sortedRepos = sortReposForDisplay(githubState.repos);
    const langStats = computeLanguageStats(sortedRepos);
    const activeLangs = langStats.filter((l) => l.lang !== 'Other').length || langStats.length;

    const filtered = githubState.activeLang === 'All'
      ? sortedRepos.slice(0, 8)
      : sortedRepos.filter((r) => r.language === githubState.activeLang);

    const isLive = githubState.source === 'live';
    const syncLabel = isLive
      ? 'LIVE SYNC'
      : githubState.source === 'cached'
        ? 'CACHED (10M)'
        : 'SNAPSHOT';
    const syncDotColor = isLive ? 'bg-phosphor' : 'bg-blush';

    const langRibbonHtml = langStats.map((l) => {
      const width = Math.max(4, l.pct);
      const dimmed = githubState.activeLang !== 'All' && githubState.activeLang !== l.lang;
      const opacity = dimmed ? '0.24' : '1';
      return `<button type="button" data-gh-lang="${esc(l.lang)}" title="Filter by ${esc(l.lang)}: ${l.count} repos (${l.pct}%)" style="width:${width}%;background:${esc(l.color)};opacity:${opacity}" class="gh-ribbon-seg h-full cursor-pointer transition-all duration-300 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush"></button>`;
    }).join('');

    const filterLinksHtml = [
      { lang: 'All', count: sortedRepos.length, color: null },
      ...langStats,
    ].map((item) => {
      const active = githubState.activeLang === item.lang;
      const cls = active
        ? 'gh-lang-btn inline-flex items-center gap-1.5 pb-2 text-paper font-mono text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors'
        : 'gh-lang-btn inline-flex items-center gap-1.5 pb-2 text-paper/55 hover:text-paper font-mono text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt transition-colors';
      const dot = item.color
        ? `<span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${esc(item.color)}"></span>`
        : '';
      return `<button type="button" data-gh-lang="${esc(item.lang)}" aria-pressed="${active ? 'true' : 'false'}" class="${cls}">
        ${dot}
        <span>${esc(item.lang)}</span>
        <span class="font-serif italic text-sm opacity-75">${item.count}</span>
      </button>`;
    }).join('');

    const ledgerRowsHtml = buildLedgerRowsHtml(filtered);

    const pulseRowsHtml = githubState.events.slice(0, 6).map((ev) => `
      <a href="${esc(ev.repoUrl)}" target="_blank" rel="noopener noreferrer" data-pulse-repo="${esc(ev.repo)}" class="gh-pulse-item group flex items-baseline justify-between gap-4 py-3 border-b border-paper/12 hover:border-paper/35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush transition-colors">
        <div class="flex items-baseline gap-3 min-w-0">
          <span class="px-1.5 py-0.5 border font-mono text-[9px] uppercase tracking-wider shrink-0 ${ev.badgeCls}">${esc(ev.badge)}</span>
          <span class="font-mono text-xs text-paper group-hover:text-blush transition-colors shrink-0">${esc(ev.repo)}</span>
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

          <!-- High-Signal Unboxed Telemetry Strip (Zero "0 STARS" Clutter) -->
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
              <button type="button" id="gh-refresh-btn" class="block mt-1 text-[10px] text-paper/55 hover:text-blush focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt underline-offset-4 hover:underline transition-colors">
                ${githubState.loading ? 'syncing...' : 'sync live ↻'}
              </button>
            </div>
          </div>
        </div>

        <!-- Interactive Razor-Sharp Language Ribbon + Sliding-Underline Filter Bar -->
        <div class="space-y-4">
          <div class="w-full h-[4px] bg-paper/15 overflow-hidden flex gap-0.5" role="group" aria-label="Proportional repository language breakdown">
            ${langRibbonHtml}
          </div>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div id="gh-filter-bar" class="relative flex flex-wrap items-center gap-x-6 gap-y-2">
              ${filterLinksHtml}
              <span id="gh-filter-indicator" aria-hidden="true" class="pointer-events-none absolute top-0 left-0 h-[2px] bg-signal" style="opacity:0;width:0;transform:translate3d(0,0,0);"></span>
            </div>
            <a href="https://github.com/${esc(GITHUB_USER)}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB" class="font-mono text-xs text-paper/85 hover:text-blush focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-cobalt border-b border-paper/35 hover:border-blush pb-0.5 transition-colors">
              @${esc(GITHUB_USER)} ↗
            </a>
          </div>
        </div>

        <!-- Hairline Repository Ledger Rows -->
        <div id="gh-ledger-list" class="divide-y divide-paper/15 border-y border-paper/20">
          ${ledgerRowsHtml}
        </div>

        <!-- Compact Commit Pulse Ticker -->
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
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-10">
            ${pulseRowsHtml}
          </div>
        </div>
      </div>
    `;

    // Position sliding vermilion underline immediately & after fonts finish loading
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

    // Wire language filter buttons AND interactive ribbon segments (in-place smooth glide!)
    mount.querySelectorAll('.gh-lang-btn, .gh-ribbon-seg').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-gh-lang') || 'All';
        const nextLang = btn.classList.contains('gh-ribbon-seg') && githubState.activeLang === lang ? 'All' : lang;
        applyGitHubLanguageFilter(mount, nextLang);
      });
    });

    wireGitHubLedgerInteractions(mount);
    observeGitHubCounters(mount, sortedRepos.length, activeLangs);

    // Hovering a commit pulse item subtly highlights matching repo row in the ledger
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

    if (typeof api().refreshScroll === 'function') {
      api().refreshScroll();
    }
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

    githubState.loading = true;
    renderGitHubRadar();

    try {
      const [reposRes, eventsRes] = await Promise.all([
        fetch(REPOS_API_URL, { headers: { Accept: 'application/vnd.github+json' } }),
        fetch(EVENTS_API_URL, { headers: { Accept: 'application/vnd.github+json' } }),
      ]);

      if (!reposRes.ok) {
        throw new Error(`GitHub API HTTP ${reposRes.status}`);
      }
      const rawRepos = await reposRes.json();
      if (!Array.isArray(rawRepos) || rawRepos.length === 0) {
        throw new Error('Empty GitHub repository response');
      }

      let rawEvents = FALLBACK_EVENTS;
      if (eventsRes && eventsRes.ok) {
        const parsedEvents = await eventsRes.json();
        if (Array.isArray(parsedEvents) && parsedEvents.length > 0) {
          rawEvents = parsedEvents;
        }
      }

      githubState.repos = rawRepos.map(normalizeRepo);
      githubState.events = rawEvents.map(summarizeEvent);
      githubState.source = 'live';
      githubState.fetchedAt = Date.now();
      writeSessionCache(rawRepos, rawEvents);
      if (forceRefresh) toast('Synced live GitHub telemetry');
    } catch (_) {
      if (githubState.source !== 'live') {
        githubState.source = 'snapshot';
      }
      if (forceRefresh) toast('GitHub API rate-limited — showing verified snapshot');
    } finally {
      githubState.loading = false;
      renderGitHubRadar({ decodeSync: Boolean(forceRefresh) });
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
          ctx.printLine('<span class="text-blush">Fetching live GitHub API for @GameMaster007...</span>');
          await fetchGitHubData(true);
        }
        const repos = sortReposForDisplay(githubState.repos);
        const query = arg && arg.toLowerCase() !== 'refresh' ? arg.toLowerCase() : '';
        const list = query
          ? repos.filter((r) => r.language.toLowerCase().includes(query) || r.name.toLowerCase().includes(query))
          : repos.slice(0, 8);

        const modeBadge = githubState.source === 'live'
          ? '<span class="text-phosphor">[LIVE SYNC]</span>'
          : '<span class="text-blush">[CACHED SNAPSHOT]</span>';

        ctx.printLine(`${modeBadge} <span class="text-paper font-medium">github.com/${esc(GITHUB_USER)}</span> — showing ${list.length} of ${repos.length} public repos:`);

        if (list.length === 0) {
          ctx.printLine(`<span class="text-signal">No repos matched "${esc(arg)}". Try "github python" or "github".</span>`);
          return;
        }

        list.forEach((r) => {
          const starsBit = r.stars > 0 ? ` · ★${r.stars}` : '';
          const line = `<span class="text-phosphor font-medium">${esc(r.name)}</span> `
            + `<span class="text-blush">[${esc(r.language)}]</span> `
            + `<span class="text-paper/45">updated ${esc(formatRelativeTime(r.updatedAt))}${starsBit}</span>`
            + `<br/><span class="text-paper/75 pl-2">↳ ${esc(r.description)}</span> `
            + `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="text-phosphor underline">↗</a>`;
          ctx.printLine(line);
        });
      },
    });
  }

  /* ==================== FEATURE 2: ARCHIVAL CREAM RECRUITER FOLIO MODAL ==================== */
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

  const LENS_ORDER = ['dfir', 'android', 'pentest'];
  let activeLensKey = 'dfir';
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
      `Portfolio: https://gamemaster007.github.io`,
    ];
    return lines.join('\n');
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

    // Mount the persistent sliding-indicator lens bar once so the hairline glides cleanly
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

      body.innerHTML = `
        <!-- Hairline Role-Fit Lens Switcher with Sliding Indicator -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
            <span>Select Role-Fit Lens (← / →)</span>
            <span class="text-cobalt">Adapts summary, evidence &amp; toolkit</span>
          </div>
          <div id="dossier-lens-bar" class="relative flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-ink/15">
            ${tabsHtml}
            <span id="dossier-lens-indicator" aria-hidden="true" class="pointer-events-none absolute top-0 left-0 h-[2px] bg-signal" style="opacity:0;width:0;transform:translate3d(0,0,0);"></span>
          </div>
        </div>
        <div id="dossier-lens-content" class="space-y-6"></div>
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
      <!-- Tailored Executive Pitch -->
      <div class="dossier-fade-item pl-5 border-l-2 border-signal space-y-1.5">
        <span id="dossier-lens-tag" class="block font-typewriter text-xs text-signal uppercase tracking-wider">Executive Summary // ${esc(lens.label)}</span>
        <p class="font-display font-light text-lg sm:text-xl text-ink leading-relaxed">${esc(lens.pitch)}</p>
      </div>

      <!-- Unboxed Hairline Quick Facts -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-ink/15 py-4 font-mono text-[11px]">
        <div>
          <span class="block text-[9px] uppercase tracking-[0.18em] text-ink/45">Location</span>
          <span class="font-medium text-ink mt-0.5 block">Northolt, Greater London</span>
        </div>
        <div>
          <span class="block text-[9px] uppercase tracking-[0.18em] text-ink/45">Right to Work</span>
          <span class="font-medium text-cobalt mt-0.5 block">Full UK Right to Work</span>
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

      <!-- Matched Evidence & Middlesex Education Ledger -->
      <div class="space-y-1">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Matched Evidence &amp; Credentials</span>
        <div class="divide-y divide-ink/12 border-t border-ink/15 mt-2">
          ${highlightsHtml}
        </div>
      </div>

      <!-- Matched Stack Specimen Line -->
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

  function initRecruiterDossier() {
    const root = document.getElementById('recruiter-modal-root');
    if (!root) return;

    root.innerHTML = `
      <div id="recruiter-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="dossier-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/75 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center">
        <div class="w-full max-w-3xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
          <!-- Archival Masthead -->
          <div class="px-6 sm:px-8 py-5 bg-cream border-b border-ink/15 flex items-baseline justify-between gap-4 shrink-0">
            <div class="min-w-0">
              <p class="font-typewriter text-[11px] uppercase tracking-[0.2em] text-signal">EXECUTIVE FOLIO // BENJAMIN CHRISTY</p>
              <h2 id="dossier-modal-title" class="font-display font-light text-2xl sm:text-3xl text-ink tracking-tight mt-0.5 truncate">
                Recruiter <em class="font-serif italic">Dossier.</em>
              </h2>
            </div>
            <button type="button" id="dossier-close-btn" aria-label="Close Recruiter Dossier" class="font-mono text-xs uppercase tracking-widest text-ink/65 hover:text-ink border-b border-ink/30 hover:border-ink pb-0.5 transition-colors shrink-0">
              close [esc]
            </button>
          </div>

          <!-- Scrollable Paper Body -->
          <div id="dossier-modal-body" class="px-6 sm:px-8 py-6 overflow-y-auto space-y-6"></div>

          <!-- Archival Utility Footer -->
          <div class="px-6 sm:px-8 py-4 bg-cream border-t border-ink/15 flex flex-wrap items-center justify-between gap-3 shrink-0 font-mono text-xs">
            <div class="flex flex-wrap items-center gap-2.5">
              <button type="button" id="dossier-copy-summary-btn" class="px-4 py-2 bg-ink text-paper hover:bg-signal transition-colors">
                Copy Role Summary
              </button>
              <button type="button" id="dossier-download-md-btn" class="px-4 py-2 border border-ink/30 text-ink hover:border-ink hover:bg-paper transition-colors">
                Download BENJAMIN.md ↓
              </button>
              <button type="button" id="dossier-print-pdf-btn" class="px-4 py-2 border border-ink/30 text-ink hover:border-ink hover:bg-paper transition-colors">
                Print / Save PDF CV
              </button>
            </div>
            <div class="flex items-center gap-4 text-[11px] text-ink/70">
              <button type="button" id="dossier-copy-email-btn" class="hover:text-signal underline-offset-4 hover:underline">513benchri@gmail.com</button>
              <a href="${esc(LINKEDIN_URL)}" target="_blank" rel="noopener noreferrer" class="hover:text-cobalt underline-offset-4 hover:underline">LinkedIn ↗</a>
            </div>
          </div>
        </div>
      </div>
    `;

    dossierModalEl = document.getElementById('recruiter-modal');
    renderDossierModalContent(false);

    function openDossier() {
      if (!dossierModalEl) return;
      closeIndexIfOpen();
      renderDossierModalContent(false);
      openAnimatedModal(dossierModalEl);
      requestAnimationFrame(() => syncDossierLensIndicator(false));
      playSfx(['D5', 'A5']);
      const closeBtn = document.getElementById('dossier-close-btn');
      if (closeBtn) setTimeout(() => closeBtn.focus(), 30);
    }

    function closeDossier() {
      if (!dossierModalEl) return;
      closeAnimatedModal(dossierModalEl);
    }

    const triggerBtn = document.getElementById('dossier-open-btn');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', openDossier);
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
  }

  /* ==================== FEATURE 3: FIELD CLEARANCE TRACKER & SIGNED CERTIFICATE ==================== */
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
      actionLabel: 'Open Break Room →',
      hint: 'Fracture tiles in the Room 03 ceramic grid to reveal breach telemetry, then click "restore symmetry ↺".',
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
  const MILESTONE_IDS = new Set(MILESTONES.map((m) => m.id));
  const unlockedClues = new Set();
  let bonusDialUnlocked = false;
  const certState = {
    tier: null,
    clueKey: '',
    issuedAt: '',
    certId: '',
    hash: '',
  };
  let clearanceModalEl = null;

  function syncExistingClues() {
    const store = api()._clues;
    if (store && typeof store.forEach === 'function') {
      store.forEach((id) => {
        const norm = String(id || '').trim().toLowerCase();
        if (MILESTONE_IDS.has(norm)) unlockedClues.add(norm);
        if (norm === SECRET_DIAL_CLUE) bonusDialUnlocked = true;
      });
    }
  }

  function getClearanceTier(count) {
    if (count >= 5) return { name: 'LEAD INVESTIGATOR', badgeCls: 'bg-phosphor text-ink', unlocked: true };
    if (count >= 3) return { name: 'ANALYST', badgeCls: 'bg-blush text-ink', unlocked: true };
    return { name: 'RECON TRAINEE', badgeCls: 'bg-ink/10 text-ink/70', unlocked: false };
  }

  async function ensureCertificateHash() {
    const count = unlockedClues.size;
    const tierInfo = getClearanceTier(count);
    if (!tierInfo.unlocked) {
      certState.tier = null;
      certState.hash = '';
      return;
    }
    const allIds = Array.from(unlockedClues).sort();
    if (bonusDialUnlocked) allIds.push(SECRET_DIAL_CLUE);
    const sorted = allIds.join(',');
    const key = `${tierInfo.name}|${sorted}`;
    if (certState.clueKey === key && certState.hash) return;

    const issuedAt = new Date().toISOString();
    const payload = `BENJAMIN.md|FIELD_CLEARANCE|${tierInfo.name}|${count}/5${bonusDialUnlocked ? '+DIAL' : ''}|${sorted}|${issuedAt}`;
    const digest = await computeSha256(payload);
    certState.tier = tierInfo.name;
    certState.clueKey = key;
    certState.issuedAt = issuedAt;
    certState.hash = digest;
    certState.certId = `CLR-${digest.slice(0, 4).toUpperCase()}-${digest.slice(4, 8).toUpperCase()}`;
  }

  function renderClearanceHudPill(justUnlocked) {
    const slot = document.getElementById('clearance-hud-slot');
    if (!slot) return;
    const count = unlockedClues.size;
    const total = MILESTONES.length;
    const bonusSuffix = bonusDialUnlocked ? ' (+1 ★)' : '';

    const dotCls = count >= 5 || bonusDialUnlocked
      ? 'bg-signal'
      : count >= 3
        ? 'bg-cobalt'
        : count >= 1
          ? 'bg-ink'
          : 'bg-ink/35';

    // Quiet archival utility link sitting harmoniously in the Ochre Index floor utility strip
    slot.innerHTML = `
      <button type="button" id="clearance-hud-btn" title="Open Field Investigation Clearance Tracker" class="inline-flex items-center gap-2 font-mono text-xs font-medium text-ink underline-offset-4 hover:underline transition-opacity">
        <span class="w-2 h-2 rounded-full ${dotCls} shrink-0"></span>
        <span>Field Clues: ${count}/${total}${bonusSuffix}</span>
      </button>
    `;

    const btn = slot.querySelector('#clearance-hud-btn');
    if (btn) {
      btn.addEventListener('click', openClearanceModal);
      if (justUnlocked) {
        btn.classList.add('text-cobalt');
        setTimeout(() => btn.classList.remove('text-cobalt'), 900);
      }
    }
  }

  async function renderClearanceModalBody(animateDecode) {
    if (!clearanceModalEl) return;
    const body = clearanceModalEl.querySelector('#clearance-modal-body');
    if (!body) return;

    const count = unlockedClues.size;
    const total = MILESTONES.length;
    const pct = Math.round((count / total) * 100);
    const tierInfo = getClearanceTier(count);

    if (tierInfo.unlocked) {
      await ensureCertificateHash();
    }

    const milestonesHtml = MILESTONES.map((m, idx) => {
      const done = unlockedClues.has(m.id);
      const statusEl = done
        ? '<span class="font-mono text-[10px] uppercase tracking-[0.18em] text-cobalt font-medium shrink-0">Verified ✓</span>'
        : `<button type="button" data-clue-jump="${esc(m.id)}" class="clearance-jump-btn font-mono text-[11px] text-ink hover:text-signal border-b border-ink/35 hover:border-signal pb-0.5 transition-colors shrink-0">${esc(m.actionLabel)}</button>`;

      return `
        <div class="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
          <div class="space-y-1 min-w-0">
            <div class="flex items-baseline gap-3">
              <span class="font-serif italic text-xl ${done ? 'text-cobalt' : 'text-signal'}">0${idx + 1}</span>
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
        <div class="relative bg-obsidian text-paper border border-ink/25 p-6 space-y-5 overflow-hidden">
          <!-- Tactile Signal Vermilion Archival Wax-Seal Stamp -->
          <div id="clearance-wax-seal" aria-hidden="true" class="pointer-events-none select-none absolute -top-2 right-4 sm:right-6 w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
            <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-[0_6px_14px_rgba(252,65,9,0.45)]">
              <circle cx="50" cy="50" r="44" fill="#FC4109" />
              <circle cx="50" cy="50" r="38" fill="none" stroke="#F4EFE8" stroke-width="1.2" stroke-dasharray="2.5 2.5" opacity="0.85" />
              <circle cx="50" cy="50" r="30" fill="none" stroke="#F4EFE8" stroke-width="1" opacity="0.7" />
              <text x="50" y="42" text-anchor="middle" fill="#F4EFE8" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" letter-spacing="1.4">SEALED</text>
              <text x="50" y="55" text-anchor="middle" fill="#F4EFE8" font-family="Instrument Serif, serif" font-style="italic" font-size="14">SHA-256</text>
              <text x="50" y="66" text-anchor="middle" fill="#F4EFE8" font-family="JetBrains Mono, monospace" font-size="6.5" letter-spacing="1.2">BENJAMIN.md</text>
            </svg>
          </div>

          <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-paper/15 pb-4 pr-20 sm:pr-24">
            <div>
              <span class="block font-typewriter text-[11px] uppercase tracking-[0.18em] text-phosphor">SHA-256 Signed Credential</span>
              <h3 class="font-serif italic text-2xl sm:text-3xl text-paper mt-0.5">BENJAMIN.md Field Clearance Certificate</h3>
            </div>
            <span class="px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider ${tierInfo.badgeCls}">
              ${esc(tierInfo.name)}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-paper/12 pb-4 font-mono text-[11px]">
            <div>
              <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Certificate ID</span>
              <span id="clearance-cert-id" class="text-blush mt-1 block">${esc(certState.certId)}</span>
            </div>
            <div>
              <span class="block text-[9px] uppercase tracking-[0.18em] text-paper/45">Milestones Verified</span>
              <span class="text-phosphor mt-1 block">${count} / ${total} CLUES${bonusDialUnlocked ? ' + ★ DIAL' : ''}</span>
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
            <p id="clearance-cert-hash" class="font-mono text-[11px] text-phosphor break-all select-all p-3 bg-[#121113] border border-paper/10">${esc(certState.hash)}</p>
          </div>

          <div class="flex flex-wrap items-center gap-3 font-mono text-xs pt-1">
            <button type="button" id="clearance-copy-hash-btn" class="px-4 py-2 bg-phosphor text-ink font-medium hover:bg-paper transition-colors">
              Copy Verification Hash
            </button>
            <button type="button" id="clearance-copy-cert-btn" class="px-4 py-2 border border-paper/25 text-paper hover:border-paper transition-colors">
              Copy Full Signed Certificate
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

    const bonusDialHtml = `
      <div class="p-4 border ${bonusDialUnlocked ? 'border-signal/60 bg-signal/[0.06]' : 'border-dashed border-ink/20 bg-cream/40'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5 min-w-0">
          <div class="flex items-baseline gap-2.5">
            <span class="font-serif italic text-xl text-signal">★</span>
            <h4 class="font-display font-medium text-sm sm:text-base text-ink">Bonus Secret Stamp: Mechanical Brass Cipher Dial</h4>
          </div>
          <p class="font-mono text-[11px] text-ink/60 pl-6">
            ${bonusDialUnlocked ? 'Unlocked in Room 01 (360° brass dial alignment) — stamped into your signed certificate.' : 'Hidden in Room 01 (What This File Is): drag the brass mechanical gear dial a full 360° to crack the cipher.'}
          </p>
        </div>
        ${bonusDialUnlocked
          ? '<span class="px-2.5 py-0.5 bg-signal text-paper font-mono text-[10px] uppercase tracking-wider shrink-0">SECRET SEALED ★</span>'
          : '<button type="button" id="clearance-jump-dial" class="font-mono text-[11px] text-ink hover:text-signal border-b border-ink/35 hover:border-signal pb-0.5 transition-colors shrink-0">Inspect Room 01 →</button>'}
      </div>
    `;

    body.innerHTML = `
      <!-- Hairline Progress Bar -->
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
          <span class="text-ink/70 uppercase tracking-[0.16em]">Field Progress: ${count} / ${total}${bonusDialUnlocked ? ' (+1 SECRET)' : ''}</span>
          <span class="px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${tierInfo.badgeCls}">Tier: ${esc(tierInfo.name)}</span>
        </div>
        <div class="w-full h-[3px] bg-ink/15 overflow-hidden">
          <div id="clearance-progress-fill" style="width:${animateDecode && !prefersReducedMotion() ? 0 : pct}%" class="h-full bg-signal transition-all duration-500"></div>
        </div>
      </div>

      <!-- Signed Certificate Plate -->
      ${certSectionHtml}

      <!-- Bonus Secret Dial Stamp -->
      ${bonusDialHtml}

      <!-- Milestone Ledger -->
      <div class="space-y-1">
        <span class="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">Investigation Milestones</span>
        <div class="divide-y divide-ink/12 border-t border-ink/15 mt-2">
          ${milestonesHtml}
        </div>
      </div>
    `;

    // Animate progress bar + hardware-cipher hash decode + tactile Signal Vermilion wax-seal drop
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
      if (typeof api().scrollToSelector === 'function') {
        api().scrollToSelector('#scene-about');
      }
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
            if (typeof api().scrollToSelector === 'function') {
              api().scrollToSelector(m.section);
            } else {
              const el = document.querySelector(m.section);
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }
      });
    });

    const copyHashBtn = body.querySelector('#clearance-copy-hash-btn');
    if (copyHashBtn) {
      copyHashBtn.addEventListener('click', () => {
        copyVal(certState.hash, 'Verification SHA-256 hash');
      });
    }

    const copyCertBtn = body.querySelector('#clearance-copy-cert-btn');
    if (copyCertBtn) {
      copyCertBtn.addEventListener('click', () => {
        const clueList = Array.from(unlockedClues).sort();
        if (bonusDialUnlocked) clueList.push('dial (secret)');
        const certText = [
          '=== BENJAMIN.md FIELD CLEARANCE CERTIFICATE ===',
          `Certificate ID : ${certState.certId}`,
          `Clearance Tier : ${certState.tier}`,
          `Milestones     : ${unlockedClues.size}/5${bonusDialUnlocked ? ' + ★ Brass Dial Secret' : ''} (${clueList.join(', ')})`,
          `Issued (UTC)   : ${certState.issuedAt}`,
          `SHA-256 Digest : ${certState.hash}`,
          `Portfolio      : https://gamemaster007.github.io/`,
        ].join('\n');
        copyVal(certText, 'Signed Clearance Certificate');
      });
    }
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
      usage: 'clearance [open]',
      description: 'Inspect Field Investigation Clearance clues & SHA-256 certificate',
      handler: async (args, ctx) => {
        syncExistingClues();
        if (String(args || '').trim().toLowerCase() === 'open') {
          ctx.closeShell();
          openClearanceModal();
          return;
        }
        const count = unlockedClues.size;
        const tier = getClearanceTier(count);
        ctx.printLine(`<span class="text-phosphor">[FIELD CLEARANCE]</span> <span class="text-paper font-medium">${count}/${MILESTONES.length} clues verified${bonusDialUnlocked ? ' (+1 ★ dial secret)' : ''}</span> · Tier: <span class="text-blush">${esc(tier.name)}</span>`);
        MILESTONES.forEach((m) => {
          const ok = unlockedClues.has(m.id);
          ctx.printLine(`${ok ? '<span class="text-phosphor">[✓]</span>' : '<span class="text-paper/35">[ ]</span>'} <span class="${ok ? 'text-paper' : 'text-paper/55'}">${esc(m.title)}</span>`);
        });
        ctx.printLine(`${bonusDialUnlocked ? '<span class="text-signal">[★]</span>' : '<span class="text-paper/35">[·]</span>'} <span class="${bonusDialUnlocked ? 'text-blush' : 'text-paper/45'}">Bonus Secret: Mechanical Brass Cipher Dial (Room 01)</span>`);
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
        <div id="clearance-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="clearance-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/75 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center">
          <div class="w-full max-w-2xl bg-paper text-ink border border-ink/25 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div class="px-6 sm:px-8 py-5 bg-cream border-b border-ink/15 flex items-baseline justify-between gap-4 shrink-0">
              <div class="min-w-0">
                <p class="font-typewriter text-[11px] uppercase tracking-[0.2em] text-signal">FIELD INVESTIGATION CLEARANCE</p>
                <h2 id="clearance-modal-title" class="font-display font-light text-2xl sm:text-3xl text-ink tracking-tight mt-0.5 truncate">
                  Milestones &amp; <em class="font-serif italic">Certificate.</em>
                </h2>
              </div>
              <button type="button" id="clearance-close-btn" aria-label="Close Clearance Tracker" class="font-mono text-xs uppercase tracking-widest text-ink/65 hover:text-ink border-b border-ink/30 hover:border-ink pb-0.5 transition-colors shrink-0">
                close [esc]
              </button>
            </div>
            <div id="clearance-modal-body" class="px-6 sm:px-8 py-6 overflow-y-auto space-y-6"></div>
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
      const norm = String(detail.id || '').trim().toLowerCase();
      const isCore = MILESTONE_IDS.has(norm);
      const isDial = norm === SECRET_DIAL_CLUE;
      if (!isCore && !isDial) return;
      let wasNew = false;
      if (isCore) {
        wasNew = !unlockedClues.has(norm);
        unlockedClues.add(norm);
      } else if (isDial) {
        wasNew = !bonusDialUnlocked;
        bonusDialUnlocked = true;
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
      }
      if (clearanceModalEl && !clearanceModalEl.classList.contains('hidden')) {
        renderClearanceModalBody(true);
      }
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
    initFieldClearance();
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
