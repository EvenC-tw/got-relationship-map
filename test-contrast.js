// WCAG contrast of text over the themed background, every house, phone + desktop. Renders text transparent,
// screenshots, and for each text element takes the worst (closest-luminance) background pixel in its box.
const {chromium}=require('playwright-core');const {PNG}=require('pngjs');
const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
const CR=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out={};
for(const [w,h,m] of [[390,844,true],[1440,900,false]]){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m});const p=await ctx.newPage();
 await p.addInitScript(()=>localStorage.setItem('gotmap.progress.v1','[8,6]'));await p.goto('file://'+__dirname+'/got-relationship-map.html');await p.waitForTimeout(400);
 const hs=await p.evaluate(()=>[...document.querySelectorAll('.hbtn')].map(x=>x.dataset.h));const res={};
 for(const hh of hs){await p.evaluate(x=>window.GOT.focusHouse(x),hh);await p.waitForTimeout(600);if(process.argv[2]==='notheme')await p.evaluate(()=>{document.getElementById('hbg').style.display='none';document.documentElement.style.removeProperty('--hedge');document.documentElement.style.removeProperty('--ht1b');});
  const items=await p.evaluate(()=>{const sel='#houses .nm,#houses .en,#houses .role,#houses .hsub,#houses .ety-l,#houses h2,.cnt,footer';const r=[];
   document.querySelectorAll(sel).forEach(e=>{if(e.closest('.dead'))return;const b=e.getBoundingClientRect();if(b.width<2||b.bottom<0||b.top>innerHeight)return;
    const c=getComputedStyle(e).color.match(/[\d.]+/g).map(Number);r.push({t:e.className||e.tagName,c,x:b.left,y:b.top,w:b.width,h:b.height,px:parseFloat(getComputedStyle(e).fontSize)});});
   const st=document.createElement('style');st.id='hide';st.textContent='*{color:transparent!important;text-shadow:none!important}';document.head.appendChild(st);return r;});
  await p.waitForTimeout(50);const png=PNG.sync.read(await p.screenshot());await p.evaluate(()=>document.getElementById('hide').remove());
  let worst=99,wt=null;for(const it of items){const a=[];for(let y=Math.max(0,Math.round(it.y+3));y<Math.min(h,it.y+it.h-3);y+=2)for(let x=Math.max(0,Math.round(it.x+3));x<Math.min(w,it.x+it.w-3);x+=2){const i=(y*w+x)*4;a.push(CR(it.c,[png.data[i],png.data[i+1],png.data[i+2]]));}if(!a.length)continue;a.sort((x,y)=>x-y);const mn=a[Math.floor(a.length*.05)];
   if(mn<worst){worst=mn;wt=it.t+' '+it.px+'px';}}
  res[hh]={worst:+worst.toFixed(2),at:wt,n:items.length};}
 out[w]=res;await ctx.close();}
const sum={};for(const W in out){const v=Object.values(out[W]).map(x=>x.worst);sum[W]={min:Math.min(...v),worstHouse:Object.keys(out[W]).find(k=>out[W][k].worst===Math.min(...v)),at:Object.values(out[W]).find(x=>x.worst===Math.min(...v)).at};}console.log(JSON.stringify({mode:process.argv[2]||'theme',summary:sum,perHouse:out}));await b.close();})();
