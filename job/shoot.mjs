import puppeteer from 'puppeteer-core'; import fs from 'fs';
const H=process.env.H, b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const P={home:'/',about:'/about/',writing:'/writing/',baze:'/work/baze/',redesign:'/writing/redesign-skill/',sheet:'/writing/the-sheet/',palette:'/writing/palette/',model:'/writing/data-model/',sola:'/writing/sola/',resume:'/resume/',kohome:'/ko/',kosheet:'/ko/writing/the-sheet/'};
const S=ms=>new Promise(r=>setTimeout(r,ms));
const open=async(u,w,h,q='')=>{const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
 await p.evaluateOnNewDocument(H=>{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')},H);return p};
for (const [n,u] of Object.entries(P)) { try {
  // weight before and after scrolling
  const p=await open(u,390,844); const R=[]; p.on('response',async r=>{const l=r.headers()['content-length'];R.push([r.url().replace('http://localhost:4321',''),+l||0])});
  await p.goto('http://localhost:4321'+u,{waitUntil:'networkidle0'}); const first=R.reduce((a,x)=>a+x[1],0), k=R.length;
  const tall=await p.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<tall;y+=600){await p.evaluate(y=>scrollTo(0,y),y);await S(200)}
  const all=R.reduce((a,x)=>a+x[1],0); console.log('WEIGHT',n,'first',Math.round(first/1024)+'KB',k,'all',Math.round(all/1024)+'KB',R.length,R.sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]+' '+Math.round(x[1]/1024)).join(', '));
  await S(500); await p.evaluate(()=>scrollTo(0,0)); await S(300); await p.screenshot({path:`out/shots/${n}-390.jpg`,type:'jpeg',quality:75,fullPage:true}); await p.close();
  // keyboard walk at 1440
  const q=await open(u,1440,900); await q.goto('http://localhost:4321'+u+'?still=1',{waitUntil:'networkidle0'}); const walk=[]; let prev='';
  for(let i=0;i<70;i++){ await q.keyboard.press('Tab'); await S(30); const s=await q.evaluate(()=>{const e=document.activeElement; if(!e||e===document.body) return 'BODY'; const r=e.getBoundingClientRect(),c=getComputedStyle(e); return e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')+' "'+((e.getAttribute('aria-label')||e.innerText||'').trim().replace(/\s+/g,' ').slice(0,60))+'" @'+Math.round(r.x)+','+Math.round(r.y)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' o='+c.outlineStyle+' '+c.outlineWidth+(c.boxShadow!=='none'?' sh':'')+(r.bottom<0||r.top>innerHeight?' OFFSCREEN':'')}); if(s==='BODY'&&i>2)break; walk.push(s);} 
  console.log('WALK',n+'\n  '+walk.join('\n  '));
  console.log('HEADS',n,await q.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,h4')].map(h=>h.tagName[1]+':'+h.innerText.replace(/\s+/g,' ').slice(0,60)).join(' | ')));
  await q.evaluate(()=>scrollTo(0,0)); const t2=await q.evaluate(()=>document.documentElement.scrollHeight); for(let y=0;y<t2;y+=700){await q.evaluate(y=>scrollTo(0,y),y);await S(150)} await q.evaluate(()=>scrollTo(0,0)); await S(300);
  await q.screenshot({path:`out/shots/${n}-1440.jpg`,type:'jpeg',quality:75,fullPage:true});
  const ax=await q.accessibility.snapshot({interestingOnly:true}); fs.writeFileSync(`out/ax-${n}.txt`,(function f(x,d){return '  '.repeat(d)+x.role+' '+JSON.stringify((x.name||'').slice(0,200))+(x.description?' desc='+x.description.slice(0,80):'')+'\n'+(x.children||[]).map(c=>f(c,d+1)).join('')})(ax,0));
  await q.close(); } catch(e){console.log('ERR',n,e.message)} }
await b.close();
