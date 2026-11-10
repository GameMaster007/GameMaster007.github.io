'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PALETTE, BYTE_RUN_A, BYTE_RUN_B, BYTE_JUMP, CHIP } from '../lib/sprites';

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

/* ---------- Shared scroll loop: one rAF-throttled listener, measurements cached between resizes ---------- */
const scrollSubs = new Set<() => void>(), measureSubs = new Set<() => void>();
let loopBound = false, queued = false;
function subscribeScroll(measure: () => void, onScroll: () => void) {
    if (!loopBound) {
        loopBound = true;
        const run = () => { queued = false; scrollSubs.forEach(f => f()); };
        const kick = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
        const remeasure = () => { measureSubs.forEach(f => f()); kick(); };
        window.addEventListener('scroll', kick, { passive: true });
        window.addEventListener('resize', remeasure);
        new ResizeObserver(remeasure).observe(document.body);
    }
    measureSubs.add(measure); scrollSubs.add(onScroll);
    measure(); onScroll();
    return () => { measureSubs.delete(measure); scrollSubs.delete(onScroll); };
}

/* ---------- Header HUD: current stage + chip count ---------- */
const STAGES: [string, string][] = [['home', 'START'], ['work', 'STAGE 01 · WORK'], ['about', 'STAGE 02 · ABOUT'], ['toolkit', 'STAGE 03 · TOOLKIT'], ['lab', 'STAGE 04 · LAB'], ['journey', 'STAGE 05 · JOURNEY'], ['faq', 'STAGE 06 · FAQ'], ['contact', 'FINAL STAGE']];
export function Hud() {
    const { got } = useContext(ArcadeContext);
    const [stage, setStage] = useState(STAGES[0][1]);
    useEffect(() => {
        let tops: [number, string][] = [];
        return subscribeScroll(
            () => { tops = STAGES.map(([id, name]) => { const el = document.getElementById(id); return [el ? el.getBoundingClientRect().top + window.scrollY : Infinity, name]; }); },
            () => { const y = window.scrollY + window.innerHeight * .45; let label = STAGES[0][1]; for (const [top, name] of tops) if (top < y) label = name; setStage(label); });
    }, []);
    return <div className="hud" role="group" aria-label={`${stage}. ${got.size} of ${CHIP_TOTAL} hidden chips collected.`}><span className="hud-stage" key={stage}>{stage}</span><span className={`hud-chips ${got.size ? 'on' : ''}`} key={got.size}><Sprite map={CHIP} size={2} />{got.size}/{CHIP_TOTAL}</span></div>;
}

/* ---------- Reading progress with a runner on the leading edge ---------- */
export function ProgressRunner() {
    const fill = useRef<HTMLDivElement>(null), runner = useRef<HTMLSpanElement>(null);
    const [far, setFar] = useState(false);
    useEffect(() => {
        let max = 0, width = 0;
        return subscribeScroll(
            () => { max = document.documentElement.scrollHeight - window.innerHeight; width = document.documentElement.clientWidth; },
            () => {
                const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
                if (fill.current) fill.current.style.transform = `scaleX(${p})`;
                if (runner.current) runner.current.style.transform = `translateX(${p * width}px) translateX(-100%)`;
                setFar(p > .12);
            });
    }, []);
    return <><div className="reading-progress" aria-hidden="true"><div className="reading-fill" ref={fill} /><span className="progress-runner" ref={runner}><Runner size={2} /></span></div><a href="#home" className={`back-top ${far ? 'shown' : ''}`} aria-label="Back to top"><ArrowUpRight size={18} /></a></>;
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
        const fill = el.querySelector<HTMLElement>('.rail-fill'), runner = el.querySelector<HTMLElement>('.rail-runner');
        const rows = Array.from(el.querySelectorAll<HTMLElement>('.timeline-row'));
        let top = 0, height = 1, marks: number[] = [], lastP = -1, lastN = -1;
        return subscribeScroll(
            () => { const r = el.getBoundingClientRect(); top = r.top + window.scrollY; height = r.height || 1; marks = rows.map(row => (row.offsetTop + 34) / height); lastP = -1; lastN = -1; },
            () => {
                const p = Math.max(0, Math.min(1, (window.scrollY + window.innerHeight * .62 - top) / height));
                if (p === lastP) return;
                lastP = p;
                if (fill) fill.style.transform = `scaleY(${p})`;
                if (runner) runner.style.transform = `translateY(${p * height}px) translateY(-100%)`;
                const n = marks.filter(m => m <= p).length;
                if (n !== lastN) { lastN = n; rows.forEach((row, i) => row.classList.toggle('cleared', marks[i] <= p)); }
            });
    }, []);
    return ref;
}

/* ---------- 60-second summary, styled as a character card ---------- */
const PROFILE: [string, string][] = [
    ['CLASS', 'Security analyst in training'],
    ['BASE', 'London, UK'],
    ['EDUCATION', 'MSc Cybersecurity, part-time, in progress · BSc (Hons) Cybersecurity & Digital Forensics, Middlesex University'],
    ['CURRENT ROLE', 'Vascular Imaging Administrator, NHS (part-time)'],
    ['LOADOUT', 'Python · Wireshark · Nmap · Linux · Windows · Git'],
    ['LOOKING FOR', 'SOC analyst · IT and service desk support · digital forensics']
];
export function PlayerCard() {
    return <section className="player wrap reveal" aria-labelledby="player-title"><div className="player-sprite" aria-hidden="true"><Sprite map={BYTE_RUN_A} size={8} /><span>PLAYER 1</span></div><div><p className="eyebrow" id="player-title"><span>60-SECOND SUMMARY /</span> FOR RECRUITERS IN A HURRY</p><dl>{PROFILE.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><div className="player-links"><a className="button primary" href="#contact">Get in touch <ArrowUpRight size={17} /></a><a className="text-link" href="https://www.linkedin.com/in/benjamin-christy-919194186" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15} /></a><a className="text-link" href="https://github.com/GameMaster007" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a></div></div></section>;
}

/* ---------- Reward for finding every chip ---------- */
export function RewardScreen() {
    const { done } = useContext(ArcadeContext);
    const [open, setOpen] = useState(false);
    const first = useRef<HTMLAnchorElement>(null);
    useEffect(() => {
        if (!done) return;
        const t = setTimeout(() => setOpen(true), 900);
        return () => clearTimeout(t);
    }, [done]);
    useEffect(() => {
        if (!open) return;
        first.current?.focus();
        const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [open]);
    if (!open) return null;
    return <div className="reward" role="dialog" aria-modal="true" aria-labelledby="reward-title" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}><div className="reward-card"><span className="burst" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--a': `${i * 20}deg`, '--d': `${120 + (i * 37) % 90}px` } as CSSProperties} />)}</span><Sprite map={BYTE_JUMP} size={6} /><div className="reward-chips" aria-hidden="true">{Array.from({ length: CHIP_TOTAL }, (_, i) => <Sprite key={i} map={CHIP} size={3} />)}</div><h2 id="reward-title">Evidence complete</h2><p>You found all six chips. That is the kind of thoroughness I bring to an investigation.</p><div className="reward-actions"><a ref={first} className="button primary" href="#contact" onClick={() => setOpen(false)}>Let’s talk <ArrowUpRight size={17} /></a><button type="button" className="text-link" onClick={() => setOpen(false)}>Keep exploring</button></div></div></div>;
}
