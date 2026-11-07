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
writeFileSync('out/index.html',html.replace('<!--SITE_METADATA-->',metadata));rmSync('.prerender',{recursive:true,force:true});
console.log('Standalone portfolio ready in out/. No server runtime, login, API keys or database required.');
