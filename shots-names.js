// screenshots of the English-name notes; usage: node shots-names.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [w,h,m,tag] of [[390,844,true,'phone'],[1440,900,false,'desktop-1440'],[1920,1080,false,'desktop-1920']]){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:m?3:1});const p=await ctx.newPage();
 await p.addInitScript(()=>localStorage.setItem('gotmap.progress.v1','[3,5]'));
 await p.goto('file://'+__dirname+'/got-relationship-map.html');await p.waitForTimeout(400);
 await p.evaluate(()=>window.GOT.focusHouse('baratheon'));await p.waitForTimeout(500);await p.screenshot({path:`${__dirname}/names-${tag}-s3e5-baratheon.png`});
 await p.evaluate(()=>window.GOT.focusHouse('nw'));await p.waitForTimeout(200);await p.evaluate(()=>document.getElementById('n-jon').click());await p.waitForTimeout(400);await p.screenshot({path:`${__dirname}/names-${tag}-s3e5-focus-jon.png`});
 await p.evaluate(()=>window.GOT.close());await p.click('#glosBtn');await p.waitForTimeout(300);await p.screenshot({path:`${__dirname}/names-${tag}-s3e5-glossary.png`});
 await ctx.close();}
await b.close();})();
