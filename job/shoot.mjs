import puppeteer from 'puppeteer-core';
const H=process.env.H, b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'}), S=ms=>new Promise(r=>setTimeout(r,ms));
const go=async([L,w,h,m])=>{ const p=await b.newPage(); await p.setViewport({width:w,height:h,isMobile:!!m,hasTouch:!!m,deviceScaleFactor:w<500?2:1});
 await p.evaluateOnNewDocument(H=>{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')},H);
 await p.goto('http://localhost:4321'+L+'/writing/data-model/?still=1',{waitUntil:'networkidle0',timeout:40000}).catch(e=>console.log(e.message)); const T=`${L?'ko':'en'}-${w}`;
 const tall=await p.evaluate(()=>document.documentElement.scrollHeight); for(let y=0;y<tall;y+=h){await p.evaluate(y=>scrollTo(0,y),y);await S(80)} await p.evaluate(()=>scrollTo(0,0)); await S(300);
 await p.screenshot({path:`out/shots/full-${T}.jpg`,type:'jpeg',quality:80,fullPage:true});
 for(const [n,q] of [['refs','.refs'],['lead','.pbody > .lead']]){const e=await p.$(q); await e.evaluate(e=>e.scrollIntoView({block:'center'})); await S(150); await e.screenshot({path:`out/shots/${n}-${T}.png`});}
 if(w===1440||w===390){await p.evaluate(()=>{const e=[...document.querySelectorAll('.prose p')].find(e=>/Wrapped goes further|랩드는 거기서/.test(e.textContent));e.scrollIntoView({block:'center'})});await S(200);await p.screenshot({path:`out/shots/text-${T}.png`}); await p.evaluate(()=>document.querySelector('.lead a.zoom').click()); await S(700); await p.screenshot({path:`out/shots/open-${T}.png`});}
 await p.close(); };
for(const L of ['','/ko']) await Promise.all([[1440,900],[1024,768],[768,1024,1],[390,844,1]].map(v=>go([L,...v]).catch(e=>console.log(L,v,e.message)))); await b.close();
