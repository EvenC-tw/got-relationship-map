// screenshots of 3 houses at phone + desktop; usage: node shots-theme.js <prefix>
const {chromium}=require('playwright-core');const pre=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [w,h,m,tag] of [[390,844,true,'phone'],[1440,900,false,'desktop-1440']]){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:m?3:1});const p=await ctx.newPage();
 await p.addInitScript(()=>localStorage.setItem('gotmap.progress.v1','[3,9]'));
 await p.goto('file://'+__dirname+'/got-relationship-map.html');await p.waitForTimeout(400);
 for(const hh of ['stark','lannister','targaryen','greyjoy']){await p.evaluate(x=>window.GOT.focusHouse(x),hh);await p.waitForTimeout(500);
  await p.screenshot({path:`${__dirname}/${pre}-${tag}-${hh}.png`});}
 await ctx.close();}
await b.close();})();
