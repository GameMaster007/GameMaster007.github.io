import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const vite=resolve('node_modules/vite/bin/vite.js');
for(const args of [['build','--config','standalone/vite.config.ts'],['build','--config','standalone/vite.config.ts','--ssr','standalone/prerender.tsx','--outDir','.prerender']]){const r=spawnSync(process.execPath,[vite,...args],{stdio:'inherit'});if(r.status!==0)process.exit(r.status||1)}
const {render}=await import(pathToFileURL(resolve('.prerender/prerender.js')).href);
let html=readFileSync('out/index.html','utf8').replace('<!--PRERENDER-->',render());
let metadata='';
if(process.env.SITE_URL){const url=new URL(process.env.SITE_URL);if(!['https:','http:'].includes(url.protocol))throw new Error('SITE_URL must be an HTTP(S) website URL');url.search='';url.hash='';if(!url.pathname.endsWith('/'))url.pathname+='/';const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');const base=escape(url.href);metadata=`<link rel="canonical" href="${base}"/><meta property="og:url" content="${base}"/><meta property="og:image" content="${escape(new URL('social-card.png',url).href)}"/><meta name="twitter:image" content="${escape(new URL('social-card.png',url).href)}"/>`;writeFileSync('out/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc></url></urlset>`);writeFileSync('out/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${url.href}sitemap.xml\n`)}else{writeFileSync('out/robots.txt','User-agent: *\nAllow: /\n')}
html=html.replace('<!--SITE_METADATA-->',metadata);
// Inline the stylesheet so the first paint needs no extra request, and preload the two fonts used above the fold.
const link=html.match(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/);
if(link&&!process.env.INLINE_ASSETS){const css=readFileSync('out/'+link[1],'utf8');const fonts=[/silkscreen-latin-400-normal-[\w-]+\.woff2/,/space-grotesk-latin-wght-normal-[\w-]+\.woff2/].map(r=>css.match(r)?.[0]).filter(Boolean);const preload=fonts.map(f=>`<link rel="preload" as="font" type="font/woff2" crossorigin href="./assets/${f}"/>`).join('');html=html.replace(link[0],()=>preload+'<style>'+css.replaceAll('url(./','url(./assets/')+'</style>');rmSync('out/'+link[1])}
writeFileSync('out/index.html',html);rmSync('.prerender',{recursive:true,force:true});
console.log('Standalone portfolio ready in out/. No server runtime, login, API keys or database required.');
