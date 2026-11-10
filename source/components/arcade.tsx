'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PALETTE, BYTE_RUN_A, BYTE_RUN_B, BYTE_JUMP, BUG, CHIP } from '../lib/sprites';

/* ---------- Collectible chips: shared state ---------- */
export const CHIP_TOTAL = 6;
type Arcade = { got: Set<string>; collect: (id: string) => void; toast: string; done: boolean };
const ArcadeContext = createContext<Arcade>({ got: new Set(), collect: () => { }, toast: '', done: false });
export function ArcadeProvider({ children }: { children: ReactNode }) {
    const [got, setGot] = useState<Set<string>>(new Set());
    const [toast, setToast] = useState('');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const collect = useCallback((id: string) => {
        setGot(prev => {
            if (prev.has(id)) return prev;
            const next = new Set(prev).add(id);
            setToast(next.size === CHIP_TOTAL ? `All ${CHIP_TOTAL} chips recovered. Evidence complete.` : `Chip recovered · ${next.size} of ${CHIP_TOTAL}`);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setToast(''), next.size === CHIP_TOTAL ? 5200 : 2200);
            return next;
        });
    }, []);
    const value = useMemo(() => ({ got, collect, toast, done: got.size === CHIP_TOTAL }), [got, collect, toast]);
    return <ArcadeContext.Provider value={value}>{children}</ArcadeContext.Provider>;
}

/* ---------- Pixel sprite as crisp SVG (safe to pre-render) ---------- */
export function Sprite({ map, size = 2, className }: { map: string[]; size?: number; className?: string }) {
    const rects: ReactNode[] = [];
    map.forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
            const ch = row[x];
            if (ch === '.') { x++; continue; }
            let run = 1;
            while (row[x + run] === ch) run++;
            rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} fill={PALETTE[ch]} />);
            x += run;
        }
    });
    return <svg className={className} width={map[0].length * size} height={map.length * size} viewBox={`0 0 ${map[0].length} ${map.length}`} shapeRendering="crispEdges" aria-hidden="true">{rects}</svg>;
}
/** Two-frame running loop, toggled with a stepped CSS animation. */
export function Runner({ size = 2 }: { size?: number }) {
    return <span className="runner" aria-hidden="true"><Sprite map={BYTE_RUN_A} size={size} className="frame-a" /><Sprite map={BYTE_RUN_B} size={size} className="frame-b" /></span>;
}

/* ---------- A chip the visitor can collect ---------- */
export function Chip({ id, n }: { id: string; n: number }) {
    const { got, collect } = useContext(ArcadeContext);
    const has = got.has(id);
    return <button type="button" className={`chip ${has ? 'got' : ''}`} disabled={has} onClick={() => collect(id)} aria-label={has ? `Chip ${n} collected` : `Collect hidden chip ${n} of ${CHIP_TOTAL}`}><Sprite map={CHIP} size={3} /><i /><i /><i /><i /></button>;
}

/* ---------- Header HUD: current stage + chip count ---------- */
const STAGES: [string, string][] = [['home', 'START'], ['work', 'STAGE 01 · WORK'], ['about', 'STAGE 02 · ABOUT'], ['toolkit', 'STAGE 03 · TOOLKIT'], ['lab', 'STAGE 04 · LAB'], ['journey', 'STAGE 05 · JOURNEY'], ['faq', 'STAGE 06 · FAQ'], ['contact', 'FINAL STAGE']];
export function Hud() {
    const { got } = useContext(ArcadeContext);
    const [stage, setStage] = useState(STAGES[0][1]);
    useEffect(() => {
        const update = () => {
            let label = STAGES[0][1];
            for (const [id, name] of STAGES) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top < window.innerHeight * .45) label = name;
            }
            setStage(label);
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, []);
    return <div className="hud" aria-label={`${stage}. ${got.size} of ${CHIP_TOTAL} hidden chips collected.`}><span className="hud-stage" key={stage}>{stage}</span><span className={`hud-chips ${got.size ? 'on' : ''}`} key={got.size}><Sprite map={CHIP} size={2} />{got.size}/{CHIP_TOTAL}</span></div>;
}

