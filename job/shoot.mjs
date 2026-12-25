import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const H=process.env.H, list=JSON.parse(fs.readFileSync('../pages.json'));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none'],headless:'new'});
await Promise.all(list.widths.map(async([w,h,m])=>{for(const path of list.paths){
 const p=await b.newPage();await p.setViewport({width:w,height:h,isMobile:!!m,hasTouch:!!m,deviceScaleFactor:1});
 await p.evaluateOnNewDocument((H)=>{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')},H);
 try{await p.goto('http://localhost:4321'+path,{waitUntil:'networkidle0'});
 const n=`${w}-${path.replace(/\W+/g,'_')}`;await p.screenshot({path:`../out/shots/${n}-fold.png`});
 const T=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<T;y+=h*0.8){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await new Promise(r=>setTimeout(r,250));}
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await new Promise(r=>setTimeout(r,400));
 await p.screenshot({path:`../out/shots/${n}.jpg`,type:'jpeg',quality:70,fullPage:true});console.log(n,T)}catch(e){console.log('ERR',path,e.message)}await p.close();}}));
await b.close();
