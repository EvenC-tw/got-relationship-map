// Scroll profile at 390x844 (iPhone UA, DPR 3) with 4x CPU throttle via CDP.
// usage: node perf/profile-scroll.js <label> [file]
const {chromium}=require('playwright-core');const fs=require('fs');
const label=process.argv[2]||'run',file=process.argv[3]||(__dirname+'/../got-relationship-map.html');
const CATS=['devtools.timeline','disabled-by-default-devtools.timeline','disabled-by-default-devtools.timeline.frame','toplevel','cc','blink','viz','benchmark'].join(',');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
 await ctx.addInitScript(()=>{localStorage.setItem('gotmap.progress.v1','[8,6]');localStorage.setItem('gotmap.house.v1','stark');});
 const p=await ctx.newPage();await p.goto('file://'+file);await p.waitForTimeout(800);if(process.env.CSS)await p.addStyleTag({content:process.env.CSS});
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const out={label};
 async function scenario(name,setup,pt,toolbar,wait){
  await p.evaluate(setup);await p.waitForTimeout(wait||300);
  await p.evaluate(()=>{window.__fr=[];window.__lt=[];let last=performance.now();window.__on=true;(function f(t){if(!window.__on)return;window.__fr.push(t-last);last=t;requestAnimationFrame(f);})(last);
   try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration))).observe({type:'longtask'});}catch(e){}});
  const events=[];cdp.on('Tracing.dataCollected',d=>events.push(...d.value));
  await cdp.send('Tracing.start',{categories:CATS,transferMode:'ReportEvents'});
  const g=[];
  for(let k=0;k<2;k++){
   g.push(cdp.send('Input.synthesizeScrollGesture',{x:pt[0],y:pt[1],yDistance:-1400,speed:1400,gestureSourceType:'touch',repeatCount:0}));await g[g.length-1];
   if(toolbar){await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:k%2?844:770,deviceScaleFactor:3,mobile:true});}
   await cdp.send('Input.synthesizeScrollGesture',{x:pt[0],y:pt[1],yDistance:1400,speed:1400,gestureSourceType:'touch'});
   if(toolbar){await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:k%2?770:844,deviceScaleFactor:3,mobile:true});await p.waitForTimeout(300);}
  }
  const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done;cdp.removeAllListeners('Tracing.dataCollected');
  if(toolbar)await cdp.send('Emulation.clearDeviceMetricsOverride');
  const r=await p.evaluate(()=>{window.__on=false;const f=window.__fr.slice(2).sort((a,b)=>a-b),n=f.length,q=x=>+f[Math.min(n-1,Math.floor(n*x))].toFixed(1);
   return {frames:n,p50:q(.5),p95:q(.95),p99:q(.99),max:+f[n-1].toFixed(1),over20ms:f.filter(x=>x>20).length,over34ms:f.filter(x=>x>34).length,longTasks:window.__lt.length,longTaskMs:Math.round(window.__lt.reduce((a,b)=>a+b,0))};});
  const sum={},cnt={};const want=['Paint','RasterTask','Layout','UpdateLayoutTree','PrePaint','Layerize','UpdateLayer','EventDispatch','FunctionCall','TimerFire','HitTest','ScrollLayer','CompositeLayers','Commit','ImageDecodeTask','GPUTask','PaintArtifactCompositor::Update'];
  let resizeEv=0,scrollEv=0;
  events.forEach(e=>{if(e.ph!=='X'||!e.dur)return;if(e.name==='EventDispatch'&&e.args&&e.args.data){if(e.args.data.type==='resize')resizeEv++;if(e.args.data.type==='scroll')scrollEv++;}
   if(want.includes(e.name)){sum[e.name]=(sum[e.name]||0)+e.dur/1000;cnt[e.name]=(cnt[e.name]||0)+1;}});
  const pr=events.filter(e=>e.name==='PipelineReporter'&&e.ph==='b');const st={};pr.forEach(e=>{const a=e.args&&e.args.chrome_frame_reporter;const k=a?a.state:'?';st[k]=(st[k]||0)+1;});r.pipeline=st;
  const pa={};events.filter(e=>e.name==='Paint'&&e.args&&e.args.data).forEach(e=>{const d=e.args.data;const k=(d.nodeName||d.nodeId||'?')+' clip'+(d.clip?Math.round(d.clip[4]-d.clip[0])+'x'+Math.round(d.clip[5]-d.clip[1]):'');pa[k]=(pa[k]||0)+1;});r.paints=pa;
  const rs={};events.filter(e=>e.name==='RasterTask'&&e.dur).forEach(e=>{const k=JSON.stringify(e.args&&e.args.tileData?{l:e.args.tileData.layerId}:'?');rs[k]=(rs[k]||0)+e.dur/1000;});r.rasterByLayer=rs;
  const main=events.filter(e=>e.ph==='X'&&e.name==='RunTask'&&e.dur>50000).length;
  r.traceMs=Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,+v.toFixed(1)]));r.traceCount=cnt;r.mainThreadTasksOver50ms=main;r.resizeEvents=resizeEv;r.scrollEvents=scrollEv;
  r.layers=await layerInfo();out[name]=r;
 }
 async function layerInfo(){await cdp.send('LayerTree.enable');const lt=await new Promise(res=>{cdp.once('LayerTree.layerTreeDidChange',e=>res(e.layers||[]));p.evaluate(()=>document.body.offsetHeight);setTimeout(()=>res([]),1500);});
  await cdp.send('LayerTree.disable');const big=lt.filter(l=>l.drawsContent).map(l=>({w:Math.round(l.width),h:Math.round(l.height),px:Math.round(l.width*l.height)})).sort((a,b)=>b.px-a.px);
  return {drawing:big.length,biggest:big.slice(0,4).map(x=>x.w+'x'+x.h),totalMpx:+(big.reduce((a,x)=>a+x.px,0)/1e6).toFixed(2)};}
 await scenario('houseStark_rightAfterSwitch',()=>{window.GOT.close&&window.GOT.close();window.GOT.focusHouse('nw');window.GOT.focusHouse('stark');window.scrollTo(0,0);},[200,600],false,300);
 await scenario('houseStark_steady',()=>{window.GOT.focusHouse('stark');window.scrollTo(0,0);},[200,600],false,2800);
 await scenario('houseStark_toolbar',()=>{window.scrollTo(0,0);},[200,600],true,500);
 await scenario('focusJon_steady',()=>{window.GOT.focusHouse('nw');document.getElementById('n-jon').click();},[200,600],false,2800);
 fs.writeFileSync(__dirname+'/scroll-'+label+'.json',JSON.stringify(out,null,1));
 for(const k of Object.keys(out).filter(k=>k!=='label')){const r=out[k];const pc=Object.values(r.paints).reduce((a,b)=>a+b,0);console.log(k.padEnd(28),JSON.stringify({p95:r.p95,max:r.max,frames:r.frames,over20:r.over20ms,longTasks:r.longTasks,raster:r.traceMs.RasterTask,paintEvents:pc,paintMs:r.traceMs.Paint,layoutMs:r.traceMs.Layout||0,styleMs:r.traceMs.UpdateLayoutTree||0,scriptMs:+((r.traceMs.FunctionCall||0)+(r.traceMs.TimerFire||0)).toFixed(1),resizeEvents:r.resizeEvents}));if(process.env.V)console.log('  paints',JSON.stringify(r.paints),'rasterByLayer',JSON.stringify(Object.fromEntries(Object.entries(r.rasterByLayer).map(([k,v])=>[k,Math.round(v)]))));if(process.env.V)console.log('  raster',r.traceMs.RasterTask,'paint',r.traceMs.Paint,'pipeline',JSON.stringify(r.pipeline));}
 await b.close();})();
