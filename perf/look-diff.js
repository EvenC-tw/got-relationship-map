// Pixel difference between two builds (phone 390x844 and desktop 1440x900), steady state after the house highlight fades
const {chromium}=require('playwright-core');const {PNG}=require('pngjs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out={};
for(const [w,h,m] of [[390,844,true],[1440,900,false]]){const shots=[];
 for(const f of process.argv.slice(2,4)){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m});
  await ctx.addInitScript(()=>{localStorage.setItem('gotmap.progress.v1','[8,6]');localStorage.setItem('gotmap.house.v1','stark');});
  const p=await ctx.newPage();await p.goto('file://'+f);await p.waitForTimeout(2900);const buf=await p.screenshot({clip:{x:0,y:0,width:w,height:h-140}});shots.push(PNG.sync.read(buf));
  await p.screenshot({path:f.replace(/\.html$/,'')+'-'+w+'.png'});await ctx.close();}
 const [a,c]=shots;let sum=0,mx=0,n=0,over8=0;for(let i=0;i<a.data.length;i+=4){let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(a.data[i+k]-c.data[i+k]));sum+=d;mx=Math.max(mx,d);n++;if(d>8)over8++;}
 out[w]={meanDiff:+(sum/n).toFixed(2),maxDiff:mx,pctPixelsOver8:+(100*over8/n).toFixed(2)};}
console.log(JSON.stringify(out));await b.close();})();
