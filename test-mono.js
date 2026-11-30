// English-name typography + fresh-visit default check, at 390x844, 1440x900, 1920x1080
const {chromium}=require('playwright-core');
const URL=process.argv[2]||'file://'+__dirname+'/got-relationship-map.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out={};
for(const [w,h,m] of [[390,844,true],[1440,900,false],[1920,1080,false]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(500);
 const r={freshProgress:await p.evaluate(()=>document.getElementById('progress').textContent),freshSelect:await p.evaluate(()=>[...document.querySelectorAll('select')].map(s=>s.value).join(','))};
 const CHECK=()=>{const bad=[];let n=0;const fonts=new Set(),sizes=new Set();
  document.querySelectorAll('.en,h1 small,.hhead h2 small,.ety-en,.ety .m').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;n++;const cs=getComputedStyle(e);fonts.add(cs.fontFamily.split(',')[0]);sizes.add(cs.fontSize);
   if(e.scrollWidth>e.clientWidth+1&&cs.display!=='inline')bad.push('overflow '+e.textContent);
   const box=e.closest('.node,.ecard,.ego-center,.gl-item,.hhead,h1,.ety-l');if(box){const q=box.getBoundingClientRect();if(r.right>q.right+1||r.left<q.left-1||r.bottom>q.bottom+1)bad.push('outside '+e.textContent);}
   if(!/mono|Menlo|SF Mono/i.test(cs.fontFamily))bad.push('not mono '+e.textContent);});
  return {n,bad,fonts:[...fonts],sizes:[...sizes]};};
 const agg={n:0,bad:[],sizes:new Set()};const add=x=>{agg.n+=x.n;agg.bad.push(...x.bad);x.sizes.forEach(s=>agg.sizes.add(s));agg.font=x.fonts};
 for(const ep of [[1,1],[4,9],[8,6]]){await p.evaluate(e=>{const s=document.querySelectorAll('select');s[0].value=e[0];s[0].dispatchEvent(new Event('change'));s[1].value=e[1];s[1].dispatchEvent(new Event('change'));},ep);await p.waitForTimeout(150);
  const hs=await p.evaluate(()=>[...document.querySelectorAll('.hbtn')].map(x=>x.dataset.h));
  for(const hh of hs){await p.evaluate(x=>window.GOT.focusHouse(x),hh);await p.waitForTimeout(40);add(await p.evaluate(CHECK));
   const ids=await p.evaluate(()=>[...document.querySelectorAll('.node')].slice(0,3).map(n=>n.dataset.id));
   for(const id of ids){await p.evaluate(i=>document.getElementById('n-'+i).click(),id);await p.waitForTimeout(40);add(await p.evaluate(CHECK));await p.evaluate(()=>{const b=document.getElementById('egoBack');if(b&&getComputedStyle(b).display!=='none'&&!matchMedia('(min-width:1024px)').matches)b.click();});}}
  await p.click('#glosBtn');await p.waitForTimeout(150);add(await p.evaluate(CHECK));await p.click('#glosClose');}
 r.englishNames={elementsChecked:agg.n,problems:agg.bad.slice(0,10),problemCount:agg.bad.length,sizes:[...agg.sizes],firstFont:agg.font};
 await p.reload();await p.waitForTimeout(400);r.afterReloadProgress=await p.evaluate(()=>document.getElementById('progress').textContent);r.errs=errs;out[w]=r;await ctx.close();}
console.log(JSON.stringify(out,null,1));await b.close();})();
