import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import pm from 'pixelmatch'; import {PNG} from 'pngjs';
const H=process.env.H, L=JSON.parse(fs.readFileSync('../pages.json')), S=ms=>new Promise(r=>setTimeout(r,ms));
const Q=L.widths.flatMap(w=>L.paths.map(p=>[w,p])); let same=0,diff=0;
await Promise.all([...Array(4)].map(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none'],headless:'new'});
 for(let j;j=Q.shift();){const [[w,h,m,mode],path]=j,n=`${w}${mode||''}-${path.replace(/\W+/g,'_')}`,im=[],hs=[];
  try{for(const port of [4001,4002]){const p=await b.newPage();await p.setViewport({width:w,height:h,isMobile:!!m,hasTouch:!!m});
   if(mode==='print')await p.emulateMediaType('print');if(mode==='reduced')await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
   await p.evaluateOnNewDocument((H)=>{localStorage.setItem('sp-preview',H);sessionStorage.setItem('sp-intro','1')},H);
   await p.goto(`http://localhost:${port}${path}?still=1`,{waitUntil:'load',timeout:15000});
   await p.evaluate(async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.race([Promise.all([...document.images].map(i=>i.decode().catch(()=>0))),new Promise(r=>setTimeout(r,4000))]);document.getAnimations().forEach(a=>{try{a.finish()}catch(e){a.cancel()}})});
   await S(350);hs.push(await p.evaluate(()=>[...document.querySelectorAll('main figure,main h2')].map(e=>Math.round(e.getBoundingClientRect().top+scrollY)).join()));im.push(PNG.sync.read(Buffer.from(await p.screenshot({fullPage:true}))));await p.close();}
   const [x,y]=im;if(x.width!==y.width||x.height!==y.height){diff++;console.log('DIFF',n,`${x.width}x${x.height} -> ${y.width}x${y.height}`);fs.writeFileSync(`../out/diff/${n}-a.png`,PNG.sync.write(x));fs.writeFileSync(`../out/diff/${n}-b.png`,PNG.sync.write(y));continue}
   const d=new PNG({width:x.width,height:x.height}),k=pm(x.data,y.data,d.data,x.width,x.height,{threshold:.05});
   if(k){diff++;let t=1e9,bt=0;for(let i=0;i<d.data.length;i+=4)if(d.data[i]===255&&d.data[i+1]===0){const r=Math.floor(i/4/x.width);t=Math.min(t,r);bt=Math.max(bt,r)}console.log('DIFF',n,k+'px','rows',t,bt);const pts=[];for(let i=0;i<d.data.length&&pts.length<12;i+=4)if(d.data[i]===255&&d.data[i+1]===0)pts.push([i/4%x.width,Math.floor(i/4/x.width)]);if(hs[0]!==hs[1])console.log('   moved',hs[0].slice(0,200),'|',hs[1].slice(0,200));console.log('   at',JSON.stringify(pts));if(path.includes('/lab/')||k>2000){fs.writeFileSync(`../out/diff/${n}-a.png`,PNG.sync.write(x));fs.writeFileSync(`../out/diff/${n}-b.png`,PNG.sync.write(y));}}else same++;
  }catch(e){diff++;console.log('ERR',n,e.message)}}await b.close();}));
console.log('same',same,'different',diff);
