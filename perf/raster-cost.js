// Cost to raster the whole page once (what a phone pays as new tiles scroll into view), 4x CPU, DPR 3.
// Forces 10 full repaints by nudging a CSS variable on <html>, measures RasterTask+Paint from a trace.
const {chromium}=require('playwright-core');
const file=process.argv[2]||(__dirname+'/../got-relationship-map.html');
const VARIANTS=JSON.parse(process.env.VARIANTS||'{"as-is":""}');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const res={};
for(const [name,css] of Object.entries(VARIANTS)){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{localStorage.setItem('gotmap.progress.v1','[8,6]');localStorage.setItem('gotmap.house.v1','stark');});
 const p=await ctx.newPage();await p.goto('file://'+file);if(css)await p.addStyleTag({content:css});
 await p.addStyleTag({content:'html.__r1 body{outline:1px solid transparent}'});await p.waitForTimeout(2800);
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const ev=[];cdp.on('Tracing.dataCollected',d=>ev.push(...d.value));
 await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,cc',transferMode:'ReportEvents'});
 for(let i=0;i<10;i++){await p.evaluate(()=>{document.documentElement.classList.toggle('__r1');document.body.style.setProperty('--nudge',Math.random());document.body.style.backgroundColor=document.body.style.backgroundColor?'':'#efdfbb';});await p.waitForTimeout(250);}
 const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done;
 const sum=n=>+(ev.filter(e=>e.name===n&&e.dur).reduce((a,e)=>a+e.dur,0)/1000/10).toFixed(1);
 res[name]={rasterMsPerFullRepaint:sum('RasterTask'),paintMsPerFullRepaint:sum('Paint')};await ctx.close();}
console.log(JSON.stringify(res,null,1));await b.close();})();
