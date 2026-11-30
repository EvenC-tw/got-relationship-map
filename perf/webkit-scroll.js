// WebKit (Playwright's WebKit build, the engine behind Safari) scroll smoothness at 390x844, DPR 3, touch.
// Scrolls 24px per frame for ~4s with requestAnimationFrame and records frame intervals. usage: node perf/webkit-scroll.js file.html [runs]
const {webkit}=require('playwright-core');
const file=process.argv[2],runs=+(process.argv[3]||3);
(async()=>{const b=await webkit.launch();const agg={};
for(let run=0;run<runs;run++){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{localStorage.setItem('gotmap.progress.v1','[8,6]');localStorage.setItem('gotmap.house.v1','stark');});
 const p=await ctx.newPage();await p.goto('file://'+file);if(process.env.CSS)await p.addStyleTag({content:process.env.CSS});await p.waitForTimeout(1500);
 const SC=async(name,setup,wait,inEgo)=>{await p.evaluate(setup);await p.waitForTimeout(wait);
  const r=await p.evaluate((inEgo)=>new Promise(res=>{const el=inEgo?document.getElementById('ego'):document.scrollingElement;const f=[];let last=performance.now(),dir=1,t0=last;
   (function step(t){f.push(t-last);last=t;const max=el.scrollHeight-el.clientHeight;if(el.scrollTop>=max-1)dir=-1;else if(el.scrollTop<=0)dir=1;el.scrollTop+=24*dir;if(t-t0<4000)requestAnimationFrame(step);else res(f.slice(2));})(last);}),inEgo);
  (agg[name]=agg[name]||[]).push(...r);};
 await SC('house (Stark, S8E6) right after switching',()=>{window.GOT.focusHouse('nw');window.GOT.focusHouse('stark');window.scrollTo(0,0);},200,false);
 await SC('house (Stark, S8E6) steady',()=>{window.scrollTo(0,0);},2500,false);
 await SC('focused view (Jon, S8E6)',()=>{window.GOT.focusHouse('nw');document.getElementById('n-jon').click();},2500,true);
 await ctx.close();}
const out={};for(const [k,f] of Object.entries(agg)){f.sort((a,b)=>a-b);const n=f.length,q=x=>+f[Math.min(n-1,Math.floor(n*x))].toFixed(1);
 out[k]={frames:n,avgMs:+(f.reduce((a,b)=>a+b,0)/n).toFixed(2),p95:q(.95),p99:q(.99),max:+f[n-1].toFixed(1),framesOver20ms:f.filter(x=>x>20).length,framesOver34ms:f.filter(x=>x>34).length};}
console.log(JSON.stringify(out,null,1));await b.close();})();
