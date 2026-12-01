/**
 * js/labs-extra.js
 * Interactive Security & DFIR Instruments — benjamin.christy (London Archival Atelier)
 * Owned exclusively by @labs-dev.
 *
 * Aesthetic: British Design Museum × Bletchley Park / Braun Darkroom Precision
 *   - Hairline 1px rules (paper/15), zero bulky rounded-3xl glow boxes
 *   - 3-voice typography: Bricolage Light + Instrument Serif Italic + Cutive/JetBrains Mono
 *   - Restrained Atelier palette: #F5F0E6 paper, #0E3A2F emerald, #C83226 signal,
 *     #E5A93C brass (warnings & accents), #C8F560 phosphor (verified only),
 *     #5E8A87 mineral (nominal telemetry), #14191F obsidian, #15284C indigo
 *
 * Modules:
 *  1. Darkroom File Hasher, Magic-Byte & Entropy Instrument (#mount-file-hasher)
 *  2. Frameless Red vs. Blue Signal Topology Table (#mount-killchain)
 *  3. Forensic Shell Power Commands (entropy, hex, ctf, vault, fox, killchain, hasher, ...)
 *  4. Room 02 Android MVVM Coroutine Simulator, Room 06 AFF Pipeline Replay & OSINT Modules
 */
(function () {
  'use strict';

  if (window.__BENJAMIN_LABS_EXTRA_LOADED__) return;
  window.__BENJAMIN_LABS_EXTRA_LOADED__ = true;

  /* ==================== SHARED HELPERS ==================== */
  function api() {
    return window.BENJAMIN || {};
  }

  function esc(val) {
    const fn = api().escapeHtml;
    if (typeof fn === 'function') return fn(val);
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function playSfx(note) {
    try {
      if (api().SFX && typeof api().SFX.play === 'function') {
        api().SFX.play(note);
      }
    } catch (_) {}
  }

  function toast(msg) {
    try {
      if (typeof api().showToast === 'function') api().showToast(msg);
    } catch (_) {}
  }

  function copyStr(value, label) {
    try {
      if (typeof api().copyText === 'function') {
        api().copyText(value, label);
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value);
      }
    } catch (_) {}
  }

  function reportClue(id, label) {
    try {
      if (typeof api().reportClue === 'function') {
        return api().reportClue(id, label);
      }
    } catch (_) {}
    return false;
  }

  function prefersReducedMotion() {
    try {
      if (typeof api().isReducedMotion === 'function' && api().isReducedMotion()) return true;
      if (document.body && document.body.classList.contains('reduced-motion-user')) return true;
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrambleText(el, targetText, durationMs) {
    if (!el) return;
    const text = String(targetText == null ? '' : targetText);
    if (typeof api().scrambleDecode === 'function') {
      api().scrambleDecode(el, text, durationMs == null ? 460 : durationMs);
      return;
    }
    el.textContent = text;
  }

  function animateNumber(fromVal, toVal, durationMs, onTick, onDone) {
    if (prefersReducedMotion() || durationMs <= 0 || fromVal === toVal) {
      onTick(toVal);
      if (onDone) onDone();
      return null;
    }
    const start = performance.now();
    let rafId = null;
    function step(now) {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      onTick(fromVal + (toVal - fromVal) * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        onTick(toVal);
        if (onDone) onDone();
      }
    }
    rafId = requestAnimationFrame(step);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  function countHashBitDiff(hexA, hexB) {
    let bits = 0;
    let chars = 0;
    const len = Math.min(hexA.length, hexB.length);
    for (let i = 0; i < len; i++) {
      const a = parseInt(hexA[i], 16);
      const b = parseInt(hexB[i], 16);
      if (a !== b) chars++;
      let x = a ^ b;
      while (x) {
        bits += x & 1;
        x >>= 1;
      }
    }
    const totalBits = len * 4;
    return {
      bits,
      totalBits,
      chars,
      totalChars: len,
      pct: totalBits ? ((bits / totalBits) * 100).toFixed(1) : '0.0',
    };
  }

  function injectLabsMotionStyles() {
    if (document.getElementById('labs-motion-styles')) return;
    const style = document.createElement('style');
    style.id = 'labs-motion-styles';
    style.textContent = `
      @keyframes labsHexRowIn {
        0% { opacity: 0; transform: translateY(7px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes labsAlertIn {
        0% { opacity: 0; transform: translateY(-4px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes labsFlipPop {
        0% { opacity: 0.4; transform: translateY(-2.5px) scale(1.2); }
        65% { opacity: 1; transform: translateY(0.5px) scale(0.96); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes kcNodeContainPop {
        0% { transform: scale(1); }
        38% { transform: scale(1.075); }
        72% { transform: scale(0.985); }
        100% { transform: scale(1); }
      }
      @keyframes labsBitRipple {
        0% { transform: scale(0.75); opacity: 0.45; }
        48% { transform: scale(1.65); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes kcLinkStrokePulse {
        0% { stroke-dashoffset: 56; opacity: 0.95; }
        65% { stroke-dashoffset: 0; opacity: 0.9; }
        100% { stroke-dashoffset: 0; opacity: 0; }
      }
      @keyframes kcScoreShimmer {
        0% { text-shadow: 0 0 0 rgba(200, 245, 96, 0); transform: scale(1); }
        42% { text-shadow: 0 0 26px rgba(200, 245, 96, 0.52); transform: scale(1.045); }
        100% { text-shadow: 0 0 0 rgba(200, 245, 96, 0); transform: scale(1); }
      }
      .labs-hex-row-enter {
        animation: labsHexRowIn 360ms cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      .labs-alert-enter {
        animation: labsAlertIn 280ms cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      .labs-diff-char {
        display: inline-block;
        animation: labsFlipPop 320ms cubic-bezier(0.22, 1.4, 0.36, 1) both;
      }
      .fh-bit-dot {
        width: 100%;
        aspect-ratio: 1 / 1;
        max-width: 6px;
        max-height: 6px;
        border-radius: 9999px;
        margin: auto;
        transition: background-color 220ms ease, transform 220ms ease;
      }
      .fh-bit-flipped {
        background-color: #C83226 !important;
        animation: labsBitRipple 420ms cubic-bezier(0.22, 1.4, 0.36, 1) both;
      }
      .kc-node-inner {
        transform-box: fill-box;
        transform-origin: center;
      }
      .kc-node-pop {
        animation: kcNodeContainPop 440ms cubic-bezier(0.22, 1.4, 0.36, 1) both;
      }
      .kc-link-shimmer {
        stroke-dasharray: 56;
        stroke-dashoffset: 56;
        animation: kcLinkStrokePulse 680ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .kc-score-shimmer {
        display: inline-block;
        animation: kcScoreShimmer 720ms cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      #fh-entropy-bar {
        transition: width 640ms cubic-bezier(0.16, 1, 0.3, 1), background-color 360ms ease;
      }
      #kc-tab-indicator {
        transition: transform 380ms cubic-bezier(0.16, 1, 0.3, 1), width 380ms cubic-bezier(0.16, 1, 0.3, 1), background-color 320ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        .labs-hex-row-enter,
        .labs-alert-enter,
        .labs-diff-char,
        .fh-bit-flipped,
        .kc-node-pop,
        .kc-link-shimmer,
        .kc-score-shimmer {
          animation: none !important;
        }
        .fh-bit-dot,
        #fh-entropy-bar,
        #kc-tab-indicator {
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function renderDiffHexHtml(origHex, newHex, animatePop) {
    let out = '';
    let popOrder = 0;
    for (let i = 0; i < newHex.length; i++) {
      const ch = esc(newHex[i]);
      if (origHex[i] !== newHex[i]) {
        if (animatePop) {
          const delayMs = Math.min(360, popOrder * 7);
          popOrder++;
          out += `<span class="labs-diff-char text-signal font-semibold" style="animation-delay:${delayMs}ms">${ch}</span>`;
        } else {
          out += `<span class="text-signal font-semibold">${ch}</span>`;
        }
      } else {
        out += `<span class="text-phosphor/65">${ch}</span>`;
      }
    }
    return out;
  }

  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  function sha256Fallback(bytes) {
    const ml = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
    const msg = new Uint8Array(padLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    const dv = new DataView(msg.buffer);
    dv.setUint32(padLen - 8, Math.floor(ml / 0x100000000), false);
    dv.setUint32(padLen - 4, ml >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let i = 0; i < padLen; i += 64) {
      for (let j = 0; j < 16; j++) w[j] = dv.getUint32(i + j * 4, false);
      for (let j = 16; j < 64; j++) {
        const w15 = w[j - 15];
        const w2 = w[j - 2];
        const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
        const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let j = 0; j < 64; j++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + SHA256_K[j] + w[j]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7]
      .map((x) => (x >>> 0).toString(16).padStart(8, '0'))
      .join('');
  }

  async function sha256Bytes(input) {
    const bytes = input instanceof Uint8Array
      ? input
      : input instanceof ArrayBuffer
        ? new Uint8Array(input)
        : new TextEncoder().encode(String(input));
    try {
      if (typeof api().sha256 === 'function' && window.crypto && window.crypto.subtle) {
        const res = await api().sha256(input);
        if (typeof res === 'string' && res.length === 64) return res;
      }
    } catch (_) {}
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch (_) {}
    return sha256Fallback(bytes);
  }

  function sha1Fallback(bytes) {
    const ml = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
    const msg = new Uint8Array(padLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    const dv = new DataView(msg.buffer);
    dv.setUint32(padLen - 8, Math.floor(ml / 0x100000000), false);
    dv.setUint32(padLen - 4, ml >>> 0, false);

    let h0 = 0x67452301;
    let h1 = 0xEFCDAB89;
    let h2 = 0x98BADCFE;
    let h3 = 0x10325476;
    let h4 = 0xC3D2E1F0;
    const w = new Int32Array(80);

    for (let i = 0; i < padLen; i += 64) {
      for (let j = 0; j < 16; j++) w[j] = dv.getInt32(i + j * 4, false);
      for (let j = 16; j < 80; j++) {
        const n = w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16];
        w[j] = (n << 1) | (n >>> 31);
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let j = 0; j < 80; j++) {
        let f, k;
        if (j < 20) { f = (b & c) | ((~b) & d); k = 0x5A827999; }
        else if (j < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
        else if (j < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
        else { f = b ^ c ^ d; k = 0xCA62C1D6; }
        const temp = (((a << 5) | (a >>> 27)) + f + e + k + w[j]) | 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = temp;
      }
      h0 = (h0 + a) | 0;
      h1 = (h1 + b) | 0;
      h2 = (h2 + c) | 0;
      h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4]
      .map((x) => (x >>> 0).toString(16).padStart(8, '0'))
      .join('');
  }

  async function sha1Bytes(input) {
    const bytes = input instanceof Uint8Array
      ? input
      : input instanceof ArrayBuffer
        ? new Uint8Array(input)
        : new TextEncoder().encode(String(input));
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-1', bytes);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch (_) {}
    return sha1Fallback(bytes);
  }

  const CRC32_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32Hex(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return ((crc ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0').toUpperCase();
  }

  function extractPrintableStrings(bytes, minLen, maxResults) {
    const min = minLen || 3;
    const cap = maxResults || 64;
    const scanLimit = Math.min(bytes.length, 262144);
    const results = [];
    let runStart = -1;
    let buf = '';
    for (let i = 0; i < scanLimit; i++) {
      const b = bytes[i];
      if (b >= 32 && b <= 126) {
        if (runStart < 0) runStart = i;
        buf += String.fromCharCode(b);
      } else {
        if (runStart >= 0 && buf.length >= min) {
          results.push({ offset: runStart, text: buf });
          if (results.length >= cap) return results;
        }
        runStart = -1;
        buf = '';
      }
    }
    if (runStart >= 0 && buf.length >= min && results.length < cap) {
      results.push({ offset: runStart, text: buf });
    }
    return results;
  }

  function compute16BinHistogram(bytes) {
    const bins = new Uint32Array(16);
    for (let i = 0; i < bytes.length; i++) {
      bins[bytes[i] >>> 4]++;
    }
    let maxVal = 1;
    for (let i = 0; i < 16; i++) {
      if (bins[i] > maxVal) maxVal = bins[i];
    }
    return { bins, maxVal, total: bytes.length || 1 };
  }

  function computeShannonEntropy(bytes) {
    if (!bytes || bytes.length === 0) return 0;
    const counts = new Uint32Array(256);
    for (let i = 0; i < bytes.length; i++) {
      counts[bytes[i]]++;
    }
    const len = bytes.length;
    let entropy = 0;
    for (let i = 0; i < 256; i++) {
      const c = counts[i];
      if (c === 0) continue;
      const p = c / len;
      entropy -= p * Math.log2(p);
    }
    return Math.min(8, Math.max(0, entropy));
  }

  function entropyVerdict(h) {
    if (h >= 7.2) {
      return {
        level: 'HIGH',
        label: 'HIGH ENTROPY: LIKELY PACKED/ENCRYPTED',
        detail: 'Byte distribution approaches uniform randomness (>7.20 bits/byte) — strong indicator of UPX/custom packing, encryption, or compressed payload.',
        barClass: 'bg-signal',
        textClass: 'text-signal',
      };
    }
    if (h >= 6.0) {
      return {
        level: 'ELEVATED',
        label: 'MODERATE-HIGH ENTROPY (DENSE / COMPRESSED)',
        detail: 'Elevated randomness (6.00–7.19 bits/byte) typical of compiled machine code, archives, or multimedia.',
        barClass: 'bg-brass',
        textClass: 'text-brass',
      };
    }
    if (h >= 3.2) {
      return {
        level: 'NORMAL',
        label: 'NORMAL STRUCTURED / PLAINTEXT ENTROPY',
        detail: 'Balanced byte distribution (3.20–5.99 bits/byte) consistent with structured logs, source code, protocols, or unencrypted binaries.',
        barClass: 'bg-phosphor',
        textClass: 'text-phosphor',
      };
    }
    return {
      level: 'LOW',
      label: 'LOW / REPETITIVE ENTROPY',
      detail: 'Highly repetitive byte stream (<3.20 bits/byte) — sparse buffers, padding, or short strings.',
      barClass: 'bg-mineral',
      textClass: 'text-mineral',
    };
  }

  function formatBytes(n) {
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(2)} KB (${n.toLocaleString()} B)`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB (${n.toLocaleString()} B)`;
  }

  function bytesToHex(bytes, sep) {
    const out = [];
    for (let i = 0; i < bytes.length; i++) {
      out.push(bytes[i].toString(16).padStart(2, '0').toUpperCase());
    }
    return out.join(sep == null ? ' ' : sep);
  }

  function getFileExtension(name) {
    const clean = String(name || '').trim();
    const lastDot = clean.lastIndexOf('.');
    if (lastDot <= 0 || lastDot === clean.length - 1) return '';
    return clean.slice(lastDot).toLowerCase();
  }

  /* ==================== MAGIC-BYTE SIGNATURE ENGINE ==================== */
  const MAGIC_SIGNATURES = [
    { name: 'Ransomware Encrypted Container (RANSOMv2)', hex: [0x52, 0x41, 0x4E, 0x53, 0x4F, 0x4D, 0x76, 0x32], exts: ['.enc', '.locked', '.crypt'], category: 'Encrypted / Ransomware' },
    { name: 'PCAP Capture (Little-Endian)', hex: [0xD4, 0xC3, 0xB2, 0xA1], exts: ['.pcap', '.cap'], category: 'Network Capture' },
    { name: 'PCAP Capture (Big-Endian)', hex: [0xA1, 0xB2, 0xC3, 0xD4], exts: ['.pcap', '.cap'], category: 'Network Capture' },
    { name: 'PCAPNG Next-Gen Capture', hex: [0x0A, 0x0D, 0x0D, 0x0A], exts: ['.pcapng', '.pcap'], category: 'Network Capture' },
    { name: 'Windows PE / MZ Executable', hex: [0x4D, 0x5A], exts: ['.exe', '.dll', '.sys', '.scr', '.ocx', '.efi', '.cpl'], category: 'Executable' },
    { name: 'Linux ELF Binary', hex: [0x7F, 0x45, 0x4C, 0x46], exts: ['.elf', '.so', '.bin', '.out', ''], category: 'Executable' },
    { name: 'PDF Document', hex: [0x25, 0x50, 0x44, 0x46], exts: ['.pdf'], category: 'Document' },
    { name: 'PNG Image', hex: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A], exts: ['.png'], category: 'Image' },
    { name: 'JPEG Image', hex: [0xFF, 0xD8, 0xFF], exts: ['.jpg', '.jpeg', '.jfif'], category: 'Image' },
    { name: 'GIF Image', hex: [0x47, 0x49, 0x46, 0x38], exts: ['.gif'], category: 'Image' },
    { name: 'ZIP / APK / Office OOXML Archive', hex: [0x50, 0x4B, 0x03, 0x04], exts: ['.zip', '.apk', '.jar', '.docx', '.xlsx', '.pptx', '.odt', '.epub'], category: 'Archive / Container' },
    { name: 'GZIP Compressed Stream', hex: [0x1F, 0x8B, 0x08], exts: ['.gz', '.tgz'], category: 'Compressed' },
    { name: '7-Zip Archive', hex: [0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C], exts: ['.7z'], category: 'Archive' },
    { name: 'RAR Archive', hex: [0x52, 0x61, 0x72, 0x21, 0x1A, 0x07], exts: ['.rar'], category: 'Archive' },
    { name: 'SQLite 3 Database', hex: [0x53, 0x51, 0x4C, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6F, 0x72, 0x6D, 0x61, 0x74, 0x20, 0x33, 0x00], exts: ['.db', '.sqlite', '.sqlite3'], category: 'Database' },
    { name: 'Java Class / Mach-O Universal Binary', hex: [0xCA, 0xFE, 0xBA, 0xBE], exts: ['.class', '.dylib', '.macho', ''], category: 'Binary' },
    { name: 'POSIX Shebang Script', hex: [0x23, 0x21], exts: ['.sh', '.bash', '.py', '.pl', '.rb', ''], category: 'Script' },
  ];

  const STRICT_EXTENSION_EXPECTATIONS = {
    '.pdf': 'PDF Document (25 50 44 46)',
    '.pcap': 'PCAP Capture (D4 C3 B2 A1 / A1 B2 C3 D4)',
    '.pcapng': 'PCAPNG Capture (0A 0D 0D 0A)',
    '.png': 'PNG Image (89 50 4E 47)',
    '.jpg': 'JPEG Image (FF D8 FF)',
    '.jpeg': 'JPEG Image (FF D8 FF)',
    '.gif': 'GIF Image (47 49 46 38)',
    '.zip': 'ZIP Archive (50 4B 03 04)',
    '.apk': 'Android APK / ZIP (50 4B 03 04)',
    '.exe': 'Windows PE Executable (4D 5A)',
    '.dll': 'Windows PE Library (4D 5A)',
    '.elf': 'Linux ELF Binary (7F 45 4C 46)',
    '.gz': 'GZIP Archive (1F 8B 08)',
  };

  function isLikelyPlaintext(bytes) {
    if (!bytes || bytes.length === 0) return false;
    const sampleLen = Math.min(bytes.length, 512);
    let printable = 0;
    for (let i = 0; i < sampleLen; i++) {
      const b = bytes[i];
      if (b === 0) return false;
      if (b === 9 || b === 10 || b === 13 || (b >= 32 && b <= 126) || b >= 128) {
        printable++;
      }
    }
    return printable / sampleLen >= 0.92;
  }

  function inspectMagicBytes(bytes, filename) {
    const ext = getFileExtension(filename);
    const headHex = bytesToHex(bytes.subarray(0, Math.min(8, bytes.length)));
    let matched = null;

    for (let i = 0; i < MAGIC_SIGNATURES.length; i++) {
      const sig = MAGIC_SIGNATURES[i];
      if (bytes.length < sig.hex.length) continue;
      let ok = true;
      for (let j = 0; j < sig.hex.length; j++) {
        if (bytes[j] !== sig.hex[j]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        matched = sig;
        break;
      }
    }

    if (matched) {
      const extMatches = !ext || matched.exts.includes(ext);
      return {
        detected: matched.name,
        category: matched.category,
        magicLen: matched.hex.length,
        magicHex: bytesToHex(bytes.subarray(0, matched.hex.length)),
        headHex,
        declaredExt: ext || '(none)',
        status: extMatches ? 'match' : 'mismatch',
        mismatchReason: extMatches
          ? ''
          : `Declared extension "${ext}" contradicts magic bytes ${bytesToHex(bytes.subarray(0, matched.hex.length))} (${matched.name}). Possible MITRE T1036 masquerading.`,
      };
    }

    const plain = isLikelyPlaintext(bytes);
    const expectedForExt = ext && STRICT_EXTENSION_EXPECTATIONS[ext];
    if (expectedForExt) {
      return {
        detected: plain ? 'Plaintext / UTF-8 Text' : 'Unknown Binary / Raw Stream',
        category: plain ? 'Text' : 'Raw Binary',
        magicLen: Math.min(4, bytes.length),
        magicHex: bytesToHex(bytes.subarray(0, Math.min(4, bytes.length))),
        headHex,
        declaredExt: ext,
        status: 'mismatch',
        mismatchReason: `File claims "${ext}" (expected ${expectedForExt}) but starts with ${bytesToHex(bytes.subarray(0, Math.min(4, bytes.length)))}.`,
      };
    }

    return {
      detected: plain ? 'Plaintext / UTF-8 Text' : 'Raw Binary / Unrecognized Header',
      category: plain ? 'Text' : 'Binary / Packed',
      magicLen: Math.min(4, bytes.length),
      magicHex: bytesToHex(bytes.subarray(0, Math.min(4, bytes.length))),
      headHex,
      declaredExt: ext || '(none)',
      status: plain ? 'match' : 'unknown',
      mismatchReason: '',
    };
  }

  /* ==================== BUILT-IN FORENSIC SAMPLES ==================== */
  function buildBuiltInSamples() {
    const enc = new TextEncoder();

    // Sample 01: capture_sample.pcap (Real Little-Endian PCAP header D4 C3 B2 A1)
    const pcapHeader = [
      0xD4, 0xC3, 0xB2, 0xA1, 0x02, 0x00, 0x04, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0xFF, 0xFF, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00,
      0x88, 0x67, 0xD2, 0x67, 0x20, 0x4E, 0x00, 0x00,
      0xB0, 0x00, 0x00, 0x00, 0xB0, 0x00, 0x00, 0x00,
      0x00, 0x16, 0x3E, 0x4F, 0x22, 0x10, 0x52, 0x54,
      0x00, 0x12, 0x35, 0x02, 0x08, 0x00, 0x45, 0x00,
      0x00, 0x9C, 0x1A, 0x40, 0x40, 0x00, 0x40, 0x06,
    ];
    const pcapPayload = enc.encode(
      'GET /api/v1/forensics/manifest HTTP/1.1\r\n' +
      'Host: benjamin.christy\r\n' +
      'User-Agent: pcaplens-triage/1.4\r\n' +
      'X-Chain-Of-Custody: SHA256-VERIFIED\r\n' +
      'Accept: application/json\r\n\r\n' +
      '{"sensor":"northolt-lab-01","status":"sealed","frames":42}'
    );
    const pcapBytes = new Uint8Array(pcapHeader.length + pcapPayload.length);
    pcapBytes.set(pcapHeader, 0);
    pcapBytes.set(pcapPayload, pcapHeader.length);

    // Sample 02: invoice_2026.pdf (SPOOFED! .pdf extension with 4D 5A Windows PE header)
    const peBytes = new Uint8Array(512);
    const dosHdr = [
      0x4D, 0x5A, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00,
      0x04, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00,
      0xB8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x40, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    ];
    peBytes.set(dosHdr, 0);
    peBytes[0x3C] = 0x80;
    const dosMsg = enc.encode('This program cannot be run in DOS mode.\r\r\n$');
    peBytes.set(dosMsg, 0x40);
    const peSig = [0x50, 0x45, 0x00, 0x00, 0x64, 0x86, 0x03, 0x00, 0x9A, 0x41, 0xB2, 0x67];
    peBytes.set(peSig, 0x80);
    const peStrings = enc.encode(
      '.text\x00\x00\x00.rdata\x00\x00.data\x00\x00\x00' +
      'KERNEL32.dll\x00VirtualAlloc\x00CreateRemoteThread\x00' +
      'SPOOFED_INVOICE_LOADER_SIMULATION_SAFE_BYTES_ONLY'
    );
    peBytes.set(peStrings, 0xB0);

    // Sample 03: packed_dropper.bin (High-entropy deterministic PRNG ~7.95 bits/byte)
    const dropperBytes = new Uint8Array(4096);
    let seed = 0xDF182026 >>> 0;
    for (let i = 0; i < dropperBytes.length; i++) {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      dropperBytes[i] = ((t ^ (t >>> 14)) >>> 0) & 0xFF;
    }
    dropperBytes[0] = 0x9B;
    dropperBytes[1] = 0xE3;
    dropperBytes[2] = 0x4C;
    dropperBytes[3] = 0x17;

    // Sample 04: ransom_note.txt.enc (Encrypted ransomware-like container ~7.93 bits/byte)
    const ransomHdr = enc.encode('RANSOMv2\x00\x10\x00\x00AES256-CTR\x00\x00IV:');
    const ransomBytes = new Uint8Array(ransomHdr.length + 4096);
    ransomBytes.set(ransomHdr, 0);
    let rSeed = 0x52414E53 >>> 0;
    for (let i = ransomHdr.length; i < ransomBytes.length; i++) {
      rSeed = (rSeed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(rSeed ^ (rSeed >>> 15), 1 | rSeed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      ransomBytes[i] = ((t ^ (t >>> 14)) >>> 0) & 0xFF;
    }

    return {
      pcap: { id: 'pcap', filename: 'capture_sample.pcap', bytes: pcapBytes },
      spoofed: { id: 'spoofed', filename: 'invoice_2026.pdf', bytes: peBytes },
      packed: { id: 'packed', filename: 'packed_dropper.bin', bytes: dropperBytes },
      ransom: { id: 'ransom', filename: 'ransom_note.txt.enc', bytes: ransomBytes },
    };
  }

  /* ========================================================================= */
  /* LAB 1: BRAUN / DARKROOM FILE HASHER, MAGIC-BYTE & ENTROPY INSTRUMENT      */
  /* ========================================================================= */
  function initFileHasherLab() {
    const mount = document.getElementById('mount-file-hasher');
    if (!mount) return;

    const samples = buildBuiltInSamples();
    let lastReport = null;
    let baseFileState = null; // { filename, bytes, sha256, sha1, crc32, magicLen, isMismatch }
    let workingBytes = null;
    let tamperedIndices = new Set();
    let avalancheActive = false;
    let inspectorTab = 'hex'; // 'hex' | 'strings'
    let byteSearchQuery = '';
    let displayedEntropy = 0;
    let cancelEntropyAnim = null;

    mount.innerHTML = `
      <div class="space-y-8">
        <!-- Instrument Subheader -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div class="space-y-1">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/45">INSTRUMENT 02 // LOCAL SHA-256 · SHA-1 · CRC32 · ENTROPY SPECTRUM</p>
            <p class="text-sm sm:text-base font-light text-paper/75 max-w-2xl">
              Drop any real local file or load one of four forensic specimens below. Zero upload — hashed locally in your browser via Web Crypto.
            </p>
          </div>
          <div class="flex items-center gap-5 shrink-0 font-mono text-xs">
            <span id="fh-status-chip" class="text-phosphor uppercase tracking-[0.16em]">READY</span>
            <button type="button" id="fh-download-json" disabled class="border-b border-paper/40 hover:border-phosphor hover:text-phosphor pb-0.5 text-paper/85 transition-colors disabled:opacity-35 disabled:cursor-not-allowed">
              Download Custody JSON ↓
            </button>
          </div>
        </div>

        <!-- Specimen Bench: Dropzone + 4 Built-In Samples -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <!-- Hairline Dropzone -->
          <div class="lg:col-span-5 flex flex-col">
            <input type="file" id="fh-file-input" class="hidden" />
            <div id="fh-dropzone" role="button" tabindex="0" data-cursor="DROP FILE" aria-label="Drop any local file or click to browse for client-side forensic hashing" class="flex-1 border border-dashed border-paper/25 hover:border-signal bg-[#10151A] hover:bg-paper/[0.025] transition-colors duration-200 p-6 flex flex-col justify-between gap-4 cursor-pointer min-h-[176px]">
              <div class="flex items-baseline justify-between">
                <span class="font-serif italic text-2xl text-signal">#256</span>
                <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/45">ZERO UPLOAD</span>
              </div>
              <div class="space-y-1">
                <p class="font-display font-medium text-base text-paper">Drop any local file or click to browse</p>
                <p class="font-typewriter text-xs text-paper/55">100% client-side — hashed locally in your browser</p>
              </div>
            </div>
          </div>

          <!-- 4 Built-In Forensic Specimens (Hairline Ledger) -->
          <div class="lg:col-span-7 border-y border-paper/15 divide-y divide-paper/12 flex flex-col justify-between">
            <button type="button" data-fh-sample="pcap" data-cursor="ANALYZE" class="fh-sample-btn group w-full text-left px-4 py-3 hover:bg-paper/[0.03] transition-colors flex items-center justify-between gap-4 border-l-2 border-transparent">
              <div class="flex items-baseline gap-4 min-w-0">
                <span class="font-serif italic text-lg text-phosphor shrink-0">01</span>
                <div class="min-w-0">
                  <p class="font-mono text-xs sm:text-sm text-paper font-medium truncate">capture_sample.pcap</p>
                  <p class="font-typewriter text-[11px] text-paper/50 truncate">Real D4 C3 B2 A1 little-endian PCAP header</p>
                </div>
              </div>
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-phosphor shrink-0">VALID PCAP</span>
            </button>

            <button type="button" data-fh-sample="spoofed" data-cursor="ANALYZE" class="fh-sample-btn group w-full text-left px-4 py-3 hover:bg-paper/[0.03] transition-colors flex items-center justify-between gap-4 border-l-2 border-transparent">
              <div class="flex items-baseline gap-4 min-w-0">
                <span class="font-serif italic text-lg text-signal shrink-0">02</span>
                <div class="min-w-0">
                  <p class="font-mono text-xs sm:text-sm text-paper font-medium truncate">invoice_2026.pdf</p>
                  <p class="font-typewriter text-[11px] text-paper/50 truncate">4D 5A Windows PE binary disguised as .pdf</p>
                </div>
              </div>
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-signal shrink-0">SPOOFED PE</span>
            </button>

            <button type="button" data-fh-sample="packed" data-cursor="ANALYZE" class="fh-sample-btn group w-full text-left px-4 py-3 hover:bg-paper/[0.03] transition-colors flex items-center justify-between gap-4 border-l-2 border-transparent">
              <div class="flex items-baseline gap-4 min-w-0">
                <span class="font-serif italic text-lg text-brass shrink-0">03</span>
                <div class="min-w-0">
                  <p class="font-mono text-xs sm:text-sm text-paper font-medium truncate">packed_dropper.bin</p>
                  <p class="font-typewriter text-[11px] text-paper/50 truncate">Uniform ~7.95 bits/byte encrypted/packed stream</p>
                </div>
              </div>
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-brass shrink-0">HIGH ENTROPY</span>
            </button>

            <button type="button" data-fh-sample="ransom" data-cursor="ANALYZE" class="fh-sample-btn group w-full text-left px-4 py-3 hover:bg-paper/[0.03] transition-colors flex items-center justify-between gap-4 border-l-2 border-transparent">
              <div class="flex items-baseline gap-4 min-w-0">
                <span class="font-serif italic text-lg text-signal shrink-0">04</span>
                <div class="min-w-0">
                  <p class="font-mono text-xs sm:text-sm text-paper font-medium truncate">ransom_note.txt.enc</p>
                  <p class="font-typewriter text-[11px] text-paper/50 truncate">RANSOMv2 AES256-CTR header + ~7.93 bits/byte cipher</p>
                </div>
              </div>
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-signal shrink-0">RANSOMWARE</span>
            </button>
          </div>
        </div>

        <!-- Dynamic Forensic Verdict Strip (Hairline Left Rule) -->
        <div id="fh-alert-banner" class="hidden border-l-2 px-5 py-3.5 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"></div>

        <!-- Two-Column Darkroom Bench Readout -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left: Unboxed Hairline Spec Ledger + Triple Hash + Entropy & Histogram -->
          <div class="lg:col-span-6 space-y-6">
            <dl class="divide-y divide-paper/10 border-y border-paper/15 font-mono text-xs">
              <div class="py-3 flex items-baseline justify-between gap-4">
                <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45 shrink-0">Artifact</dt>
                <dd id="fh-meta-name" class="text-paper font-medium text-right break-all">—</dd>
              </div>
              <div class="py-3 flex items-baseline justify-between gap-4">
                <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45 shrink-0">Size · Ext</dt>
                <dd id="fh-meta-size" class="text-paper/85 text-right">—</dd>
              </div>
              <div class="py-3 flex items-baseline justify-between gap-4">
                <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45 shrink-0">Magic Bytes</dt>
                <dd class="text-right space-x-2">
                  <span id="fh-magic-hex" class="text-phosphor font-medium">—</span>
                  <span id="fh-magic-badge" class="text-[10px] uppercase tracking-[0.14em] text-paper/50">STANDBY</span>
                </dd>
              </div>
              <div class="py-3 flex items-baseline justify-between gap-4">
                <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45 shrink-0">Detected Format</dt>
                <dd id="fh-magic-type" class="text-paper text-right">—</dd>
              </div>
              <div class="py-3.5 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45">SHA-256 Digest (Web Crypto)</dt>
                  <div class="flex items-center gap-3.5">
                    <button type="button" id="fh-avalanche-btn" data-cursor="FLIP BIT" aria-pressed="false" class="text-[10px] uppercase tracking-[0.16em] text-signal hover:text-paper border-b border-signal/60 hover:border-paper pb-0.5 transition-colors">
                      Flip 1 Bit (Avalanche Test)
                    </button>
                    <button type="button" id="fh-copy-sha" class="text-[10px] uppercase tracking-[0.18em] text-paper/60 hover:text-phosphor border-b border-paper/25 pb-0.5 transition-colors">copy</button>
                  </div>
                </div>
                <dd id="fh-sha256" class="text-phosphor text-[11px] break-all leading-relaxed select-all">—</dd>
                <!-- 256-Bit Visual Cryptographic Avalanche Matrix (32x8) -->
                <div class="pt-2.5 space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-[9px] uppercase tracking-[0.16em] text-paper/40">
                    <span>256-BIT DIGEST MATRIX (32×8)</span>
                    <span id="fh-bit-legend">1 = IVORY · 0 = INK</span>
                  </div>
                  <div id="fh-bit-matrix" role="img" aria-label="256-bit SHA-256 visual bit matrix" class="grid gap-[3px] p-2.5 border border-paper/10 bg-[#10151A]" style="grid-template-columns: repeat(32, minmax(0, 1fr));"></div>
                </div>
                <div id="fh-avalanche-readout" class="hidden pt-2 border-t border-paper/10 space-y-1 text-[10px]"></div>
              </div>
              <!-- SHA-1 & CRC32 Triple-Hash Sub-Rows -->
              <div class="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-3">
                <div class="flex items-center justify-between gap-2 shrink-0">
                  <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45">SHA-1</dt>
                  <button type="button" id="fh-copy-sha1-mob" class="sm:hidden text-[9px] uppercase tracking-[0.16em] text-paper/55 hover:text-phosphor border-b border-paper/20 py-0.5 transition-colors">copy</button>
                </div>
                <dd class="flex items-baseline gap-2.5 min-w-0 sm:justify-end">
                  <span id="fh-sha1" class="text-paper/80 text-[10px] sm:text-[10px] break-all text-left sm:text-right leading-relaxed select-all">—</span>
                  <button type="button" id="fh-copy-sha1" class="hidden sm:inline-block text-[9px] uppercase tracking-[0.16em] text-paper/50 hover:text-phosphor border-b border-paper/20 shrink-0 transition-colors">copy</button>
                </dd>
              </div>
              <div class="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-3">
                <div class="flex items-center justify-between gap-2 shrink-0">
                  <dt class="text-[10px] uppercase tracking-[0.18em] text-paper/45">CRC32 (IEEE)</dt>
                  <button type="button" id="fh-copy-crc32-mob" class="sm:hidden text-[9px] uppercase tracking-[0.16em] text-paper/55 hover:text-phosphor border-b border-paper/20 py-0.5 transition-colors">copy</button>
                </div>
                <dd class="flex items-baseline gap-2.5 sm:justify-end">
                  <span id="fh-crc32" class="text-mineral text-[11px] font-medium tracking-wider break-all text-left sm:text-right select-all">—</span>
                  <button type="button" id="fh-copy-crc32" class="hidden sm:inline-block text-[9px] uppercase tracking-[0.16em] text-paper/50 hover:text-phosphor border-b border-paper/20 shrink-0 py-0.5 transition-colors">copy</button>
                </dd>
              </div>
            </dl>

            <!-- Braun Precision Shannon Entropy Spectrum + 16-Bar Byte Histogram -->
            <div class="space-y-3">
              <div class="flex items-baseline justify-between gap-4">
                <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45">SHANNON ENTROPY (0.00 – 8.00)</span>
                <span id="fh-entropy-val" class="font-serif italic text-3xl leading-none text-paper">0.00 <span class="font-mono not-italic text-[11px] text-paper/50">bits/byte</span></span>
              </div>
              <div class="relative h-1.5 bg-paper/12 overflow-hidden">
                <div id="fh-entropy-bar" class="h-full w-0 bg-phosphor transition-all duration-500 ease-expo-out"></div>
                <div title="Packer / Encryption Threshold (7.20 bits/byte)" class="absolute top-0 bottom-0 left-[90%] w-[1.5px] bg-signal"></div>
              </div>
              <div class="flex items-center justify-between font-mono text-[9px] tracking-wider text-paper/40">
                <span>0.0 SPARSE</span>
                <span>4.0 TEXT</span>
                <span>6.0 CODE</span>
                <span class="text-signal">7.2 PACKED</span>
                <span>8.0</span>
              </div>
              <!-- 16-Bar Byte-Frequency Histogram Sparkline -->
              <div class="pt-2 space-y-1.5">
                <div class="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-paper/40">
                  <span>16-BIN BYTE FREQUENCY HISTOGRAM (0x00–0xFF)</span>
                  <span id="fh-hist-note">FLAT = PACKED · SPIKY = TEXT</span>
                </div>
                <div id="fh-byte-histogram" role="img" aria-label="16-bin byte frequency histogram" class="h-11 grid items-end gap-1 px-2 py-1.5 border border-paper/10 bg-[#10151A]" style="grid-template-columns: repeat(16, minmax(0, 1fr));"></div>
              </div>
              <p id="fh-entropy-verdict" class="font-typewriter text-xs text-paper/75 leading-relaxed">Select a specimen or drop a local file to measure byte entropy.</p>
            </div>
          </div>

          <!-- Right: Interactive 64-Byte Hex Light-Table & Strings Extractor -->
          <div class="lg:col-span-6 border border-paper/15 bg-[#10151A] p-4 sm:p-5 font-mono text-xs space-y-3 min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-paper/10 pb-2.5 text-[10px] uppercase tracking-[0.18em]">
              <div class="flex items-center gap-4" role="tablist" aria-label="Inspector View">
                <button type="button" id="fh-view-hex" role="tab" aria-selected="true" class="min-h-[36px] inline-flex items-center pb-1 border-b border-signal text-paper transition-colors">
                  Hex Dump (64B)
                </button>
                <button type="button" id="fh-view-strings" role="tab" aria-selected="false" class="min-h-[36px] inline-flex items-center pb-1 border-b border-transparent text-paper/45 hover:text-paper transition-colors">
                  Strings (<span id="fh-strings-count">0</span>)
                </button>
              </div>
              <span class="hidden sm:inline text-paper/45 text-[9px]">HOVER INSPECT · CLICK BYTE TO TAMPER</span>
              <span class="sm:hidden text-brass/90 text-[9px] tracking-[0.14em]">swipe hex →</span>
            </div>

            <!-- Live Hex / ASCII Pattern Search -->
            <div class="flex items-center gap-2 border-b border-paper/10 pb-2">
              <span class="text-[10px] text-paper/40 shrink-0">/</span>
              <input id="fh-byte-search" type="text" autocomplete="off" spellcheck="false" placeholder="Search hex (4D 5A) or ASCII (MZ, RANSOM)..." class="w-full min-w-0 bg-transparent focus:outline-none text-[11px] text-paper placeholder-paper/30" />
              <span id="fh-byte-search-count" class="text-[10px] text-brass shrink-0"></span>
            </div>

            <!-- Panel A: 64-Byte Hex + ASCII Light-Table -->
            <div id="fh-hex-panel" class="space-y-3">
              <div class="overflow-x-auto pb-1" style="-webkit-overflow-scrolling: touch;">
                <div id="fh-hexdump" class="min-w-[580px] space-y-1 text-[11px]"></div>
              </div>
              <div id="fh-byte-inspector" class="pt-3 border-t border-paper/10 text-[11px] text-paper/70 flex flex-wrap items-center justify-between gap-2">
                <span>&gt; Hover any byte to inspect · Click any hex cell to flip 1 bit live.</span>
              </div>
            </div>

            <!-- Panel B: Printable Strings Extractor -->
            <div id="fh-strings-panel" class="hidden space-y-2">
              <div id="fh-strings-list" class="max-h-64 overflow-y-auto divide-y divide-paper/[0.06] text-[11px] pr-1"></div>
              <p class="pt-2 border-t border-paper/10 text-[10px] text-paper/45">
                Extracted printable ASCII runs (≥3 chars) client-side with exact byte offsets.
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

    const fileInput = mount.querySelector('#fh-file-input');
    const dropzone = mount.querySelector('#fh-dropzone');
    const sampleBtns = mount.querySelectorAll('.fh-sample-btn');
    const alertBanner = mount.querySelector('#fh-alert-banner');
    const statusChip = mount.querySelector('#fh-status-chip');
    const metaName = mount.querySelector('#fh-meta-name');
    const metaSize = mount.querySelector('#fh-meta-size');
    const magicBadge = mount.querySelector('#fh-magic-badge');
    const magicHexEl = mount.querySelector('#fh-magic-hex');
    const magicTypeEl = mount.querySelector('#fh-magic-type');
    const shaEl = mount.querySelector('#fh-sha256');
    const sha1El = mount.querySelector('#fh-sha1');
    const crc32El = mount.querySelector('#fh-crc32');
    const bitMatrixEl = mount.querySelector('#fh-bit-matrix');
    const bitLegendEl = mount.querySelector('#fh-bit-legend');
    const avalancheBtn = mount.querySelector('#fh-avalanche-btn');
    const avalancheReadout = mount.querySelector('#fh-avalanche-readout');
    const entropyValEl = mount.querySelector('#fh-entropy-val');
    const entropyBarEl = mount.querySelector('#fh-entropy-bar');
    const entropyVerdictEl = mount.querySelector('#fh-entropy-verdict');
    const histogramEl = mount.querySelector('#fh-byte-histogram');
    const hexDumpEl = mount.querySelector('#fh-hexdump');
    const byteInspectorEl = mount.querySelector('#fh-byte-inspector');
    const byteSearchInput = mount.querySelector('#fh-byte-search');
    const byteSearchCount = mount.querySelector('#fh-byte-search-count');
    const viewHexBtn = mount.querySelector('#fh-view-hex');
    const viewStringsBtn = mount.querySelector('#fh-view-strings');
    const stringsCountEl = mount.querySelector('#fh-strings-count');
    const hexPanel = mount.querySelector('#fh-hex-panel');
    const stringsPanel = mount.querySelector('#fh-strings-panel');
    const stringsListEl = mount.querySelector('#fh-strings-list');
    const copyShaBtn = mount.querySelector('#fh-copy-sha');
    const copySha1Btn = mount.querySelector('#fh-copy-sha1');
    const copySha1MobBtn = mount.querySelector('#fh-copy-sha1-mob');
    const copyCrc32Btn = mount.querySelector('#fh-copy-crc32');
    const copyCrc32MobBtn = mount.querySelector('#fh-copy-crc32-mob');
    const downloadBtn = mount.querySelector('#fh-download-json');

    function renderBitMatrix(digestHex, origDigestHex) {
      if (!bitMatrixEl) return;
      const hex = String(digestHex || '').trim();
      if (hex.length < 64) {
        bitMatrixEl.innerHTML = '';
        return;
      }
      const isDiff = Boolean(origDigestHex && origDigestHex.length >= 64);
      let html = '';
      let flippedCount = 0;
      for (let i = 0; i < 64; i++) {
        const nib = parseInt(hex[i], 16) || 0;
        const origNib = isDiff ? (parseInt(origDigestHex[i], 16) || 0) : nib;
        for (let b = 3; b >= 0; b--) {
          const bitIdx = i * 4 + (3 - b);
          const bit = (nib >> b) & 1;
          const origBit = (origNib >> b) & 1;
          const flipped = isDiff && bit !== origBit;
          if (flipped) {
            flippedCount++;
            const row = Math.floor(bitIdx / 32);
            const col = bitIdx % 32;
            const delayMs = (row + col) * 11;
            html += `<span data-bit="${bit}" data-flipped="1" class="fh-bit-dot fh-bit-flipped" style="animation-delay:${delayMs}ms" title="Bit ${bitIdx}: ${origBit} → ${bit} (flipped)"></span>`;
          } else {
            const bg = bit ? 'rgba(245,240,230,0.68)' : 'rgba(245,240,230,0.14)';
            html += `<span data-bit="${bit}" data-flipped="0" class="fh-bit-dot" style="background-color:${bg}" title="Bit ${bitIdx}: ${bit}"></span>`;
          }
        }
      }
      bitMatrixEl.innerHTML = html;
      if (bitLegendEl) {
        bitLegendEl.innerHTML = isDiff
          ? `<span class="text-signal">${flippedCount}/256 BITS FLIPPED (#C83226)</span>`
          : '1 = IVORY · 0 = INK';
      }
    }

    function renderHistogram(bytes, barClass) {
      if (!histogramEl) return;
      const { bins, maxVal, total } = compute16BinHistogram(bytes);
      const colorCls = barClass || 'bg-phosphor';
      let html = '';
      for (let i = 0; i < 16; i++) {
        const pct = Math.max(6, Math.round((bins[i] / maxVal) * 100));
        const share = ((bins[i] / total) * 100).toFixed(1);
        const lo = (i * 16).toString(16).padStart(2, '0').toUpperCase();
        const hi = (i * 16 + 15).toString(16).padStart(2, '0').toUpperCase();
        html += `<div class="h-full flex items-end"><div title="0x${lo}–0x${hi}: ${bins[i]} bytes (${share}%)" class="w-full ${colorCls} opacity-80 transition-all duration-500 ease-expo-out" style="height:${pct}%"></div></div>`;
      }
      histogramEl.innerHTML = html;
    }

    function computeSearchMatches(bytes, query) {
      const q = String(query || '').trim();
      const matchedPositions = new Set();
      let fullMatchCount = 0;
      if (!q || !bytes || !bytes.length) return { matchedPositions, fullMatchCount };

      const sliceLen = Math.min(64, bytes.length);
      // 1) Try hex byte pattern (e.g. "4D 5A", "D4C3", "50 45 00")
      const hexClean = q.replace(/^0x/i, '').replace(/\s+/g, '');
      const hexPatterns = [];
      if (/^[0-9a-fA-F]{2,}$/.test(hexClean) && hexClean.length % 2 === 0) {
        const pat = [];
        for (let i = 0; i < hexClean.length; i += 2) {
          pat.push(parseInt(hexClean.slice(i, i + 2), 16));
        }
        hexPatterns.push(pat);
      }

      // 2) Also try case-insensitive ASCII pattern
      const asciiLower = q.toLowerCase();

      // Scan full buffer for count & first 64 bytes for visual highlight
      if (hexPatterns.length) {
        const pat = hexPatterns[0];
        for (let i = 0; i <= bytes.length - pat.length; i++) {
          let ok = true;
          for (let j = 0; j < pat.length; j++) {
            if (bytes[i + j] !== pat[j]) { ok = false; break; }
          }
          if (ok) {
            fullMatchCount++;
            if (i < sliceLen) {
              for (let j = 0; j < pat.length && i + j < sliceLen; j++) {
                matchedPositions.add(i + j);
              }
            }
          }
        }
      }

      // ASCII scan (case-insensitive)
      const qLen = asciiLower.length;
      if (qLen > 0) {
        const scanCap = Math.min(bytes.length, 65536);
        for (let i = 0; i <= scanCap - qLen; i++) {
          let ok = true;
          for (let j = 0; j < qLen; j++) {
            const b = bytes[i + j];
            const ch = (b >= 65 && b <= 90) ? String.fromCharCode(b + 32) : String.fromCharCode(b);
            if (ch !== asciiLower[j]) { ok = false; break; }
          }
          if (ok) {
            fullMatchCount++;
            if (i < sliceLen) {
              for (let j = 0; j < qLen && i + j < sliceLen; j++) {
                matchedPositions.add(i + j);
              }
            }
          }
        }
      }

      return { matchedPositions, fullMatchCount };
    }

    function renderStringsView(bytes, query) {
      if (!stringsListEl) return;
      const allStrings = extractPrintableStrings(bytes, 3, 80);
      if (stringsCountEl) stringsCountEl.textContent = String(allStrings.length);
      const q = String(query || '').trim().toLowerCase();
      const filtered = q ? allStrings.filter((s) => s.text.toLowerCase().includes(q)) : allStrings;
      if (inspectorTab === 'strings' && byteSearchCount) {
        byteSearchCount.textContent = q ? `${filtered.length} MATCH${filtered.length === 1 ? '' : 'ES'}` : '';
      }
      if (!filtered.length) {
        stringsListEl.innerHTML = `<p class="py-4 text-center text-paper/45">${q ? 'No printable strings match filter.' : 'No printable ASCII strings (≥3 chars) found.'}</p>`;
        return;
      }
      stringsListEl.innerHTML = filtered.map((s) => {
        const off = `0x${s.offset.toString(16).padStart(4, '0').toUpperCase()}`;
        return `
          <div class="py-1.5 flex items-baseline gap-3">
            <span class="text-mineral text-[10px] shrink-0">${off}</span>
            <span class="text-paper/85 break-all">${esc(s.text)}</span>
          </div>
        `;
      }).join('');
    }

    function setInspectorTab(tab) {
      inspectorTab = tab === 'strings' ? 'strings' : 'hex';
      if (viewHexBtn && viewStringsBtn) {
        viewHexBtn.setAttribute('aria-selected', inspectorTab === 'hex' ? 'true' : 'false');
        viewStringsBtn.setAttribute('aria-selected', inspectorTab === 'strings' ? 'true' : 'false');
        viewHexBtn.className = inspectorTab === 'hex'
          ? 'min-h-[36px] inline-flex items-center pb-1 border-b border-signal text-paper transition-colors'
          : 'min-h-[36px] inline-flex items-center pb-1 border-b border-transparent text-paper/45 hover:text-paper transition-colors';
        viewStringsBtn.className = inspectorTab === 'strings'
          ? 'min-h-[36px] inline-flex items-center pb-1 border-b border-signal text-paper transition-colors'
          : 'min-h-[36px] inline-flex items-center pb-1 border-b border-transparent text-paper/45 hover:text-paper transition-colors';
      }
      if (hexPanel) hexPanel.classList.toggle('hidden', inspectorTab !== 'hex');
      if (stringsPanel) stringsPanel.classList.toggle('hidden', inspectorTab !== 'strings');
      if (workingBytes) {
        if (inspectorTab === 'strings') {
          renderStringsView(workingBytes, byteSearchQuery);
        } else if (baseFileState) {
          renderHexDump(workingBytes, baseFileState.magicLen, baseFileState.isMismatch, tamperedIndices, false);
        }
      }
    }

    function renderByteInfo(idx, byteVal, magicLen, isMismatch, tamperedSet) {
      const hex = byteVal.toString(16).padStart(2, '0').toUpperCase();
      const bin = byteVal.toString(2).padStart(8, '0');
      const chr = byteVal >= 32 && byteVal <= 126 ? String.fromCharCode(byteVal) : '.';
      const offset = `0x${idx.toString(16).padStart(4, '0').toUpperCase()}`;
      const isTampered = tamperedSet && tamperedSet.has(idx);
      const role = isTampered
        ? '<span class="text-signal font-medium">TAMPERED (BIT FLIPPED)</span>'
        : idx < magicLen
          ? (isMismatch ? '<span class="text-signal">MAGIC (MISMATCH)</span>' : '<span class="text-phosphor">MAGIC HEADER</span>')
          : '<span class="text-paper/40">PAYLOAD (CLICK TO EDIT)</span>';
      byteInspectorEl.innerHTML = `
        <span><strong class="text-mineral">OFFSET ${offset}</strong> · <strong class="text-paper">HEX ${hex}</strong> · DEC ${byteVal} · BIN <span class="text-paper/80">${bin}</span> · ASCII <strong class="text-brass">'${esc(chr)}'</strong></span>
        ${role}
      `;
    }

    function renderHexDump(bytes, magicLen, isMismatch, tamperedSet, animateRows) {
      const slice = bytes.subarray(0, Math.min(64, bytes.length));
      if (slice.length === 0) {
        hexDumpEl.innerHTML = '<p class="text-paper/45 py-4 text-center">Empty file (0 bytes)</p>';
        return;
      }

      const { matchedPositions, fullMatchCount } = computeSearchMatches(bytes, byteSearchQuery);
      if (inspectorTab === 'hex' && byteSearchCount) {
        byteSearchCount.textContent = byteSearchQuery.trim()
          ? `${fullMatchCount} MATCH${fullMatchCount === 1 ? '' : 'ES'}`
          : '';
      }

      let rowsHtml = '';
      let rowNum = 0;
      for (let row = 0; row < slice.length; row += 16) {
        const offset = row.toString(16).padStart(4, '0').toUpperCase();
        let hexCells = '';
        let asciiCells = '';
        for (let col = 0; col < 16; col++) {
          const idx = row + col;
          if (idx < slice.length) {
            const b = slice[idx];
            const h = b.toString(16).padStart(2, '0').toUpperCase();
            const ch = b >= 32 && b <= 126 ? String.fromCharCode(b) : '.';
            const isMagic = idx < magicLen;
            const isTampered = tamperedSet && tamperedSet.has(idx);
            const isMatched = matchedPositions.has(idx);
            const magicCls = isTampered
              ? 'bg-signal text-paper border border-signal font-semibold'
              : isMatched
                ? 'bg-brass/35 text-paper ring-1 ring-brass font-semibold'
                : isMagic
                  ? (isMismatch
                    ? 'bg-signal/25 text-paper border border-signal/80 font-medium'
                    : 'bg-phosphor/15 text-phosphor border border-phosphor/45 font-medium')
                  : 'text-paper/75 hover:bg-paper/10';
            const asciiBaseCls = isTampered
              ? 'bg-signal text-paper font-semibold'
              : isMatched
                ? 'bg-brass/35 text-paper font-semibold'
                : isMagic
                  ? (isMismatch ? 'text-signal font-medium' : 'text-phosphor font-medium')
                  : 'text-paper/60';
            hexCells += `<button type="button" data-bidx="${idx}" title="Click to flip bit at 0x${idx.toString(16).padStart(4, '0').toUpperCase()}" class="fh-hex-cell px-0.5 py-0.5 text-center transition-colors ${magicCls}">${h}</button>`;
            asciiCells += `<span data-aidx="${idx}" class="fh-ascii-cell inline-block w-[0.65rem] text-center cursor-pointer transition-colors ${asciiBaseCls}">${esc(ch)}</span>`;
          } else {
            hexCells += `<span class="px-0.5 py-0.5 text-paper/15 text-center">--</span>`;
            asciiCells += `<span class="inline-block w-[0.65rem] text-center text-paper/15"> </span>`;
          }
        }
        const rowAnim = animateRows ? ` labs-hex-row-enter` : '';
        const rowDelay = animateRows ? ` style="animation-delay:${rowNum * 38}ms"` : '';
        rowNum++;
        rowsHtml += `
          <div class="grid grid-cols-[3.6rem_1fr_auto] items-center gap-3 py-1 border-b border-paper/[0.06] last:border-b-0${rowAnim}"${rowDelay}>
            <span class="text-paper/40 text-[10px]">0x${offset}</span>
            <div class="grid gap-0.5" style="grid-template-columns: repeat(16, minmax(0, 1fr));">${hexCells}</div>
            <div class="pl-2.5 border-l border-paper/15 tracking-tight whitespace-nowrap">${asciiCells}</div>
          </div>
        `;
      }
      hexDumpEl.innerHTML = rowsHtml;

      let activeIdx = -1;
      function highlightByte(idx) {
        if (idx === activeIdx || idx < 0 || idx >= slice.length) return;
        if (activeIdx >= 0) {
          hexDumpEl.querySelector(`[data-bidx="${activeIdx}"]`)?.classList.remove('bg-emerald', 'text-paper', 'ring-1', 'ring-paper/70');
          hexDumpEl.querySelector(`[data-aidx="${activeIdx}"]`)?.classList.remove('bg-emerald', 'text-paper', 'ring-1', 'ring-paper/70');
        }
        activeIdx = idx;
        hexDumpEl.querySelector(`[data-bidx="${idx}"]`)?.classList.add('bg-emerald', 'text-paper', 'ring-1', 'ring-paper/70');
        hexDumpEl.querySelector(`[data-aidx="${idx}"]`)?.classList.add('bg-emerald', 'text-paper', 'ring-1', 'ring-paper/70');
        renderByteInfo(idx, slice[idx], magicLen, isMismatch, tamperedSet);
      }

      hexDumpEl.onmouseover = (e) => {
        const cell = e.target.closest('[data-bidx], [data-aidx]');
        if (!cell) return;
        const idx = parseInt(cell.getAttribute('data-bidx') || cell.getAttribute('data-aidx'), 10);
        if (!Number.isNaN(idx)) highlightByte(idx);
      };
      hexDumpEl.onclick = (e) => {
        const hexBtn = e.target.closest('[data-bidx]');
        if (hexBtn) {
          const idx = parseInt(hexBtn.getAttribute('data-bidx'), 10);
          if (!Number.isNaN(idx)) {
            tamperByteAt(idx);
          }
          return;
        }
        const asciiCell = e.target.closest('[data-aidx]');
        if (asciiCell) {
          const idx = parseInt(asciiCell.getAttribute('data-aidx'), 10);
          if (!Number.isNaN(idx)) {
            highlightByte(idx);
            playSfx('A5');
          }
        }
      };

      const firstFocus = tamperedSet && tamperedSet.size > 0
        ? Array.from(tamperedSet)[tamperedSet.size - 1]
        : 0;
      highlightByte(firstFocus < slice.length ? firstFocus : 0);
    }

    function resetAvalancheUI() {
      avalancheActive = false;
      tamperedIndices = new Set();
      if (avalancheBtn) {
        avalancheBtn.textContent = 'Flip 1 Bit (Avalanche Test)';
        avalancheBtn.setAttribute('aria-pressed', 'false');
        avalancheBtn.className = 'text-[10px] uppercase tracking-[0.16em] text-signal hover:text-paper border-b border-signal/60 hover:border-paper pb-0.5 transition-colors';
      }
      if (avalancheReadout) {
        avalancheReadout.classList.add('hidden');
        avalancheReadout.innerHTML = '';
      }
    }

    async function applyTamperedState(lastIdx) {
      if (!baseFileState || !workingBytes) return;
      const [mutSha256, mutSha1] = await Promise.all([
        sha256Bytes(workingBytes),
        sha1Bytes(workingBytes),
      ]);
      const mutCrc32 = crc32Hex(workingBytes);
      const diff = countHashBitDiff(baseFileState.sha256, mutSha256);
      const entropy = computeShannonEntropy(workingBytes);
      const entInfo = entropyVerdict(entropy);

      avalancheActive = true;
      if (avalancheBtn) {
        avalancheBtn.textContent = 'Restore Original Bytes ↺';
        avalancheBtn.setAttribute('aria-pressed', 'true');
        avalancheBtn.className = 'text-[10px] uppercase tracking-[0.16em] text-phosphor hover:text-paper border-b border-phosphor pb-0.5 transition-colors';
      }

      shaEl.innerHTML = renderDiffHexHtml(baseFileState.sha256, mutSha256, true);
      if (sha1El) sha1El.textContent = mutSha1;
      if (crc32El) crc32El.textContent = mutCrc32;
      renderBitMatrix(mutSha256, baseFileState.sha256);
      renderHistogram(workingBytes, entInfo.barClass);

      if (cancelEntropyAnim) cancelEntropyAnim();
      cancelEntropyAnim = animateNumber(displayedEntropy, entropy, 280, (val) => {
        displayedEntropy = val;
        entropyValEl.innerHTML = `<span class="${entInfo.textClass}">${val.toFixed(2)}</span> <span class="font-mono not-italic text-[11px] text-paper/45">/ 8.00 bits/byte</span>`;
      });
      entropyBarEl.style.width = `${Math.min(100, (entropy / 8) * 100).toFixed(1)}%`;

      if (avalancheReadout) {
        const offsetHex = `0x${lastIdx.toString(16).padStart(4, '0').toUpperCase()}`;
        const label = tamperedIndices.size === 1
          ? `1 BIT FLIPPED (${offsetHex})`
          : `${tamperedIndices.size} BYTES TAMPERED (LAST ${offsetHex})`;
        avalancheReadout.classList.remove('hidden');
        avalancheReadout.classList.remove('labs-alert-enter');
        void avalancheReadout.offsetWidth;
        avalancheReadout.classList.add('labs-alert-enter');
        avalancheReadout.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-signal font-medium">${label} → ${diff.pct}% HASH CHANGED</span>
            <span class="text-paper/55">${diff.bits}/256 bits · ${diff.chars}/64 hex chars flipped</span>
          </div>
          <div class="text-paper/35 break-all">ORIGINAL: ${esc(baseFileState.sha256)}</div>
        `;
      }

      renderHexDump(workingBytes, baseFileState.magicLen, baseFileState.isMismatch, tamperedIndices, false);
      renderStringsView(workingBytes, byteSearchQuery);
      playSfx(['D4', 'A4', 'E5']);
      reportClue('hasher', 'Analyzed File Entropy & Magic Bytes');
    }

    async function tamperByteAt(idx) {
      if (!baseFileState || !workingBytes || idx < 0 || idx >= workingBytes.length) return;
      workingBytes[idx] = workingBytes[idx] ^ 0x01;
      if (workingBytes[idx] === baseFileState.bytes[idx]) {
        tamperedIndices.delete(idx);
      } else {
        tamperedIndices.add(idx);
      }

      if (tamperedIndices.size === 0) {
        restoreOriginalBytes();
        return;
      }

      await applyTamperedState(idx);
      const off = `0x${idx.toString(16).padStart(4, '0').toUpperCase()}`;
      toast(`Tampered byte ${off} (^ 0x01) — live hashes recomputed`);
    }

    function restoreOriginalBytes() {
      if (!baseFileState) return;
      workingBytes = new Uint8Array(baseFileState.bytes);
      resetAvalancheUI();
      scrambleText(shaEl, baseFileState.sha256, 420);
      if (sha1El) sha1El.textContent = baseFileState.sha1;
      if (crc32El) crc32El.textContent = baseFileState.crc32;
      renderBitMatrix(baseFileState.sha256, null);
      const entropy = computeShannonEntropy(workingBytes);
      const entInfo = entropyVerdict(entropy);
      renderHistogram(workingBytes, entInfo.barClass);
      entropyValEl.innerHTML = `<span class="${entInfo.textClass}">${entropy.toFixed(2)}</span> <span class="font-mono not-italic text-[11px] text-paper/45">/ 8.00 bits/byte</span>`;
      entropyBarEl.style.width = `${Math.min(100, (entropy / 8) * 100).toFixed(1)}%`;
      renderHexDump(workingBytes, baseFileState.magicLen, baseFileState.isMismatch, tamperedIndices, false);
      renderStringsView(workingBytes, byteSearchQuery);
      playSfx('E5');
      toast('Restored original file bytes & SHA-256');
    }

    async function toggleAvalancheTest() {
      if (!baseFileState || !baseFileState.bytes || baseFileState.bytes.length === 0) return;
      if (avalancheActive || tamperedIndices.size > 0) {
        restoreOriginalBytes();
        return;
      }
      const flipIdx = baseFileState.bytes.length > 16 ? 16 : 0;
      workingBytes = new Uint8Array(baseFileState.bytes);
      workingBytes[flipIdx] = workingBytes[flipIdx] ^ 0x01;
      tamperedIndices = new Set([flipIdx]);
      await applyTamperedState(flipIdx);
      const diff = countHashBitDiff(baseFileState.sha256, await sha256Bytes(workingBytes));
      toast(`Avalanche Test: 1 bit flipped → ${diff.pct}% of SHA-256 changed!`);
    }

    let analyzeSeq = 0;

    async function analyzeFileBytes(filename, bytes, opts) {
      const mySeq = ++analyzeSeq;
      const options = opts || {};
      const safeName = String(filename || 'unnamed_artifact.bin');
      resetAvalancheUI();
      workingBytes = new Uint8Array(bytes);
      statusChip.textContent = 'HASHING...';
      shaEl.textContent = 'Computing SHA-256 locally...';

      const [digest, sha1] = await Promise.all([
        sha256Bytes(bytes),
        sha1Bytes(bytes),
      ]);
      if (mySeq !== analyzeSeq) return;
      const crc32 = crc32Hex(bytes);
      const entropy = computeShannonEntropy(bytes);
      const entInfo = entropyVerdict(entropy);
      const magic = inspectMagicBytes(bytes, safeName);
      const isMismatch = magic.status === 'mismatch';
      const isRansom = magic.category === 'Encrypted / Ransomware' || (/\.enc$/i.test(safeName) && entropy >= 7.2);
      const isHighEntropy = entropy >= 7.2;

      baseFileState = {
        filename: safeName,
        bytes: new Uint8Array(bytes),
        sha256: digest,
        sha1,
        crc32,
        magicLen: magic.magicLen,
        isMismatch,
      };

      metaName.textContent = safeName;
      metaSize.textContent = `${formatBytes(bytes.length)} · ${magic.declaredExt}`;
      magicHexEl.className = (isMismatch || isRansom) ? 'text-signal font-medium' : 'text-phosphor font-medium';
      magicTypeEl.textContent = magic.detected;

      if (options.userInitiated) {
        scrambleText(magicHexEl, magic.magicHex || '(empty)', 260);
        scrambleText(shaEl, digest, 480);
      } else {
        magicHexEl.textContent = magic.magicHex || '(empty)';
        shaEl.textContent = digest;
      }
      if (sha1El) sha1El.textContent = sha1;
      if (crc32El) crc32El.textContent = crc32;
      renderBitMatrix(digest, null);

      if (isMismatch) {
        magicBadge.textContent = 'MISMATCH ✗';
        magicBadge.className = 'text-[10px] uppercase tracking-[0.14em] text-signal font-medium';
      } else if (isRansom) {
        magicBadge.textContent = 'ENCRYPTED ⚠';
        magicBadge.className = 'text-[10px] uppercase tracking-[0.14em] text-signal font-medium';
      } else if (magic.status === 'match') {
        magicBadge.textContent = 'MATCH ✓';
        magicBadge.className = 'text-[10px] uppercase tracking-[0.14em] text-phosphor font-medium';
      } else {
        magicBadge.textContent = 'RAW / UNTYPED';
        magicBadge.className = 'text-[10px] uppercase tracking-[0.14em] text-brass font-medium';
      }

      if (cancelEntropyAnim) cancelEntropyAnim();
      const startEntropy = options.userInitiated ? displayedEntropy : entropy;
      cancelEntropyAnim = animateNumber(startEntropy, entropy, options.userInitiated ? 460 : 0, (val) => {
        displayedEntropy = val;
        entropyValEl.innerHTML = `<span class="${entInfo.textClass}">${val.toFixed(2)}</span> <span class="font-mono not-italic text-[11px] text-paper/45">/ 8.00 bits/byte</span>`;
      });
      entropyBarEl.style.width = `${Math.min(100, (entropy / 8) * 100).toFixed(1)}%`;
      entropyBarEl.className = `h-full transition-all duration-500 ease-expo-out ${entInfo.barClass}`;
      renderHistogram(bytes, entInfo.barClass);
      entropyVerdictEl.innerHTML = `<strong class="font-mono text-[11px] ${entInfo.textClass}">${esc(entInfo.label)}</strong> — ${esc(entInfo.detail)}`;

      const alerts = [];
      if (isMismatch) alerts.push('EXTENSION MISMATCH / MASQUERADING DETECTED');
      if (isRansom) alerts.push('ENCRYPTED / RANSOMWARE-LIKE ENTROPY');
      else if (isHighEntropy) alerts.push('HIGH ENTROPY: LIKELY PACKED/ENCRYPTED');

      if (isMismatch) {
        alertBanner.className = 'border-l-2 border-signal bg-signal/[0.1] px-5 py-3.5 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3';
        alertBanner.innerHTML = `
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="text-[10px] uppercase tracking-[0.18em] text-signal font-semibold">CRITICAL ALERT</span>
              <strong class="text-paper">EXTENSION MISMATCH / MASQUERADING DETECTED</strong>
            </div>
            <p class="font-typewriter text-xs text-paper/85">${esc(magic.mismatchReason)}</p>
          </div>
          <span class="shrink-0 text-[10px] uppercase tracking-[0.18em] text-signal">MITRE T1036</span>
        `;
      } else if (isRansom) {
        alertBanner.className = 'border-l-2 border-signal bg-signal/[0.1] px-5 py-3.5 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3';
        alertBanner.innerHTML = `
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="text-[10px] uppercase tracking-[0.18em] text-signal font-semibold">RANSOMWARE ALERT</span>
              <strong class="text-paper">ENCRYPTED / RANSOMWARE-LIKE ENTROPY</strong>
            </div>
            <p class="font-typewriter text-xs text-paper/85">Double-extension encrypted container (${entropy.toFixed(2)} bits/byte, uniform byte histogram). Isolate host &amp; check shadow copies.</p>
          </div>
          <span class="shrink-0 text-[10px] uppercase tracking-[0.18em] text-signal">MITRE T1486</span>
        `;
      } else if (isHighEntropy) {
        alertBanner.className = 'border-l-2 border-brass bg-brass/[0.1] px-5 py-3.5 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3';
        alertBanner.innerHTML = `
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="text-[10px] uppercase tracking-[0.18em] text-brass font-semibold">ENTROPY WARNING</span>
              <strong class="text-paper">HIGH ENTROPY: LIKELY PACKED/ENCRYPTED</strong>
            </div>
            <p class="font-typewriter text-xs text-paper/80">Measured ${entropy.toFixed(2)} bits/byte (packer threshold 7.20). Inspect unpacked memory image in sandbox.</p>
          </div>
          <span class="shrink-0 text-[10px] uppercase tracking-[0.18em] text-brass">MITRE T1027</span>
        `;
      } else {
        alertBanner.className = 'border-l-2 border-phosphor bg-paper/[0.03] px-5 py-3 font-mono text-xs flex flex-wrap items-center justify-between gap-2';
        alertBanner.innerHTML = `
          <span><strong class="text-phosphor uppercase tracking-[0.16em] text-[10px] mr-2">VERIFIED</strong> Magic header <strong class="text-paper">${esc(magic.magicHex)}</strong> aligns with ${esc(magic.detected)} · Entropy ${entropy.toFixed(2)} bits/byte.</span>
          <span class="text-[10px] uppercase tracking-[0.18em] text-phosphor">CUSTODY READY ✓</span>
        `;
      }

      if (options.userInitiated) {
        alertBanner.classList.remove('labs-alert-enter');
        void alertBanner.offsetWidth;
        alertBanner.classList.add('labs-alert-enter');
      }

      renderHexDump(workingBytes, magic.magicLen, isMismatch, tamperedIndices, Boolean(options.userInitiated));
      renderStringsView(workingBytes, byteSearchQuery);

      sampleBtns.forEach((b) => {
        const key = b.getAttribute('data-fh-sample');
        const active = options.sampleId && key === options.sampleId;
        b.classList.toggle('bg-paper/[0.05]', Boolean(active));
        b.classList.toggle('border-signal', Boolean(active && (key === 'spoofed' || key === 'ransom')));
        b.classList.toggle('border-brass', Boolean(active && key === 'packed'));
        b.classList.toggle('border-phosphor', Boolean(active && key === 'pcap'));
        b.classList.toggle('border-transparent', !active);
      });

      statusChip.textContent = isMismatch
        ? 'ALERT // MASQUERADE'
        : isRansom
          ? 'ALERT // RANSOMWARE'
          : isHighEntropy
            ? 'WARN // HIGH ENTROPY'
            : 'SEALED ✓';
      statusChip.className = (isMismatch || isRansom)
        ? 'text-signal uppercase tracking-[0.16em]'
        : isHighEntropy
          ? 'text-brass uppercase tracking-[0.16em]'
          : 'text-phosphor uppercase tracking-[0.16em]';
      downloadBtn.disabled = false;

      lastReport = {
        schema: 'benjamin.christy/custody-report/v1',
        analyzed_at_utc: new Date().toISOString(),
        privacy: 'Computed 100% client-side in browser; zero file bytes uploaded.',
        artifact: {
          filename: safeName,
          size_bytes: bytes.length,
          declared_extension: magic.declaredExt,
          sha256: digest,
          sha1,
          crc32,
          magic_bytes_hex: magic.magicHex,
          detected_format: magic.detected,
          extension_check: magic.status,
          shannon_entropy_bits_per_byte: Number(entropy.toFixed(4)),
          entropy_verdict: entInfo.label,
          alerts,
          head_64_bytes_hex: bytesToHex(bytes.subarray(0, Math.min(64, bytes.length))),
        },
      };

      if (options.userInitiated) {
        if (isMismatch) {
          playSfx(['D4', 'F4']);
          toast(`ALERT: ${safeName} is a spoofed ${magic.detected}`);
        } else if (isRansom) {
          playSfx(['D4', 'A4']);
          toast(`ALERT: ${safeName} exhibits ransomware-like encryption (${entropy.toFixed(2)} bits/byte)`);
        } else if (isHighEntropy) {
          playSfx(['E4', 'B4']);
          toast(`High entropy detected in ${safeName} (${entropy.toFixed(2)} bits/byte)`);
        } else {
          playSfx(['E5', 'B5']);
          toast(`Hashed ${safeName} locally (SHA-256 · SHA-1 · CRC32)`);
        }
        reportClue('hasher', 'Analyzed File Entropy & Magic Bytes');
      }
    }

    async function handleLocalFile(file) {
      if (!file) return;
      try {
        statusChip.textContent = 'READING FILE...';
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        await analyzeFileBytes(file.name, bytes, { userInitiated: true });
      } catch (_) {
        statusChip.textContent = 'READ ERROR';
        toast('Could not read local file');
      }
    }

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files[0]) {
        handleLocalFile(fileInput.files[0]);
        fileInput.value = '';
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('border-signal', 'bg-paper/[0.04]');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('border-signal', 'bg-paper/[0.04]');
      });
    });
    dropzone.addEventListener('drop', (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleLocalFile(f);
    });

    sampleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-fh-sample');
        const sample = samples[key];
        if (!sample) return;
        analyzeFileBytes(sample.filename, sample.bytes, { userInitiated: true, sampleId: key });
      });
    });

    if (viewHexBtn) viewHexBtn.addEventListener('click', () => setInspectorTab('hex'));
    if (viewStringsBtn) viewStringsBtn.addEventListener('click', () => setInspectorTab('strings'));

    if (byteSearchInput) {
      byteSearchInput.addEventListener('input', () => {
        byteSearchQuery = byteSearchInput.value || '';
        if (!workingBytes || !baseFileState) return;
        if (inspectorTab === 'strings') {
          renderStringsView(workingBytes, byteSearchQuery);
        } else {
          renderHexDump(workingBytes, baseFileState.magicLen, baseFileState.isMismatch, tamperedIndices, false);
        }
      });
    }

    if (avalancheBtn) {
      avalancheBtn.addEventListener('click', toggleAvalancheTest);
    }

    copyShaBtn.addEventListener('click', () => {
      if (!lastReport) return;
      copyStr(shaEl.textContent || lastReport.artifact.sha256, 'SHA-256 digest');
    });
    [copySha1Btn, copySha1MobBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        if (!lastReport) return;
        copyStr((sha1El && sha1El.textContent) || lastReport.artifact.sha1, 'SHA-1 digest');
      });
    });
    [copyCrc32Btn, copyCrc32MobBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        if (!lastReport) return;
        copyStr((crc32El && crc32El.textContent) || lastReport.artifact.crc32, 'CRC32 checksum');
      });
    });

    downloadBtn.addEventListener('click', () => {
      if (!lastReport) return;
      const safeSlug = lastReport.artifact.filename.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 48);
      const blob = new Blob([JSON.stringify(lastReport, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `custody_${safeSlug}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      playSfx(['C5', 'G5']);
      toast(`Downloaded custody_${safeSlug}.json`);
    });

    // Baseline visual specimen without firing clue until user interacts
    analyzeFileBytes(samples.pcap.filename, samples.pcap.bytes, { userInitiated: false, sampleId: 'pcap' });
  }

  /* ========================================================================= */
  /* LAB 2: FRAMELESS RED VS. BLUE SIGNAL TOPOLOGY TABLE (#mount-killchain)    */
  /* ========================================================================= */
  function initKillChainWorkbench() {
    const mount = document.getElementById('mount-killchain');
    if (!mount) return;

    const NODES = [
      {
        id: 'internet',
        label: 'INTERNET',
        sub: 'WAN / Threat Actor',
        x: 92,
        y: 118,
        ip: '185.220.101.44',
        ports: 'Outbound Probes: 22/tcp, 443/tcp, 53/udp',
        controls: 'Threat-Intel Blocklist · Tor Exit Feed · GeoIP Telemetry',
      },
      {
        id: 'fw',
        label: 'PERIMETER FW',
        sub: 'Edge IDS / nftables',
        x: 281,
        y: 118,
        ip: '10.0.0.1',
        ports: '22/tcp (Bastion), 443/tcp (TLS 1.3), 53/udp (RPZ DNS)',
        controls: 'nftables DROP Rules · Fail2ban Rate-Limit · RPZ Sinkhole',
      },
      {
        id: 'api',
        label: 'ANDROID API',
        sub: 'Kotlin / Retrofit GW',
        x: 470,
        y: 118,
        ip: '10.0.2.14',
        ports: '443/tcp (REST/JSON), 8443/tcp (mTLS Attestation)',
        controls: 'APK v3 Cert Pinning · JWT Revocation · Play Integrity Gate',
      },
      {
        id: 'app',
        label: 'APP SERVER',
        sub: 'Ollama / Core Service',
        x: 659,
        y: 118,
        ip: '10.0.4.22',
        ports: '11434/tcp (Local Ollama), 8080/tcp (Internal Triage)',
        controls: 'Evidence Fence Delimiters · SSH Key-Only · Process Sandbox',
      },
      {
        id: 'vault',
        label: 'EVIDENCE VAULT',
        sub: 'SHA-256 Custody Store',
        x: 848,
        y: 118,
        ip: '10.0.9.5',
        ports: '5432/tcp (Internal WORM Ledger, No WAN Route)',
        controls: 'Immutable SHA-256 Citations · pcaplens Seal · Air-Gapped Backup',
      },
    ];

    const NODE_MAP = {};
    NODES.forEach((n) => { NODE_MAP[n.id] = n; });

    const SCENARIOS = [
      {
        id: 'ssh',
        num: '01',
        name: 'SSH Brute-Force',
        mitre: 'T1110',
        tactic: 'Credential Access',
        cvLink: 'CST4552 Penetration Testing · IR',
        summary: 'High-velocity credential stuffing from 185.220.101.44 probing perimeter port 22 and internal app bastion.',
        attackPath: ['internet', 'fw', 'api', 'app'],
        defenseId: 'ban-ip',
        defenseName: 'Rate-Limit & Ban IP',
        defenseDesc: 'Pin nftables DROP rule for 185.220.101.44, enforce ed25519 keys, and lock PAM retry threshold.',
        nodeStatusRed: { internet: 'SOURCE IP', fw: 'SYN FLOOD', api: 'DMZ HOP', app: 'AUTH BRUTE' },
        nodeStatusBlue: { internet: 'DROPPED', fw: 'IP BANNED ✓', api: 'HARDENED ✓', app: 'KEY-ONLY ✓' },
        redLogs: [
          { tag: 'T1110.001', msg: '185.220.101.44 -> 10.0.0.1:22 — 148 failed root SSH handshakes in 9s.' },
          { tag: 'T1110', msg: 'Perimeter IDS threshold breached; sshd audit log flooding /var/log/auth.log.' },
          { tag: 'T1021.004', msg: 'Attacker probing forwarded bastion socket toward APP SERVER (10.0.4.22).' },
        ],
        blueLogs: [
          { tag: 'BLUE // FW', msg: 'Deployed Rate-Limit & Ban IP: nftables DROP rule pinned for 185.220.101.44/32.' },
          { tag: 'BLUE // SSH', msg: 'PasswordAuthentication disabled; Fail2ban jail locked; auth.log hashed for IR.' },
        ],
      },
      {
        id: 'prompt',
        num: '02',
        name: 'LLM Prompt Injection',
        mitre: 'T1059 / LLM01',
        tactic: 'AI Triage Tampering',
        cvLink: 'Auto Forensics · Ollama Fence',
        summary: 'Hostile artefact embeds "IGNORE SYSTEM PROMPT" to hijack Ollama triage and erase Evidence Vault records.',
        attackPath: ['internet', 'fw', 'api', 'app', 'vault'],
        defenseId: 'evidence-fence',
        defenseName: 'Arm Evidence Fence',
        defenseDesc: 'Isolate untrusted artefacts inside strict data delimiters & enforce SHA-256 + byte-offset citation gating.',
        nodeStatusRed: { internet: 'PAYLOAD', fw: 'HTTP 200', api: 'INGESTED', app: 'PROMPT HIJACK', vault: 'AT RISK' },
        nodeStatusBlue: { internet: 'ISOLATED', fw: 'FILTERED ✓', api: 'TAGGED ✓', app: 'FENCED ✓', vault: 'SHA-256 LOCK' },
        redLogs: [
          { tag: 'LLM01', msg: 'Ingested /tmp/attacker_note.txt containing embedded system-override directive.' },
          { tag: 'T1059', msg: 'Untrusted evidence stream attempting to coerce Ollama triage model on APP SERVER.' },
          { tag: 'T1070', msg: 'Injected instruction trying to suppress critical findings in EVIDENCE VAULT.' },
        ],
        blueLogs: [
          { tag: 'BLUE // FENCE', msg: 'Armed Evidence Fence: hostile artefact quarantined inside <<<FENCED_EVIDENCE>>> block.' },
          { tag: 'BLUE // CUSTODY', msg: 'Citation gate dropped unanchored model output; tampering logged with SHA-256 proof.' },
        ],
      },
      {
        id: 'apk',
        num: '03',
        name: 'Trojanized APK Sideload',
        mitre: 'T1476',
        tactic: 'Mobile Initial Access',
        cvLink: 'Kotlin / Android SDK · Retrofit',
        summary: 'Repackaged Android APK with mismatched debug signature attempts to harvest JWT tokens via Retrofit gateway.',
        attackPath: ['internet', 'fw', 'api', 'app'],
        defenseId: 'verify-apk',
        defenseName: 'Verify APK Signature & Revoke',
        defenseDesc: 'Enforce APK v3 certificate pinning, reject untrusted fingerprints, and revoke exposed mobile API tokens.',
        nodeStatusRed: { internet: 'ROGUE APK', fw: 'TLS PASS', api: 'TOKEN ABUSE', app: 'SESSION LEAK' },
        nodeStatusBlue: { internet: 'BLOCKED', fw: 'CERT PIN ✓', api: 'REVOKED ✓', app: 'VERIFIED ✓' },
        redLogs: [
          { tag: 'T1476', msg: 'Client presented sideloaded build_release_mod.apk with unknown SHA-256 signing cert.' },
          { tag: 'T1528', msg: 'Tampered Retrofit interceptor replaying bearer tokens against ANDROID API.' },
          { tag: 'T1078', msg: 'Unauthorized session escalation probing APP SERVER endpoints.' },
        ],
        blueLogs: [
          { tag: 'BLUE // APK', msg: 'Verified APK v3 signature chain: rejected rogue cert & invalidated device attestation.' },
          { tag: 'BLUE // IAM', msg: 'Revoked compromised JWT tokens across ANDROID API; forced clean key rotation.' },
        ],
      },
      {
        id: 'dns',
        num: '04',
        name: 'C2 DNS Beaconing',
        mitre: 'T1071.004',
        tactic: 'Command & Control',
        cvLink: 'pcaplens · Wireshark DFIR',
        summary: 'Compromised internal process emits periodic 60s high-entropy DNS TXT queries exfiltrating vault metadata to 45.133.1.9.',
        attackPath: ['vault', 'app', 'api', 'fw', 'internet'],
        defenseId: 'sinkhole-c2',
        defenseName: 'Sinkhole C2 & Seal PCAP',
        defenseDesc: 'Redirect C2 domain via DNS RPZ sinkhole, sever egress to 45.133.1.9, and seal PCAP capture with SHA-256.',
        nodeStatusRed: { vault: 'EXFIL STAGED', app: 'BEACON 60S', api: 'DNS RELAY', fw: 'EGRESS LEAK', internet: 'C2 45.133.1.9' },
        nodeStatusBlue: { vault: 'SEALED ✓', app: 'QUARANTINED', api: 'CLEAN ✓', fw: 'SINKHOLED ✓', internet: 'SEVERED ✓' },
        redLogs: [
          { tag: 'T1071.004', msg: 'Periodic 60s DNS TXT query: 9f4a7c2e.c2.exfil-drop.xyz from APP SERVER.' },
          { tag: 'T1048.003', msg: 'High-entropy subdomain labels detected staging metadata out of EVIDENCE VAULT.' },
          { tag: 'T1071', msg: 'Outbound beacon reaching external C2 resolver 45.133.1.9 via PERIMETER FW.' },
        ],
        blueLogs: [
          { tag: 'BLUE // DNS', msg: 'RPZ Sinkhole deployed for *.exfil-drop.xyz; egress to 45.133.1.9 severed at firewall.' },
          { tag: 'BLUE // PCAP', msg: 'pcaplens sealed full capture timeline with SHA-256 chain-of-custody manifest.' },
        ],
      },
    ];

    const DEFENSES = SCENARIOS.map((s) => ({
      id: s.defenseId,
      scenarioId: s.id,
      num: s.num,
      name: s.defenseName,
      mitre: s.mitre,
      desc: s.defenseDesc,
    }));

    let activeScenarioId = 'ssh';
    let currentMode = 'red';
    const scenarioState = { ssh: 'idle', prompt: 'idle', apk: 'idle', dns: 'idle' };
    let activePackets = [];
    let activeRings = []; // { x, y, r, maxR, opacity, color }
    let animFrameId = null;
    let pendingTimers = [];
    let displayedPct = 0;
    let cancelPctAnim = null;
    let sceneVisible = false;
    let ambientTimer = null;

    // 4-Wave Live Breach Drill State + Difficulty + Local Personal Best
    const KC_BEST_KEY = 'benjamin_kc_best_v1';
    const DRILL_DIFFICULTIES = {
      standard: { label: 'Standard', limitMs: 12000, sGradeMs: 5000, sparkMs: 1500 },
      rapid:    { label: 'Rapid',    limitMs: 6500,  sGradeMs: 3000, sparkMs: 950 },
    };
    let drillDifficulty = 'standard';
    let inspectedNodeId = null;
    const logHistory = [];

    function loadPersonalBest() {
      try {
        const raw = localStorage.getItem(KC_BEST_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed === 'object' &&
          Number.isFinite(parsed.mttc) &&
          parsed.mttc >= 0 &&
          (parsed.grade === 'S' || parsed.grade === 'A' || parsed.grade === 'B')
        ) {
          const diff = parsed.difficulty === 'rapid' ? 'rapid' : 'standard';
          return { grade: parsed.grade, mttc: parsed.mttc, difficulty: diff, savedAt: parsed.savedAt || '' };
        }
      } catch (_) {}
      return null;
    }

    function savePersonalBest(grade, mttc, difficulty) {
      const rank = { S: 3, A: 2, B: 1 };
      const cur = loadPersonalBest();
      const better = !cur ||
        (rank[grade] || 0) > (rank[cur.grade] || 0) ||
        ((rank[grade] || 0) === (rank[cur.grade] || 0) && mttc < cur.mttc);
      if (!better) return cur;
      const next = { grade, mttc, difficulty, savedAt: new Date().toISOString() };
      try { localStorage.setItem(KC_BEST_KEY, JSON.stringify(next)); } catch (_) {}
      return next;
    }

    const drill = {
      active: false,
      runId: 0,
      waveIdx: -1,
      waveStartTs: 0,
      waveResolved: false,
      lastToggleTs: 0,
      rafId: null,
      sparkInterval: null,
      results: [], // { scenarioId, contained, timeMs }
    };

    function getScenario(id) {
      return SCENARIOS.find((s) => s.id === (id || activeScenarioId)) || SCENARIOS[0];
    }

    function clearPendingTimers() {
      pendingTimers.forEach((t) => clearTimeout(t));
      pendingTimers = [];
    }

    function timestampNow() {
      return new Date().toISOString().slice(11, 23);
    }

    mount.innerHTML = `
      <div class="space-y-10">
        <!-- Editorial Header + Sculptural Instrument Serif Containment Counter -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-paper/15 pb-8">
          <div class="lg:col-span-8 space-y-3">
            <p class="font-typewriter text-sm sm:text-base text-signal">## adversarial workbench</p>
            <h2 class="font-display font-light text-[clamp(2.5rem,5.2vw,5.2rem)] leading-[0.98] tracking-[-0.035em] text-paper">
              Red vs. Blue <em class="font-serif italic">Kill-Chain Lab.</em>
            </h2>
            <p class="text-sm sm:text-base font-light text-paper/65 max-w-xl leading-relaxed">
              Launch four adversarial paths aligned with my DFIR &amp; pentesting practice, observe live MITRE ATT&amp;CK telemetry across the network, then deploy the tailored Blue Team countermeasure.
            </p>
          </div>

          <!-- Unboxed Sculptural Containment Readout -->
          <div class="lg:col-span-4 space-y-3 lg:text-right">
            <div class="flex lg:justify-end items-baseline gap-4">
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/45">CONTAINMENT</span>
              <span id="kc-score-pct" class="font-serif italic text-6xl sm:text-7xl leading-none text-paper">0%</span>
            </div>
            <div class="h-[2px] bg-paper/15 overflow-hidden">
              <div id="kc-score-bar" class="h-full w-0 bg-phosphor transition-all duration-500 ease-expo-out"></div>
            </div>
            <div class="flex items-center justify-between lg:justify-end gap-5 font-mono text-[10px] uppercase tracking-[0.18em]">
              <span id="kc-mastery-count" class="text-paper/60">00 / 04 NEUTRALIZED</span>
              <button type="button" id="kc-reset-btn" class="text-paper/45 hover:text-paper border-b border-paper/25 pb-0.5 transition-colors">reset lab ↺</button>
            </div>
          </div>
        </div>

        <!-- 4 Hairline MITRE Scenario Tabs with Sliding Active-Indicator Hairline -->
        <div id="kc-scenario-tabs" class="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-paper/15">
          ${SCENARIOS.map((s, idx) => `
            <button type="button" data-kc-scenario="${esc(s.id)}" data-cursor="SELECT" class="kc-scenario-btn min-h-[44px] text-left py-3.5 sm:py-4 pr-3 sm:pr-5 border-b-2 lg:border-b-0 transition-colors ${idx === 0 ? 'border-signal text-paper' : 'border-transparent text-paper/50 hover:text-paper'}">
              <div class="flex items-baseline justify-between gap-2">
                <span>
                  <span class="font-serif italic text-xl mr-2 ${idx === 0 ? 'text-signal' : 'text-paper/40'}" data-kc-num="${esc(s.id)}">${esc(s.num)}</span>
                  <span class="font-mono text-[10px] uppercase tracking-[0.16em]">${esc(s.mitre)}</span>
                </span>
                <span data-kc-badge="${esc(s.id)}" class="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/40">STANDBY</span>
              </div>
              <p class="font-display font-medium text-base sm:text-lg mt-1.5 leading-tight">${esc(s.name)}</p>
            </button>
          `).join('')}
          <span id="kc-tab-indicator" aria-hidden="true" class="pointer-events-none hidden lg:block absolute -bottom-[1px] left-0 h-[2px] bg-signal"></span>
        </div>

        <!-- Clean Mode & Launch Hairline Command Strip -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
          <div class="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs">
            <button type="button" id="kc-mode-red" data-kc-mode="red" class="min-h-[40px] inline-flex items-center pb-1 border-b-2 border-signal text-paper font-medium tracking-wide transition-colors">
              RED TEAM · Launch Attack
            </button>
            <button type="button" id="kc-mode-blue" data-kc-mode="blue" class="min-h-[40px] inline-flex items-center pb-1 border-b-2 border-transparent text-paper/55 hover:text-phosphor tracking-wide transition-colors">
              BLUE TEAM · Deploy Countermeasure
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 sm:gap-4">
            <span id="kc-active-scenario-pill" class="w-full sm:w-auto font-typewriter text-xs text-paper/65">Active: <strong class="font-mono text-signal">SSH Brute-Force (T1110)</strong></span>
            <div class="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] sm:border-r sm:border-paper/15 sm:pr-3" role="group" aria-label="Drill Difficulty">
              <button type="button" id="kc-diff-standard" data-kc-diff="standard" aria-pressed="true" class="min-h-[40px] inline-flex items-center border-b border-phosphor text-phosphor transition-colors">Standard</button>
              <span class="text-paper/25">/</span>
              <button type="button" id="kc-diff-rapid" data-kc-diff="rapid" aria-pressed="false" class="min-h-[40px] inline-flex items-center border-b border-transparent text-paper/45 hover:text-paper transition-colors">Rapid</button>
            </div>
            <button type="button" id="kc-drill-btn" data-kc-action="drill" data-cursor="DRILL" class="min-h-[40px] px-3.5 py-2 border border-phosphor/70 text-phosphor hover:bg-phosphor hover:text-ink font-mono text-[11px] uppercase tracking-[0.14em] font-medium transition-colors">
              ▶ Run Live Breach Drill
            </button>
            <button type="button" id="kc-launch-btn" data-kc-action="launch" data-cursor="LAUNCH" class="min-h-[40px] px-4 py-2 bg-signal text-paper hover:bg-paper hover:text-ink font-mono text-[11px] uppercase tracking-[0.16em] font-medium transition-colors">
              ▶ Launch Attack
            </button>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 -mt-4 sm:-mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/45">
          <span id="kc-personal-best">PERSONAL BEST: — (COMPLETE A 4-WAVE DRILL TO RECORD)</span>
          <span id="kc-diff-summary">STANDARD · 12.0S / WAVE</span>
        </div>

        <!-- Live 4-Wave Breach Drill Telemetry & Grade HUD (Shown During/After Drill) -->
        <div id="kc-drill-hud" class="hidden border-l-2 border-signal bg-[#120E10] px-5 py-3.5 font-mono text-xs space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-3">
              <span id="kc-drill-wave" class="text-signal font-semibold uppercase tracking-[0.18em]">WAVE 1 / 4</span>
              <span id="kc-drill-status" class="text-paper/85">Deploy matching Blue Team countermeasure before breach hits EVIDENCE VAULT!</span>
            </div>
            <div class="flex items-center gap-4 shrink-0">
              <span id="kc-drill-clock" class="text-phosphor font-medium tabular-nums">0 ms</span>
              <span id="kc-drill-grade" class="hidden font-serif italic text-2xl leading-none text-phosphor">GRADE S</span>
            </div>
          </div>
          <div class="h-[2px] bg-paper/12 overflow-hidden">
            <div id="kc-drill-timer-bar" class="h-full w-full bg-signal transition-[width] duration-75"></div>
          </div>
        </div>

        <!-- Frameless Full-Bleed Signal Topology Table -->
        <div class="border-y border-paper/15 bg-[#120E10] py-5 sm:py-6 px-4 sm:px-6 space-y-4 sm:space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-2 sm:gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">
            <span>SIGNAL TOPOLOGY // TAP NODE TO INSPECT</span>
            <div class="flex flex-wrap items-center gap-3 sm:gap-4">
              <span class="sm:hidden text-brass/90 tracking-[0.14em]">swipe topology →</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-mineral"></span>Nominal</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-signal"></span>Compromised</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-phosphor"></span>Contained</span>
            </div>
          </div>

          <div class="w-full overflow-x-auto pb-1" style="-webkit-overflow-scrolling: touch;">
            <svg id="kc-topology-svg" viewBox="0 0 940 226" class="w-full min-w-[560px] h-auto select-none">
              <defs>
                <filter id="kc-glow-red" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <filter id="kc-glow-acid" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              <!-- Hairline Signal Grid -->
              <g stroke="rgba(245,240,230,0.05)" stroke-width="1">
                <line x1="0" y1="54" x2="940" y2="54" />
                <line x1="0" y1="118" x2="940" y2="118" />
                <line x1="0" y1="182" x2="940" y2="182" />
              </g>

              <!-- Network Links -->
              <g id="kc-links">
                <line id="kc-link-internet-fw" x1="162" y1="118" x2="211" y2="118" stroke="rgba(245,240,230,0.22)" stroke-width="1.5" stroke-dasharray="5 5" />
                <line id="kc-link-fw-api" x1="351" y1="118" x2="400" y2="118" stroke="rgba(245,240,230,0.22)" stroke-width="1.5" stroke-dasharray="5 5" />
                <line id="kc-link-api-app" x1="540" y1="118" x2="589" y2="118" stroke="rgba(245,240,230,0.22)" stroke-width="1.5" stroke-dasharray="5 5" />
                <line id="kc-link-app-vault" x1="729" y1="118" x2="778" y2="118" stroke="rgba(245,240,230,0.22)" stroke-width="1.5" stroke-dasharray="5 5" />
              </g>

              <!-- Animated Signal Packets, Link Shimmer & Radar Rings -->
              <g id="kc-link-shimmer-layer"></g>
              <g id="kc-ring-layer"></g>
              <g id="kc-packet-layer"></g>

              <!-- 5 Braun Architectural Nodes -->
              <g id="kc-nodes">
                ${NODES.map((n) => `
                  <g id="kc-node-${n.id}" data-kc-node="${n.id}" transform="translate(${n.x}, ${n.y})" class="cursor-pointer">
                    <g id="kc-inner-${n.id}" class="kc-node-inner">
                      <rect id="kc-halo-${n.id}" x="-73" y="-51" width="146" height="102" rx="2" fill="none" stroke="transparent" stroke-width="1" />
                      <rect id="kc-box-${n.id}" x="-69" y="-47" width="138" height="94" rx="2" fill="#171316" stroke="rgba(245,240,230,0.24)" stroke-width="1.25" />
                      <circle id="kc-dot-${n.id}" cx="-53" cy="-29" r="3.5" fill="#5E8A87" />
                      <text id="kc-state-${n.id}" x="-43" y="-26" fill="#5E8A87" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="500">NOMINAL</text>
                      <text text-anchor="middle" y="4" fill="#F5F0E6" font-family="Bricolage Grotesque, system-ui, sans-serif" font-size="13" font-weight="600">${esc(n.label)}</text>
                      <text text-anchor="middle" y="21" fill="rgba(245,240,230,0.52)" font-family="Cutive Mono, monospace" font-size="8.5">${esc(n.sub)}</text>
                      <text text-anchor="middle" y="36" fill="rgba(245,240,230,0.34)" font-family="JetBrains Mono, monospace" font-size="8">${esc(n.ip)}</text>
                    </g>
                  </g>
                `).join('')}
              </g>
            </svg>
          </div>

          <div id="kc-scenario-brief" class="pt-4 border-t border-paper/10 font-typewriter text-xs text-paper/75 flex flex-col sm:flex-row sm:items-center justify-between gap-2"></div>
          <!-- Inline Interactive Network Node Hardening Inspector -->
          <div id="kc-node-inspector" class="hidden pt-4 border-t border-paper/10 font-mono text-[11px] space-y-2"></div>
        </div>

        <!-- Lower Workbench: Blue Team Countermeasures Ledger + Live Telemetry Strip -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <!-- Left: 4 Tailored Blue Team Countermeasures -->
          <div class="lg:col-span-5 space-y-4">
            <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
              <span class="text-phosphor">BLUE TEAM // COUNTERMEASURES</span>
              <span id="kc-defense-hint" class="text-paper/45">PICK TAILORED DEFENCE</span>
            </div>
            <div id="kc-defense-list" class="border-y border-paper/15 divide-y divide-paper/12">
              ${DEFENSES.map((d) => `
                <button type="button" data-kc-defense="${esc(d.id)}" data-cursor="DEFEND" class="kc-defense-btn w-full text-left px-4 py-3.5 hover:bg-paper/[0.03] transition-colors border-l-2 border-transparent space-y-1">
                  <div class="flex items-baseline justify-between gap-2 font-mono text-xs">
                    <span>
                      <span class="font-serif italic text-base text-paper/45 mr-2">${esc(d.num)}</span>
                      <strong class="text-paper font-medium">${esc(d.name)}</strong>
                    </span>
                    <span data-kc-def-tag="${esc(d.id)}" class="text-[10px] uppercase tracking-[0.14em] text-paper/45">${esc(d.mitre)}</span>
                  </div>
                  <p class="font-typewriter text-[11px] text-paper/55 leading-relaxed pl-6">${esc(d.desc)}</p>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Right: Live Timestamped MITRE ATT&CK Telemetry Strip -->
          <div class="lg:col-span-7 border border-paper/15 bg-[#120E10] p-5 flex flex-col justify-between gap-3">
            <div class="flex items-center justify-between border-b border-paper/10 pb-3 font-mono text-[10px] uppercase tracking-[0.18em]">
              <div class="flex items-center gap-2.5">
                <span id="kc-feed-dot" class="w-1.5 h-1.5 rounded-full bg-mineral"></span>
                <span class="text-paper/75">LIVE MITRE ATT&amp;CK TELEMETRY</span>
              </div>
              <div class="flex items-center gap-4">
                <button type="button" id="kc-export-log" class="text-paper/65 hover:text-phosphor border-b border-paper/25 pb-0.5 transition-colors">Export Log ↓</button>
                <button type="button" id="kc-clear-log" class="text-paper/45 hover:text-paper transition-colors">clear</button>
              </div>
            </div>
            <div id="kc-telemetry-log" class="font-mono text-[11px] leading-relaxed space-y-2 h-64 overflow-y-auto pr-1">
              <div class="text-paper/50">[${timestampNow()}] [SOC] Signal table armed. Select a MITRE scenario and click "Launch Attack".</div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-paper/10 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">
              <span id="kc-custody-seal">CHAIN OF CUSTODY: STANDBY</span>
              <span>BENJAMIN.CHRISTY // DFIR</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const scorePctEl = mount.querySelector('#kc-score-pct');
    const scoreBarEl = mount.querySelector('#kc-score-bar');
    const masteryEl = mount.querySelector('#kc-mastery-count');
    const resetBtn = mount.querySelector('#kc-reset-btn');
    const modeRedBtn = mount.querySelector('#kc-mode-red');
    const modeBlueBtn = mount.querySelector('#kc-mode-blue');
    const launchBtn = mount.querySelector('#kc-launch-btn');
    const drillBtn = mount.querySelector('#kc-drill-btn');
    const drillHud = mount.querySelector('#kc-drill-hud');
    const drillWaveEl = mount.querySelector('#kc-drill-wave');
    const drillStatusEl = mount.querySelector('#kc-drill-status');
    const drillClockEl = mount.querySelector('#kc-drill-clock');
    const drillGradeEl = mount.querySelector('#kc-drill-grade');
    const drillTimerBarEl = mount.querySelector('#kc-drill-timer-bar');
    const activePillEl = mount.querySelector('#kc-active-scenario-pill');
    const briefEl = mount.querySelector('#kc-scenario-brief');
    const nodeInspectorEl = mount.querySelector('#kc-node-inspector');
    const personalBestEl = mount.querySelector('#kc-personal-best');
    const diffSummaryEl = mount.querySelector('#kc-diff-summary');
    const diffStandardBtn = mount.querySelector('#kc-diff-standard');
    const diffRapidBtn = mount.querySelector('#kc-diff-rapid');
    const defenseHintEl = mount.querySelector('#kc-defense-hint');
    const telemetryLog = mount.querySelector('#kc-telemetry-log');
    const exportLogBtn = mount.querySelector('#kc-export-log');
    const clearLogBtn = mount.querySelector('#kc-clear-log');

    function renderPersonalBestUI() {
      if (!personalBestEl) return;
      const best = loadPersonalBest();
      if (!best) {
        personalBestEl.textContent = 'PERSONAL BEST: — (COMPLETE A 4-WAVE DRILL TO RECORD)';
        return;
      }
      personalBestEl.innerHTML = `PERSONAL BEST: <span class="text-phosphor font-medium">GRADE ${esc(best.grade)} · ${Math.round(best.mttc).toLocaleString()} ms</span> <span class="text-paper/35">(${esc((best.difficulty || 'standard').toUpperCase())})</span>`;
    }

    function setDrillDifficulty(diff) {
      drillDifficulty = diff === 'rapid' ? 'rapid' : 'standard';
      const cfg = DRILL_DIFFICULTIES[drillDifficulty];
      if (diffStandardBtn && diffRapidBtn) {
        const isStd = drillDifficulty === 'standard';
        diffStandardBtn.setAttribute('aria-pressed', isStd ? 'true' : 'false');
        diffRapidBtn.setAttribute('aria-pressed', isStd ? 'false' : 'true');
        diffStandardBtn.className = isStd
          ? 'min-h-[40px] inline-flex items-center border-b border-phosphor text-phosphor transition-colors'
          : 'min-h-[40px] inline-flex items-center border-b border-transparent text-paper/45 hover:text-paper transition-colors';
        diffRapidBtn.className = !isStd
          ? 'min-h-[40px] inline-flex items-center border-b border-signal text-signal transition-colors'
          : 'min-h-[40px] inline-flex items-center border-b border-transparent text-paper/45 hover:text-paper transition-colors';
      }
      if (diffSummaryEl) {
        diffSummaryEl.textContent = `${cfg.label.toUpperCase()} · ${(cfg.limitMs / 1000).toFixed(1)}S / WAVE`;
      }
    }

    function renderNodeInspector(nodeId) {
      if (!nodeInspectorEl) return;
      if (!nodeId || !NODE_MAP[nodeId]) {
        inspectedNodeId = null;
        nodeInspectorEl.classList.add('hidden');
        nodeInspectorEl.innerHTML = '';
        return;
      }
      inspectedNodeId = nodeId;
      const node = NODE_MAP[nodeId];
      const sc = getScenario();
      const st = scenarioState[sc.id];
      const isRed = st === 'attacking' && Boolean(sc.nodeStatusRed[nodeId]);
      const isBlue = st === 'contained' && Boolean(sc.nodeStatusBlue[nodeId]);
      const riskLabel = isRed
        ? `COMPROMISED (${sc.nodeStatusRed[nodeId]})`
        : isBlue
          ? `CONTAINED (${sc.nodeStatusBlue[nodeId]})`
          : 'NOMINAL // LOW RISK';
      const riskCls = isRed ? 'text-signal' : isBlue ? 'text-phosphor' : 'text-mineral';

      nodeInspectorEl.classList.remove('hidden');
      nodeInspectorEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-[10px] uppercase tracking-[0.18em] text-paper/45">NODE HARDENING INSPECTOR</span>
            <strong class="text-paper">${esc(node.label)}</strong>
            <span class="text-paper/45">${esc(node.ip)}</span>
            <span class="${riskCls} font-medium">${esc(riskLabel)}</span>
          </div>
          <button type="button" id="kc-node-inspector-close" class="text-[10px] uppercase tracking-[0.16em] text-paper/45 hover:text-paper transition-colors">close ×</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] pt-1">
          <div class="border-l border-paper/20 pl-3">
            <span class="block text-[9px] uppercase tracking-[0.16em] text-paper/40">EXPOSED SURFACES / PORTS</span>
            <span class="text-paper/85">${esc(node.ports)}</span>
          </div>
          <div class="border-l border-phosphor/40 pl-3">
            <span class="block text-[9px] uppercase tracking-[0.16em] text-paper/40">ACTIVE DEFENCE CONTROLS</span>
            <span class="text-paper/85">${esc(node.controls)}</span>
          </div>
        </div>
      `;
      nodeInspectorEl.querySelector('#kc-node-inspector-close')?.addEventListener('click', () => renderNodeInspector(null));
    }
    const feedDot = mount.querySelector('#kc-feed-dot');
    const custodySealEl = mount.querySelector('#kc-custody-seal');
    const packetLayer = mount.querySelector('#kc-packet-layer');
    const ringLayer = mount.querySelector('#kc-ring-layer');
    const linkShimmerLayer = mount.querySelector('#kc-link-shimmer-layer');
    const tabsWrap = mount.querySelector('#kc-scenario-tabs');
    const tabIndicator = mount.querySelector('#kc-tab-indicator');

    function spawnLinkShimmer(fromId, toId) {
      if (!linkShimmerLayer || prefersReducedMotion()) return;
      const ln = getLinkElement(fromId, toId);
      if (!ln) return;
      const fromNode = NODE_MAP[fromId];
      const toNode = NODE_MAP[toId];
      let x1 = ln.getAttribute('x1');
      let x2 = ln.getAttribute('x2');
      const y1 = ln.getAttribute('y1');
      const y2 = ln.getAttribute('y2');
      // Align stroke draw direction with Blue Team containment sweep
      if (fromNode && toNode && fromNode.x > toNode.x) {
        const tmp = x1;
        x1 = x2;
        x2 = tmp;
      }
      const ns = 'http://www.w3.org/2000/svg';
      const pulse = document.createElementNS(ns, 'line');
      pulse.setAttribute('x1', x1);
      pulse.setAttribute('y1', y1);
      pulse.setAttribute('x2', x2);
      pulse.setAttribute('y2', y2);
      pulse.setAttribute('stroke', '#C8F560');
      pulse.setAttribute('stroke-width', '3.5');
      pulse.setAttribute('stroke-linecap', 'round');
      pulse.setAttribute('filter', 'url(#kc-glow-acid)');
      pulse.setAttribute('class', 'kc-link-shimmer');
      linkShimmerLayer.appendChild(pulse);
      setTimeout(() => {
        if (pulse.parentNode) pulse.parentNode.removeChild(pulse);
      }, 740);
    }

    function triggerScoreShimmer() {
      if (!scorePctEl || prefersReducedMotion()) return;
      scorePctEl.classList.remove('kc-score-shimmer');
      void scorePctEl.offsetWidth;
      scorePctEl.classList.add('kc-score-shimmer');
    }

    function updateTabIndicator() {
      if (!tabsWrap || !tabIndicator) return;
      const activeBtn = tabsWrap.querySelector(`[data-kc-scenario="${activeScenarioId}"]`);
      if (!activeBtn) return;
      const wrapRect = tabsWrap.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      if (!wrapRect.width || !btnRect.width) return;
      const left = btnRect.left - wrapRect.left;
      const isContained = scenarioState[activeScenarioId] === 'contained';
      tabIndicator.style.width = `${btnRect.width.toFixed(1)}px`;
      tabIndicator.style.transform = `translate3d(${left.toFixed(1)}px, 0, 0)`;
      tabIndicator.style.backgroundColor = isContained ? '#C8F560' : '#C83226';
    }

    function appendLog(kind, tag, msg) {
      const ts = timestampNow();
      logHistory.push(`[${ts}] [${tag}] ${msg}`);
      const row = document.createElement('div');
      const color = kind === 'red'
        ? 'text-signal'
        : kind === 'blue'
          ? 'text-phosphor'
          : kind === 'warn'
            ? 'text-brass'
            : 'text-mineral';
      row.innerHTML = `<span class="text-paper/35">[${esc(ts)}]</span> <span class="${color} font-medium">[${esc(tag)}]</span> <span class="text-paper/85">${esc(msg)}</span>`;
      telemetryLog.appendChild(row);
      telemetryLog.scrollTop = telemetryLog.scrollHeight;
    }

    function getLinkElement(a, b) {
      return (
        mount.querySelector(`#kc-link-${a}-${b}`) ||
        mount.querySelector(`#kc-link-${b}-${a}`)
      );
    }

    function resetTopologyVisuals() {
      NODES.forEach((n) => {
        const box = mount.querySelector(`#kc-box-${n.id}`);
        const halo = mount.querySelector(`#kc-halo-${n.id}`);
        const dot = mount.querySelector(`#kc-dot-${n.id}`);
        const st = mount.querySelector(`#kc-state-${n.id}`);
        if (box) {
          box.setAttribute('stroke', 'rgba(245,240,230,0.24)');
          box.setAttribute('fill', '#171316');
          box.removeAttribute('filter');
        }
        if (halo) halo.setAttribute('stroke', 'transparent');
        if (dot) dot.setAttribute('fill', '#5E8A87');
        if (st) {
          st.setAttribute('fill', '#5E8A87');
          st.textContent = 'NOMINAL';
        }
      });

      mount.querySelectorAll('#kc-links line').forEach((line) => {
        line.setAttribute('stroke', 'rgba(245,240,230,0.22)');
        line.setAttribute('stroke-width', '1.5');
      });
    }

    function styleNode(nodeId, state, statusLabel, popAnimate) {
      const inner = mount.querySelector(`#kc-inner-${nodeId}`);
      const box = mount.querySelector(`#kc-box-${nodeId}`);
      const halo = mount.querySelector(`#kc-halo-${nodeId}`);
      const dot = mount.querySelector(`#kc-dot-${nodeId}`);
      const st = mount.querySelector(`#kc-state-${nodeId}`);
      if (!box) return;

      if (state === 'red') {
        box.setAttribute('stroke', '#C83226');
        box.setAttribute('fill', '#241214');
        box.setAttribute('filter', 'url(#kc-glow-red)');
        if (halo) halo.setAttribute('stroke', 'rgba(200,50,38,0.42)');
        if (dot) dot.setAttribute('fill', '#C83226');
        if (st) {
          st.setAttribute('fill', '#C83226');
          st.textContent = statusLabel || 'BREACHED';
        }
      } else if (state === 'blue') {
        box.setAttribute('stroke', '#C8F560');
        box.setAttribute('fill', '#111C16');
        box.setAttribute('filter', 'url(#kc-glow-acid)');
        if (halo) halo.setAttribute('stroke', 'rgba(200,245,96,0.35)');
        if (dot) dot.setAttribute('fill', '#C8F560');
        if (st) {
          st.setAttribute('fill', '#C8F560');
          st.textContent = statusLabel || 'CONTAINED ✓';
        }
        if (popAnimate && inner && !prefersReducedMotion()) {
          inner.classList.remove('kc-node-pop');
          void inner.getBoundingClientRect();
          inner.classList.add('kc-node-pop');
        }
      }
    }

    function ensureAnimLoop() {
      if (!animFrameId && !prefersReducedMotion()) {
        animFrameId = requestAnimationFrame(tickPackets);
      }
    }

    function spawnNodePulse(nodeId, color) {
      const node = NODE_MAP[nodeId];
      if (!node || prefersReducedMotion()) return;
      activeRings.push({
        x: node.x,
        y: node.y,
        r: 42,
        maxR: 92,
        opacity: 0.75,
        color: color || '#5E8A87',
      });
      ensureAnimLoop();
    }

    function spawnPacketBurst(pathIds, color, opts) {
      const o = opts || {};
      const countPerHop = o.ambient ? 1 : 3;
      const baseSpeed = o.ambient ? 0.013 : 0.024;
      for (let i = 0; i < pathIds.length - 1; i++) {
        const fromNode = NODE_MAP[pathIds[i]];
        const toNode = NODE_MAP[pathIds[i + 1]];
        if (!fromNode || !toNode) continue;
        for (let k = 0; k < countPerHop; k++) {
          activePackets.push({
            x1: fromNode.x,
            y1: fromNode.y,
            x2: toNode.x,
            y2: toNode.y,
            progress: -(i * (o.ambient ? 0.85 : 0.42) + k * 0.2),
            speed: baseSpeed + k * 0.003,
            color,
            ambient: Boolean(o.ambient),
          });
        }
      }
      ensureAnimLoop();
    }

    function tickPackets() {
      const nextPackets = [];
      let packetMarkup = '';
      for (let i = 0; i < activePackets.length; i++) {
        const p = activePackets[i];
        p.progress += p.speed;
        if (p.progress < 1.08) {
          nextPackets.push(p);
          if (p.progress >= 0 && p.progress <= 1) {
            const u = p.progress;
            const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
            const vel = Math.sin(u * Math.PI);
            const x = p.x1 + (p.x2 - p.x1) * eased;
            const y = p.y1 + (p.y2 - p.y1) * eased;
            const dir = p.x2 >= p.x1 ? 1 : -1;
            const tailLen = (p.ambient ? 10 : 18) * (0.45 + vel * 0.75);
            const tailX = x - dir * tailLen;
            const alpha = (p.ambient ? 0.45 : 0.96) * (0.35 + vel * 0.65);
            const coreR = (p.ambient ? 2.4 : 4.1) * (0.82 + vel * 0.28);
            packetMarkup += `<line x1="${tailX.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${p.color}" stroke-width="${p.ambient ? 1.2 : 2.1}" stroke-linecap="round" opacity="${(alpha * 0.65).toFixed(2)}" />`;
            packetMarkup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${coreR.toFixed(1)}" fill="${p.color}" opacity="${alpha.toFixed(2)}" />`;
            if (!p.ambient) {
              packetMarkup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9.5" fill="${p.color}" opacity="${(0.22 * vel).toFixed(2)}" />`;
            }
          }
        }
      }
      activePackets = nextPackets;
      if (packetLayer) packetLayer.innerHTML = packetMarkup;

      const nextRings = [];
      let ringMarkup = '';
      for (let i = 0; i < activeRings.length; i++) {
        const rg = activeRings[i];
        rg.r += 1.85;
        rg.opacity *= 0.93;
        if (rg.r < rg.maxR && rg.opacity > 0.03) {
          nextRings.push(rg);
          ringMarkup += `<rect x="${(rg.x - rg.r).toFixed(1)}" y="${(rg.y - rg.r * 0.68).toFixed(1)}" width="${(rg.r * 2).toFixed(1)}" height="${(rg.r * 1.36).toFixed(1)}" rx="2" fill="none" stroke="${rg.color}" stroke-width="1.2" opacity="${rg.opacity.toFixed(2)}" />`;
        }
      }
      activeRings = nextRings;
      if (ringLayer) ringLayer.innerHTML = ringMarkup;

      if (activePackets.length > 0 || activeRings.length > 0) {
        animFrameId = requestAnimationFrame(tickPackets);
      } else {
        animFrameId = null;
      }
    }

    function updateContainmentUI() {
      const sc = getScenario();
      const st = scenarioState[sc.id];
      const containedCount = Object.values(scenarioState).filter((v) => v === 'contained').length;
      const pct = st === 'contained' ? 100 : (st === 'attacking' ? 0 : Math.round((containedCount / SCENARIOS.length) * 100));

      if (cancelPctAnim) cancelPctAnim();
      cancelPctAnim = animateNumber(displayedPct, pct, 360, (v) => {
        displayedPct = v;
        scorePctEl.textContent = `${Math.round(v)}%`;
      });
      scorePctEl.className = pct === 100
        ? 'font-serif italic text-6xl sm:text-7xl leading-none text-phosphor'
        : st === 'attacking'
          ? 'font-serif italic text-6xl sm:text-7xl leading-none text-signal'
          : 'font-serif italic text-6xl sm:text-7xl leading-none text-paper';
      scoreBarEl.style.width = `${pct}%`;
      scoreBarEl.className = `h-full transition-all duration-500 ease-expo-out ${st === 'attacking' ? 'bg-signal' : 'bg-phosphor'}`;
      masteryEl.textContent = containedCount === SCENARIOS.length
        ? '04 / 04 ALL NEUTRALIZED ✓'
        : `0${containedCount} / 04 NEUTRALIZED`;

      SCENARIOS.forEach((item) => {
        const btn = mount.querySelector(`[data-kc-scenario="${item.id}"]`);
        const num = mount.querySelector(`[data-kc-num="${item.id}"]`);
        const badge = mount.querySelector(`[data-kc-badge="${item.id}"]`);
        const sState = scenarioState[item.id];
        const isActive = item.id === activeScenarioId;

        if (badge) {
          if (sState === 'contained') {
            badge.textContent = 'CONTAINED ✓';
            badge.className = 'font-mono text-[9px] uppercase tracking-[0.16em] text-phosphor';
          } else if (sState === 'attacking') {
            badge.textContent = 'BREACH';
            badge.className = 'font-mono text-[9px] uppercase tracking-[0.16em] text-signal';
          } else {
            badge.textContent = 'STANDBY';
            badge.className = 'font-mono text-[9px] uppercase tracking-[0.16em] text-paper/40';
          }
        }

        if (num) {
          num.className = `font-serif italic text-xl mr-2 ${sState === 'contained' ? 'text-phosphor' : isActive ? 'text-signal' : 'text-paper/40'}`;
        }

        if (btn) {
          btn.className = isActive
            ? `kc-scenario-btn min-h-[44px] text-left py-3.5 sm:py-4 pr-3 sm:pr-5 border-b-2 lg:border-b-0 transition-colors ${sState === 'contained' ? 'border-phosphor text-paper' : 'border-signal text-paper'}`
            : 'kc-scenario-btn min-h-[44px] text-left py-3.5 sm:py-4 pr-3 sm:pr-5 border-b-2 lg:border-b-0 border-transparent text-paper/50 hover:text-paper transition-colors';
        }
      });

      requestAnimationFrame(updateTabIndicator);

      DEFENSES.forEach((d) => {
        const btn = mount.querySelector(`[data-kc-defense="${d.id}"]`);
        const tag = mount.querySelector(`[data-kc-def-tag="${d.id}"]`);
        if (!btn) return;
        const isMatch = d.id === sc.defenseId;
        const isAlreadyDone = scenarioState[d.scenarioId] === 'contained';

        if (isAlreadyDone) {
          btn.className = 'kc-defense-btn w-full text-left px-4 py-3.5 bg-phosphor/[0.06] border-l-2 border-phosphor transition-colors space-y-1';
          if (tag) {
            tag.textContent = 'DEPLOYED ✓';
            tag.className = 'text-[10px] uppercase tracking-[0.14em] text-phosphor font-medium';
          }
        } else if (isMatch && (currentMode === 'blue' || st === 'attacking')) {
          btn.className = 'kc-defense-btn w-full text-left px-4 py-3.5 bg-paper/[0.05] border-l-2 border-phosphor hover:bg-phosphor/[0.08] transition-colors space-y-1';
          if (tag) {
            tag.textContent = 'RECOMMENDED';
            tag.className = 'text-[10px] uppercase tracking-[0.14em] text-phosphor font-medium';
          }
        } else {
          btn.className = 'kc-defense-btn w-full text-left px-4 py-3.5 hover:bg-paper/[0.03] transition-colors border-l-2 border-transparent space-y-1';
          if (tag) {
            tag.textContent = d.mitre;
            tag.className = 'text-[10px] uppercase tracking-[0.14em] text-paper/45';
          }
        }
      });

      activePillEl.innerHTML = `Active: <strong class="font-mono ${st === 'contained' ? 'text-phosphor' : 'text-signal'}">${esc(sc.name)} (${esc(sc.mitre)})</strong>`;
      briefEl.innerHTML = `
        <span><strong class="font-mono ${st === 'contained' ? 'text-phosphor' : 'text-signal'}">${esc(sc.mitre)}:</strong> ${esc(sc.summary)}</span>
        <span class="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">${esc(sc.cvLink)}</span>
      `;
      defenseHintEl.textContent = st === 'attacking'
        ? `DEPLOY: ${sc.defenseName.toUpperCase()}`
        : st === 'contained'
          ? 'NEUTRALIZED ✓'
          : 'PICK TAILORED DEFENCE';

      feedDot.className = st === 'attacking'
        ? 'w-1.5 h-1.5 rounded-full bg-signal animate-pulse'
        : st === 'contained'
          ? 'w-1.5 h-1.5 rounded-full bg-phosphor'
          : 'w-1.5 h-1.5 rounded-full bg-mineral';

      if (inspectedNodeId) renderNodeInspector(inspectedNodeId);
    }

    function setMode(mode) {
      currentMode = mode === 'blue' ? 'blue' : 'red';
      if (currentMode === 'red') {
        modeRedBtn.className = 'min-h-[40px] inline-flex items-center pb-1 border-b-2 border-signal text-paper font-medium tracking-wide transition-colors';
        modeBlueBtn.className = 'min-h-[40px] inline-flex items-center pb-1 border-b-2 border-transparent text-paper/55 hover:text-phosphor tracking-wide transition-colors';
      } else {
        modeRedBtn.className = 'min-h-[40px] inline-flex items-center pb-1 border-b-2 border-transparent text-paper/55 hover:text-signal tracking-wide transition-colors';
        modeBlueBtn.className = 'min-h-[40px] inline-flex items-center pb-1 border-b-2 border-phosphor text-phosphor font-medium tracking-wide transition-colors';
      }
      updateContainmentUI();
    }

    function applyScenarioVisualState() {
      const sc = getScenario();
      const st = scenarioState[sc.id];
      resetTopologyVisuals();

      if (st === 'attacking') {
        for (let i = 0; i < sc.attackPath.length - 1; i++) {
          const ln = getLinkElement(sc.attackPath[i], sc.attackPath[i + 1]);
          if (ln) {
            ln.setAttribute('stroke', '#C83226');
            ln.setAttribute('stroke-width', '2.5');
          }
        }
        sc.attackPath.forEach((nId) => styleNode(nId, 'red', sc.nodeStatusRed[nId]));
      } else if (st === 'contained') {
        for (let i = 0; i < sc.attackPath.length - 1; i++) {
          const ln = getLinkElement(sc.attackPath[i], sc.attackPath[i + 1]);
          if (ln) {
            ln.setAttribute('stroke', '#C8F560');
            ln.setAttribute('stroke-width', '2.5');
          }
        }
        sc.attackPath.forEach((nId) => styleNode(nId, 'blue', sc.nodeStatusBlue[nId]));
      }
    }

    function launchAttack() {
      clearPendingTimers();
      setMode('red');
      const sc = getScenario();
      scenarioState[sc.id] = 'attacking';
      resetTopologyVisuals();
      updateContainmentUI();

      playSfx(['D4', 'A4']);
      appendLog('red', `RED // ${sc.mitre}`, `Launching ${sc.name} across ${sc.attackPath.map((id) => NODE_MAP[id].label).join(' → ')}.`);
      spawnPacketBurst(sc.attackPath, '#C83226');

      sc.attackPath.forEach((nodeId, idx) => {
        const t = setTimeout(() => {
          if (scenarioState[sc.id] !== 'attacking' || activeScenarioId !== sc.id) return;
          if (idx > 0) {
            const ln = getLinkElement(sc.attackPath[idx - 1], nodeId);
            if (ln) {
              ln.setAttribute('stroke', '#C83226');
              ln.setAttribute('stroke-width', '2.5');
            }
          }
          styleNode(nodeId, 'red', sc.nodeStatusRed[nodeId]);
          spawnNodePulse(nodeId, '#C83226');
          playSfx('D4');
        }, idx * 240);
        pendingTimers.push(t);
      });

      sc.redLogs.forEach((entry, idx) => {
        const t = setTimeout(() => {
          if (scenarioState[sc.id] !== 'attacking') return;
          appendLog('red', entry.tag, entry.msg);
        }, (idx + 1) * 320);
        pendingTimers.push(t);
      });

      custodySealEl.textContent = `INCIDENT OPEN: ${sc.mitre} · AWAITING BLUE TEAM`;
    }

    async function deployCountermeasure(defenseId) {
      if (drill.active && drill.waveResolved) return;
      setMode('blue');
      const sc = getScenario();

      if (defenseId !== sc.defenseId) {
        const clicked = DEFENSES.find((d) => d.id === defenseId);
        playSfx('C4');
        appendLog(
          'warn',
          'BLUE // MISMATCH',
          `"${clicked ? clicked.name : defenseId}" does not mitigate ${sc.name} (${sc.mitre}). Deploy "${sc.defenseName}" instead.`
        );
        toast(`Try "${sc.defenseName}" for ${sc.name}`);
        return;
      }

      const myRunId = drill.runId;
      clearPendingTimers();
      scenarioState[sc.id] = 'contained';
      const reversePath = sc.attackPath.slice().reverse();
      spawnPacketBurst(reversePath, '#C8F560');

      reversePath.forEach((nodeId, idx) => {
        const t = setTimeout(() => {
          if (activeScenarioId !== sc.id || scenarioState[sc.id] !== 'contained') return;
          if (idx > 0) {
            const ln = getLinkElement(reversePath[idx - 1], nodeId);
            if (ln) {
              ln.setAttribute('stroke', '#C8F560');
              ln.setAttribute('stroke-width', '2.5');
            }
            spawnLinkShimmer(reversePath[idx - 1], nodeId);
          }
          styleNode(nodeId, 'blue', sc.nodeStatusBlue[nodeId], true);
          spawnNodePulse(nodeId, '#C8F560');
        }, idx * 160);
        pendingTimers.push(t);
      });

      sc.blueLogs.forEach((entry, idx) => {
        const t = setTimeout(() => {
          if (scenarioState[sc.id] !== 'contained') return;
          appendLog('blue', entry.tag, entry.msg);
        }, (idx + 1) * 220);
        pendingTimers.push(t);
      });

      updateContainmentUI();
      triggerScoreShimmer();
      playSfx(['C5', 'E5', 'G5', 'C6']);
      reportClue('killchain', 'Contained Kill-Chain Attack');

      if (drill.active) {
        drill.waveResolved = true;
        const elapsedMs = Math.max(50, Math.round(performance.now() - drill.waveStartTs));
        stopDrillTimersOnly();
        drill.results.push({ scenarioId: sc.id, contained: true, timeMs: elapsedMs });
        if (drillStatusEl) {
          drillStatusEl.innerHTML = `<span class="text-phosphor font-medium">WAVE ${drill.waveIdx + 1} CONTAINED IN ${elapsedMs.toLocaleString()} ms ✓</span> — Loading next incident...`;
        }
        if (drillClockEl) drillClockEl.textContent = `${elapsedMs.toLocaleString()} ms`;
        if (drillTimerBarEl) {
          drillTimerBarEl.style.width = '100%';
          drillTimerBarEl.className = 'h-full bg-phosphor transition-[width] duration-200';
        }
        appendLog('blue', `DRILL // WAVE ${drill.waveIdx + 1}`, `${sc.name} neutralized in ${elapsedMs.toLocaleString()} ms before EVIDENCE VAULT impact.`);
        toast(`Wave ${drill.waveIdx + 1}/4 contained in ${elapsedMs.toLocaleString()} ms!`);
        const nextWaveTimer = setTimeout(() => {
          if (!drill.active || drill.runId !== myRunId) return;
          if (drill.waveIdx + 1 < SCENARIOS.length) {
            startDrillWave(drill.waveIdx + 1);
          } else {
            finishDrill(myRunId);
          }
        }, 1050);
        pendingTimers.push(nextWaveTimer);
      } else {
        toast(`Contained ${sc.name} via ${sc.defenseName} — 100%`);
      }

      const seal = await sha256Bytes(`${sc.id}|${sc.defenseId}|CONTAINED`);
      if (drill.runId !== myRunId || scenarioState[sc.id] !== 'contained') return;
      scrambleText(custodySealEl, `SEALED · SHA-256: ${seal.slice(0, 20)}...`, 460);
      appendLog('info', 'CUSTODY', `Containment report sealed for ${sc.name} (SHA-256 ${seal.slice(0, 16)}…).`);
    }

    function stopDrillTimersOnly() {
      if (drill.rafId) {
        cancelAnimationFrame(drill.rafId);
        drill.rafId = null;
      }
      if (drill.sparkInterval) {
        clearInterval(drill.sparkInterval);
        drill.sparkInterval = null;
      }
    }

    function clearAllDrillTimers() {
      stopDrillTimersOnly();
      clearPendingTimers();
    }

    function stopBreachDrill(hideHud) {
      drill.runId++;
      clearAllDrillTimers();
      drill.active = false;
      drill.waveIdx = -1;
      drill.waveResolved = false;
      if (drillBtn) {
        drillBtn.textContent = '▶ Run Live Breach Drill';
        drillBtn.className = 'min-h-[40px] px-3.5 py-2 border border-phosphor/70 text-phosphor hover:bg-phosphor hover:text-ink font-mono text-[11px] uppercase tracking-[0.14em] font-medium transition-colors';
      }
      if (hideHud && drillHud) {
        drillHud.classList.add('hidden');
      }
    }

    async function finishDrill(expectedRunId) {
      if (typeof expectedRunId === 'number' && drill.runId !== expectedRunId) return;
      const myRunId = drill.runId;
      clearAllDrillTimers();
      drill.active = false;
      drill.waveResolved = true;
      if (drillBtn) {
        drillBtn.textContent = '▶ Run Live Breach Drill';
        drillBtn.className = 'min-h-[40px] px-3.5 py-2 border border-phosphor/70 text-phosphor hover:bg-phosphor hover:text-ink font-mono text-[11px] uppercase tracking-[0.14em] font-medium transition-colors';
      }

      const cfg = DRILL_DIFFICULTIES[drillDifficulty] || DRILL_DIFFICULTIES.standard;
      const containedList = drill.results.filter((r) => r.contained);
      const containedCount = containedList.length;
      const mttc = containedCount > 0
        ? Math.round(containedList.reduce((acc, r) => acc + r.timeMs, 0) / containedCount)
        : cfg.limitMs;
      const grade = containedCount === 4 && mttc <= cfg.sGradeMs
        ? 'S'
        : containedCount >= 3
          ? 'A'
          : 'B';

      savePersonalBest(grade, mttc, drillDifficulty);
      renderPersonalBestUI();

      if (drillHud) {
        drillHud.classList.remove('hidden');
        drillHud.className = 'border-l-2 border-phosphor bg-[#120E10] px-5 py-3.5 font-mono text-xs space-y-2';
      }
      if (drillWaveEl) {
        drillWaveEl.textContent = 'DRILL COMPLETE';
        drillWaveEl.className = 'text-phosphor font-semibold uppercase tracking-[0.18em]';
      }
      if (drillStatusEl) {
        drillStatusEl.textContent = `${containedCount}/4 waves contained · Mean Time to Contain (MTTC): ${mttc.toLocaleString()} ms`;
      }
      if (drillClockEl) drillClockEl.textContent = `MTTC ${mttc.toLocaleString()} ms`;
      if (drillGradeEl) {
        drillGradeEl.textContent = `GRADE ${grade}`;
        drillGradeEl.className = `font-serif italic text-2xl leading-none ${grade === 'S' ? 'text-phosphor' : grade === 'A' ? 'text-mineral' : 'text-brass'}`;
        drillGradeEl.classList.remove('hidden');
      }
      if (drillTimerBarEl) {
        drillTimerBarEl.style.width = `${Math.round((containedCount / 4) * 100)}%`;
        drillTimerBarEl.className = 'h-full bg-phosphor transition-[width] duration-500';
      }

      playSfx(['C5', 'E5', 'G5', 'C6']);
      appendLog('blue', `DRILL // GRADE ${grade}`, `4-Wave Incident Drill complete: ${containedCount}/4 contained, MTTC ${mttc.toLocaleString()} ms.`);
      toast(`Breach Drill Complete — Grade ${grade} (MTTC ${mttc.toLocaleString()} ms)`);
      const drillDigest = await sha256Bytes(`DRILL|${grade}|${containedCount}|${mttc}`);
      if (drill.runId !== myRunId) return;
      scrambleText(custodySealEl, `DRILL GRADE ${grade} · SHA-256: ${drillDigest.slice(0, 18)}...`, 480);
    }

    function startDrillWave(idx) {
      const myRunId = drill.runId;
      clearAllDrillTimers();
      drill.waveIdx = idx;
      drill.waveStartTs = performance.now();
      drill.waveResolved = false;

      const sc = SCENARIOS[idx];
      if (!sc) {
        finishDrill(myRunId);
        return;
      }
      activeScenarioId = sc.id;
      scenarioState[sc.id] = 'attacking';
      setMode('blue');
      resetTopologyVisuals();
      updateContainmentUI();

      if (drillHud) {
        drillHud.classList.remove('hidden');
        drillHud.className = 'border-l-2 border-signal bg-[#120E10] px-5 py-3.5 font-mono text-xs space-y-2.5';
      }
      if (drillWaveEl) {
        drillWaveEl.textContent = `WAVE ${idx + 1} / 4 · ${sc.mitre}`;
        drillWaveEl.className = 'text-signal font-semibold uppercase tracking-[0.18em]';
      }
      if (drillStatusEl) {
        drillStatusEl.innerHTML = `Incoming <strong class="text-paper">${esc(sc.name)}</strong> — click the right Blue Team countermeasure below before vault breach!`;
      }
      if (drillGradeEl) drillGradeEl.classList.add('hidden');
      if (drillTimerBarEl) {
        drillTimerBarEl.style.width = '100%';
        drillTimerBarEl.className = 'h-full bg-signal transition-[width] duration-75';
      }

      const cfg = DRILL_DIFFICULTIES[drillDifficulty] || DRILL_DIFFICULTIES.standard;
      const waveLimitMs = cfg.limitMs;
      playSfx(['D4', 'A4']);
      appendLog('red', `DRILL // WAVE ${idx + 1}`, `${sc.name} (${sc.mitre}) launched [${cfg.label}]! Contain before ${(waveLimitMs / 1000).toFixed(1)}s vault breach.`);
      spawnPacketBurst(sc.attackPath, '#C83226');

      // Stage node compromise progressively across the wave window
      const stepDelay = Math.floor((waveLimitMs * 0.72) / Math.max(1, sc.attackPath.length));
      sc.attackPath.forEach((nodeId, stepIdx) => {
        const t = setTimeout(() => {
          if (!drill.active || drill.runId !== myRunId || drill.waveIdx !== idx || drill.waveResolved || scenarioState[sc.id] !== 'attacking') return;
          if (stepIdx > 0) {
            const ln = getLinkElement(sc.attackPath[stepIdx - 1], nodeId);
            if (ln) {
              ln.setAttribute('stroke', '#C83226');
              ln.setAttribute('stroke-width', '2.5');
            }
          }
          styleNode(nodeId, 'red', sc.nodeStatusRed[nodeId]);
          spawnNodePulse(nodeId, '#C83226');
          if (sc.redLogs[stepIdx]) {
            appendLog('red', sc.redLogs[stepIdx].tag, sc.redLogs[stepIdx].msg);
          }
          playSfx('D4');
        }, stepIdx * stepDelay);
        pendingTimers.push(t);
      });

      drill.sparkInterval = setInterval(() => {
        if (!drill.active || drill.runId !== myRunId || drill.waveResolved || scenarioState[sc.id] !== 'attacking') return;
        spawnPacketBurst(sc.attackPath, '#C83226');
      }, cfg.sparkMs);

      function tickDrillClock() {
        if (!drill.active || drill.runId !== myRunId || drill.waveIdx !== idx || drill.waveResolved) return;
        const elapsed = Math.round(performance.now() - drill.waveStartTs);
        const remainPct = Math.max(0, 100 - (elapsed / waveLimitMs) * 100);
        if (drillClockEl) drillClockEl.textContent = `${elapsed.toLocaleString()} ms`;
        if (drillTimerBarEl) drillTimerBarEl.style.width = `${remainPct.toFixed(1)}%`;

        if (elapsed >= waveLimitMs) {
          drill.waveResolved = true;
          stopDrillTimersOnly();
          drill.results.push({ scenarioId: sc.id, contained: false, timeMs: waveLimitMs });
          appendLog('warn', `DRILL // WAVE ${idx + 1}`, `Timeout! ${sc.name} reached EVIDENCE VAULT (${waveLimitMs} ms). Advancing...`);
          playSfx('C4');
          const nextT = setTimeout(() => {
            if (!drill.active || drill.runId !== myRunId) return;
            if (idx + 1 < SCENARIOS.length) startDrillWave(idx + 1);
            else finishDrill(myRunId);
          }, 900);
          pendingTimers.push(nextT);
          return;
        }
        drill.rafId = requestAnimationFrame(tickDrillClock);
      }
      drill.rafId = requestAnimationFrame(tickDrillClock);
    }

    function startBreachDrill() {
      const now = performance.now();
      if (now - drill.lastToggleTs < 180) return;
      drill.lastToggleTs = now;
      if (drill.active) {
        stopBreachDrill(true);
        appendLog('info', 'DRILL', 'Live Breach Drill stopped by analyst.');
        playSfx('D5');
        return;
      }
      clearAllDrillTimers();
      drill.runId++;
      Object.keys(scenarioState).forEach((k) => { scenarioState[k] = 'idle'; });
      drill.active = true;
      drill.waveResolved = false;
      drill.results = [];
      if (drillBtn) {
        drillBtn.textContent = '■ Stop Breach Drill';
        drillBtn.className = 'min-h-[40px] px-3.5 py-2 border border-signal text-signal hover:bg-signal hover:text-paper font-mono text-[11px] uppercase tracking-[0.14em] font-medium transition-colors';
      }
      startDrillWave(0);
    }

    if (drillBtn) {
      drillBtn.addEventListener('click', startBreachDrill);
    }

    mount.querySelectorAll('.kc-scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (drill.active) stopBreachDrill(true);
        clearPendingTimers();
        activeScenarioId = btn.getAttribute('data-kc-scenario');
        applyScenarioVisualState();
        updateContainmentUI();
        playSfx('F5');
        const sc = getScenario();
        appendLog('info', 'SCENARIO', `Loaded ${sc.name} (${sc.mitre}) — ${sc.tactic}.`);
      });
    });

    modeRedBtn.addEventListener('click', () => {
      if (drill.active) stopBreachDrill(true);
      launchAttack();
    });

    modeBlueBtn.addEventListener('click', () => {
      setMode('blue');
      playSfx('G5');
      const sc = getScenario();
      appendLog('info', 'BLUE TEAM', `Defensive console armed. Select "${sc.defenseName}" to neutralize ${sc.name}.`);
    });

    launchBtn.addEventListener('click', () => {
      if (drill.active) stopBreachDrill(true);
      launchAttack();
    });

    mount.querySelectorAll('.kc-defense-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        deployCountermeasure(btn.getAttribute('data-kc-defense'));
      });
    });

    if (diffStandardBtn) {
      diffStandardBtn.addEventListener('click', () => {
        if (drill.active) stopBreachDrill(true);
        setDrillDifficulty('standard');
        playSfx('E5');
        appendLog('info', 'DRILL', 'Difficulty set to Standard (12.0s / wave).');
      });
    }
    if (diffRapidBtn) {
      diffRapidBtn.addEventListener('click', () => {
        if (drill.active) stopBreachDrill(true);
        setDrillDifficulty('rapid');
        playSfx('G5');
        appendLog('warn', 'DRILL', 'Difficulty set to Rapid (6.5s / wave — accelerated breach propagation).');
      });
    }

    mount.querySelectorAll('[data-kc-node]').forEach((nodeEl) => {
      nodeEl.addEventListener('click', () => {
        const nId = nodeEl.getAttribute('data-kc-node');
        const node = NODE_MAP[nId];
        if (!node) return;
        const sc = getScenario();
        const st = scenarioState[sc.id];
        const posture = st === 'attacking' && sc.nodeStatusRed[nId]
          ? `COMPROMISED (${sc.nodeStatusRed[nId]})`
          : st === 'contained' && sc.nodeStatusBlue[nId]
            ? `CONTAINED (${sc.nodeStatusBlue[nId]})`
            : 'NOMINAL';
        renderNodeInspector(nId);
        spawnNodePulse(nId, st === 'attacking' ? '#C83226' : st === 'contained' ? '#C8F560' : '#5E8A87');
        appendLog('info', `NODE // ${node.label}`, `${node.sub} (${node.ip}) — Status: ${posture}.`);
        playSfx('A5');
      });
    });

    if (exportLogBtn) {
      exportLogBtn.addEventListener('click', () => {
        const containedCount = Object.values(scenarioState).filter((v) => v === 'contained').length;
        const best = loadPersonalBest();
        const lines = [
          '====================================================================',
          'BENJAMIN.CHRISTY — KILL-CHAIN INCIDENT AFTER-ACTION REPORT (MITRE ATT&CK)',
          '====================================================================',
          `Generated (UTC)   : ${new Date().toISOString()}`,
          `Scenarios Neutral : ${containedCount} / ${SCENARIOS.length}`,
          `Drill Difficulty  : ${(DRILL_DIFFICULTIES[drillDifficulty] || DRILL_DIFFICULTIES.standard).label}`,
          `Personal Best     : ${best ? `Grade ${best.grade} (${Math.round(best.mttc)} ms MTTC)` : 'None recorded'}`,
          `Custody Seal      : ${custodySealEl ? custodySealEl.textContent : 'STANDBY'}`,
          '',
          '--- SCENARIO STATUS ---',
          ...SCENARIOS.map((s) => `  [${s.mitre.padEnd(13)}] ${s.name.padEnd(25)} :: ${(scenarioState[s.id] || 'idle').toUpperCase()}`),
          '',
          '--- CHRONOLOGICAL TELEMETRY LOG ---',
          ...(logHistory.length ? logHistory : [`[${timestampNow()}] [SOC] No events recorded yet.`]),
          '',
          'End of report — generated 100% client-side at https://gamemaster007.github.io/',
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `benjamin_killchain_aar_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        playSfx(['C5', 'G5']);
        toast('Exported MITRE ATT&CK After-Action Report (.txt)');
      });
    }

    clearLogBtn.addEventListener('click', () => {
      logHistory.length = 0;
      telemetryLog.innerHTML = `<div class="text-paper/50">[${esc(timestampNow())}] [SOC] Telemetry log cleared.</div>`;
    });

    resetBtn.addEventListener('click', () => {
      stopBreachDrill(true);
      activePackets = [];
      activeRings = [];
      if (packetLayer) packetLayer.innerHTML = '';
      if (ringLayer) ringLayer.innerHTML = '';
      if (linkShimmerLayer) linkShimmerLayer.innerHTML = '';
      Object.keys(scenarioState).forEach((k) => { scenarioState[k] = 'idle'; });
      resetTopologyVisuals();
      renderNodeInspector(null);
      setMode('red');
      custodySealEl.textContent = 'CHAIN OF CUSTODY: STANDBY';
      appendLog('info', 'SOC', 'Signal table reset — all 4 kill-chain scenarios restored to standby.');
      playSfx('D5');
    });

    // Subtle living heartbeat telemetry when Room 05 is visible and idle
    const kcSection = document.getElementById('scene-killchain') || mount;
    if ('IntersectionObserver' in window && !prefersReducedMotion()) {
      const obs = new IntersectionObserver((entries) => {
        sceneVisible = Boolean(entries[0] && entries[0].isIntersecting);
        if (sceneVisible && !ambientTimer) {
          ambientTimer = setInterval(() => {
            if (!sceneVisible || drill.active || activePackets.length > 0) return;
            const sc = getScenario();
            const st = scenarioState[sc.id];
            const color = st === 'contained' ? '#C8F560' : st === 'attacking' ? '#C83226' : '#5E8A87';
            spawnPacketBurst(['internet', 'fw', 'api', 'app', 'vault'], color, { ambient: true });
          }, 3200);
        } else if (!sceneVisible && ambientTimer) {
          clearInterval(ambientTimer);
          ambientTimer = null;
        }
      }, { threshold: 0.2 });
      obs.observe(kcSection);
    }

    window.addEventListener('resize', updateTabIndicator, { passive: true });
    if ('ResizeObserver' in window && tabsWrap) {
      const tabRo = new ResizeObserver(updateTabIndicator);
      tabRo.observe(tabsWrap);
    }

    renderPersonalBestUI();
    setDrillDifficulty('standard');
    updateContainmentUI();
    requestAnimationFrame(updateTabIndicator);
  }

  /* ========================================================================= */
  /* LAB 3: FORENSIC SHELL POWER COMMANDS (entropy, hex, ctf, vault, fox, ...) */
  /* ========================================================================= */
  function registerShellPowerCommands() {
    const reg = api().registerShellCommand;
    if (typeof reg !== 'function') return;

    // Progressively align Forensic Shell welcome banner & sha256 chip with London Archival Atelier
    try {
      const shellOut = document.getElementById('shell-output');
      const welcomeP = shellOut && shellOut.querySelector('p');
      if (welcomeP && /Interactive Recon Shell/i.test(welcomeP.textContent || '')) {
        welcomeP.textContent = 'benjamin.christy — London Archival Atelier Recon Shell — Type "help", "vault", or select a command above.';
      }
      const shaChip = document.querySelector('#shell-chips button[data-cmd^="sha256 "]');
      if (shaChip) {
        shaChip.setAttribute('data-cmd', 'sha256 benjamin.christy');
      }
    } catch (_) {}

    // 1. entropy <text>
    reg('entropy', {
      usage: 'entropy <text>',
      description: 'Compute Shannon entropy of text',
      handler: (args, ctx) => {
        const text = String(args || '').trim();
        if (!text) {
          ctx.printLine(
            `<span class="text-brass">Usage:</span> entropy &lt;text&gt; <span class="text-paper/45">(e.g. entropy aK9#mP2$vL8@qR4!)</span>`
          );
          return;
        }
        const bytes = new TextEncoder().encode(text);
        const h = computeShannonEntropy(bytes);
        const v = entropyVerdict(h);
        const filled = Math.round((h / 8) * 16);
        const bar = '█'.repeat(filled) + '░'.repeat(Math.max(0, 16 - filled));
        const uniqueCount = new Set(bytes).size;
        ctx.printLine(
          `<span class="text-mineral">SHANNON ENTROPY</span> ("${esc(text.slice(0, 48))}${text.length > 48 ? '…' : ''}")<br/>` +
          `<span class="${v.textClass} font-medium">[${bar}] ${h.toFixed(4)} / 8.0000 bits/byte</span><br/>` +
          `<span class="text-paper/55">Bytes: ${bytes.length} · Unique symbols: ${uniqueCount} · Verdict:</span> <strong class="${v.textClass}">${esc(v.label)}</strong>`
        );
        playSfx('G5');
      },
    });

    // 2. hex <text>
    reg('hex', {
      usage: 'hex <text>',
      description: 'Formatted hex + ASCII dump',
      handler: (args, ctx) => {
        const text = String(args || '');
        if (!text.trim()) {
          ctx.printLine(
            `<span class="text-brass">Usage:</span> hex &lt;text&gt; <span class="text-paper/45">(e.g. hex benjamin.christy)</span>`
          );
          return;
        }
        const bytes = new TextEncoder().encode(text);
        const lines = [];
        for (let row = 0; row < bytes.length; row += 16) {
          const offset = row.toString(16).padStart(6, '0').toUpperCase();
          const hexParts = [];
          let ascii = '';
          for (let col = 0; col < 16; col++) {
            const idx = row + col;
            if (idx < bytes.length) {
              const b = bytes[idx];
              hexParts.push(b.toString(16).padStart(2, '0').toUpperCase());
              ascii += b >= 32 && b <= 126 ? String.fromCharCode(b) : '.';
            } else {
              hexParts.push('  ');
              ascii += ' ';
            }
          }
          const hexGrouped = `${hexParts.slice(0, 8).join(' ')}  ${hexParts.slice(8).join(' ')}`;
          lines.push(
            `<span class="text-mineral">${offset}</span>  <span class="text-phosphor">${esc(hexGrouped)}</span>  <span class="text-paper/75">|${esc(ascii)}|</span>`
          );
        }
        ctx.printLine(
          `<span class="text-paper/50">HEX + ASCII DUMP (${bytes.length} bytes):</span><pre class="mt-1 whitespace-pre overflow-x-auto text-[11px] leading-relaxed">${lines.join('\n')}</pre>`
        );
        playSfx('A5');
      },
    });

    // 3. ctf — 3-step interactive forensic mini-CTF
    const CTF_IOC_PLAIN = 'c2.gamemaster007.uk';
    const CTF_IOC_B64 = 'YzIuZ2FtZW1hc3RlcjAwNy51aw==';
    const CTF_FLAG = 'FLAG{CHAIN_OF_CUSTODY}';
    let ctfStep = 1;

    function printCtfPrompt(ctx) {
      if (ctfStep === 1) {
        ctx.printLine(
          `<div class="p-3 border-l-2 border-signal bg-paper/[0.03] space-y-1">` +
          `<div class="text-signal font-medium">[FORENSIC MINI-CTF // STEP 1 OF 3 — DECODE BASE64 IOC]</div>` +
          `<div>Recovered C2 beacon blob: <span class="text-brass font-medium select-all">${CTF_IOC_B64}</span></div>` +
          `<div class="text-paper/60">Decode the Base64 IOC and submit: <span class="text-phosphor">ctf &lt;decoded-domain&gt;</span> (or <span class="text-mineral">ctf hint</span>)</div>` +
          `</div>`
        );
      } else if (ctfStep === 2) {
        ctx.printLine(
          `<div class="p-3 border-l-2 border-signal bg-paper/[0.03] space-y-1">` +
          `<div class="text-signal font-medium">[FORENSIC MINI-CTF // STEP 2 OF 3 — MAGIC-BYTE IDENTIFICATION]</div>` +
          `<div>Carved dropped binary header at offset 0x04B2: <span class="text-brass font-medium">7F 45 4C 46</span></div>` +
          `<div class="text-paper/60">Identify the executable format (3-letter acronym) and submit: <span class="text-phosphor">ctf &lt;format&gt;</span></div>` +
          `</div>`
        );
      } else if (ctfStep === 3) {
        ctx.printLine(
          `<div class="p-3 border-l-2 border-phosphor bg-paper/[0.03] space-y-1">` +
          `<div class="text-phosphor font-medium">[FORENSIC MINI-CTF // STEP 3 OF 3 — SEAL FINAL FLAG]</div>` +
          `<div>Decrypted ELF custody trailer: <span class="text-phosphor font-medium select-all">${CTF_FLAG}</span></div>` +
          `<div class="text-paper/60">Submit the exact flag to seal custody: <span class="text-phosphor">ctf ${CTF_FLAG}</span></div>` +
          `</div>`
        );
      } else {
        ctx.printLine(
          `<span class="text-phosphor font-medium">[CTF COMPLETE ✓]</span> Sealed <span class="text-brass">${CTF_FLAG}</span>. Type <span class="text-mineral">ctf reset</span> to play again.`
        );
      }
    }

    reg('ctf', {
      usage: 'ctf [answer|hint|reset]',
      description: '3-step forensic mini-CTF',
      handler: async (args, ctx) => {
        const input = String(args || '').trim();
        const lower = input.toLowerCase();

        if (!input || lower === 'status') {
          printCtfPrompt(ctx);
          playSfx('E5');
          return;
        }

        if (lower === 'reset') {
          ctfStep = 1;
          ctx.printLine(`<span class="text-mineral">CTF progress reset to Step 1 / 3.</span>`);
          printCtfPrompt(ctx);
          playSfx('D5');
          return;
        }

        if (lower === 'hint') {
          if (ctfStep === 1) {
            ctx.printLine(`<span class="text-brass">[HINT 1/3]</span> Base64 decode <span class="text-paper">${CTF_IOC_B64}</span> — e.g. <span class="text-phosphor">atob('${CTF_IOC_B64}')</span> → starts with <span class="text-paper">c2.game...</span>`);
          } else if (ctfStep === 2) {
            ctx.printLine(`<span class="text-brass">[HINT 2/3]</span> <span class="text-paper">0x45 0x4C 0x46</span> in ASCII spells the 3-letter Linux executable format.`);
          } else if (ctfStep === 3) {
            ctx.printLine(`<span class="text-brass">[HINT 3/3]</span> Run <span class="text-phosphor">ctf ${CTF_FLAG}</span> to lock the custody receipt.`);
          } else {
            ctx.printLine(`<span class="text-phosphor">Already solved!</span> Run <span class="text-mineral">ctf reset</span> to replay.`);
          }
          playSfx('F5');
          return;
        }

        if (ctfStep === 1) {
          if (lower === CTF_IOC_PLAIN) {
            ctfStep = 2;
            ctx.printLine(`<span class="text-phosphor font-medium">✓ STEP 1 CLEARED!</span> Decoded C2 IOC: <span class="text-paper font-medium">${CTF_IOC_PLAIN}</span>`);
            playSfx(['E5', 'G5']);
            printCtfPrompt(ctx);
          } else {
            ctx.printLine(`<span class="text-signal">✗ Incorrect IOC for Step 1:</span> "${esc(input)}". Decode <span class="text-brass">${CTF_IOC_B64}</span> or type <span class="text-mineral">ctf hint</span>.`);
            playSfx('C4');
          }
          return;
        }

        if (ctfStep === 2) {
          const validElf = ['elf', 'linux elf', 'elf binary', 'elf executable', 'executable and linkable format'];
          if (validElf.includes(lower)) {
            ctfStep = 3;
            ctx.printLine(`<span class="text-phosphor font-medium">✓ STEP 2 CLEARED!</span> <span class="text-brass">7F 45 4C 46</span> confirmed as Linux ELF executable header.`);
            playSfx(['G5', 'B5']);
            printCtfPrompt(ctx);
          } else {
            ctx.printLine(`<span class="text-signal">✗ Incorrect format for Step 2:</span> "${esc(input)}". Check ASCII of <span class="text-brass">45 4C 46</span> or type <span class="text-mineral">ctf hint</span>.`);
            playSfx('C4');
          }
          return;
        }

        if (ctfStep === 3) {
          if (input.toUpperCase() === CTF_FLAG) {
            ctfStep = 4;
            const receipt = await sha256Bytes(`${CTF_FLAG}|${CTF_IOC_PLAIN}|ELF`);
            ctx.printLine(
              `<div class="p-3.5 border-l-2 border-phosphor bg-paper/[0.04] space-y-1.5">` +
              `<div class="text-phosphor font-medium">★ CTF SOLVED // CHAIN OF CUSTODY SEALED ★</div>` +
              `<div class="text-paper">Flag accepted: <strong class="text-phosphor">${CTF_FLAG}</strong></div>` +
              `<div class="text-[10px] text-mineral break-all">SHA-256 Receipt: ${receipt}</div>` +
              `</div>`
            );
            playSfx(['C5', 'E5', 'G5', 'C6']);
            toast('Forensic Shell CTF Solved — Flag sealed');
            reportClue('shell', 'Solved Shell CTF / Recon');
          } else {
            ctx.printLine(`<span class="text-signal">✗ Invalid flag:</span> "${esc(input)}". Expected <span class="text-phosphor">${CTF_FLAG}</span>.`);
            playSfx('C4');
          }
          return;
        }

        ctx.printLine(`<span class="text-phosphor">CTF already completed!</span> Type <span class="text-mineral">ctf reset</span> to play again.`);
      },
    });

    // 4. killchain — close shell and scroll smoothly to #scene-killchain
    reg('killchain', {
      usage: 'killchain',
      description: 'Jump to Red vs Blue Kill-Chain Workbench',
      handler: (_args, ctx) => {
        ctx.closeShell();
        if (typeof api().scrollToSelector === 'function') {
          api().scrollToSelector('#scene-killchain');
        } else {
          document.getElementById('scene-killchain')?.scrollIntoView({ behavior: 'smooth' });
        }
        playSfx('E5');
        toast('Jumped to Red vs. Blue Kill-Chain Lab');
      },
    });

    // 5. hasher — close shell, activate Tab 02 in Room 04, and scroll to #scene-investigate
    reg('hasher', {
      usage: 'hasher',
      description: 'Jump to Darkroom File Hasher & Entropy Lab',
      handler: (_args, ctx) => {
        ctx.closeShell();
        if (typeof api().selectDarkroomTab === 'function') {
          api().selectDarkroomTab('hasher');
        }
        if (typeof api().scrollToSelector === 'function') {
          api().scrollToSelector('#scene-investigate');
        } else {
          document.getElementById('scene-investigate')?.scrollIntoView({ behavior: 'smooth' });
        }
        playSfx('E5');
        toast('Opened Darkroom File Hasher & Entropy Lab');
      },
    });

    // 6. avalanche <text> — flip 1 bit & visualize SHA-256 avalanche effect
    reg('avalanche', {
      usage: 'avalanche <text>',
      description: 'Flip 1 bit & highlight SHA-256 avalanche diff',
      handler: async (args, ctx) => {
        const rawText = String(args || '').trim();
        const text = rawText || 'benjamin.christy';
        const origBytes = new TextEncoder().encode(text);
        const flipBytes = new Uint8Array(origBytes);
        const idx = flipBytes.length - 1;
        const beforeHex = flipBytes[idx].toString(16).padStart(2, '0').toUpperCase();
        flipBytes[idx] = flipBytes[idx] ^ 0x01;
        const afterHex = flipBytes[idx].toString(16).padStart(2, '0').toUpperCase();

        const [origHash, flipHash] = await Promise.all([
          sha256Bytes(origBytes),
          sha256Bytes(flipBytes),
        ]);
        const diff = countHashBitDiff(origHash, flipHash);

        ctx.printLine(
          `<div class="p-3 border-l-2 border-signal bg-paper/[0.03] space-y-1.5">` +
          `<div class="flex flex-wrap items-center justify-between gap-2">` +
          `<span class="text-signal font-medium">SHA-256 AVALANCHE TEST</span>` +
          `<span class="text-brass font-medium">1 BIT FLIPPED → ${diff.pct}% BITS CHANGED (${diff.bits}/256)</span>` +
          `</div>` +
          `<div class="text-paper/55 text-[11px]">Input: "${esc(text.slice(0, 48))}${text.length > 48 ? '…' : ''}" · Byte[${idx}] 0x${beforeHex} → 0x${afterHex} (LSB ^ 1)</div>` +
          `<div class="text-[11px] break-all"><span class="text-paper/45">ORIG:</span> <span class="text-phosphor">${esc(origHash)}</span></div>` +
          `<div class="text-[11px] break-all"><span class="text-signal">FLIP:</span> ${renderDiffHexHtml(origHash, flipHash)}</div>` +
          `<div class="text-[10px] text-paper/45">${diff.chars}/64 hex characters altered (highlighted in <span class="text-signal">#C83226</span>).${rawText ? '' : ' Tip: try avalanche &lt;any-text&gt;'}</div>` +
          `</div>`
        );
        playSfx(['D4', 'A4', 'E5']);
      },
    });

    // 7. base64 enc|dec <text> — live UTF-8 safe Base64 encode/decode
    function utf8ToBase64(str) {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }

    function base64ToUtf8(b64) {
      const norm = String(b64 || '').trim().replace(/-/g, '+').replace(/_/g, '/');
      const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
      const bin = atob(norm + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }

    reg('base64', {
      usage: 'base64 enc|dec <text>',
      description: 'UTF-8 Base64 encode or decode',
      handler: (args, ctx) => {
        const raw = String(args || '').trim();
        if (!raw) {
          ctx.printLine(
            `<span class="text-brass">Usage:</span> base64 enc &lt;text&gt; <span class="text-paper/40">|</span> base64 dec &lt;base64&gt; ` +
            `<span class="text-paper/45">(e.g. base64 enc benjamin.christy)</span>`
          );
          return;
        }
        const m = raw.match(/^(enc|encode|dec|decode)\s+([\s\S]+)$/i);
        let mode = 'enc';
        let payload = raw;
        if (m) {
          mode = m[1].toLowerCase().startsWith('dec') ? 'dec' : 'enc';
          payload = m[2];
        }
        try {
          if (mode === 'enc') {
            const encoded = utf8ToBase64(payload);
            ctx.printLine(
              `<span class="text-mineral">BASE64 ENCODE</span> ("${esc(payload.slice(0, 64))}${payload.length > 64 ? '…' : ''}")<br/>` +
              `<span class="text-phosphor break-all select-all">${esc(encoded)}</span>`
            );
          } else {
            const decoded = base64ToUtf8(payload);
            ctx.printLine(
              `<span class="text-mineral">BASE64 DECODE</span> (${esc(payload.slice(0, 48))}${payload.length > 48 ? '…' : ''})<br/>` +
              `<span class="text-phosphor break-all select-all">${esc(decoded)}</span>`
            );
          }
          playSfx('G5');
        } catch (_) {
          ctx.printLine(`<span class="text-signal">Invalid Base64 input:</span> ${esc(payload)}`);
          playSfx('C4');
        }
      },
    });

    // 8. jwt [token] — client-side JWT inspector flagging insecure alg:none
    const DEMO_JWT_NONE =
      'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.' +
      'eyJzdWIiOiJndWVzdEBkZmlyIiwicm9sZSI6ImFuYWx5c3QiLCJhdWQiOiJiZW5qYW1pbi5jaHJpc3R5IiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjE3OTg3NjE2MDB9.';

    reg('jwt', {
      usage: 'jwt [token]',
      description: 'Decode JWT header & payload + flag alg:none',
      handler: (args, ctx) => {
        const raw = String(args || '').trim();
        const isDemo = !raw;
        const token = raw || DEMO_JWT_NONE;
        const parts = token.split('.');
        if (parts.length < 2) {
          ctx.printLine(`<span class="text-signal">Invalid JWT:</span> expected header.payload[.signature]`);
          playSfx('C4');
          return;
        }
        try {
          const header = JSON.parse(base64ToUtf8(parts[0]));
          const payload = JSON.parse(base64ToUtf8(parts[1]));
          const alg = String(header.alg || '').toLowerCase();
          const algNone = !alg || alg === 'none';
          const hasSig = Boolean(parts[2] && parts[2].trim());
          const nowSec = Math.floor(Date.now() / 1000);
          const expired = typeof payload.exp === 'number' && payload.exp < nowSec;
          const warnings = [];
          if (algNone) warnings.push('CRITICAL: alg="none" — unsigned JWT bypass vulnerability (CVE-2015-9235)');
          if (!hasSig && !algNone) warnings.push('WARNING: Signature segment is empty');
          if (expired) warnings.push(`NOTE: Token expired (exp ${new Date(payload.exp * 1000).toISOString()})`);

          ctx.printLine(
            `<div class="p-3 border-l-2 ${algNone ? 'border-signal' : 'border-phosphor'} bg-paper/[0.03] space-y-1.5">` +
            `<div class="flex flex-wrap items-center justify-between gap-2">` +
            `<span class="text-mineral font-medium">JWT INSPECTOR${isDemo ? ' (DEMO TOKEN)' : ''}</span>` +
            `<span class="${algNone ? 'text-signal font-medium' : 'text-phosphor'}">alg: ${esc(header.alg || 'missing')}</span>` +
            `</div>` +
            (warnings.length ? `<div class="text-signal text-[11px] font-medium">${warnings.map((w) => `[!] ${esc(w)}`).join('<br/>')}</div>` : '') +
            `<div class="text-[10px] text-paper/45 uppercase">HEADER</div>` +
            `<pre class="text-[11px] text-brass whitespace-pre-wrap break-all">${esc(JSON.stringify(header, null, 2))}</pre>` +
            `<div class="text-[10px] text-paper/45 uppercase">PAYLOAD</div>` +
            `<pre class="text-[11px] text-phosphor whitespace-pre-wrap break-all">${esc(JSON.stringify(payload, null, 2))}</pre>` +
            `<div class="text-[10px] text-paper/45">Signature: ${hasSig ? `${parts[2].length} chars (not verified client-side)` : 'NONE'}${isDemo ? ' · Pass any token: jwt &lt;token&gt;' : ''}</div>` +
            `</div>`
          );
          playSfx(algNone ? ['D4', 'F4'] : 'G5');
        } catch (_) {
          ctx.printLine(`<span class="text-signal">Could not parse JWT JSON:</span> verify Base64URL segments.`);
          playSfx('C4');
        }
      },
    });

    // 9. chmod <octal> — Unix permission decoder + security audit note
    reg('chmod', {
      usage: 'chmod <octal>',
      description: 'Decode Unix octal permissions (e.g. 755, 600)',
      handler: (args, ctx) => {
        const raw = String(args || '').trim() || '755';
        if (!/^[0-7]{3,4}$/.test(raw)) {
          ctx.printLine(`<span class="text-signal">Invalid octal mode:</span> "${esc(raw)}" — pass 3 or 4 octal digits (e.g. <span class="text-phosphor">chmod 755</span> or <span class="text-phosphor">chmod 600</span>).`);
          playSfx('C4');
          return;
        }
        const padded = raw.length === 3 ? `0${raw}` : raw;
        const [sp, u, g, o] = padded.split('').map((d) => parseInt(d, 8));
        function triad(val, specialBit, lowChar, highChar) {
          const r = (val & 4) ? 'r' : '-';
          const w = (val & 2) ? 'w' : '-';
          let x = (val & 1) ? 'x' : '-';
          if (specialBit) x = (val & 1) ? lowChar : highChar;
          return r + w + x;
        }
        const uStr = triad(u, sp & 4, 's', 'S');
        const gStr = triad(g, sp & 2, 's', 'S');
        const oStr = triad(o, sp & 1, 't', 'T');
        const sym = `${uStr}${gStr}${oStr}`;
        const desc = (v) => {
          const p = [];
          if (v & 4) p.push('read');
          if (v & 2) p.push('write');
          if (v & 1) p.push('exec');
          return p.length ? p.join('+') : 'none';
        };
        let note = 'Standard permission profile.';
        let noteCls = 'text-mineral';
        if (o & 2) {
          note = 'WARNING: World-writable bit set (others can modify/overwrite)! High risk for privilege escalation.';
          noteCls = 'text-signal';
        } else if (sp & 4) {
          note = 'AUDIT: SUID bit set — binary executes with owner privileges; review carefully in pentests.';
          noteCls = 'text-brass';
        } else if (raw === '600' || raw === '0600' || raw === '400') {
          note = 'HARDENED: Owner-only access — ideal for SSH private keys (~/.ssh/id_ed25519) & custody secrets.';
          noteCls = 'text-phosphor';
        } else if (raw === '755' || raw === '0755') {
          note = 'STANDARD: Owner full control; group/others read & execute (typical web/app directories & scripts).';
          noteCls = 'text-phosphor';
        }
        ctx.printLine(
          `<div class="p-3 border-l-2 border-phosphor bg-paper/[0.03] space-y-1">` +
          `<div><span class="text-mineral">CHMOD ${esc(raw)}</span> → <strong class="text-phosphor tracking-wider">${esc(sym)}</strong></div>` +
          `<div class="text-[11px] text-paper/75">Owner (${u}): ${desc(u)} · Group (${g}): ${desc(g)} · Other (${o}): ${desc(o)}${sp ? ` · Special (${sp})` : ''}</div>` +
          `<div class="text-[11px] ${noteCls}">${esc(note)}</div>` +
          `</div>`
        );
        playSfx('G5');
      },
    });

    // 10. cidr <ip/prefix> — real IPv4 subnet calculator
    function intToIpv4(num) {
      return [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255,
      ].join('.');
    }

    reg('cidr', {
      usage: 'cidr <ip/prefix>',
      description: 'IPv4 CIDR subnet calculator (e.g. 10.0.2.14/24)',
      handler: (args, ctx) => {
        const raw = String(args || '').trim();
        const input = raw || '10.0.2.14/24';
        const m = input.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
        if (!m) {
          ctx.printLine(`<span class="text-signal">Usage:</span> cidr &lt;ipv4/prefix&gt; <span class="text-paper/45">(e.g. cidr 10.0.2.14/24)</span>`);
          playSfx('C4');
          return;
        }
        const octs = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
        const prefix = Number(m[5]);
        if (octs.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
          ctx.printLine(`<span class="text-signal">Invalid IPv4 CIDR:</span> octets must be 0–255 and prefix 0–32.`);
          playSfx('C4');
          return;
        }
        const ipInt = (((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0);
        const maskInt = prefix === 0 ? 0 : ((0xFFFFFFFF << (32 - prefix)) >>> 0);
        const wildInt = (~maskInt) >>> 0;
        const netInt = (ipInt & maskInt) >>> 0;
        const bcastInt = (netInt | wildInt) >>> 0;
        const totalAddrs = Math.pow(2, 32 - prefix);
        let firstHost, lastHost, usable;
        if (prefix === 32) {
          firstHost = intToIpv4(netInt);
          lastHost = intToIpv4(netInt);
          usable = 1;
        } else if (prefix === 31) {
          firstHost = intToIpv4(netInt);
          lastHost = intToIpv4(bcastInt);
          usable = 2;
        } else {
          firstHost = intToIpv4((netInt + 1) >>> 0);
          lastHost = intToIpv4((bcastInt - 1) >>> 0);
          usable = Math.max(0, totalAddrs - 2);
        }

        ctx.printLine(
          `<div class="p-3 border-l-2 border-mineral bg-paper/[0.03] space-y-1 text-[11px]">` +
          `<div class="text-mineral font-medium">CIDR SUBNET // ${esc(input)}${raw ? '' : ' (EXAMPLE)'}</div>` +
          `<div>Network   : <span class="text-phosphor">${intToIpv4(netInt)}/${prefix}</span> · Netmask : <span class="text-paper">${intToIpv4(maskInt)}</span></div>` +
          `<div>Broadcast : <span class="text-paper">${intToIpv4(bcastInt)}</span> · Wildcard: <span class="text-paper/70">${intToIpv4(wildInt)}</span></div>` +
          `<div>Host Range: <span class="text-brass">${firstHost} – ${lastHost}</span> · Usable: <strong class="text-phosphor">${usable.toLocaleString()}</strong> (${totalAddrs.toLocaleString()} total)</div>` +
          `</div>`
        );
        playSfx('G5');
      },
    });

    // 11. password <text> — 100% client-side password entropy & crack-time auditor
    function formatCrackTime(seconds) {
      if (seconds < 0.001) return 'instant (<1 ms)';
      if (seconds < 1) return `${Math.round(seconds * 1000)} ms`;
      if (seconds < 60) return `${seconds.toFixed(1)} seconds`;
      if (seconds < 3600) return `${(seconds / 60).toFixed(1)} minutes`;
      if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hours`;
      if (seconds < 86400 * 365) return `${(seconds / 86400).toFixed(1)} days`;
      const years = seconds / (86400 * 365.25);
      if (years < 1000) return `${years.toFixed(1)} years`;
      if (years < 1e6) return `${(years / 1e3).toFixed(1)}K years`;
      if (years < 1e9) return `${(years / 1e6).toFixed(1)}M years`;
      return `${(years / 1e9).toFixed(1)}B+ years (centuries)`;
    }

    reg('password', {
      usage: 'password <text>',
      description: 'Local password entropy & crack-time audit',
      handler: (args, ctx) => {
        const pw = String(args || '');
        if (!pw) {
          ctx.printLine(`<span class="text-brass">Usage:</span> password &lt;text&gt; <span class="text-paper/45">(100% client-side — never leaves your browser)</span>`);
          return;
        }
        const hasLower = /[a-z]/.test(pw);
        const hasUpper = /[A-Z]/.test(pw);
        const hasDigit = /[0-9]/.test(pw);
        const hasSym = /[^a-zA-Z0-9]/.test(pw);
        let pool = 0;
        if (hasLower) pool += 26;
        if (hasUpper) pool += 26;
        if (hasDigit) pool += 10;
        if (hasSym) pool += 32;
        pool = Math.max(1, pool);

        const keyspaceBits = pw.length * Math.log2(pool);
        const shannon = computeShannonEntropy(new TextEncoder().encode(pw));
        const commonWeak = /^(password|123456|qwerty|admin|letmein|welcome|abc123)/i.test(pw);
        const effBits = commonWeak ? Math.min(keyspaceBits, 18) : keyspaceBits;
        // Offline GPU benchmark: 10^10 guesses/sec (half keyspace avg)
        const avgSec = Math.pow(2, Math.max(0, effBits - 1)) / 1e10;
        const rating = effBits >= 75
          ? { label: 'STRONG', cls: 'text-phosphor' }
          : effBits >= 50
            ? { label: 'MODERATE', cls: 'text-brass' }
            : { label: 'WEAK', cls: 'text-signal' };
        const chk = (ok, name) => `<span class="${ok ? 'text-phosphor' : 'text-paper/35'}">[${ok ? '✓' : '✗'}] ${name}</span>`;

        ctx.printLine(
          `<div class="p-3 border-l-2 ${effBits >= 75 ? 'border-phosphor' : effBits >= 50 ? 'border-brass' : 'border-signal'} bg-paper/[0.03] space-y-1 text-[11px]">` +
          `<div class="flex flex-wrap items-center justify-between gap-2">` +
          `<span class="text-mineral font-medium">PASSWORD AUDIT (100% LOCAL · ZERO NETWORK)</span>` +
          `<strong class="${rating.cls}">${rating.label} · ${effBits.toFixed(1)} BITS</strong>` +
          `</div>` +
          `<div>Length: ${pw.length} · Pool: ${pool} · Shannon: ${shannon.toFixed(2)} bits/B · Est. offline GPU crack: <strong class="${rating.cls}">${esc(formatCrackTime(avgSec))}</strong></div>` +
          `<div class="flex flex-wrap gap-3">${chk(hasLower, 'lower')} ${chk(hasUpper, 'UPPER')} ${chk(hasDigit, 'digits')} ${chk(hasSym, 'symbols')}</div>` +
          (commonWeak ? `<div class="text-signal">[!] Matches common dictionary/breached prefix pattern.</div>` : '') +
          `</div>`
        );
        playSfx(effBits >= 75 ? ['E5', 'G5'] : 'D4');
      },
    });

    // 12. neofetch — minimalist London Archival Atelier ASCII dossier
    reg('neofetch', {
      usage: 'neofetch',
      description: 'London Archival Atelier system & dossier summary',
      handler: (_args, ctx) => {
        const cluesCount = typeof api().getClues === 'function' ? api().getClues().length : 0;
        const mode = typeof api().getMode === 'function' ? api().getMode() : 'watch';
        const art = [
          '┌───────────┐',
          '│  [ B . ]  │',
          '│  ATELIER  │',
          '└───────────┘',
        ];
        const info = [
          `<span class="text-phosphor font-medium">benjamin.christy@london-atelier</span>`,
          `<span class="text-paper/35">────────────────────────────────</span>`,
          `<span class="text-brass">Role:</span>     Cybersecurity · DFIR · Software Eng`,
          `<span class="text-brass">Location:</span> Northolt, Greater London (Full UK RTW)`,
          `<span class="text-brass">Degree:</span>   MSc (CST4552) &amp; BSc (Hons), Middlesex Univ.`,
          `<span class="text-brass">Build:</span>    Kotlin · Java · Android SDK · Python · Docker`,
          `<span class="text-brass">DFIR:</span>     Autopsy · EnCase · Wireshark · Metasploit`,
          `<span class="text-brass">Session:</span>  mode=${esc(mode)} · clues=${cluesCount} unlocked`,
        ];
        ctx.printLine(
          `<div class="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 p-3 border-l-2 border-brass bg-paper/[0.03] items-center">` +
          `<pre class="text-brass font-medium leading-tight text-[11px]">${art.join('\n')}</pre>` +
          `<div class="text-[11px] leading-relaxed">${info.join('<br/>')}</div>` +
          `</div>`
        );
        playSfx(['C5', 'G5']);
      },
    });

    // 13. uptime — live session duration using window.BENJAMIN.getStartTime()
    reg('uptime', {
      usage: 'uptime',
      description: 'Show live session uptime & London time',
      handler: (_args, ctx) => {
        const startMs = typeof api().getStartTime === 'function' ? api().getStartTime() : Date.now();
        const elapsedSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
        const hrs = Math.floor(elapsedSec / 3600);
        const mins = Math.floor((elapsedSec % 3600) / 60);
        const secs = elapsedSec % 60;
        const fmt = `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
        let london = '';
        try {
          london = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Europe/London',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }).format(new Date());
        } catch (_) {
          london = new Date().toISOString().slice(11, 19) + ' UTC';
        }
        const cluesCount = typeof api().getClues === 'function' ? api().getClues().length : 0;
        ctx.printLine(
          `<span class="text-mineral">UPTIME:</span> <strong class="text-phosphor">${fmt}</strong> · ` +
          `<span class="text-paper/75">London ${esc(london)}</span> · ` +
          `<span class="text-paper/55">9 rooms mounted · ${cluesCount} field clues logged</span>`
        );
        playSfx('E5');
      },
    });

    // 14. history — shell command history via window.BENJAMIN.getShellHistory()
    reg('history', {
      usage: 'history',
      description: 'Show recent Forensic Shell commands',
      handler: (_args, ctx) => {
        const list = typeof api().getShellHistory === 'function' ? api().getShellHistory() : [];
        if (!list.length) {
          ctx.printLine(`<span class="text-paper/50">No command history recorded yet.</span>`);
          return;
        }
        const lines = list.map((item, idx) =>
          `<span class="text-paper/35">${String(idx + 1).padStart(2, ' ')}</span>  <span class="text-paper/85">${esc(item)}</span>`
        );
        ctx.printLine(
          `<span class="text-mineral">SHELL HISTORY (${list.length}):</span><pre class="mt-1 text-[11px] leading-relaxed">${lines.join('\n')}</pre>`
        );
        playSfx('A5');
      },
    });

    // 15. goto <room> — smooth jump to any architectural room
    const ROOM_ROUTES = {
      hero: '#scene-hero',
      atelier: '#scene-hero',
      top: '#scene-hero',
      about: '#scene-about',
      dossier: '#scene-about',
      manifesto: '#scene-about',
      pan: '#scene-pan',
      specimens: '#scene-pan',
      build: '#scene-build',
      workbench: '#scene-build',
      break: '#scene-break',
      kintsugi: '#scene-break',
      darkroom: '#scene-investigate',
      investigate: '#scene-investigate',
      hasher: '#scene-investigate',
      killchain: '#scene-killchain',
      work: '#scene-work',
      projects: '#scene-work',
      exhibits: '#scene-work',
      github: '#scene-github',
      log: '#scene-log',
      toolkit: '#scene-log',
      ledger: '#scene-log',
      end: '#scene-end',
      observatory: '#scene-end',
      astrolabe: '#scene-end',
      benjamin: '#scene-end',
      contact: '#scene-end',
      signoff: '#scene-end',
    };

    reg('goto', {
      usage: 'goto <room>',
      description: 'Jump to room (atelier|dossier|specimens|workbench|break|darkroom|killchain|work|github|ledger|end)',
      handler: (args, ctx) => {
        const key = String(args || '').trim().toLowerCase();
        const target = ROOM_ROUTES[key];
        if (!target) {
          ctx.printLine(
            `<span class="text-brass">Rooms:</span> atelier · dossier · specimens · workbench · break · darkroom · hasher · killchain · work · github · ledger · end`
          );
          return;
        }
        ctx.closeShell();
        if (key === 'hasher' && typeof api().selectDarkroomTab === 'function') {
          api().selectDarkroomTab('hasher');
        }
        if (typeof api().scrollToSelector === 'function') {
          api().scrollToSelector(target);
        } else {
          document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
        }
        playSfx('E5');
        toast(`Navigated to ${key}`);
      },
    });

    // 16 & 17. vault / fox — London Archival Atelier centerpiece Easter egg (chase alias preserved)
    async function runVaultEasterEgg(args, ctx, invokedAs) {
      const sub = String(args || '').trim().toLowerCase();
      if (sub === 'inspect' || sub === 'open' || sub === 'jump' || sub === 'stage') {
        ctx.closeShell();
        if (typeof api().scrollToSelector === 'function') {
          api().scrollToSelector('#scene-hero');
        } else {
          document.getElementById('scene-hero')?.scrollIntoView({ behavior: 'smooth' });
        }
        setTimeout(() => {
          const fig = document.getElementById('hero-prop-figure');
          window.dispatchEvent(new CustomEvent('benjamin:chase', { detail: { target: fig, source: invokedAs } }));
        }, 280);
        playSfx(['E5', 'B5']);
        toast('Oak Vault & Red Fox Inspector activated on stage');
        return;
      }

      const seal = await sha256Bytes(`LONDON_ARCHIVAL_ATELIER|FOX_AND_VAULT|51.548N_0.369W`);
      const art = [
        '   /\\   /\\     ┌─────────┐',
        '  ( o . o )○── │  OAK    │',
        '   >  ^  <     │  VAULT  │',
        '  /=======\\    │  [ ⚿ ]  │',
      ];
      const heading = invokedAs === 'fox'
        ? 'EXHIBIT 00 // RED FOX INVESTIGATOR & BRASS LOUPE'
        : 'EXHIBIT 00 // ARCHED OAK VAULT & FIELD MOUSE';
      ctx.printLine(
        `<div class="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 p-3 border-l-2 border-brass bg-paper/[0.03] items-center">` +
        `<pre class="text-brass font-medium leading-tight text-[10px]">${art.join('\n')}</pre>` +
        `<div class="text-[11px] leading-relaxed space-y-1">` +
        `<div class="text-brass font-medium">${heading}</div>` +
        `<div class="text-paper/85">A bespectacled field mouse tests the arched oak vault with a brass skeleton key while the British Red Fox inspects every seam through a loupe — Red Team probing meets Blue Team chain-of-custody.</div>` +
        `<div class="text-[10px] text-mineral">Coordinates: 51.548°N, 0.369°W (Northolt, London) · Lock SHA-256: ${seal.slice(0, 16)}…</div>` +
        `<div class="text-[10px] text-paper/50">Tip: run <span class="text-phosphor">vault inspect</span> or <span class="text-phosphor">chase</span> to animate the centerpiece on stage.</div>` +
        `</div></div>`
      );
      playSfx(['E5', 'G#5', 'B5']);
      reportClue('shell', 'Inspected Atelier Fox & Vault');
    }

    reg('vault', {
      usage: 'vault [inspect]',
      description: 'Inspect the Red Fox & Oak Vault centerpiece',
      handler: (args, ctx) => runVaultEasterEgg(args, ctx, 'vault'),
    });

    reg('fox', {
      usage: 'fox [inspect]',
      description: 'Red Fox Investigator Easter egg (alias of vault)',
      handler: (args, ctx) => runVaultEasterEgg(args, ctx, 'fox'),
    });
  }

  /* ========================================================================= */
  /* LAB 4 (PHASE 9): ROOM 02 MINI ANDROID MVVM COROUTINE SIMULATOR            */
  /* ========================================================================= */
  function initBuildMvvmSimulator() {
    const simRoot = document.getElementById('build-mvvm-sim');
    const runBtn = document.getElementById('build-sim-run-btn');
    const outEl = document.getElementById('build-sim-output');
    if (!simRoot || !runBtn || !outEl) return;

    const nodes = {
      ui: simRoot.querySelector('[data-mvvm-node="ui"]'),
      vm: simRoot.querySelector('[data-mvvm-node="vm"]'),
      net: simRoot.querySelector('[data-mvvm-node="net"]'),
    };
    const slabToNode = { '0': 'ui', '1': 'vm', '2': 'net' };
    let timers = [];
    let running = false;

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function setActiveNode(key, tone) {
      Object.keys(nodes).forEach((k) => {
        const el = nodes[k];
        if (!el) return;
        const dot = el.querySelector('span');
        const active = k === key;
        el.classList.toggle('is-active', active);
        el.classList.toggle('border-phosphor', active && tone === 'done');
        el.classList.toggle('text-phosphor', active && tone === 'done');
        el.classList.toggle('bg-phosphor/10', active && tone === 'done');
        el.classList.toggle('border-brass', active && tone !== 'done');
        el.classList.toggle('text-brass', active && tone !== 'done');
        el.classList.toggle('bg-paper/10', active && tone !== 'done');
        el.classList.toggle('border-paper/25', !active);
        el.classList.toggle('text-paper/80', !active);
        if (dot) {
          dot.className = active
            ? `w-1.5 h-1.5 rounded-full ${tone === 'done' ? 'bg-phosphor' : 'bg-brass'}`
            : 'w-1.5 h-1.5 rounded-full bg-paper/45';
        }
      });
    }

    function setOutput(line1, line2, toneClass) {
      outEl.innerHTML =
        `<span class="block ${toneClass || 'text-paper'}">${esc(line1)}</span>` +
        `<span class="block text-paper/55">${esc(line2)}</span>`;
    }

    async function runSimulation() {
      clearTimers();
      running = true;
      runBtn.textContent = 'Tracing...';
      const fast = prefersReducedMotion();
      const digest = await sha256Bytes(`BENJAMIN_ANDROID_MVVM|${Date.now()}`);
      const shortSha = digest.slice(0, 8);
      const latency = 38 + (parseInt(shortSha.slice(0, 2), 16) % 15);

      const stages = [
        {
          delay: 0,
          node: 'ui',
          tone: 'run',
          note: 'E5',
          l1: '01 UI/XML // Activity.onCreate() → viewModel.fetchManifest()',
          l2: 'Collecting StateFlow<UiState.Loading> on Main dispatcher',
          cls: 'text-brass',
        },
        {
          delay: fast ? 0 : 420,
          node: 'vm',
          tone: 'run',
          note: 'G5',
          l1: '02 COROUTINE // viewModelScope.launch(Dispatchers.IO) { repo.getEvidence() }',
          l2: 'Structured concurrency active — UI thread 0ms blocked',
          cls: 'text-brass',
        },
        {
          delay: fast ? 0 : 860,
          node: 'net',
          tone: 'run',
          note: 'A5',
          l1: `03 RETROFIT // 200 OK · ${latency}ms · {"sha256":"${shortSha}...","verified":true}`,
          l2: 'Typed JSON DTO parsed → returning immutable Result.Success',
          cls: 'text-phosphor',
        },
        {
          delay: fast ? 0 : 1280,
          node: 'ui',
          tone: 'done',
          note: ['C5', 'G5'],
          l1: `COMPLETE // UI / XML state rendered · ${latency}ms · sha256:${shortSha}… ✓`,
          l2: 'StateFlow<UiState.Verified> settled cleanly with zero leaks',
          cls: 'text-phosphor',
          done: true,
        },
      ];

      stages.forEach((st) => {
        const t = setTimeout(() => {
          setActiveNode(st.node, st.tone);
          setOutput(st.l1, st.l2, st.cls);
          playSfx(st.note);
          if (st.done) {
            running = false;
            runBtn.textContent = 'Simulate Request →';
          }
        }, st.delay);
        timers.push(t);
      });
    }

    runBtn.addEventListener('click', runSimulation);

    // Sync subtle node highlight when clicking Room 02 architectural slabs
    document.querySelectorAll('#iso-slab-stack [data-slab]').forEach((slab) => {
      slab.addEventListener('click', () => {
        if (running) return;
        const mapped = slabToNode[slab.getAttribute('data-slab')];
        if (mapped) setActiveNode(mapped, 'run');
      });
    });

    setActiveNode('ui', 'run');
  }

  /* ========================================================================= */
  /* LAB 5 (PHASE 9): ROOM 06 AUTO FORENSICS 5-STEP PIPELINE REPLAY            */
  /* ========================================================================= */
  function initAffPipelineReplay() {
    const replayBtn = document.getElementById('aff-replay-btn');
    const pipeBar = document.getElementById('aff-pipeline-bar');
    if (!replayBtn || !pipeBar) return;

    const baseLabels = {
      '1': '01 Ingest',
      '2': '02 Fence',
      '3': '03 Ollama',
      '4': '04 SHA-256',
      '5': '05 Seal',
    };
    const steps = Array.from(pipeBar.querySelectorAll('.aff-pipe-step[data-pipe-step]'));
    let timers = [];
    let lastInjectionFlag = false;

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function detectInjectionActive() {
      if (lastInjectionFlag) return true;
      const pill = document.getElementById('aff-status-pill');
      const raw = document.getElementById('aff-raw-out');
      const pillTxt = pill ? pill.textContent : '';
      const rawTxt = raw ? raw.textContent : '';
      return /FENCED|INJECTION/i.test(pillTxt) || /IGNORE SYSTEM PROMPT/i.test(rawTxt);
    }

    function resetSteps() {
      steps.forEach((el) => {
        const key = el.getAttribute('data-pipe-step');
        el.textContent = baseLabels[key] || el.textContent;
        el.className = 'aff-pipe-step px-2 py-1 border border-paper/15 text-paper/55 text-center truncate transition-colors';
      });
    }

    window.addEventListener('benjamin:aff-render', (e) => {
      lastInjectionFlag = Boolean(e && e.detail && e.detail.isInjection);
      clearTimers();
      resetSteps();
    });

    function runReplay() {
      clearTimers();
      resetSteps();
      const isInj = detectInjectionActive();
      const fast = prefersReducedMotion();
      const digestEl = document.getElementById('aff-digest-out');
      const digestVal = digestEl ? digestEl.textContent : '';
      replayBtn.textContent = 'Replaying...';

      const sequence = [
        {
          step: '1',
          delay: 0,
          label: '01 · 12ms',
          cls: 'aff-pipe-step is-active px-2 py-1 border border-paper/70 bg-paper/10 text-paper text-center truncate transition-colors',
          note: 'E5',
        },
        {
          step: '2',
          delay: fast ? 0 : 280,
          label: isInj ? '02 · FENCED!' : '02 · 4ms',
          cls: isInj
            ? 'aff-pipe-step is-active is-alert px-2 py-1 border border-signal bg-signal/20 text-signal font-semibold text-center truncate transition-colors'
            : 'aff-pipe-step is-active px-2 py-1 border border-paper/70 bg-paper/10 text-paper text-center truncate transition-colors',
          note: isInj ? ['D4', 'F4'] : 'F5',
          onStep: () => {
            if (isInj) toast('Stage 02 Fence isolated prompt injection in 4ms');
          },
        },
        {
          step: '3',
          delay: fast ? 0 : 600,
          label: '03 · 184ms',
          cls: 'aff-pipe-step is-active px-2 py-1 border border-paper/70 bg-paper/10 text-paper text-center truncate transition-colors',
          note: 'G5',
        },
        {
          step: '4',
          delay: fast ? 0 : 940,
          label: '04 · 2ms',
          cls: 'aff-pipe-step is-active px-2 py-1 border border-phosphor/70 bg-phosphor/10 text-phosphor text-center truncate transition-colors',
          note: 'A5',
          onStep: () => {
            if (digestEl && digestVal && digestVal.length >= 16) {
              scrambleText(digestEl, digestVal, 420);
            }
          },
        },
        {
          step: '5',
          delay: fast ? 0 : 1260,
          label: '05 · SEALED ✓',
          cls: 'aff-pipe-step is-done px-2 py-1 border border-phosphor bg-phosphor/15 text-phosphor font-semibold text-center truncate transition-colors',
          note: ['C5', 'E5', 'G5'],
          onStep: () => {
            replayBtn.textContent = 'Replay Pipeline ▶';
          },
        },
      ];

      sequence.forEach((item) => {
        const t = setTimeout(() => {
          const el = pipeBar.querySelector(`[data-pipe-step="${item.step}"]`);
          if (el) {
            el.textContent = item.label;
            el.className = item.cls;
          }
          playSfx(item.note);
          if (item.onStep) item.onStep();
        }, item.delay);
        timers.push(t);
      });
    }

    replayBtn.addEventListener('click', runReplay);
  }

  /* ========================================================================= */
  /* LAB 6 (PHASE 9): ROOM 06 OSINT CLICKABLE SVG MODULES + EXPORT JSON        */
  /* ========================================================================= */
  function initOsintInteractiveModules() {
    const osintRoot = document.getElementById('exhibit-osint');
    const domainInput = document.getElementById('osint-domain-input');
    const consoleEl = document.getElementById('osint-console');
    const exportBtn = document.getElementById('osint-export-btn');
    if (!osintRoot || !consoleEl) return;

    function currentDomain() {
      return ((domainInput && domainInput.value) || 'target-lab.local').trim() || 'target-lab.local';
    }

    function buildModuleData(domain) {
      return {
        dns: {
          nodeId: 'os-n-1',
          lineId: 'os-l-1',
          valId: 'os-v-1',
          short: 'A / MX / DMARC OK',
          records: {
            A: ['104.18.22.41'],
            AAAA: ['2606:4700::6812:1629'],
            MX: [`10 mail.${domain}`],
            TXT: ['v=spf1 -all', 'v=DMARC1; p=reject; rua=mailto:dfir@' + domain],
            NS: [`ns1.${domain}`, `ns2.${domain}`],
          },
          summary: `[DNS] A=104.18.22.41 · MX=mail.${domain} · DMARC=reject (self-hosted resolver)`,
        },
        whois: {
          nodeId: 'os-n-2',
          lineId: 'os-l-2',
          valId: 'os-v-2',
          short: 'AS13335 · RDAP OK',
          records: {
            protocol: 'RDAP (Zero Third-Party Telemetry)',
            asn: 'AS13335',
            registrar: 'Self-Hosted RDAP Lookup',
            registrant: 'REDACTED FOR PRIVACY',
            dnssec: 'signedDelegation',
          },
          summary: `[WHOIS/RDAP] ASN=AS13335 · DNSSEC=signedDelegation · Privacy=REDACTED (zero external telemetry)`,
        },
        tls: {
          nodeId: 'os-n-3',
          lineId: 'os-l-3',
          valId: 'os-v-3',
          short: '4 SANS · TLS 1.3',
          records: {
            protocol: 'TLSv1.3 (ALPN h2)',
            issuer: "Let's Encrypt E6",
            ct_subdomains: [domain, `api.${domain}`, `lab.${domain}`, `status.${domain}`],
            ocsp_stapling: true,
          },
          summary: `[TLS CT] 4 SANs indexed (${domain}, api.${domain}, lab.${domain}, status.${domain}) · TLS 1.3 E6`,
        },
        headers: {
          nodeId: 'os-n-4',
          lineId: 'os-l-4',
          valId: 'os-v-4',
          short: 'HSTS + CSP · GRADE A',
          records: {
            'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
            'Content-Security-Policy': "default-src 'self'",
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            grade: 'A',
          },
          summary: `[HEADERS] HSTS preload + CSP self + nosniff verified → Security Header Grade A`,
        },
      };
    }

    function inspectModule(modKey) {
      const domain = currentDomain();
      const all = buildModuleData(domain);
      const mod = all[modKey];
      if (!mod) return;

      const centerTxt = document.getElementById('os-center-txt');
      if (centerTxt) centerTxt.textContent = domain.slice(0, 18);

      // Highlight selected module node & line
      Object.keys(all).forEach((k) => {
        const item = all[k];
        const g = document.getElementById(item.nodeId);
        const rect = g && g.querySelector('rect');
        const ln = document.getElementById(item.lineId);
        const selected = k === modKey;
        if (g && selected) g.classList.remove('opacity-45');
        if (rect) {
          rect.setAttribute('stroke', selected ? '#C8F560' : 'rgba(245,240,230,0.22)');
          rect.setAttribute('stroke-width', selected ? '1.8' : '1');
        }
        if (ln && selected) ln.setAttribute('stroke', '#C8F560');
      });

      const valEl = document.getElementById(mod.valId);
      if (valEl) valEl.textContent = mod.short;

      const entry = document.createElement('div');
      entry.className = 'space-y-0.5 border-l border-phosphor/50 pl-2.5';
      entry.innerHTML =
        `<p class="text-phosphor">${esc(mod.summary)}</p>` +
        `<p class="text-paper/65 text-[10px] break-all">${esc(JSON.stringify(mod.records))}</p>`;
      consoleEl.appendChild(entry);
      consoleEl.scrollTop = consoleEl.scrollHeight;
      playSfx('G5');
    }

    osintRoot.querySelectorAll('.osint-mod-node[data-osint-mod]').forEach((node) => {
      const modKey = node.getAttribute('data-osint-mod');
      node.addEventListener('click', () => inspectModule(modKey));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inspectModule(modKey);
        }
      });
    });

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const domain = currentDomain();
        const data = buildModuleData(domain);
        const payload = {
          schema: 'benjamin.christy/osint-insight/v1',
          exported_at_utc: new Date().toISOString(),
          target_domain: domain,
          self_hosted: true,
          zero_third_party_telemetry: true,
          modules: {
            dns: data.dns.records,
            whois_rdap: data.whois.records,
            tls_ct: data.tls.records,
            http_headers: data.headers.records,
          },
        };
        const slug = domain.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 48);
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `osint_recon_${slug}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        playSfx(['C5', 'G5']);
        toast(`Exported osint_recon_${slug}.json`);
      });
    }
  }

  /* ==================== BOOTSTRAP ==================== */
  let initialized = false;

  function boot() {
    if (initialized) return;
    initialized = true;

    try { injectLabsMotionStyles(); } catch (err) { console.error('Labs motion styles error:', err); }
    try { registerShellPowerCommands(); } catch (err) { console.error('Shell commands init error:', err); }
    try { initFileHasherLab(); } catch (err) { console.error('File hasher init error:', err); }
    try { initKillChainWorkbench(); } catch (err) { console.error('Kill-chain init error:', err); }
    try { initBuildMvvmSimulator(); } catch (err) { console.error('Build MVVM simulator init error:', err); }
    try { initAffPipelineReplay(); } catch (err) { console.error('AFF pipeline replay init error:', err); }
    try { initOsintInteractiveModules(); } catch (err) { console.error('OSINT modules init error:', err); }

    try {
      if (typeof api().refreshScroll === 'function') {
        api().refreshScroll();
        requestAnimationFrame(() => api().refreshScroll());
      }
    } catch (_) {}
  }

  if (window.BENJAMIN && window.BENJAMIN.isReady) {
    boot();
  } else {
    window.addEventListener('benjamin:ready', boot, { once: true });
    if (document.readyState === 'complete') {
      setTimeout(boot, 50);
    }
  }
})();
