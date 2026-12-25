import puppeteer from 'puppeteer-core';
const H=process.env.H, b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for (const L of ['','ko']) for (const [w,h] of [[1440,900],[1024,768],[390,844],[320,640]]) { const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.evaluateOnNewDocument(H=>{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')},H);
  await p.goto(`http://localhost:4321/${L?L+'/':''}writing/redesign-skill/?still=1`,{waitUntil:'networkidle0'}); await p.evaluate(async()=>{for(const i of document.querySelectorAll('.refs img')){i.loading='eager';await i.decode()}});
  for (const c of ['refs','day']) { const r=await p.evaluate(c=>{const r=document.querySelector('.prose .'+c).getBoundingClientRect();return {y:r.top+scrollY,h:r.height}},c); await p.screenshot({path:`out/shots/${c}-${L||'en'}-${w}.png`,clip:{x:0,y:r.y-150,width:w,height:r.h+300},captureBeyondViewport:true}); console.log(c,L,w,r.h); }
  await p.close(); }
await b.close();