/* ---------- Reading progress with a runner on the leading edge ---------- */
export function ProgressRunner() {
    const bar = useRef<HTMLDivElement>(null);
    const [far, setFar] = useState(false);
    useEffect(() => {
        const scroll = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
            bar.current?.style.setProperty('--p', String(p));
            setFar(p > .12);
        };
        scroll();
        window.addEventListener('scroll', scroll, { passive: true });
        window.addEventListener('resize', scroll);
        return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('resize', scroll); };
    }, []);
    return <><div className="reading-progress" ref={bar} aria-hidden="true"><div className="reading-fill" /><Runner size={2} /></div><a href="#home" className={`back-top ${far ? 'shown' : ''}`} aria-label="Back to top"><ArrowUpRight size={18} /></a></>;
}

/* ---------- Toast + completion burst ---------- */
export function ArcadeToast() {
    const { toast, done } = useContext(ArcadeContext);
    return <div className={`arcade-toast ${toast ? 'shown' : ''} ${done ? 'done' : ''}`} role="status" aria-live="polite">{toast && <><Sprite map={CHIP} size={3} /><span>{toast}</span>{done && <span className="burst" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--a': `${i * 20}deg`, '--d': `${70 + (i * 37) % 60}px` } as CSSProperties} />)}</span>}</>}</div>;
}

/* ---------- Card tilt that follows the pointer ---------- */
export function tiltHandlers() {
    return {
        onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
            if (e.pointerType === 'touch' || document.documentElement.dataset.motion === 'off') return;
            const el = e.currentTarget, r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            el.style.setProperty('--ry', `${(x - .5) * 9}deg`);
            el.style.setProperty('--rx', `${(.5 - y) * 7}deg`);
            el.style.setProperty('--mx', `${x * 100}%`);
            el.style.setProperty('--my', `${y * 100}%`);
        },
        onPointerLeave: (e: ReactPointerEvent<HTMLElement>) => {
            e.currentTarget.style.setProperty('--ry', '0deg');
            e.currentTarget.style.setProperty('--rx', '0deg');
        }
    };
}

/* ---------- Journey rail: fills as you scroll, runner on the leading edge ---------- */
export function useJourneyRail() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const update = () => {
            const r = el.getBoundingClientRect();
            const p = Math.max(0, Math.min(1, (window.innerHeight * .62 - r.top) / r.height));
            el.style.setProperty('--p', String(p));
            el.querySelectorAll<HTMLElement>('.timeline-row').forEach(row => row.classList.toggle('cleared', (row.offsetTop + 34) / r.height <= p));
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
    }, []);
    return ref;
}

