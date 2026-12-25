import { chromium, firefox, webkit, devices } from 'playwright';
const H=process.env.H;
const P={home:'/',about:'/about/',writing:'/writing/',baze:'/work/baze/',redesign:'/writing/redesign-skill/',sheet:'/writing/the-sheet/',palette:'/writing/palette/',model:'/writing/data-model/',sola:'/writing/sola/',resume:'/resume/',kohome:'/ko/',kobaze:'/ko/work/baze/',kosola:'/ko/writing/sola/'};
const run=async(name,type,opt,shotPages,extra={})=>{
  const b=await type.launch(); const ctx=await b.newContext(opt);
  await ctx.addInitScript(H=>{try{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')}catch{}},H);
  const R={};
  const one=async([n,u])=>{ try{
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()=='error'&&errs.push(m.text().slice(0,200)));
    if(extra.media) await p.emulateMedia(extra.media);
    await p.goto('http://localhost:4321'+u,{waitUntil:'load'});
    const vh=p.viewportSize().height, tall=await p.evaluate(()=>document.documentElement.scrollHeight);
    for(let y=0;y<tall;y+=vh*.75){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(200)}
    await p.waitForTimeout(800); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300);
    R[n]=await p.evaluate(()=>{const o={w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,e:[]};
      for(const e of document.querySelectorAll('main *, header *, footer *')){const r=e.getBoundingClientRect(); if(!r.width||!r.height) continue; o.e.push([e.tagName.toLowerCase()+'.'+(e.getAttribute('class')||''),Math.round(r.x),Math.round(r.y+scrollY),Math.round(r.width),Math.round(r.height),(e.childElementCount?'':e.textContent.trim().slice(0,30))])} return o});
    if(errs.length) console.log('PAGEERR',name,n,JSON.stringify(errs.slice(0,4)));
    if(shotPages.includes(n)||shotPages=='*') await p.screenshot({path:`out/shots/${name}-${n}.jpg`,type:'jpeg',quality:78,fullPage:true,scale:'css'});
    await p.close();
  }catch(e){console.log('ERR',name,n,e.message.slice(0,300))} };
  const L=Object.entries(P); for(let i=0;i<L.length;i+=4) await Promise.all(L.slice(i,i+4).map(one));
  await b.close(); (await import('fs')).writeFileSync(`out/${name}.json`,JSON.stringify(R)); console.log('done',name);
};
const D={viewport:{width:1440,height:900}}, M={viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:true,hasTouch:true};
const {isMobile,...FM}=M;
await Promise.all([
 run('cr-d',chromium,D,[]), run('wk-d',webkit,D,'*'),
]);
await Promise.all([run('cr-m',chromium,M,[]), run('wk-m',webkit,{...devices['iPhone 15'],viewport:{width:390,height:664}},'*')]);
await run('ff-d',firefox,D,'*');
await run('fc',chromium,D,['baze','redesign','sola','model','palette'],{media:{forcedColors:'active'}});
await run('print',chromium,{viewport:{width:760,height:1000}},['baze','redesign','sola','model','palette'],{media:{media:'print'}});
