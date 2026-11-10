'use client';
import { useEffect, useRef, useState } from 'react';
import { PALETTE, BYTE_RUN_A, BYTE_RUN_B, BYTE_JUMP, BUG, FLY, CHIP, SHIELD } from '../lib/sprites';

/* Bug Hunt: a one-button pixel runner. Tap to jump, tap again in the air to double jump. */
const W = 320, H = 180, GROUND = 148, PX = 48, STAGE_LEN = 2400;
const STAGES = [
    { name: 'AUTO FORENSICS', accent: '#d0f88a', dim: '#3d4a2c', sky: '#131610', low: '#171b12', ridge: '#263019', tower: '#1f2619' },
    { name: 'SPECGATE', accent: '#f0a35e', dim: '#4a3a2a', sky: '#16130f', low: '#1b1611', ridge: '#30261a', tower: '#261f17' },
    { name: 'PCAPLENS', accent: '#8ae6f0', dim: '#2a4448', sky: '#0f1516', low: '#121a1b', ridge: '#1a2c30', tower: '#172326' },
    { name: 'OSINT INSIGHT', accent: '#c3b0fa', dim: '#3a3050', sky: '#131118', low: '#17141d', ridge: '#272036', tower: '#1f1a2a' }
];
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
type Obstacle = { x: number; w: number; h: number; type: 'bug' | 'fly' | 'wall'; passed: boolean; dead: boolean };
type Pickup = { x: number; y: number; kind: 'chip' | 'shield'; taken: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };
type Game = { mode: 'demo' | 'play' | 'over'; t: number; dist: number; next: number; y: number; vy: number; jumps: number; obs: Obstacle[]; items: Pickup[]; sparks: Spark[]; bonus: number; overT: number; started: boolean; stage: number; shield: boolean; safe: number; cheat: number; bannerT: number };
const fresh = (mode: Game['mode'], started: boolean): Game => ({ mode, t: 0, dist: 0, next: 260, y: GROUND, vy: 0, jumps: 0, obs: [], items: [], sparks: [], bonus: 0, overT: 0, started, stage: 0, shield: false, safe: 0, cheat: 0, bannerT: 0 });
const TOWERS = Array.from({ length: 9 }, (_, i) => ({ x: i * 46 + (i * 17) % 13, w: 16 + (i * 7) % 14, h: 26 + (i * 23) % 44 }));
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % 92, p: (i * 1.7) % 6 }));
const stageLabel = (n: number) => `STAGE ${n + 1} · ${STAGES[n % STAGES.length].name}`;

