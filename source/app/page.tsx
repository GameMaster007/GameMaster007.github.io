'use client';
import { useState, useEffect, useRef } from 'react';
import { EvidenceLab, QuickFacts, ContactComposer } from '../components/portfolio-extras';
import { ArrowUpRight, ArrowDown, ArrowRight, Plus, X, Menu, Download, Copy, Check, Pause, Play, Terminal, Shield, ScanLine, Code2, MapPin } from 'lucide-react';
const projects = [
    { id: '01', title: 'Auto Forensics', subtitle: 'Framework', category: 'DIGITAL FORENSICS', kind: 'forensics', repo: 'https://github.com/GameMaster007/auto-forensics', tags: ['Python', 'Ollama', 'DFIR'], desc: 'Evidence first. Intelligence second.', summary: 'A Python triage tool that drafts forensic findings using open-source language models via Ollama. Every retained finding must cite a hashed artifact.', detail: 'Findings are tied to a file, row or byte offset and SHA-256 hash. Runs can be replayed from a manifest, and evidence is fenced off from model instructions.', status: 'Personal project · Lead developer', note: 'On the roadmap: fine-tuning a domain-specific model.', steps: ['Ingest artifacts', 'Draft findings', 'Verify citations'] },
    { id: '02', title: 'OSINT Insight', subtitle: 'Framework', category: 'OPEN-SOURCE INTELLIGENCE', kind: 'osint', repo: null, tags: ['Python', 'Multi-API', 'Self-hosted'], desc: 'Connect the dots. Keep control.', summary: 'A free and open-source reconnaissance tool for secure, private information gathering, with a modular, multi-API approach.', detail: 'Built for self-hosted deployment, the framework brings information-gathering capabilities together while keeping the operator in control of their deployment.', status: 'Personal project · Lead developer', note: 'Focus: modular reconnaissance and private deployment.', steps: ['Gather signals', 'Connect sources', 'Explore intelligence'] },
    { id: '03', title: 'pcaplens', subtitle: '', category: 'NETWORK FORENSICS', kind: 'pcap', repo: 'https://github.com/GameMaster007/pcaplens', tags: ['PCAP', 'Network forensics'], desc: 'Every packet has a story.', summary: 'An open-source PCAP investigator that triages packet captures into a chain-of-custody findings report.', detail: 'Designed around network investigation, pcaplens connects packet-capture triage with the evidence-handling needs of a forensic workflow.', status: 'Open source · In development', note: 'Currently in development.', steps: ['Read capture', 'Triage packets', 'Report findings'] }
];
const toolkits = [
    { title: 'Build', icon: Code2, line: 'From an idea to something that works.', groups: [['Languages', 'Kotlin', 'Java', 'Python', 'C++', 'JavaScript', 'PHP', 'SQL'], ['Development', 'Android SDK', 'XML layouts', 'Coroutines', 'MVVM concepts', 'Retrofit', 'REST / JSON'], ['Workflow', 'Git', 'Docker']] },
    { title: 'Defend', icon: Shield, line: 'Understand the system. Find the weakness.', groups: [['Investigation', 'Autopsy', 'EnCase', 'Wireshark', 'Metasploit'], ['Security practice', 'Incident response', 'Threat detection', 'Malware analysis', 'Network forensics', 'Vulnerability assessment']] },
    { title: 'Operate', icon: Terminal, line: 'The systems behind the software.', groups: [['Platforms', 'Windows 10 / 11', 'Windows Server 2019', 'Linux', 'macOS', 'FreeBSD'], ['Cloud & workplace', 'Microsoft 365', 'Azure AD', 'AWS basics', 'Azure basics'], ['Standards', 'GDPR', 'ISO/IEC 27001', 'ISO/IEC 27000', 'ISO/IEC 27014']] }
];
function Core({ motion }: {
    motion: boolean;
}) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const c = canvas.current;
        if (!c)
            return;
        const ctx = c.getContext('2d');
        if (!ctx)
            return;
        let frame = 0, t = 0;
        let w = 0, h = 0, inView = true;
        const visibility = new IntersectionObserver(entries => { inView = entries[0].isIntersecting; });
        visibility.observe(c);
        const pointer = { x: 0, y: 0 };
        const size = () => { const r = c.getBoundingClientRect(); w = r.width; h = r.height; const d = Math.min(devicePixelRatio, 2); c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
        size();
        const observer = new ResizeObserver(size);
        observer.observe(c);
        const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); pointer.x = (e.clientX - r.left) / w - .5; pointer.y = (e.clientY - r.top) / h - .5; };
        c.addEventListener('pointermove', move);
        const draw = () => {
            if (document.hidden || !inView) {
                if (motion)
                    frame = requestAnimationFrame(draw);
                return;
            }
            ctx.clearRect(0, 0, w, h);
            const s = Math.min(w, h) / 3.05;
            const a = t * .16 + pointer.x * .35, b = .64 + pointer.y * .3;
            const pts = [];
            for (let i = 0; i < 64; i++) {
                const u = i / 64 * Math.PI * 2;
                for (let j = 0; j < 22; j++) {
                    const v = j / 22 * Math.PI * 2;
                    const twist = .12 * Math.sin(u * 3 + t * .6);
                    let x = (.81 + .31 * Math.cos(v)) * Math.cos(u), y = (.81 + .31 * Math.cos(v)) * Math.sin(u), z = .31 * Math.sin(v) + twist;
                    let xx = x * Math.cos(a) - z * Math.sin(a), zz = x * Math.sin(a) + z * Math.cos(a);
                    let yy = y * Math.cos(b) - zz * Math.sin(b);
                    zz = y * Math.sin(b) + zz * Math.cos(b);
                    const p = 2.8 / (2.8 + zz);
                    pts.push({ x: w / 2 + xx * s * p, y: h / 2 + yy * s * p, z: zz, p });
                }
            }
            pts.sort((a, b) => b.z - a.z);
            for (const p of pts) {
                const alpha = .22 + (1.3 - p.z) / 2.7 * .7;
                ctx.fillStyle = `rgba(204,255,94,${alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, Math.max(.65, 1.13 * p.p), 0, Math.PI * 2);
                ctx.fill();
            }
            if (motion) {
                t += .012;
                frame = requestAnimationFrame(draw);
            }
        };
        draw();
        return () => { cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect(); c.removeEventListener('pointermove', move); };
    }, [motion]);
    return <div className="core-stage"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><canvas ref={canvas} aria-label="Animated three-dimensional particle torus" role="img"/><div className="core-label top"><span className="cross">+</span> CURIOSITY IS THE CORE</div><div className="core-label bottom"><i /> SYSTEMS THINKER <span>01 / ∞</span></div><span className="axis axis-x"/><span className="axis axis-y"/></div>;
}
function ProjectArt({ kind }: {
    kind: string;
}) { return <div className={`project-art ${kind}`} aria-hidden="true">{kind === 'forensics' ? <><div className="file-stack"><span /><span /><div className="artifact"><ScanLine size={32}/><b>ARTIFACT_001</b><small>SHA-256 VERIFIED</small><div className="scan"/><em>0x7f 0a 92 e1</em></div></div><span className="art-caption">EVIDENCE → INSIGHT</span></> : kind === 'osint' ? <><svg viewBox="0 0 420 250"><g className="network-lines">{[[210, 125, 65, 60], [210, 125, 335, 55], [210, 125, 355, 190], [210, 125, 85, 200], [65, 60, 335, 55], [85, 200, 355, 190], [65, 60, 85, 200]].map((p, i) => <line key={i} x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]}/>)}</g>{[[65, 60], [335, 55], [355, 190], [85, 200]].map((p, i) => <g key={i}><circle className="node-halo" cx={p[0]} cy={p[1]} r="15" style={{ animationDelay: `${i * .4}s` }}/><circle cx={p[0]} cy={p[1]} r="4" fill="#c3b0fa"/></g>)}<circle cx="210" cy="125" r="41" fill="#292238" stroke="#b7a0ed"/><circle className="radar-ring" cx="210" cy="125" r="53"/><path d="M197 125h26m-13-13v26" stroke="#dac8ff" strokeWidth="2"/></svg><span className="art-caption">SIGNALS → CONNECTIONS</span></> : <><div className="packet-stream">{Array.from({ length: 5 }, (_, i) => <div key={i} style={{ animationDelay: `${i * -.7}s` }}><span>0{i + 1}</span><i /><i /><i /><b>{['TCP', 'DNS', 'TLS', 'UDP', 'HTTP'][i]}</b></div>)}</div><div className="packet-lens"><ScanLine size={42}/></div><span className="art-caption">PACKETS → FINDINGS</span></>}</div>; }
export default function Home() {
    const [filter, setFilter] = useState('all'), [active, setActive] = useState(0), [selected, setSelected] = useState<number | null>(null), [motion, setMotion] = useState(true), [menu, setMenu] = useState(false), [copied, setCopied] = useState(false), [copyError, setCopyError] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const prevFocus = useRef<HTMLElement | null>(null);
    const [progress, setProgress] = useState(0);
    useEffect(() => { const query = matchMedia('(prefers-reduced-motion: reduce)'); let saved = null; try {
        saved = localStorage.getItem('bc-motion');
    }
    catch { } setMotion(!query.matches && saved !== 'off'); const change = () => setMotion(!query.matches); query.addEventListener('change', change); return () => query.removeEventListener('change', change); }, []);
    useEffect(() => { document.documentElement.dataset.motion = motion ? 'on' : 'off'; }, [motion]);
    useEffect(() => { const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
    } }), { threshold: .12 }); document.querySelectorAll('.reveal').forEach(el => observer.observe(el)); const scroll = () => setProgress(window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100); window.addEventListener('scroll', scroll, { passive: true }); return () => { observer.disconnect(); window.removeEventListener('scroll', scroll); }; }, []);
    useEffect(() => { if (selected !== null) {
        prevFocus.current = document.activeElement as HTMLElement;
        dialog.current?.showModal();
        document.body.style.overflow = 'hidden';
    }
    else {
        dialog.current?.close();
        document.body.style.overflow = '';
        prevFocus.current?.focus();
    } return () => { document.body.style.overflow = ''; }; }, [selected]);
    const copy = async () => { try {
        await navigator.clipboard.writeText('513benchri@gmail.com');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    }
    catch {
        setCopyError(true);
        setTimeout(() => setCopyError(false), 5000);
    } };
    useEffect(() => { document.querySelectorAll(".project-card:not([hidden])").forEach(el => el.classList.add("visible")); }, [filter]);
    const kit = toolkits[active];
    return <><a href="#main" className="skip">Skip to content</a><div className="reading-progress" style={{ width: `${progress}%` }}/><header className="header"><a className="wordmark" href="#home" aria-label="Benjamin Christy home">bc<span>✳</span></a><nav className={menu ? 'nav open' : 'nav'} aria-label="Main navigation">{[['Work', 'work'], ['About', 'about'], ['Toolkit', 'toolkit'], ['Lab', 'lab']].map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}<span>↗</span></a>)}</nav><a className="nav-contact" href="#contact">Let’s talk <ArrowUpRight size={16}/></a><button className="menu-toggle" onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu}>{menu ? <X /> : <Menu />}</button></header>
 <main id="main"><section className="hero wrap" id="home"><div className="hero-top"><span className="eyebrow">BENJAMIN CHRISTY / PORTFOLIO</span><span className="availability"><i /> OPEN TO OPPORTUNITIES</span></div><div className="hero-grid"><div className="hero-copy"><p className="intro">Cybersecurity. Digital forensics. Software.</p><h1><span>Build.</span><span>Break<span className="asterisk">✳</span></span><span className="accent">Investigate.</span></h1><p className="hero-description">I build with curiosity, test with intent, and follow the evidence. Turning complex systems into things we can trust.</p><div className="hero-actions"><a className="button primary" href="#work">Explore my work <ArrowDown size={18}/></a><a className="text-link" href="mailto:513benchri@gmail.com?subject=CV%20request">Request CV <Download size={16}/></a></div></div><div className="hero-visual"><Core motion={motion}/><div className="visual-footnote"><span>SOFTWARE × SECURITY</span><span>ALWAYS EXPLORING ↗</span></div></div></div><div className="hero-bottom"><span><MapPin size={13}/> NORTHOLT, GREATER LONDON</span><p>* Ethically. Always.</p><a href="#work">SCROLL TO DISCOVER <ArrowDown size={13}/></a></div></section>
 <div className="marquee" aria-hidden="true"><div>{Array.from({ length: 4 }, (_, i) => <span key={i}>CURIOUS BY NATURE <b>✳</b> SECURE BY DESIGN <b>✳</b> EVIDENCE OVER ASSUMPTION <b>✳</b></span>)}</div></div>
 <section id="work" className="section wrap"><div className="section-heading reveal"><div><p className="eyebrow"><span>01 /</span> SELECTED WORK</p><h2>Ideas, put<br />to the test<span className="accent">.</span></h2></div><p>A few things I’m building at the intersection<br className="desktop"/> of software, security, and investigation.</p></div><div className="project-filters" role="group" aria-label="Filter projects">{[["all", "All work"], ["forensics", "Digital forensics"], ["osint", "OSINT"], ["pcap", "Network forensics"]].map(([id, label]) => <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}<span>{id === "all" ? "03" : "01"}</span></button>)}</div><div className="projects" data-filtered={filter !== "all"}>{projects.map((p, i) => <button hidden={filter !== "all" && filter !== p.kind} className="project-card reveal" key={p.id} onClick={() => setSelected(i)} style={{ transitionDelay: `${i * 80}ms` }} aria-label={`Explore ${p.title} ${p.subtitle}`}><div className="project-top"><span>{p.id} / {p.category}</span><ArrowUpRight size={20}/></div><ProjectArt kind={p.kind}/><div className="project-copy"><h3>{p.title}{p.subtitle && <><br />{p.subtitle}</>}</h3><p>{p.desc}</p><div className="tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div><div className="project-bottom"><span>{i === 2 ? 'IN DEVELOPMENT' : 'PERSONAL PROJECT'}</span><span className="circle-arrow"><Plus size={17}/></span></div></div></button>)}</div></section>
 <section className="about-section" id="about"><div className="wrap about-grid"><div className="about-mark reveal"><span className="eyebrow">02 / THE PERSON BEHIND THE PROCESS</span><div className="monogram" aria-hidden="true"><div className="monogram-orbit"/><span>b<span className="accent">c</span><sup>✳</sup></span><p>BUILD / BREAK / INVESTIGATE</p></div><span className="coordinate">LONDON, UK <span>SOFTWARE × SECURITY</span></span></div><div className="about-copy reveal"><h2>Curiosity is<br />my default<br /><em>setting.</em></h2><p>I’m Benjamin — a Cybersecurity & Digital Forensics graduate, now studying for a Master’s at Middlesex University.</p><p>I write Kotlin and Java for Android, Python for tooling, and treat every build like someone will try to break it. For me, building and investigating are two sides of the same mindset.</p><div className="about-facts"><span><i /> BASED IN LONDON</span><span>SOFTWARE × SECURITY</span></div></div></div></section>
 <section id="toolkit" className="section wrap toolkit-section"><div className="section-heading reveal"><div><p className="eyebrow"><span>03 /</span> MY TOOLKIT</p><h2>Different tools.<br />One curious mind<span className="accent">.</span></h2></div><p>Code, investigate, understand.<br />The tools I bring to the process.</p></div><div className="toolkit reveal"><div className="toolkit-tabs" role="tablist" aria-label="Technical skills">{toolkits.map((k, i) => <button role="tab" id={`tab-${i}`} key={k.title} aria-controls="skills-panel" aria-selected={active === i} tabIndex={active === i ? 0 : -1} onClick={() => setActive(i)} onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = (active + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 2)) % 3;
        setActive(next);
        document.getElementById(`tab-${next}`)?.focus();
    } }} className={active === i ? 'active' : ''}><span className="tab-index">0{i + 1}</span><k.icon size={21}/>{k.title}<ArrowUpRight size={19}/></button>)}</div><div id="skills-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="toolkit-panel" tabIndex={0}><div key={active} className="kit-content"><p>{kit.line}</p>{kit.groups.map(([title, ...items]) => <div className="skill-group" key={title}><h3>{title}</h3><div>{items.map(item => <span key={item}>{item}</span>)}</div></div>)}</div></div></div></section>
 <EvidenceLab /><section className="journey wrap section" id="journey"><div className="section-heading reveal"><div><p className="eyebrow"><span>05 /</span> THE JOURNEY</p><h2>Always a student.<br />Always building<span className="accent">.</span></h2></div></div><div className="timeline"><article className="timeline-row reveal"><div className="timeline-date"><i /> IN PROGRESS</div><div><span className="eyebrow">MIDDLESEX UNIVERSITY</span><h3>Master’s studies</h3><p>Continuing my cybersecurity education, including CST4552 Penetration Testing.</p></div><span className="timeline-type">EDUCATION <ArrowUpRight size={17}/></span></article><article className="timeline-row reveal"><div className="timeline-date"><i /> 2022 — PRESENT</div><div><span className="eyebrow">REMOTE / OPEN SOURCE</span><h3>Open Source Contributor</h3><p>Bug fixes and features through Git workflows and code review, collaborating with distributed contributors in Agile environments.</p></div><span className="timeline-type">EXPERIENCE <ArrowUpRight size={17}/></span></article><article className="timeline-row reveal"><div className="timeline-date"><i /> 2021 — 2025</div><div><span className="eyebrow">MIDDLESEX UNIVERSITY</span><h3>BSc (Hons) Cybersecurity<br />& Digital Forensics</h3><p>File system investigations, artefact recovery, evidence handling, GDPR, Red/Blue team exercises, and C++.</p></div><span className="timeline-type">EDUCATION <ArrowUpRight size={17}/></span></article></div></section>
 <QuickFacts /><section className="contact" id="contact"><div className="wrap"><div className="contact-top reveal"><p className="eyebrow">07 / NEXT CHAPTER</p><span className="availability"><i /> AVAILABLE FOR OPPORTUNITIES</span></div><div className="contact-title reveal"><h2>Let’s build<br />something <em>better.</em></h2><a className="contact-arrow" href="mailto:513benchri@gmail.com" aria-label="Email Benjamin"><ArrowUpRight /></a></div><div className="contact-bottom reveal"><p>Have a role, a project, or a good question?<br />I’d love to hear from you.</p><div className="email-group"><a href="mailto:513benchri@gmail.com">513benchri@gmail.com</a><button onClick={copy} aria-label={copied ? 'Email copied' : 'Copy email address'}>{copied ? <Check size={18}/> : <Copy size={18}/>}</button><span className="copy-status" role="status">{copied ? 'Copied!' : copyError ? 'Select the address above to copy.' : ''}</span></div></div><ContactComposer /></div></section></main>
 <a href="#home" className={`back-top ${progress > 12 ? "shown" : ""}`} aria-label="Back to top"><ArrowUpRight size={18}/></a><footer className="wrap"><a className="wordmark" href="#home">bc<span>✳</span></a><p>© {new Date().getFullYear()} Benjamin Christy</p><div className="footer-links"><a href="https://www.linkedin.com/in/benjamin-christy-919194186" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14}/></a><a href="https://github.com/GameMaster007" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14}/></a><a href="mailto:513benchri@gmail.com?subject=CV%20request">Request CV <Download size={14}/></a></div><button className="motion-button" aria-pressed={!motion} onClick={() => { setMotion(!motion); try {
        localStorage.setItem("bc-motion", motion ? "off" : "on");
    }
    catch { } }}>{motion ? <Pause size={12}/> : <Play size={12}/>} MOTION {motion ? 'ON' : 'OFF'}</button></footer>
 <dialog ref={dialog} onCancel={() => setSelected(null)} onClick={e => { if (e.target === dialog.current)
        setSelected(null); }} aria-labelledby="project-dialog-title"><button className="modal-close" aria-label="Close project" onClick={() => setSelected(null)}><X /></button>{selected !== null && <div className="modal-content"><span className="eyebrow">PROJECT {projects[selected].id} / {projects[selected].category}</span><h2 id="project-dialog-title">{projects[selected].title}<br />{projects[selected].subtitle}</h2><span className="project-status">{projects[selected].status}</span><ProjectArt kind={projects[selected].kind}/><p className="modal-summary">{projects[selected].summary}</p><p>{projects[selected].detail}</p><div className="project-steps">{projects[selected].steps.map((s, i) => <div key={s}><span>0{i + 1}</span>{s}{i < 2 && <ArrowRight size={16}/>}</div>)}</div><p className="project-note">{projects[selected].note}</p>{projects[selected].repo && <p><a className="text-link" href={projects[selected].repo!} target="_blank" rel="noreferrer">View source on GitHub <ArrowUpRight size={17}/></a></p>}<a className="button primary" href={`mailto:513benchri@gmail.com?subject=${encodeURIComponent(`Let's talk about ${projects[selected].title}`)}`}>Ask me about this project <ArrowUpRight size={17}/></a></div>}</dialog></>;
}
