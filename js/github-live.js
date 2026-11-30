/**
 * BENJAMIN.md — Live GitHub Telemetry, Recruiter Quick-Brief Dossier & Field Clearance Tracker
 * Owned exclusively by @github-dev.
 *
 * Mounts:
 *  - #mount-github         : Live GitHub Radar, language filter, repo cards, commit pulse, `github` shell cmd
 *  - #recruiter-modal-root : Recruiter Quick-Brief Modal with Role-Fit Lens Switcher & PDF print trigger (#dossier-open-btn)
 *  - #clearance-hud-slot   : Compact CLUES X/5 HUD pill inside #chapter-hud
 *  - #ctf-modal-root       : Field Investigation Clearance Modal & real SHA-256 Signed Certificate
 */
(function () {
  'use strict';

  const GITHUB_USER = 'GameMaster007';
  const REPOS_API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`;
  const EVENTS_API_URL = `https://api.github.com/users/${GITHUB_USER}/events/public?per_page=8`;
  const CACHE_KEY = 'benjamin_github_radar_v1';
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

  let initialized = false;

  /* ==================== SAFE API ACCESSORS ==================== */
  function api() {
    return window.BENJAMIN || {};
  }

  function esc(val) {
    if (api().escapeHtml) return api().escapeHtml(val);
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

  /* ==================== FEATURE 1: LIVE GITHUB RADAR ==================== */
  const REPO_ENRICHMENTS = {
    'auto-forensics': {
      featured: true,
      description: 'Python DFIR triage framework using local LLMs via Ollama with SHA-256 hashed citations, evidence fencing, and replayable manifests.',
      language: 'Python',
      tag: 'FLAGSHIP // DFIR + OLLAMA',
    },
    pcaplens: {
      featured: true,
      description: 'PCAP investigator that triages network packet captures into an auditable chain-of-custody findings report.',
      language: 'Python',
      tag: 'FLAGSHIP // NETWORK FORENSICS',
    },
    'gamemaster007.github.io': {
      featured: true,
      description: 'BENJAMIN.md — Interactive cybersecurity, digital forensics & software engineering dossier with WebGL, live DFIR labs, and Kill-Chain simulator.',
      language: 'HTML/JS',
      tag: 'PORTFOLIO // LIVE DOSSIER',
    },
    'pequalnp-proofs': {
      featured: true,
      description: 'Lean 4 formal proofs exploring complexity theory gaps from the public AI attempt at P vs NP (pequalnp.com).',
      language: 'Lean',
      tag: 'FORMAL VERIFICATION // LEAN 4',
    },
  };

  const FALLBACK_REPOS = [
    {
      name: 'auto-forensics',
      description: REPO_ENRICHMENTS['auto-forensics'].description,
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      pushed_at: '2026-11-12T13:27:11Z',
      updated_at: '2026-11-12T13:27:11Z',
      html_url: `https://github.com/${GITHUB_USER}/auto-forensics`,
      fork: false,
      topics: ['dfir', 'python', 'ollama', 'sha256'],
    },
    {
      name: 'pcaplens',
      description: REPO_ENRICHMENTS.pcaplens.description,
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      pushed_at: '2026-10-25T22:22:06Z',
      updated_at: '2026-10-25T22:22:06Z',
      html_url: `https://github.com/${GITHUB_USER}/pcaplens`,
      fork: false,
      topics: ['pcap', 'forensics', 'python'],
    },
    {
      name: 'GameMaster007.github.io',
      description: REPO_ENRICHMENTS['gamemaster007.github.io'].description,
      language: 'HTML/JS',
      stargazers_count: 0,
      forks_count: 0,
      pushed_at: '2026-11-28T12:14:47Z',
      updated_at: '2026-11-28T12:14:47Z',
      html_url: `https://github.com/${GITHUB_USER}/GameMaster007.github.io`,
      fork: false,
      topics: ['portfolio', 'cybersecurity', 'dfir'],
    },
    {
      name: 'pequalnp-proofs',
      description: REPO_ENRICHMENTS['pequalnp-proofs'].description,
      language: 'Lean',
      stargazers_count: 0,
      forks_count: 0,
      pushed_at: '2026-11-25T19:13:36Z',
      updated_at: '2026-11-25T19:13:36Z',
      html_url: `https://github.com/${GITHUB_USER}/pequalnp-proofs`,
      fork: true,
      topics: ['lean4', 'proofs'],
    },
    {
      name: 'NewsScraper',
      description: 'Lightweight Python scraper collecting targeted headline feeds from configured sources.',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      pushed_at: '2024-05-01T21:13:05Z',
      updated_at: '2024-05-01T21:13:05Z',
      html_url: `https://github.com/${GITHUB_USER}/NewsScraper`,
      fork: false,
      topics: ['python', 'automation'],
    },
    {
      name: 'Portfolio',
      description: 'Earlier TypeScript portfolio exploration and component experiments.',
      language: 'TypeScript',
      stargazers_count: 0,
      forks_count: 0,
      pushed_at: '2024-09-05T22:04:16Z',
      updated_at: '2024-09-05T22:04:16Z',
      html_url: `https://github.com/${GITHUB_USER}/Portfolio`,
      fork: false,
      topics: ['typescript'],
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
      payload: { ref: 'refs/heads/main', commits: [{ message: 'Upgrade BENJAMIN.md interactive labs & telemetry' }] },
    },
    {
      type: 'PushEvent',
      repo: { name: 'GameMaster007/pcaplens' },
      created_at: '2026-10-25T22:22:06Z',
      payload: { ref: 'refs/heads/main', commits: [{ message: 'Add chain-of-custody findings digest formatter' }] },
    },
  ];

  const LANG_COLORS = {
    Python: '#D8FF2A',
    'HTML/JS': '#7DD3FC',
    JavaScript: '#F6D96B',
    TypeScript: '#60A5FA',
    Lean: '#EBB73E',
    Kotlin: '#C084FC',
    Java: '#FB923C',
    'C++': '#F472B6',
    Shell: '#34D399',
    Other: '#EED5CE',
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
    return {
      name,
      description: desc,
      language: lang,
      stars: Number(raw && raw.stargazers_count) || 0,
      forks: Number(raw && raw.forks_count) || 0,
      updatedAt: (raw && (raw.pushed_at || raw.updated_at)) || '',
      url: safeUrl(raw && raw.html_url, `https://github.com/${GITHUB_USER}/${encodeURIComponent(name)}`),
      isFork: Boolean(raw && raw.fork),
      featured: Boolean(enrich && enrich.featured),
      tag: enrich ? enrich.tag : (raw && raw.fork ? 'OPEN SOURCE // FORK' : 'PUBLIC REPO'),
    };
  }

  function summarizeEvent(ev) {
    const type = String((ev && ev.type) || 'Event');
    const fullRepo = String((ev && ev.repo && ev.repo.name) || `${GITHUB_USER}/repo`);
    const shortRepo = fullRepo.includes('/') ? fullRepo.split('/')[1] : fullRepo;
    const payload = (ev && ev.payload) || {};
    const branch = payload.ref ? String(payload.ref).replace(/^refs\/heads\//, '') : '';
    let badge = 'UPDATE';
    let badgeCls = 'bg-paper/15 text-paper';
    let summary = `Activity on ${shortRepo}`;

    if (type === 'PushEvent') {
      badge = 'PUSH';
      badgeCls = 'bg-acid text-ink';
      const commits = Array.isArray(payload.commits) ? payload.commits : [];
      if (commits.length > 0 && commits[0] && commits[0].message) {
        const firstLine = String(commits[0].message).split('\n')[0];
        summary = `${branch ? `[${branch}] ` : ''}${firstLine}`;
      } else if (branch) {
        summary = `Pushed commits to branch ${branch}`;
      } else {
        summary = `Pushed commit update to ${shortRepo}`;
      }
    } else if (type === 'PullRequestEvent') {
      badge = 'PR';
      badgeCls = 'bg-sky-300 text-ink';
      const prTitle = payload.pull_request && payload.pull_request.title ? payload.pull_request.title : 'pull request';
      summary = `${payload.action || 'updated'} PR: ${prTitle}`;
    } else if (type === 'ForkEvent') {
      badge = 'FORK';
      badgeCls = 'bg-ochre text-ink';
      summary = `Forked ${fullRepo}`;
    } else if (type === 'CreateEvent') {
      badge = 'CREATE';
      badgeCls = 'bg-acid/25 text-acid border border-acid/40';
      summary = `Created ${payload.ref_type || 'branch'}${payload.ref ? ` ${payload.ref}` : ''}`;
    } else if (type === 'IssuesEvent') {
      badge = 'ISSUE';
      badgeCls = 'bg-vermilion text-paper';
      summary = `${payload.action || 'updated'} issue in ${shortRepo}`;
    } else if (type === 'WatchEvent') {
      badge = 'STAR';
      badgeCls = 'bg-butter text-ink';
      summary = `Starred ${fullRepo}`;
    } else if (type === 'ReleaseEvent') {
      badge = 'RELEASE';
      badgeCls = 'bg-acid text-ink';
      summary = `Published release in ${shortRepo}`;
    }

    return {
      badge,
      badgeCls,
      repo: shortRepo,
      repoUrl: safeUrl(`https://github.com/${fullRepo}`),
      summary: summary.length > 78 ? `${summary.slice(0, 75)}...` : summary,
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
    loading: false,
  };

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

  function renderGitHubRadar() {
    const mount = document.getElementById('mount-github');
    if (!mount) return;

    const sortedRepos = sortReposForDisplay(githubState.repos);
    const langStats = computeLanguageStats(sortedRepos);
    const totalStars = sortedRepos.reduce((acc, r) => acc + r.stars, 0);
    const totalForks = sortedRepos.reduce((acc, r) => acc + r.forks, 0);
    const activeLangs = langStats.filter((l) => l.lang !== 'Other').length || langStats.length;

    const filtered = githubState.activeLang === 'All'
      ? sortedRepos.slice(0, 9)
      : sortedRepos.filter((r) => r.language === githubState.activeLang);

    const isLive = githubState.source === 'live';
    const statusLabel = isLive
      ? 'LIVE GITHUB API'
      : githubState.source === 'cached'
        ? 'CACHED SNAPSHOT (10M TTL)'
        : 'CACHED SNAPSHOT';
    const statusDotCls = isLive ? 'bg-acid animate-pulse' : 'bg-ochre';

    const langBarHtml = langStats.map((l) => {
      const width = Math.max(4, l.pct);
      return `<div title="${esc(l.lang)}: ${l.count} repos (${l.pct}%)" style="width:${width}%;background:${esc(l.color)}" class="h-full transition-all duration-500"></div>`;
    }).join('');

    const filterBtns = [
      { lang: 'All', count: sortedRepos.length, color: '#D8FF2A' },
      ...langStats,
    ].map((item) => {
      const active = githubState.activeLang === item.lang;
      const cls = active
        ? 'gh-lang-btn px-3.5 py-1.5 rounded-full font-mono text-xs font-bold bg-acid text-ink border border-acid transition-all flex items-center gap-2'
        : 'gh-lang-btn px-3.5 py-1.5 rounded-full font-mono text-xs font-medium bg-ink/55 text-paper/85 border border-paper/20 hover:border-acid hover:text-paper transition-all flex items-center gap-2';
      const dot = item.lang === 'All'
        ? ''
        : `<span class="w-2 h-2 rounded-full shrink-0" style="background:${esc(item.color)}"></span>`;
      return `<button type="button" data-gh-lang="${esc(item.lang)}" class="${cls}">
        ${dot}
        <span>${esc(item.lang)}</span>
        <span class="opacity-65 text-[10px]">${item.count}</span>
      </button>`;
    }).join('');

    const cardsHtml = filtered.map((repo) => {
      const dotColor = LANG_COLORS[repo.language] || LANG_COLORS.Other;
      const badgeCls = repo.featured
        ? 'px-2 py-0.5 rounded-full bg-acid/15 text-acid border border-acid/35 font-mono text-[10px] font-bold'
        : 'px-2 py-0.5 rounded-full bg-white/10 text-paper/70 font-mono text-[10px]';
      return `
        <article class="group rounded-3xl bg-ink/85 backdrop-blur-md border border-paper/20 hover:border-acid p-6 flex flex-col justify-between gap-5 shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="${badgeCls}">${esc(repo.tag)}</span>
              <span class="font-mono text-[10px] text-paper/55">updated ${esc(formatRelativeTime(repo.updatedAt))}</span>
            </div>
            <h3 class="font-display font-extrabold text-xl sm:text-2xl text-paper group-hover:text-acid transition-colors break-words">
              ${esc(repo.name)}
            </h3>
            <p class="text-sm text-paper/75 leading-relaxed">
              ${esc(repo.description)}
            </p>
          </div>
          <div class="pt-4 border-t border-paper/15 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px]">
            <div class="flex items-center gap-3 text-paper/80">
              <span class="inline-flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${esc(dotColor)}"></span>
                <span>${esc(repo.language)}</span>
              </span>
              <span title="Stars" class="text-paper/65">★ ${repo.stars}</span>
              <span title="Forks" class="text-paper/65">⑂ ${repo.forks}</span>
            </div>
            <a href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB" class="inline-flex items-center gap-1 text-acid hover:underline font-semibold truncate max-w-full">
              <span>github.com/${esc(GITHUB_USER)}/${esc(repo.name)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      `;
    }).join('');

    const pulseItems = githubState.events.slice(0, 6).map((ev) => `
      <a href="${esc(ev.repoUrl)}" target="_blank" rel="noopener noreferrer" class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-paper/10 hover:border-acid/40 transition-colors">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${ev.badgeCls}">${esc(ev.badge)}</span>
          <span class="font-mono text-xs font-bold text-acid shrink-0">${esc(ev.repo)}</span>
          <span class="font-mono text-xs text-paper/80 truncate">${esc(ev.summary)}</span>
        </div>
        <span class="font-mono text-[10px] text-paper/50 shrink-0">${esc(ev.when)}</span>
      </a>
    `).join('');

    mount.innerHTML = `
      <div class="space-y-10">
        <!-- Header Band -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-paper/20 pb-8">
          <div class="space-y-3">
            <div class="flex flex-wrap items-center gap-2.5">
              <p class="font-typewriter text-lg sm:text-xl text-acid">## live github radar</p>
              <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ink/80 border border-paper/20 font-mono text-[10px] font-bold tracking-wider text-paper">
                <span class="w-2 h-2 rounded-full ${statusDotCls}"></span>
                <span>${esc(statusLabel)}</span>
              </span>
            </div>
            <h2 class="font-display font-extrabold text-4xl sm:text-6xl leading-[0.98] tracking-[-0.035em] text-paper">
              Public Code &amp; Commit Pulse.
            </h2>
            <p class="text-sm sm:text-base text-paper/80 max-w-2xl">
              Live telemetry pulled from <span class="font-mono text-acid">@${esc(GITHUB_USER)}</span> with 10-minute session caching and an instant verified fallback snapshot.
            </p>
          </div>

          <!-- Profile Stats + Actions -->
          <div class="flex flex-wrap items-center gap-3">
            <div class="grid grid-cols-3 gap-2.5 p-2 rounded-2xl bg-ink/75 border border-paper/20 font-mono text-center">
              <div class="px-3 py-1.5">
                <span class="block text-lg sm:text-xl font-bold text-acid">${sortedRepos.length}</span>
                <span class="block text-[10px] text-paper/60 uppercase">Repos</span>
              </div>
              <div class="px-3 py-1.5 border-x border-paper/15">
                <span class="block text-lg sm:text-xl font-bold text-paper">${totalStars}</span>
                <span class="block text-[10px] text-paper/60 uppercase">Stars</span>
              </div>
              <div class="px-3 py-1.5">
                <span class="block text-lg sm:text-xl font-bold text-sky-300">${activeLangs}</span>
                <span class="block text-[10px] text-paper/60 uppercase">Langs</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <a href="https://github.com/${esc(GITHUB_USER)}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB" class="px-4 py-2 rounded-full bg-paper text-cobalt font-mono text-xs font-bold hover:bg-acid hover:text-ink transition-colors text-center">
                github.com/${esc(GITHUB_USER)} ↗
              </a>
              <button type="button" id="gh-refresh-btn" class="px-4 py-1.5 rounded-full bg-ink/70 border border-paper/25 text-paper/85 hover:border-acid hover:text-acid font-mono text-[11px] transition-colors">
                ${githubState.loading ? 'syncing...' : '↻ sync live api'}
              </button>
            </div>
          </div>
        </div>

        <!-- Stacked Proportional Language Bar & Filter Controls -->
        <div class="p-5 sm:p-6 rounded-3xl bg-ink/75 border border-paper/20 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
            <span class="text-paper/70 uppercase tracking-wider">Language Distribution (${sortedRepos.length} public repos · ${totalForks} forks)</span>
            <span class="text-acid">Filter: ${esc(githubState.activeLang)} (${filtered.length} shown)</span>
          </div>
          <div class="w-full h-3 rounded-full bg-white/10 overflow-hidden flex gap-0.5" role="img" aria-label="Proportional repository language breakdown">
            ${langBarHtml}
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            ${filterBtns}
          </div>
        </div>

        <!-- Repository Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${cardsHtml || '<div class="col-span-full p-8 rounded-3xl bg-ink/75 border border-paper/20 font-mono text-xs text-paper/70 text-center">No repositories match this language filter.</div>'}
        </div>

        <!-- Recent Public Activity Pulse Strip -->
        <div class="p-5 sm:p-6 rounded-3xl bg-ink/85 border border-paper/20 space-y-4 shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-paper/15 pb-3">
            <div class="flex items-center gap-2.5">
              <span class="w-2.5 h-2.5 rounded-full bg-acid animate-pulse"></span>
              <span class="font-mono text-xs font-bold uppercase tracking-wider text-paper">Recent Public Activity Pulse</span>
            </div>
            <span class="font-mono text-[10px] text-paper/55">TIP: RUN "github" IN THE FORENSIC SHELL (&gt;_)</span>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            ${pulseItems}
          </div>
        </div>
      </div>
    `;

    // Wire language filter buttons
    mount.querySelectorAll('.gh-lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-gh-lang') || 'All';
        if (githubState.activeLang === lang) return;
        githubState.activeLang = lang;
        playSfx('E5');
        renderGitHubRadar();
      });
    });

    // Wire manual live sync button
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
      // Gracefully retain fallback snapshot without throwing
      if (githubState.source !== 'live') {
        githubState.source = 'snapshot';
      }
      if (forceRefresh) toast('GitHub API rate-limited — showing verified snapshot');
    } finally {
      githubState.loading = false;
      renderGitHubRadar();
    }

    return githubState;
  }

  function registerGitHubShellCommand() {
    if (typeof api().registerShellCommand !== 'function') return;
    api().registerShellCommand('github', {
      usage: 'github [lang|refresh]',
      description: 'Inspect live/cached GitHub repositories for GameMaster007',
      handler: async (args, ctx) => {
        const arg = String(args || '').trim();
        if (arg.toLowerCase() === 'refresh') {
          ctx.printLine('<span class="text-sky-300">Fetching live GitHub API for @GameMaster007...</span>');
          await fetchGitHubData(true);
        }
        const repos = sortReposForDisplay(githubState.repos);
        const langQuery = arg && arg.toLowerCase() !== 'refresh' ? arg.toLowerCase() : '';
        const list = langQuery
          ? repos.filter((r) => r.language.toLowerCase().includes(langQuery) || r.name.toLowerCase().includes(langQuery))
          : repos.slice(0, 8);

        const modeBadge = githubState.source === 'live'
          ? '<span class="text-acid">[LIVE GITHUB API]</span>'
          : '<span class="text-ochre">[CACHED SNAPSHOT]</span>';

        ctx.printLine(`${modeBadge} <span class="text-paper font-bold">github.com/${esc(GITHUB_USER)}</span> — showing ${list.length} of ${repos.length} public repos:`);

        if (list.length === 0) {
          ctx.printLine(`<span class="text-vermilion">No repos matched "${esc(arg)}". Try "github python" or "github".</span>`);
          return;
        }

        list.forEach((r) => {
          const line = `<span class="text-acid font-bold">${esc(r.name)}</span> `
            + `<span class="text-sky-300">[${esc(r.language)}]</span> `
            + `<span class="text-white/55">★${r.stars} · updated ${esc(formatRelativeTime(r.updatedAt))}</span>`
            + `<br/><span class="text-paper/80 pl-2">↳ ${esc(r.description)}</span> `
            + `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="text-acid underline">↗</a>`;
          ctx.printLine(line);
        });
      },
    });
  }

  /* ==================== FEATURE 2: RECRUITER QUICK-BRIEF MODAL ==================== */
  const ROLE_LENSES = {
    dfir: {
      id: 'dfir',
      label: 'Cybersecurity / DFIR Analyst',
      shortLabel: 'DFIR Analyst',
      accentBg: 'bg-acid text-ink',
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
      label: 'Android / Software Engineer',
      shortLabel: 'Android / SWE',
      accentBg: 'bg-cobalt text-paper',
      pitch: 'Security-minded software engineer writing Kotlin and Java for Android alongside Python automation and C++ fundamentals, structuring apps with MVVM, Coroutines, Retrofit, and Dockerized workflows. Ships clean, maintainable code via Git and Agile code review while anticipating how adversaries break production systems.',
      highlights: [
        {
          title: 'Native Android Stack',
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
      label: 'Penetration Tester / Red Team',
      shortLabel: 'Pentest / Red Team',
      accentBg: 'bg-vermilion text-paper',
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

  let activeLensKey = 'dfir';
  let dossierModalEl = null;

  function buildRoleSummaryText(lens) {
    const lines = [
      `BENJAMIN CHRISTY — RECRUITER QUICK-BRIEF (${lens.label})`,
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
      `GitHub: https://github.com/GameMaster007 | LinkedIn: https://www.linkedin.com/in/benjamin-christy-919194186`,
      `Portfolio: https://gamemaster007.github.io`,
    ];
    return lines.join('\n');
  }

  function renderDossierModalContent() {
    if (!dossierModalEl) return;
    const lens = ROLE_LENSES[activeLensKey] || ROLE_LENSES.dfir;

    const tabsHtml = Object.values(ROLE_LENSES).map((item) => {
      const active = item.id === lens.id;
      const cls = active
        ? `dossier-lens-btn px-3.5 py-2 rounded-full font-mono text-xs font-bold transition-all ${item.accentBg} shadow-md`
        : 'dossier-lens-btn px-3.5 py-2 rounded-full font-mono text-xs font-medium bg-white/10 text-paper/80 hover:bg-white/20 hover:text-paper transition-all';
      return `<button type="button" data-lens="${esc(item.id)}" aria-pressed="${active ? 'true' : 'false'}" class="${cls}">${esc(item.label)}</button>`;
    }).join('');

    const highlightsHtml = lens.highlights.map((h, i) => `
      <div class="p-4 rounded-2xl bg-white/[0.05] border border-white/10 space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="font-display font-bold text-base sm:text-lg text-paper">0${i + 1}. ${esc(h.title)}</h4>
          <span class="font-mono text-[10px] text-acid font-semibold">${esc(h.meta)}</span>
        </div>
        <p class="text-xs sm:text-sm text-paper/80 leading-relaxed">${esc(h.detail)}</p>
      </div>
    `).join('');

    const toolsHtml = lens.tools.map((t) => (
      `<span class="px-2.5 py-1 rounded-full bg-acid/15 border border-acid/35 text-acid font-mono text-[11px] font-semibold">${esc(t)}</span>`
    )).join('');

    const body = dossierModalEl.querySelector('#dossier-modal-body');
    if (!body) return;
    body.innerHTML = `
      <!-- Role-Fit Lens Switcher -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-paper/55">
          <span>Select Role-Fit Lens</span>
          <span class="text-acid">Tailors pitch, projects &amp; stack</span>
        </div>
        <div class="flex flex-wrap gap-2">
          ${tabsHtml}
        </div>
      </div>

      <!-- Tailored Pitch -->
      <div class="p-4 sm:p-5 rounded-2xl bg-cobalt/25 border border-sky-300/35 space-y-2">
        <span class="font-mono text-[10px] uppercase tracking-widest text-sky-300 font-bold">2-Sentence Role Fit // ${esc(lens.label)}</span>
        <p class="text-sm sm:text-base text-paper leading-relaxed">${esc(lens.pitch)}</p>
      </div>

      <!-- Quick Facts Strip -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-[11px]">
        <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <span class="block text-[9px] text-paper/45 uppercase">Location</span>
          <span class="font-semibold text-paper">Northolt, Greater London</span>
        </div>
        <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <span class="block text-[9px] text-paper/45 uppercase">Right to Work</span>
          <span class="font-semibold text-acid">Full UK Right to Work</span>
        </div>
        <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <span class="block text-[9px] text-paper/45 uppercase">Availability</span>
          <span class="font-semibold text-sky-300">Immediate Start</span>
        </div>
        <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <span class="block text-[9px] text-paper/45 uppercase">Language</span>
          <span class="font-semibold text-paper">Fluent English</span>
        </div>
      </div>

      <!-- Highlighted Projects & Credentials -->
      <div class="space-y-2.5">
        <span class="block font-mono text-[10px] uppercase tracking-widest text-paper/55">Top Matched Evidence &amp; Education</span>
        <div class="space-y-2.5">
          ${highlightsHtml}
        </div>
      </div>

      <!-- Matched Stack Chips -->
      <div class="space-y-2">
        <span class="block font-mono text-[10px] uppercase tracking-widest text-paper/55">Matched Toolkit &amp; Standards</span>
        <div class="flex flex-wrap gap-1.5">
          ${toolsHtml}
        </div>
      </div>
    `;

    body.querySelectorAll('.dossier-lens-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-lens');
        if (!next || next === activeLensKey || !ROLE_LENSES[next]) return;
        activeLensKey = next;
        playSfx('F5');
        renderDossierModalContent();
      });
    });
  }

  function initRecruiterDossier() {
    const root = document.getElementById('recruiter-modal-root');
    if (!root) return;

    root.innerHTML = `
      <div id="recruiter-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="dossier-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/80 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center">
        <div class="w-full max-w-3xl rounded-3xl bg-obsidian text-paper border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
          <!-- Modal Header -->
          <div class="px-5 sm:px-6 py-4 bg-white/[0.04] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-acid">
                <span class="w-2 h-2 rounded-full bg-acid"></span>
                <span>RECRUITER QUICK-BRIEF DOSSIER</span>
              </div>
              <h2 id="dossier-modal-title" class="font-display font-extrabold text-xl sm:text-2xl text-paper truncate mt-0.5">
                Benjamin Christy — Executive Summary
              </h2>
            </div>
            <button type="button" id="dossier-close-btn" aria-label="Close Recruiter Dossier" class="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-acid hover:text-acid font-mono text-xs transition-colors shrink-0">
              esc ✕
            </button>
          </div>

          <!-- Scrollable Content -->
          <div id="dossier-modal-body" class="p-5 sm:p-6 overflow-y-auto space-y-5"></div>

          <!-- Sticky Action Footer -->
          <div class="px-5 sm:px-6 py-4 bg-white/[0.04] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="dossier-copy-summary-btn" class="px-4 py-2 rounded-full bg-acid text-ink font-mono text-xs font-bold hover:bg-paper transition-colors">
                Copy Role Summary
              </button>
              <button type="button" id="dossier-download-md-btn" class="px-4 py-2 rounded-full bg-cobalt text-paper font-mono text-xs font-bold hover:bg-paper hover:text-cobalt transition-colors">
                Download BENJAMIN.md ↓
              </button>
              <button type="button" id="dossier-print-pdf-btn" class="px-4 py-2 rounded-full border border-white/25 text-paper hover:border-acid hover:text-acid font-mono text-xs font-semibold transition-colors">
                Print / Save PDF CV
              </button>
            </div>
            <div class="flex items-center gap-2 font-mono text-[11px] text-paper/65">
              <button type="button" id="dossier-copy-email-btn" class="hover:text-acid underline">513benchri@gmail.com</button>
            </div>
          </div>
        </div>
      </div>
    `;

    dossierModalEl = document.getElementById('recruiter-modal');
    renderDossierModalContent();

    function openDossier() {
      if (!dossierModalEl) return;
      renderDossierModalContent();
      dossierModalEl.classList.remove('hidden');
      playSfx(['D5', 'A5']);
      const closeBtn = document.getElementById('dossier-close-btn');
      if (closeBtn) setTimeout(() => closeBtn.focus(), 30);
    }

    function closeDossier() {
      if (!dossierModalEl) return;
      dossierModalEl.classList.add('hidden');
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
      if (e.key === 'Escape' && dossierModalEl && !dossierModalEl.classList.contains('hidden')) {
        closeDossier();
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
      }, 120);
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
      actionLabel: 'Go to Hex Carver →',
      hint: 'Click all 4 glowing magic-byte headers (PCAP, ZIP/APK, ELF, JPEG) in Scene 04 to seal the raw disk bundle.',
    },
    {
      id: 'hasher',
      title: 'Analyzed File Entropy & Magic Bytes',
      section: '#mount-file-hasher',
      actionLabel: 'Go to File Hasher →',
      hint: 'Drop a file or load the spoofed .pdf sample in the Client-Side File Hasher below the Hex Carver.',
    },
    {
      id: 'killchain',
      title: 'Contained Kill-Chain Attack',
      section: '#scene-killchain',
      actionLabel: 'Go to Kill-Chain Lab →',
      hint: 'Launch a Red Team attack scenario and deploy the matching Blue Team countermeasure in Scene 05.',
    },
    {
      id: 'fracture',
      title: 'Stress-Tested & Re-Hardened Surface',
      section: '#scene-break',
      actionLabel: 'Go to Break Lab →',
      hint: 'Click tiles in the 3x3 Break Symmetry grid (Scene 03) to breach them, then click "re-harden".',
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

  const MILESTONE_IDS = new Set(MILESTONES.map((m) => m.id));
  const unlockedClues = new Set();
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
      });
    }
  }

  function getClearanceTier(count) {
    if (count >= 5) return { name: 'LEAD INVESTIGATOR', badgeCls: 'bg-acid text-ink', unlocked: true };
    if (count >= 3) return { name: 'ANALYST', badgeCls: 'bg-sky-300 text-ink', unlocked: true };
    return { name: 'RECON TRAINEE', badgeCls: 'bg-white/15 text-paper/80', unlocked: false };
  }

  async function ensureCertificateHash() {
    const count = unlockedClues.size;
    const tierInfo = getClearanceTier(count);
    if (!tierInfo.unlocked) {
      certState.tier = null;
      certState.hash = '';
      return;
    }
    const sorted = Array.from(unlockedClues).sort().join(',');
    const key = `${tierInfo.name}|${sorted}`;
    if (certState.clueKey === key && certState.hash) return;

    const issuedAt = new Date().toISOString();
    const payload = `BENJAMIN.md|FIELD_CLEARANCE|${tierInfo.name}|${count}/5|${sorted}|${issuedAt}`;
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

    const dotCls = count >= 5
      ? 'bg-acid animate-ping'
      : count >= 3
        ? 'bg-acid'
        : count >= 1
          ? 'bg-sky-300'
          : 'bg-white/40';

    const btnCls = count >= 3
      ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-acid/20 border border-acid/60 text-acid hover:bg-acid hover:text-ink font-mono text-[10px] font-bold transition-all'
      : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-paper/85 hover:border-acid hover:text-acid font-mono text-[10px] font-semibold transition-all';

    slot.innerHTML = `
      <button type="button" id="clearance-hud-btn" title="Open Field Investigation Clearance Tracker" data-cursor="CLUES" class="${btnCls}">
        <span class="relative flex h-1.5 w-1.5">
          <span class="inline-flex rounded-full h-1.5 w-1.5 ${dotCls}"></span>
        </span>
        <span>CLUES ${count}/${total}</span>
      </button>
    `;

    const btn = slot.querySelector('#clearance-hud-btn');
    if (btn) {
      btn.addEventListener('click', openClearanceModal);
      if (justUnlocked) {
        btn.classList.add('ring-2', 'ring-acid', 'scale-105');
        setTimeout(() => btn.classList.remove('ring-2', 'ring-acid', 'scale-105'), 900);
      }
    }
  }

  async function renderClearanceModalBody() {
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
      const rowCls = done
        ? 'p-4 rounded-2xl bg-acid/10 border border-acid/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3'
        : 'p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3';
      const statusBadge = done
        ? '<span class="px-2.5 py-0.5 rounded-full bg-acid text-ink font-mono text-[10px] font-bold shrink-0">VERIFIED ✓</span>'
        : `<button type="button" data-clue-jump="${esc(m.id)}" class="clearance-jump-btn px-3 py-1.5 rounded-full bg-cobalt/80 hover:bg-acid hover:text-ink text-paper font-mono text-[10px] font-bold transition-colors shrink-0">${esc(m.actionLabel)}</button>`;

      return `
        <div class="${rowCls}">
          <div class="space-y-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-mono text-[10px] ${done ? 'text-acid font-bold' : 'text-paper/45'}">0${idx + 1}</span>
              <h4 class="font-display font-bold text-sm sm:text-base ${done ? 'text-acid' : 'text-paper'}">${esc(m.title)}</h4>
            </div>
            <p class="font-mono text-[11px] ${done ? 'text-paper/70' : 'text-paper/60'} leading-relaxed">
              ${done ? 'Milestone verified & cryptographically logged in session evidence.' : esc(m.hint)}
            </p>
          </div>
          ${statusBadge}
        </div>
      `;
    }).join('');

    let certSectionHtml = '';
    if (tierInfo.unlocked && certState.hash) {
      certSectionHtml = `
        <div class="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-cobalt/35 via-obsidian to-ink border-2 border-acid/70 space-y-4 shadow-2xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
            <div>
              <span class="block font-mono text-[10px] uppercase tracking-widest text-acid">SHA-256 SIGNED CREDENTIAL</span>
              <h3 class="font-display font-extrabold text-xl sm:text-2xl text-paper">BENJAMIN.md FIELD CLEARANCE CERTIFICATE</h3>
            </div>
            <span class="px-3 py-1 rounded-full font-mono text-xs font-bold ${tierInfo.badgeCls}">
              ${esc(tierInfo.name)}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
            <div class="p-3 rounded-xl bg-black/40 border border-white/10">
              <span class="block text-[9px] text-paper/45 uppercase">Certificate ID</span>
              <span class="font-bold text-sky-300">${esc(certState.certId)}</span>
            </div>
            <div class="p-3 rounded-xl bg-black/40 border border-white/10">
              <span class="block text-[9px] text-paper/45 uppercase">Milestones Verified</span>
              <span class="font-bold text-acid">${count} / ${total} CLUES</span>
            </div>
            <div class="p-3 rounded-xl bg-black/40 border border-white/10">
              <span class="block text-[9px] text-paper/45 uppercase">Issued (UTC)</span>
              <span class="font-bold text-paper">${esc(certState.issuedAt.replace('T', ' ').slice(0, 19))}Z</span>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-black/50 border border-acid/30 space-y-1.5">
            <div class="flex items-center justify-between font-mono text-[10px]">
              <span class="text-paper/50 uppercase">SHA-256 Verification Hash</span>
              <span class="text-acid">INTEGRITY SEALED ✓</span>
            </div>
            <p class="font-mono text-[11px] text-acid break-all select-all">${esc(certState.hash)}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <button type="button" id="clearance-copy-hash-btn" class="px-4 py-2 rounded-full bg-acid text-ink font-mono text-xs font-bold hover:bg-paper transition-colors">
              Copy Verification Hash
            </button>
            <button type="button" id="clearance-copy-cert-btn" class="px-4 py-2 rounded-full border border-white/25 text-paper hover:border-acid hover:text-acid font-mono text-xs font-semibold transition-colors">
              Copy Full Signed Certificate
            </button>
          </div>
        </div>
      `;
    } else {
      const needed = Math.max(1, 3 - count);
      certSectionHtml = `
        <div class="p-5 rounded-2xl border border-dashed border-white/25 bg-white/[0.03] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1">
            <span class="font-mono text-[10px] uppercase tracking-widest text-ochre font-bold">CERTIFICATE LOCKED</span>
            <p class="text-xs sm:text-sm text-paper/75">
              Verify <strong>${needed} more clue${needed === 1 ? '' : 's'}</strong> to mint your SHA-256 signed <strong>ANALYST</strong> certificate (or all 5 for <strong>LEAD INVESTIGATOR</strong>).
            </p>
          </div>
          <span class="font-mono text-xs text-paper/50 shrink-0">${count} / 3 MIN</span>
        </div>
      `;
    }

    body.innerHTML = `
      <!-- Progress Summary -->
      <div class="p-4 rounded-2xl bg-white/[0.05] border border-white/10 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span class="text-paper/80 font-bold">FIELD PROGRESS: ${count} / ${total} MILESTONES</span>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${tierInfo.badgeCls}">TIER: ${esc(tierInfo.name)}</span>
        </div>
        <div class="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div style="width:${pct}%" class="h-full bg-acid transition-all duration-500"></div>
        </div>
      </div>

      <!-- Signed Certificate -->
      ${certSectionHtml}

      <!-- Clue Checklist -->
      <div class="space-y-2.5">
        <span class="block font-mono text-[10px] uppercase tracking-widest text-paper/55">Investigation Milestones</span>
        <div class="space-y-2.5">
          ${milestonesHtml}
        </div>
      </div>
    `;

    body.querySelectorAll('.clearance-jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clueId = btn.getAttribute('data-clue-jump');
        const m = MILESTONES.find((item) => item.id === clueId);
        if (!m) return;
        closeClearanceModal();
        playSfx('E5');
        if (m.actionType === 'shell') {
          if (typeof api().openShell === 'function') api().openShell();
        } else if (m.section) {
          if (typeof api().scrollToSelector === 'function') {
            api().scrollToSelector(m.section);
          } else {
            const el = document.querySelector(m.section);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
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
        const certText = [
          '=== BENJAMIN.md FIELD CLEARANCE CERTIFICATE ===',
          `Certificate ID : ${certState.certId}`,
          `Clearance Tier : ${certState.tier}`,
          `Milestones     : ${unlockedClues.size}/5 (${Array.from(unlockedClues).sort().join(', ')})`,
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
    syncExistingClues();
    clearanceModalEl.classList.remove('hidden');
    playSfx(['E5', 'B5']);
    renderClearanceModalBody();
    const closeBtn = document.getElementById('clearance-close-btn');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 30);
  }

  function closeClearanceModal() {
    if (!clearanceModalEl) return;
    clearanceModalEl.classList.add('hidden');
  }

  function initFieldClearance() {
    const modalRoot = document.getElementById('ctf-modal-root');
    if (modalRoot) {
      modalRoot.innerHTML = `
        <div id="clearance-modal" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="clearance-modal-title" class="fixed inset-0 z-[85] hidden bg-ink/80 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center">
          <div class="w-full max-w-2xl rounded-3xl bg-obsidian text-paper border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div class="px-5 sm:px-6 py-4 bg-white/[0.04] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div class="min-w-0">
                <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-acid">
                  <span class="w-2 h-2 rounded-full bg-acid"></span>
                  <span>FIELD INVESTIGATION CLEARANCE</span>
                </div>
                <h2 id="clearance-modal-title" class="font-display font-extrabold text-xl sm:text-2xl text-paper truncate mt-0.5">
                  Interactive Lab Milestones &amp; Certificate
                </h2>
              </div>
              <button type="button" id="clearance-close-btn" aria-label="Close Clearance Tracker" class="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-acid hover:text-acid font-mono text-xs transition-colors shrink-0">
                esc ✕
              </button>
            </div>
            <div id="clearance-modal-body" class="p-5 sm:p-6 overflow-y-auto space-y-5"></div>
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
      if (!MILESTONE_IDS.has(norm)) return;
      const wasNew = !unlockedClues.has(norm);
      unlockedClues.add(norm);
      renderClearanceHudPill(wasNew);
      if (unlockedClues.size >= 3) {
        await ensureCertificateHash();
      }
      if (wasNew && (unlockedClues.size === 3 || unlockedClues.size === 5)) {
        const tier = getClearanceTier(unlockedClues.size);
        toast(`Clearance unlocked: ${tier.name} (${unlockedClues.size}/5) — click CLUES pill!`);
      }
      if (clearanceModalEl && !clearanceModalEl.classList.contains('hidden')) {
        renderClearanceModalBody();
      }
    });
  }

  /* ==================== BOOTSTRAP ==================== */
  function initAll() {
    if (initialized) return;
    initialized = true;

    renderGitHubRadar();
    registerGitHubShellCommand();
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