export function BugHunt({ motion }: { motion: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const scoreEl = useRef<HTMLElement>(null), bestEl = useRef<HTMLElement>(null), stageEl = useRef<HTMLSpanElement>(null), bannerEl = useRef<HTMLSpanElement>(null);
    const game = useRef<Game>(fresh('demo', false));
    const best = useRef(0);
    const press = useRef<() => void>(() => { });
    const audio = useRef<AudioContext | null>(null), soundOn = useRef(false);
    const [mode, setMode] = useState<'demo' | 'play' | 'over' | 'paused'>('demo');
    const [final, setFinal] = useState({ score: 0, stage: 1 });
    const [sound, setSound] = useState(false);
    const wake = () => {
        if (!audio.current) { try { const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; audio.current = new Ctx(); } catch { } }
        audio.current?.resume().catch(() => { });
    };
    const toggleSound = () => {
        const on = !sound;
        if (on) wake();
        soundOn.current = on; setSound(on);
        try { localStorage.setItem('bc-bughunt-sound', on ? 'on' : 'off'); } catch { }
    };
    useEffect(() => {
        try { if (localStorage.getItem('bc-bughunt-sound') === 'on') { soundOn.current = true; setSound(true); } } catch { }
    }, []);
    useEffect(() => {
        const c = canvas.current, ctx = c?.getContext('2d', { alpha: false });
        if (!c || !ctx) return;
        try { best.current = Number(localStorage.getItem('bc-bughunt-best')) || 0; } catch { }
        if (bestEl.current) bestEl.current.textContent = String(best.current).padStart(4, '0');
        let g = game.current, raf = 0, last = 0, inView = true, keys = 0;
        const io = new IntersectionObserver(e => { inView = e[0].isIntersecting; });
        io.observe(c);
        const beep = (from: number, to: number, dur: number, type: OscillatorType = 'square', delay = 0) => {
            const a = audio.current;
            if (!a || !soundOn.current || g.mode === 'demo') return;
            const o = a.createOscillator(), gain = a.createGain(), t = a.currentTime + delay;
            o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
            gain.gain.setValueAtTime(.05, t); gain.gain.exponentialRampToValueAtTime(.001, t + dur);
            o.connect(gain); gain.connect(a.destination); o.start(t); o.stop(t + dur + .02);
        };
        const banner = (text: string) => { const el = bannerEl.current; if (!el) return; el.textContent = text; el.classList.add('show'); g.bannerT = 2.2; };
        const label = (n: number) => { if (stageEl.current) stageEl.current.textContent = stageLabel(n); };
        const score = () => Math.floor(g.dist / 20) + g.bonus;
        ctx.imageSmoothingEnabled = false;
        // Sprites are drawn once to small off-screen canvases, then stamped each frame.
        const cache = new Map<string[], HTMLCanvasElement>();
        const sprite = (map: string[], x: number, y: number, s = 2, squeeze = 1) => {
            let img = cache.get(map);
            if (!img) {
                img = document.createElement('canvas'); img.width = map[0].length; img.height = map.length;
                const c2 = img.getContext('2d')!;
                map.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) { const ch = row[rx]; if (ch === '.') continue; c2.fillStyle = PALETTE[ch]; c2.fillRect(rx, ry, 1, 1); } });
                cache.set(map, img);
            }
            const w = map[0].length * s, dw = Math.max(1, Math.round(w * squeeze));
            ctx.drawImage(img, Math.round(x + (w - dw) / 2), Math.round(y), dw, map.length * s);
        };
        const burst = (x: number, y: number, col: string, n = 7) => { for (let i = 0; i < n; i++) g.sparks.push({ x, y, vx: Math.cos(i * 2.4) * (30 + (i * 13) % 40), vy: -40 - (i * 29) % 70, life: .5, c: col }); };
        const jump = () => {
            if (g.jumps >= 2) return;
            if (g.jumps === 1) { g.vy = -300; burst(PX + 12, g.y, '#f1f1e9', 5); beep(660, 990, .09); }
            else { g.vy = -340; beep(440, 660, .09); }
            g.jumps++;
        };
        const reset = (m: Game['mode']) => {
            game.current = g = fresh(m, true); setMode(m); label(0);
            bannerEl.current?.classList.remove('show');
            if (m === 'play') banner(stageLabel(0));
        };
        const end = () => {
            g.mode = 'over'; g.overT = 0;
            const s = score();
            burst(PX + 12, g.y - 14, '#f0745e', 12);
            beep(220, 55, .35, 'sawtooth');
            if (s > best.current) { best.current = s; try { localStorage.setItem('bc-bughunt-best', String(s)); } catch { } if (bestEl.current) bestEl.current.textContent = String(s).padStart(4, '0'); }
            bannerEl.current?.classList.remove('show');
            setFinal({ score: s, stage: g.stage + 1 }); setMode('over');
        };
        const step = (dt: number) => {
            g.t += dt;
            for (const s of g.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 300 * dt; s.life -= dt; }
            g.sparks = g.sparks.filter(s => s.life > 0);
            if (g.bannerT > 0) { g.bannerT -= dt; if (g.bannerT <= 0) bannerEl.current?.classList.remove('show'); }
            if (g.mode === 'over') { g.overT += dt; if (g.overT > 9) reset('demo'); return; }
            const speed = Math.min(300, 150 + g.dist / 90);
            g.dist += speed * dt;
            const st = Math.floor(g.dist / STAGE_LEN);
            if (st !== g.stage) {
                g.stage = st; g.bonus += 50; label(st);
                if (g.mode === 'play') banner(stageLabel(st));
                beep(523, 523, .08); beep(659, 659, .08, 'square', .09); beep(784, 784, .16, 'square', .18);
            }
            g.safe = Math.max(0, g.safe - dt);
            if (g.cheat > 0) { g.cheat -= dt; if (Math.floor(g.t * 30) % 2) g.sparks.push({ x: PX + 4, y: g.y - 6 - Math.random() * 18, vx: -60, vy: -10, life: .35, c: STAGES[Math.floor(g.t * 6) % 4].accent }); }
            g.vy += 820 * dt; g.y += g.vy * dt;
            if (g.y >= GROUND) { if (g.vy > 200) burst(PX + 12, GROUND, '#6f7466', 3); g.y = GROUND; g.vy = 0; g.jumps = 0; }
            if (g.dist >= g.next) {
                const r = Math.random(), x = W + 20;
                const o: Obstacle = g.dist > STAGE_LEN * .6 && r < .18 ? { x, w: 14, h: 56, type: 'wall', passed: false, dead: false }
                    : g.dist > 500 && r < .42 ? { x, w: 24, h: 14, type: 'fly', passed: false, dead: false }
                        : { x, w: g.dist > 1400 && r > .8 ? 48 : 24, h: 16, type: 'bug', passed: false, dead: false };
                g.obs.push(o);
                const chip = (cx: number, cy: number) => g.items.push({ x: cx, y: cy, kind: 'chip', taken: false });
                if (o.type === 'fly') for (let i = 0; i < 3; i++) chip(x - 14 + i * 20, 132);
                else if (o.type === 'wall') { chip(x - 30, 96); chip(x + 1, 64); chip(x + 32, 96); }
                else { chip(x - 24, 114); chip(x + o.w / 2 - 6, 90); chip(x + o.w + 12, 114); }
                if (!g.shield && Math.random() < .1) g.items.push({ x: x + o.w + 90, y: 104, kind: 'shield', taken: false });
                g.next = g.dist + 200 + Math.random() * 140 + speed * .35 + (o.type === 'wall' ? 50 : 0);
            }
            for (const o of g.obs) {
                o.x -= speed * dt;
                if (o.dead) continue;
                if (g.mode === 'demo' && o.type !== 'fly' && o.x > PX) {
                    if (g.jumps === 0 && o.x - (PX + 24) <= .415 * speed - (24 + o.w) / 2) jump();
                    else if (o.type === 'wall' && g.jumps === 1 && g.vy > -40) jump();
                }
                if (!o.passed && o.x + o.w < PX) { o.passed = true; g.bonus += o.type === 'wall' ? 10 : 5; }
                if (g.mode === 'play' && o.x + 3 < PX + 20 && o.x + o.w - 3 > PX + 4) {
                    const hit = o.type === 'fly' ? g.y - 28 < GROUND - 38 && g.y > GROUND - 48 : g.y > GROUND - o.h + 3;
                    if (!hit || g.safe > 0) continue;
                    if (g.cheat > 0) { o.dead = true; g.bonus += 5; burst(o.x + o.w / 2, GROUND - o.h / 2, '#f0745e', 9); beep(300, 120, .1); }
                    else if (g.shield) { g.shield = false; g.safe = 1; o.dead = true; burst(o.x + o.w / 2, GROUND - o.h / 2, '#8ae6f0', 10); beep(400, 100, .18, 'triangle'); }
                    else { end(); return; }
                }
            }
            for (const p of g.items) {
                p.x -= speed * dt;
                if (!p.taken && p.x < PX + 22 && p.x + 12 > PX + 2 && p.y + 12 > g.y - 28 && p.y < g.y) {
                    p.taken = true;
                    if (p.kind === 'shield') { g.shield = true; g.bonus += 20; burst(p.x + 8, p.y + 8, '#8ae6f0', 9); beep(520, 1040, .16); if (g.mode === 'play') banner('SHIELD UP'); }
                    else { g.bonus += 10; burst(p.x + 6, p.y + 6, '#d0f88a'); beep(1320, 1760, .06); }
                }
            }
            g.obs = g.obs.filter(o => o.x > -60 && !o.dead); g.items = g.items.filter(p => p.x > -20 && !p.taken);
            if (scoreEl.current) scoreEl.current.textContent = String(score()).padStart(4, '0');
        };
        const draw = () => {
            const d = g.dist, st = STAGES[g.stage % STAGES.length];
            ctx.fillStyle = '#10110e'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = st.sky; ctx.fillRect(0, 60, W, 40);
            ctx.fillStyle = st.low; ctx.fillRect(0, 100, W, 48);
            for (const s of STARS) { ctx.fillStyle = Math.sin(g.t * 1.5 + s.p) > .2 ? '#c9d4b4' : '#5a6150'; ctx.fillRect(s.x, s.y, 1, 1); }
            ctx.fillStyle = st.accent; ctx.globalAlpha = .16; ctx.beginPath(); ctx.arc(236, 82, 44, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
            ctx.fillStyle = st.sky; for (let i = 0; i < 6; i++) ctx.fillRect(190, 84 + i * 8 + ((g.t * 4) % 8), 92, 2 + i * .5);
            ctx.fillStyle = st.low; ctx.fillRect(180, 100, 112, 48);
            for (const tw of TOWERS) {
                const x = ((tw.x - d * .12) % 420 + 420) % 420 - 50;
                ctx.fillStyle = st.tower; ctx.fillRect(Math.round(x), GROUND - tw.h, tw.w, tw.h);
                for (let r = 0; r < tw.h - 8; r += 6) { ctx.fillStyle = Math.sin(g.t * 2 + tw.x + r) > .55 ? st.accent : st.dim; ctx.fillRect(Math.round(x) + 3, GROUND - tw.h + 4 + r, tw.w - 6, 1); }
            }
            ctx.fillStyle = st.ridge;
            for (let x = 0; x < W; x += 4) { const hgt = 10 + Math.round((Math.sin((x + d * .4) * .035) + Math.sin((x + d * .4) * .011)) * 6); ctx.fillRect(x, GROUND - hgt, 4, hgt); }
            ctx.fillStyle = '#0c0e0a'; ctx.fillRect(0, GROUND, W, H - GROUND);
            ctx.fillStyle = st.accent; ctx.fillRect(0, GROUND, W, 1);
            ctx.fillStyle = st.dim; for (let x = -(d % 24); x < W; x += 24) { ctx.fillRect(Math.round(x), GROUND + 6, 10, 1); ctx.fillRect(Math.round(x) + 12, GROUND + 16, 6, 1); }
            for (const p of g.items) {
                if (p.kind === 'shield') sprite(SHIELD, p.x, p.y + Math.sin(g.t * 4) * 3);
                else sprite(CHIP, p.x, p.y + Math.sin(g.t * 5 + p.x * .05) * 2, 2, Math.max(.2, Math.abs(Math.cos(g.t * 4 + p.x * .02))));
            }
            for (const o of g.obs) {
                if (o.type === 'wall') {
                    const x = Math.round(o.x);
                    ctx.fillStyle = '#8a3a2e'; ctx.fillRect(x, GROUND - o.h, o.w, o.h);
                    ctx.fillStyle = '#f0745e'; for (let y = GROUND - o.h; y < GROUND; y += 8) { const off = ((y / 8) | 0) % 2 ? 0 : 7; ctx.fillRect(x + 1, y + 1, off ? 5 : 12, 6); if (off) ctx.fillRect(x + off, y + 1, 6, 6); }
                    ctx.fillStyle = '#f6ffdf'; ctx.fillRect(x - 1, GROUND - o.h - 2, o.w + 2, 2);
                } else if (o.type === 'fly') sprite(FLY, o.x, GROUND - 50 + Math.sin(g.t * 6 + o.x * .03) * 2);
                else for (let i = 0; i < o.w; i += 24) sprite(BUG, o.x + i, GROUND - 16 + (Math.floor(g.t * 6 + i) % 2));
            }
            const air = g.y < GROUND;
            const visible = g.mode === 'over' ? Math.floor(g.overT * 8) % 2 === 0 : g.safe <= 0 || Math.floor(g.t * 16) % 2 === 0;
            if (visible) sprite(air ? BYTE_JUMP : Math.floor(g.dist / 14) % 2 ? BYTE_RUN_A : BYTE_RUN_B, PX, g.y - 28);
            if (g.shield && g.mode !== 'over') { ctx.fillStyle = Math.floor(g.t * 6) % 2 ? '#8ae6f0' : '#f1f1e9'; ctx.fillRect(PX - 3, g.y - 32, 30, 1); ctx.fillRect(PX - 3, g.y + 2, 30, 1); ctx.fillRect(PX - 4, g.y - 31, 1, 33); ctx.fillRect(PX + 27, g.y - 31, 1, 33); }
            for (const s of g.sparks) { ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
        };
        const frame = (now: number) => {
            raf = requestAnimationFrame(frame);
            if (!inView || document.hidden) { last = now; return; }
            const dt = Math.min(.033, (now - (last || now)) / 1000); last = now;
            step(dt); draw();
        };
        press.current = () => {
            if (soundOn.current) wake();
            if (!motion && !g.started) { reset('play'); cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame); return; }
            if (g.mode === 'demo' || (g.mode === 'over' && g.overT > .5)) { reset('play'); return; }
            if (g.mode === 'play') jump();
        };
        const onKey = (e: KeyboardEvent) => {
            keys = e.key === KONAMI[keys] || e.key.toLowerCase() === KONAMI[keys] ? keys + 1 : e.key === KONAMI[0] ? 1 : 0;
            if (keys === KONAMI.length) { keys = 0; if (g.mode === 'play') { g.cheat = 12; banner('CHEAT CODE · INVINCIBLE'); beep(523, 1046, .3); } }
        };
        window.addEventListener('keydown', onKey);
        if (motion || g.started) { setMode(g.mode); raf = requestAnimationFrame(frame); }
        else { setMode('paused'); draw(); }
        return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('keydown', onKey); };
    }, [motion]);
    const state = mode === 'demo' ? 'DEMO' : mode === 'play' ? 'PLAYER 1' : mode === 'over' ? 'GAME OVER' : 'PAUSED';
    return <div className="cabinet"><div className="cab-top"><span className="cab-title"><i />BUG HUNT</span><span className="cab-mode">{state}</span><span className="cab-score">SCORE <b ref={scoreEl}>0000</b><span> · BEST <b ref={bestEl}>0000</b></span></span></div>
        <button type="button" className={`cab-screen ${mode}`} onPointerDown={() => press.current()} onKeyDown={e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) press.current(); } }} aria-label="Press to play Bug Hunt, a mini-game. Then press to jump, and press again in the air to double jump.">
            <canvas ref={canvas} width={W} height={H} aria-hidden="true" />
            <span className="cab-banner" ref={bannerEl} aria-hidden="true" />
            {mode !== 'play' && <span className="cab-overlay">{mode === 'over' ? <><b>GAME OVER</b><em>{final.score} points · reached stage {final.stage}</em><small>Press to retry</small></> : mode === 'paused' ? <><b>MOTION PAUSED</b><small>Press to play</small></> : <small className="blink">▶ Press to play</small>}</span>}
        </button>
        <span className="sr-only" role="status">{mode === 'over' ? `Game over. ${final.score} points. Reached stage ${final.stage}.` : ''}</span><div className="cab-foot"><span ref={stageEl}>{stageLabel(0)}</span><span>TAP OR SPACE = JUMP · TWICE = DOUBLE JUMP</span><button type="button" className="cab-sound" aria-pressed={sound} onClick={toggleSound}>SOUND {sound ? 'ON' : 'OFF'}</button></div></div>;
}
