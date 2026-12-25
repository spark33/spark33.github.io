import puppeteer from 'puppeteer-core';import fs from 'fs';
const H=process.env.H,cfg=JSON.parse(fs.readFileSync('../cfg.json'));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none'],headless:'new'});
const m={};
for(const s of cfg.sites)for(const w of cfg.widths){const p=await b.newPage();await p.setViewport({width:w,height:cfg.h||1024,deviceScaleFactor:1});
await p.evaluateOnNewDocument(H=>{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')},H);
for(const path of cfg.paths){await p.goto(`http://localhost:432${s}${path}?still=1`,{waitUntil:'networkidle0'});
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>document.querySelector('.grown')?.scrollIntoView({block:'start',behavior:'instant'}));await p.evaluate(()=>scrollBy(0,-120));await new Promise(r=>setTimeout(r,400));await (await p.$('#result'))?.screenshot({path:`../out/r-${s}-${w}-${path.replace(/\W+/g,'_')}.png`});
const n=`${s}-${w}-${path.replace(/\W+/g,'_')}`;
await p.screenshot({path:`../out/${n}.jpg`,type:'jpeg',quality:80,fullPage:true});
m[n]=await p.evaluate(()=>{const ln=e=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].filter(x=>x.width>2).map(x=>Math.round(x.bottom/6))).size};
return{H:document.documentElement.scrollHeight,over:document.documentElement.scrollWidth-innerWidth,h1:ln(document.querySelector('h1')),lead:[...document.querySelectorAll('.page-head .lead')].map(e=>[ln(e.querySelector('p')||e),Math.round(e.getBoundingClientRect().width)]),h2:[...document.querySelectorAll('main h2')].map(e=>[e.textContent.trim().slice(0,60),ln(e),Math.round(e.getBoundingClientRect().width)])}});
}await p.close()}
fs.writeFileSync('../out/m.json',JSON.stringify(m,null,0));await b.close();