/* ---------- Bug Hunt: a one-button pixel runner ---------- */
const W = 320, H = 180, GROUND = 148, PX = 48;
type Obstacle = { x: number; w: number; passed: boolean };
type Pickup = { x: number; y: number; taken: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };
type Game = { mode: 'demo' | 'play' | 'over'; t: number; dist: number; next: number; y: number; vy: number; obs: Obstacle[]; chips: Pickup[]; sparks: Spark[]; bonus: number; overT: number; started: boolean };
const fresh = (mode: Game['mode'], started: boolean): Game => ({ mode, t: 0, dist: 0, next: 260, y: GROUND, vy: 0, obs: [], chips: [], sparks: [], bonus: 0, overT: 0, started });
const TOWERS = Array.from({ length: 9 }, (_, i) => ({ x: i * 46 + (i * 17) % 13, w: 16 + (i * 7) % 14, h: 26 + (i * 23) % 44 }));
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % 92, p: (i * 1.7) % 6 }));
export function BugHunt({ motion }: { motion: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const scoreEl = useRef<HTMLElement>(null), bestEl = useRef<HTMLElement>(null);
    const game = useRef<Game>(fresh('demo', false));
    const best = useRef(0);
    const press = useRef<() => void>(() => { });
    const [mode, setMode] = useState<'demo' | 'play' | 'over' | 'paused'>('demo');
    const [final, setFinal] = useState(0);
    useEffect(() => {
        const c = canvas.current, ctx = c?.getContext('2d');
        if (!c || !ctx) return;
        try { best.current = Number(localStorage.getItem('bc-bughunt-best')) || 0; } catch { }
        if (bestEl.current) bestEl.current.textContent = String(best.current).padStart(4, '0');
        let g = game.current, raf = 0, last = 0, inView = true;
        const io = new IntersectionObserver(e => { inView = e[0].isIntersecting; });
        io.observe(c);
        const score = () => Math.floor(g.dist / 20) + g.bonus;
        const sprite = (map: string[], x: number, y: number, s = 2, squeeze = 1) => {
            const w = map[0].length;
            map.forEach((row, ry) => { for (let rx = 0; rx < w; rx++) { const ch = row[rx]; if (ch === '.') continue; ctx.fillStyle = PALETTE[ch]; ctx.fillRect(Math.round(x + (w * s * (1 - squeeze)) / 2 + rx * s * squeeze), Math.round(y + ry * s), Math.max(1, Math.ceil(s * squeeze)), s); } });
        };
        const burst = (x: number, y: number, c: string, n = 7) => { for (let i = 0; i < n; i++) g.sparks.push({ x, y, vx: Math.cos(i * 2.4) * (30 + (i * 13) % 40), vy: -40 - (i * 29) % 70, life: .5, c }); };
        const end = () => {
            g.mode = 'over'; g.overT = 0;
            const s = score();
            burst(PX + 12, g.y - 14, '#f0745e', 12);
            if (s > best.current) { best.current = s; try { localStorage.setItem('bc-bughunt-best', String(s)); } catch { } if (bestEl.current) bestEl.current.textContent = String(s).padStart(4, '0'); }
            setFinal(s); setMode('over');
        };
        const step = (dt: number) => {
            g.t += dt;
            for (const s of g.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 300 * dt; s.life -= dt; }
            g.sparks = g.sparks.filter(s => s.life > 0);
            if (g.mode === 'over') { g.overT += dt; if (g.overT > 9) { game.current = g = fresh('demo', true); setMode('demo'); } return; }
            const speed = Math.min(275, 150 + g.dist / 90);
            g.dist += speed * dt;
            g.vy += 820 * dt; g.y += g.vy * dt;
            if (g.y >= GROUND) { if (g.vy > 200) burst(PX + 12, GROUND, '#6f7466', 3); g.y = GROUND; g.vy = 0; }
            if (g.dist >= g.next) {
                const wide = g.dist > 1400 && (Math.floor(g.dist) % 10) < 3, w = wide ? 48 : 24, x = W + 20;
                g.obs.push({ x, w, passed: false });
                if (Math.floor(g.dist) % 5 < 3) g.chips.push({ x: x - 24, y: 114, taken: false }, { x: x + w / 2 - 6, y: 90, taken: false }, { x: x + w + 12, y: 114, taken: false });
                else for (let i = 0; i < 3; i++) g.chips.push({ x: x + w + 70 + i * 20, y: 130, taken: false });
                g.next = g.dist + 190 + ((Math.floor(g.dist) * 7) % 140) + speed * .35;
            }
            const onGround = g.y >= GROUND;
            for (const o of g.obs) {
                o.x -= speed * dt;
                if (g.mode === 'demo' && onGround && o.x > PX && o.x - (PX + 24) <= .415 * speed - (24 + o.w) / 2) g.vy = -340;
                if (!o.passed && o.x + o.w < PX) { o.passed = true; g.bonus += 5; }
                if (g.mode === 'play' && o.x + 3 < PX + 20 && o.x + o.w - 3 > PX + 4 && g.y > GROUND - 13) { end(); return; }
            }
            for (const p of g.chips) {
                p.x -= speed * dt;
                if (!p.taken && p.x < PX + 22 && p.x + 12 > PX + 2 && p.y + 12 > g.y - 28 && p.y < g.y) { p.taken = true; g.bonus += 10; burst(p.x + 6, p.y + 6, '#d0f88a'); }
            }
            g.obs = g.obs.filter(o => o.x > -60); g.chips = g.chips.filter(p => p.x > -20 && !p.taken);
            if (scoreEl.current) scoreEl.current.textContent = String(score()).padStart(4, '0');
        };
        const draw = () => {
            const d = g.dist;
            ctx.fillStyle = '#10110e'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#131610'; ctx.fillRect(0, 60, W, 40);
            ctx.fillStyle = '#171b12'; ctx.fillRect(0, 100, W, 48);
            for (const s of STARS) { ctx.fillStyle = Math.sin(g.t * 1.5 + s.p) > .2 ? '#c9d4b4' : '#5a6150'; ctx.fillRect(s.x, s.y, 1, 1); }
            // Signal sun with scan cuts
            ctx.fillStyle = '#d0f88a'; ctx.globalAlpha = .16; ctx.beginPath(); ctx.arc(236, 82, 44, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
            ctx.fillStyle = '#131610'; for (let i = 0; i < 6; i++) ctx.fillRect(190, 84 + i * 8 + ((g.t * 4) % 8), 92, 2 + i * .5);
            ctx.fillStyle = '#171b12'; ctx.fillRect(180, 100, 112, 48);
            // Far server towers
            for (const tw of TOWERS) {
                const x = ((tw.x - d * .12) % 420 + 420) % 420 - 50;
                ctx.fillStyle = '#1f2619'; ctx.fillRect(Math.round(x), GROUND - tw.h, tw.w, tw.h);
                for (let r = 0; r < tw.h - 8; r += 6) { ctx.fillStyle = Math.sin(g.t * 2 + tw.x + r) > .55 ? '#d0f88a' : '#33402a'; ctx.fillRect(Math.round(x) + 3, GROUND - tw.h + 4 + r, tw.w - 6, 1); }
            }
            // Near ridge
            ctx.fillStyle = '#263019';
            for (let x = 0; x < W; x += 4) { const hgt = 10 + Math.round((Math.sin((x + d * .4) * .035) + Math.sin((x + d * .4) * .011)) * 6); ctx.fillRect(x, GROUND - hgt, 4, hgt); }
            // Ground
            ctx.fillStyle = '#0c0e0a'; ctx.fillRect(0, GROUND, W, H - GROUND);
            ctx.fillStyle = '#d0f88a'; ctx.fillRect(0, GROUND, W, 1);
            ctx.fillStyle = '#3d4a2c'; for (let x = -(d % 24); x < W; x += 24) { ctx.fillRect(Math.round(x), GROUND + 6, 10, 1); ctx.fillRect(Math.round(x) + 12, GROUND + 16, 6, 1); }
            for (const p of g.chips) sprite(CHIP, p.x, p.y + Math.sin(g.t * 5 + p.x * .05) * 2, 2, Math.max(.2, Math.abs(Math.cos(g.t * 4 + p.x * .02))));
            for (const o of g.obs) for (let i = 0; i < o.w; i += 24) sprite(BUG, o.x + i, GROUND - 16 + (Math.floor(g.t * 6 + i) % 2));
            const air = g.y < GROUND;
            if (g.mode !== 'over' || Math.floor(g.overT * 8) % 2 === 0) sprite(air ? BYTE_JUMP : Math.floor(g.dist / 14) % 2 ? BYTE_RUN_A : BYTE_RUN_B, PX, g.y - 28);
            for (const s of g.sparks) { ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
        };
        const frame = (now: number) => {
            raf = requestAnimationFrame(frame);
            if (!inView || document.hidden) { last = now; return; }
            const dt = Math.min(.033, (now - (last || now)) / 1000); last = now;
            step(dt); draw();
        };
        const run = motion || g.started;
        press.current = () => {
            if (!motion && !g.started) { game.current = g = fresh('play', true); setMode('play'); cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame); return; }
            if (g.mode === 'demo' || (g.mode === 'over' && g.overT > .5)) { game.current = g = fresh('play', true); setMode('play'); return; }
            if (g.mode === 'play' && g.y >= GROUND) { g.vy = -340; }
        };
        if (run) { setMode(g.mode); raf = requestAnimationFrame(frame); }
        else { setMode('paused'); draw(); }
        return () => { cancelAnimationFrame(raf); io.disconnect(); };
    }, [motion]);
    const label = mode === 'demo' ? 'DEMO' : mode === 'play' ? 'PLAYER 1' : mode === 'over' ? 'GAME OVER' : 'PAUSED';
    return <div className="cabinet"><div className="cab-top"><span className="cab-title"><i />BUG HUNT</span><span className="cab-mode">{label}</span><span className="cab-score">SCORE <b ref={scoreEl}>0000</b><span> · BEST <b ref={bestEl}>0000</b></span></span></div>
        <button type="button" className={`cab-screen ${mode}`} onPointerDown={() => press.current()} onKeyDown={e => { if ([' ', 'Enter', 'ArrowUp'].includes(e.key)) { e.preventDefault(); if (!e.repeat) press.current(); } }} aria-label="Bug Hunt mini-game. Press to start, then press to jump over the bugs.">
            <canvas ref={canvas} width={W} height={H} aria-hidden="true" />
            {mode !== 'play' && <span className="cab-overlay">{mode === 'over' ? <><b>GAME OVER</b><em>{final} points</em><small>Press to retry</small></> : mode === 'paused' ? <><b>MOTION PAUSED</b><small>Press to play</small></> : <small className="blink">▶ Press to play</small>}</span>}
        </button>
        <div className="cab-foot"><span>TAP OR SPACE = JUMP</span><span>DODGE BUGS · GRAB CHIPS</span></div></div>;
}
