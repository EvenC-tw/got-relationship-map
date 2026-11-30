// avatar screenshots: node shots-avatars.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const go=async(w,h,m,ep,house,who,name)=>{const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:m?3:1});const p=await ctx.newPage();
 await p.addInitScript(([e,hh])=>{localStorage.setItem('gotmap.progress.v1',JSON.stringify(e));localStorage.setItem('gotmap.house.v1',hh);},[ep,house]);
 await p.goto('file://'+__dirname+'/got-relationship-map.html');await p.waitForTimeout(2600);
 if(who){await p.evaluate(i=>document.getElementById('n-'+i).click(),who);await p.waitForTimeout(400);}
 await p.screenshot({path:__dirname+'/'+name});await ctx.close();};
await go(390,844,true,[4,9],'lannister',null,'avatars-phone-s4e9-lannister.png');
await go(390,844,true,[8,6],'nw','jon','avatars-phone-s8e6-focus-jon.png');
await go(1440,900,false,[3,9],'stark','bran','avatars-desktop-1440-s3e9-stark-bran.png');
await b.close();})();
