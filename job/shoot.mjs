import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const L={docs:'https://www.mongodb.com/docs/',atlas:'https://www.mongodb.com/docs/atlas/getting-started/',ui:'https://mongodb.github.io/chatbot/ui',design:'https://www.mongodb.design/',chatwin:'https://www.mongodb.design/component/chat-window/live-example',msg:'https://www.mongodb.design/component/message/live-example',table:'https://www.mongodb.design/component/table/live-example',lgsb:'https://mongodb.github.io/leafygreen-ui/'};
await Promise.all(Object.entries(L).map(async([n,u])=>{const p=await b.newPage(); try{
 await p.setViewport({width:1280,height:900,deviceScaleFactor:2});
 const r=await p.goto(u,{waitUntil:'domcontentloaded',timeout:40000}); await new Promise(r=>setTimeout(r,14000));
 const i=await p.evaluate(()=>({t:document.title,u:location.href,h:document.documentElement.scrollHeight,btn:[...document.querySelectorAll('button,input,textarea')].map(e=>(e.innerText||e.placeholder||e.ariaLabel||'').trim().slice(0,40)).filter(Boolean).slice(0,40),links:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>/chat|storybook|message|table/i.test(h)).slice(0,25),text:document.body.innerText.slice(0,500)}));
 console.log(n,r.status(),JSON.stringify(i)); await p.screenshot({path:`out/shots/${n}.png`});}catch(e){console.log('ERR',n,e.message)}}));
await b.close();
