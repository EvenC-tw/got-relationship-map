const {chromium}=require('playwright-core');
// geometry check run inside the page: sample every line path, count sample points that fall inside any card (excluding a 4px zone at path endpoints)
const GEOM=(scope)=>{
 const cardsSel=scope==='ego'?'#ego .ecard, #ego .ego-center, #ego .egrp':'#houses .node';
 const lineSel=scope==='ego'?'#egoSvg .ln':'svg.arcs .ln';
 const cards=[...document.querySelectorAll(cardsSel)].map(c=>c.getBoundingClientRect());
 const paths=[...document.querySelectorAll(lineSel)].map(g=>g.tagName==='g'?g.querySelector('path'):g);
 let samples=0,inside=0,bad=[];
 paths.forEach((p,pi)=>{const L=p.getTotalLength(),m=p.getScreenCTM();
  const pt=t=>{const q=p.getPointAtLength(t);return {x:m.a*q.x+m.c*q.y+m.e,y:m.b*q.x+m.d*q.y+m.f};};
  const a=pt(0),b=pt(L);
  for(let t=0;t<=L;t+=2){const q=pt(t);samples++;
   if(Math.hypot(q.x-a.x,q.y-a.y)<4||Math.hypot(q.x-b.x,q.y-b.y)<4)continue;
   if(cards.some(r=>q.x>r.left+1&&q.x<r.right-1&&q.y>r.top+1&&q.y<r.bottom-1)){inside++;if(bad.length<5)bad.push(pi);}}});
 const labels=[...document.querySelectorAll(scope==='ego'?'#ego .elabel':'.none')].map(l=>l.getBoundingClientRect());
 let overlaps=0;for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){const A=labels[i],B=labels[j];if(A.left<B.right-0.5&&B.left<A.right-0.5&&A.top<B.bottom-0.5&&B.top<A.bottom-0.5)overlaps++;}
 // labels must also not be covered by any line
 let labelHits=0;
 return {lines:paths.length,cards:cards.length,samples,samplesInsideCards:inside,labels:labels.length,labelOverlaps:overlaps};
};
const TIMER=`window.__time=function(fn){var t0=performance.now();fn();var sync=performance.now()-t0;return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(function(){r({syncMs:+sync.toFixed(1),toPaintMs:+(performance.now()-t0).toFixed(1)});});});});};`;
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
 const page=await ctx.newPage();const errs=[];
 page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await page.goto('file://'+__dirname+'/got-relationship-map.html');await page.waitForTimeout(500);
 await page.evaluate(TIMER);
 const results={defaultProgress:await page.evaluate(()=>document.getElementById('progress').textContent),defaultHouse:await page.evaluate(()=>window.__stats.house)};
 // legend toggle
 await page.tap('#legBtn');await page.waitForTimeout(200);
 results.legend={openAfterTap:await page.evaluate(()=>!document.getElementById('legend').hidden)};
 await page.screenshot({path:__dirname+'/legend-open.png'});
 await page.tap('#legClose');await page.waitForTimeout(150);
 results.legend.closedAfterTap=await page.evaluate(()=>document.getElementById('legend').hidden);
 const gl=async()=>page.evaluate(()=>{const items=[...document.querySelectorAll('.gl-item')];const w=document.querySelector('.gl-item[data-term="westeros"] p');const exp=window.GOT.termsAt(window.__stats.cur);return {open:!document.getElementById('glossary').hidden,items:items.length,expected:exp.length,onePerTerm:items.every(i=>i.querySelectorAll('p').length===1),westeros:w?w.textContent:null,chips:[...document.querySelectorAll('.chip')].map(c=>c.textContent+(c.disabled?'(off)':'')+(c.getAttribute('aria-pressed')==='true'?'*':'')),count:document.getElementById('glosCount').textContent,empty:(document.querySelector('#glosList .empty')||{}).textContent||null,chipsUnder44:[...document.querySelectorAll('.chip')].filter(c=>c.getBoundingClientRect().height<44).length};});
 results.glossary={};
 await page.tap('#glosBtn');await page.waitForTimeout(200);results.glossary.S1E3=await gl();
 await page.screenshot({path:__dirname+'/glossary-open.png'});
 await page.fill('#glosQ','長城');await page.waitForTimeout(100);results.glossary.S1E3_search長城=await gl();await page.fill('#glosQ','');
 await page.tap('.chip[data-cat="生物"]');await page.waitForTimeout(100);results.glossary.S1E3_chip生物=await gl();results.glossary.S1E3_chip生物.allCat=await page.evaluate(()=>[...document.querySelectorAll('.gl-item')].every(i=>i.getAttribute('data-cat')==='生物'));await page.screenshot({path:__dirname+'/glossary-chip.png'});await page.tap('.chip[data-cat=""]');
 await page.fill('#glosQ','');
 await page.tap('#legBtn');await page.waitForTimeout(150);
 results.glossary.mutuallyExclusive=await page.evaluate(()=>document.getElementById('glossary').hidden&&!document.getElementById('legend').hidden);
 await page.tap('#legClose');
 results.glossary.buttonSizes=await page.evaluate(()=>['glosBtn','legBtn'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return i+':'+Math.round(r.width)+'x'+Math.round(r.height);}));
 for(const [s,e,who] of [[1,3,'jon'],[4,9,'tyrion'],[8,6,'jon']]){
  const tag=`s${s}e${e}`;
  const epT=await page.evaluate(([s,e])=>window.__time(()=>{const S=document.getElementById('selS'),E=document.getElementById('selE');S.value=s;S.dispatchEvent(new Event('change'));E.value=e;E.dispatchEvent(new Event('change'));}),[String(s),String(e)]);
  await page.evaluate(()=>window.GOT.focusHouse('stark'));await page.waitForTimeout(300);
  const st=await page.evaluate(()=>{const S=window.__stats;const btns=[...document.querySelectorAll('.hbtn')].map(b=>b.textContent);
   const exp=window.GOT.HOUSES.filter(h=>window.GOT.stateAt(S.cur).list.some(o=>o.house===h.id)).map(h=>h.zh);
   const small=[...document.querySelectorAll('.hbtn,.node,select,#legBtn')].filter(b=>{const r=b.getBoundingClientRect();return r.height<44||r.width<44;}).length;
   return {progress:document.getElementById('progress').textContent,visibleChars:S.chars,relationships:S.rels,houses:btns,housesCorrect:JSON.stringify(exp)===JSON.stringify(btns),tapTargetsUnder44:small};});
  st.episodeSwitch=epT;
  await page.screenshot({path:`${__dirname}/${tag}-default.png`});
  // every house: tap button, time it, check geometry and DOM size
  st.perHouse={};const hT=[];
  for(const h of st.houses){
   const id=await page.evaluate(zh=>[...document.querySelectorAll('.hbtn')].find(b=>b.textContent===zh).getAttribute('data-h'),h);
   const t=await page.evaluate(id=>window.__time(()=>document.querySelector('.hbtn[data-h="'+id+'"]').click()),id);hT.push(t.toPaintMs);
   const g=await page.evaluate(GEOM,'default');
   const dom=await page.evaluate(()=>({sections:document.querySelectorAll('section.house').length,cards:document.querySelectorAll('#houses .node').length,pressed:document.querySelector('.hbtn[aria-pressed="true"]').textContent,glow:!!document.querySelector('section.house.focus'),dots:document.querySelectorAll('svg.arcs circle').length,domNodes:document.getElementsByTagName('*').length}));
   st.perHouse[h]={cards:dom.cards,sections:dom.sections,pressed:dom.pressed===h,glow:dom.glow,lineGroups:g.lines,connectionDots:dom.dots,samplesInsideCards:g.samplesInsideCards,domElements:dom.domNodes};
  }
  st.houseSwitchMs={min:Math.min(...hT),max:Math.max(...hT),avg:+(hT.reduce((a,b)=>a+b,0)/hT.length).toFixed(1)};
  await page.tap('.hbtn[data-h="stark"]');await page.waitForTimeout(2200);
  st.glowClearedAfter2s=await page.evaluate(()=>!document.querySelector('section.house.focus'));
  await page.screenshot({path:`${__dirname}/${tag}-default-stark.png`});
  // focus a character
  const houseOf=await page.evaluate(w=>window.GOT.stateAt(window.__stats.cur).vis[w].house,who);
  await page.evaluate(h=>window.GOT.focusHouse(h),houseOf);await page.waitForTimeout(200);
  st.focusMs=await page.evaluate(w=>window.__time(()=>document.getElementById('n-'+w).click()),who);
  st.focus=await page.evaluate(()=>({open:document.body.classList.contains('ego-open'),center:document.querySelector('#egoC .nm').textContent,role:document.querySelector('#egoC .role').textContent,neighbours:document.querySelectorAll('#ego .ecard').length,
   houseCardsHiddenBehind:document.querySelectorAll('#houses .node').length,
   rows:[...document.querySelectorAll('#ego .ecard')].map(c=>c.querySelector('.nm').textContent+'（'+c.querySelector('.hs').textContent+'）：'+[...c.querySelectorAll('.elabel')].map(l=>l.firstChild.textContent).join('／')),small:[...document.querySelectorAll('#ego .ecard,#egoBack')].filter(b=>b.getBoundingClientRect().height<44).length,domElements:document.getElementsByTagName('*').length}));
  st.focusGeom=await page.evaluate(GEOM,'ego');
  await page.screenshot({path:`${__dirname}/${tag}-focus-${who}.png`});
  await page.evaluate(()=>document.getElementById('ego').scrollTop=600);await page.waitForTimeout(200);
  st.focusGeomScrolled=await page.evaluate(GEOM,'ego');
  if(s===8)await page.screenshot({path:`${__dirname}/${tag}-focus-${who}-scrolled.png`});
  await page.evaluate(()=>document.getElementById('ego').scrollTop=0);
  const first=await page.evaluate(()=>document.querySelector('#ego .ecard').getAttribute('data-go'));
  const rc=await page.evaluate(f=>window.__time(()=>document.querySelector('#ego .ecard[data-go="'+f+'"]').click()),first);
  st.recenter={tapped:first,newCenter:await page.evaluate(()=>window.__stats.selected),ms:rc,geom:await page.evaluate(GEOM,'ego')};
  await page.tap('#egoBack');await page.waitForTimeout(300);
  st.closed=await page.evaluate(()=>!document.body.classList.contains('ego-open'));
  results[tag]=st;
 }
 await page.evaluate(()=>window.GOT.focusHouse('lannister'));
 await page.reload();await page.waitForTimeout(400);
 await page.selectOption('#selS','8');await page.selectOption('#selE','6');await page.waitForTimeout(200);
 await page.tap('#glosBtn');await page.waitForTimeout(200);results.glossary.S8E6=await gl();
 await page.fill('#glosQ','dragon');await page.waitForTimeout(100);results.glossary.S8E6_searchDragon=await gl();
 await page.selectOption('#selS','4');await page.selectOption('#selE','9');await page.waitForTimeout(200);
 await page.fill('#glosQ','');await page.waitForTimeout(100);results.glossary.S4E9_liveUpdate=await gl();
 await page.tap('#glosClose');await page.waitForTimeout(100);results.glossary.closed=await page.evaluate(()=>document.getElementById('glossary').hidden);
 await page.selectOption('#selS','8');await page.selectOption('#selE','6');await page.waitForTimeout(200);
 results.persistAfterReload=await page.evaluate(()=>({progress:document.getElementById('progress').textContent,house:window.__stats.house}));
 // sweep every character's focused view at the 3 progress points
 const sweep={};
 for(const [s,e] of [[1,3],[4,9],[8,6]]){
  await page.selectOption('#selS',String(s));await page.selectOption('#selE',String(e));await page.waitForTimeout(300);
  sweep[`S${s}E${e}`]=await page.evaluate((GEOMs)=>{const GEOM=eval(GEOMs);let tot={chars:0,lineGroups:0,labels:0,inside:0,overlaps:0,worst:null};
   window.GOT.stateAt(window.__stats.cur).list.forEach(o=>{window.GOT.select(o.id);const g=GEOM('ego');tot.chars++;tot.lineGroups+=g.lines;tot.labels+=g.labels;tot.inside+=g.samplesInsideCards;tot.overlaps+=g.labelOverlaps;if(g.samplesInsideCards||g.labelOverlaps)tot.worst=o.id;});
   window.GOT.close();return tot;},'('+GEOM.toString()+')');
 }
 results.sweepAllCharacters=sweep;
 // timings with 4x CPU throttling (rough proxy for a slower phone)
 const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await page.evaluate(TIMER);
 const thr={};
 thr.episodeSwitch=await page.evaluate(()=>window.__time(()=>{const S=document.getElementById('selS'),E=document.getElementById('selE');S.value='6';S.dispatchEvent(new Event('change'));E.value='9';E.dispatchEvent(new Event('change'));}));
 thr.houseSwitch=await page.evaluate(()=>window.__time(()=>document.querySelector('.hbtn[data-h="stark"]').click()));
 await page.evaluate(()=>window.GOT.focusHouse(window.GOT.stateAt(window.__stats.cur).vis.jon.house));
 thr.focus=await page.evaluate(()=>window.__time(()=>document.getElementById('n-jon').click()));
 thr.recenter=await page.evaluate(()=>window.__time(()=>document.querySelector('#ego .ecard').click()));
 results.cpu4x=thr;
 results.jsErrors=errs;
 console.log(JSON.stringify(results,null,1));
 await browser.close();
})();
