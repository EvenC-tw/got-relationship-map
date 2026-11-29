const {chromium}=require('playwright-core');
const fs=require('fs');
const src=fs.readFileSync(__dirname+'/test-browser.js','utf8');
eval(src.slice(src.indexOf('const GEOM='),src.indexOf('const TIMER=')).replace('const GEOM=','global.GEOM=').replace('const TIMER=','global.TIMER='));
eval(src.slice(src.indexOf('const TIMER='),src.indexOf('(async()=>{')).replace('const TIMER=','global.TIMER='));
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const out={};
 for(const [W,H] of [[1440,900],[1920,1080]]){
  const ctx=await browser.newContext({viewport:{width:W,height:H}});const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  await page.goto('file://'+__dirname+'/got-relationship-map.html');await page.waitForTimeout(400);await page.evaluate(TIMER);
  const R={};
  R.layout=await page.evaluate(()=>{const hb=document.getElementById('housebar').getBoundingClientRect(),m=document.querySelector('#houses section').getBoundingClientRect();return {sidebar:[Math.round(hb.left),Math.round(hb.width),Math.round(hb.height)],mainColumn:[Math.round(m.left),Math.round(m.width)],headerH:document.getElementById('hdr').offsetHeight};});
  for(const [s,e,who] of [[1,3,'jon'],[4,9,'tyrion'],[8,6,'jon']]){
   const tag=`s${s}e${e}`,st={};
   st.episodeSwitch=await page.evaluate(([s,e])=>window.__time(()=>{const S=document.getElementById('selS'),E=document.getElementById('selE');S.value=s;S.dispatchEvent(new Event('change'));E.value=e;E.dispatchEvent(new Event('change'));}),[String(s),String(e)]);
   await page.click('.hbtn[data-h="stark"]');await page.waitForTimeout(200);
   st.houses=await page.evaluate(()=>{const btns=[...document.querySelectorAll('.hbtn')].map(b=>b.textContent);const exp=window.GOT.HOUSES.filter(h=>window.GOT.stateAt(window.__stats.cur).list.some(o=>o.house===h.id)).map(h=>h.zh);return {n:btns.length,correct:JSON.stringify(btns)===JSON.stringify(exp)};});
   await page.mouse.move(5,5);
   await page.screenshot({path:`${__dirname}/desktop-${W}-${tag}-default.png`});
   // every house: occlusion + sidebar overlap
   let inside=0,lines=0,sideOverlap=0,hT=[];
   for(const id of await page.evaluate(()=>[...document.querySelectorAll('.hbtn')].map(b=>b.getAttribute('data-h')))){
    const t=await page.evaluate(id=>window.__time(()=>document.querySelector('.hbtn[data-h="'+id+'"]').click()),id);hT.push(t.toPaintMs);
    const g=await page.evaluate(GEOM,'default');inside+=g.samplesInsideCards;lines+=g.lines;
    sideOverlap+=await page.evaluate(()=>{const sb=document.getElementById('housebar').getBoundingClientRect();return [...document.querySelectorAll('#houses .node')].filter(n=>n.getBoundingClientRect().left<sb.right).length;});
   }
   st.defaultAllHouses={lineGroups:lines,samplesInsideCards:inside,cardsUnderSidebar:sideOverlap,houseSwitchMs:{min:Math.min(...hT),max:Math.max(...hT)}};
   // focus
   const house=await page.evaluate(w=>window.GOT.stateAt(window.__stats.cur).vis[w].house,who);
   await page.click(`.hbtn[data-h="${house}"]`);await page.waitForTimeout(150);
   st.focusMs=await page.evaluate(w=>window.__time(()=>document.getElementById('n-'+w).click()),who);
   await page.waitForTimeout(150);
   st.focus=await page.evaluate(()=>{const ego=document.getElementById('ego').getBoundingClientRect();const nodes=[...document.querySelectorAll('#houses .node')];
    return {panel:[Math.round(ego.left),Math.round(ego.width)],center:document.querySelector('#egoC .nm').textContent,neighbours:document.querySelectorAll('#ego .ecard').length,
     mainCardsUnderPanel:nodes.filter(n=>n.getBoundingClientRect().right>ego.left).length,activeMarked:!!document.querySelector('#houses .node.active'),houseStillVisible:nodes.length,back:document.getElementById('egoBack').textContent};});
   st.focusGeom=await page.evaluate(GEOM,'ego');st.defaultGeomWithPanel=await page.evaluate(GEOM,'default');
   await page.mouse.move(5,5);
   await page.screenshot({path:`${__dirname}/desktop-${W}-${tag}-focus-${who}.png`});
   // sweep all characters
   st.sweep=await page.evaluate((G)=>{const GEOM=eval(G);let t={chars:0,lines:0,labels:0,inside:0,overlaps:0};window.GOT.stateAt(window.__stats.cur).list.forEach(o=>{window.GOT.select(o.id);const g=GEOM('ego');t.chars++;t.lines+=g.lines;t.labels+=g.labels;t.inside+=g.samplesInsideCards;t.overlaps+=g.labelOverlaps;});return t;},'('+GEOM.toString()+')');
   await page.keyboard.press('Escape');await page.waitForTimeout(100);
   st.escapeCloses=await page.evaluate(()=>!document.body.classList.contains('ego-open'));
   R[tag]=st;
  }
  // keyboard: Tab to first node, Enter opens, Escape closes and returns focus
  await page.evaluate(()=>{document.activeElement&&document.activeElement.blur();document.querySelector('#houses .node').focus();});
  await page.keyboard.press('Enter');await page.waitForTimeout(150);
  const kb1=await page.evaluate(()=>({open:document.body.classList.contains('ego-open'),focusRing:getComputedStyle(document.activeElement).outlineStyle}));
  await page.keyboard.press('Escape');await page.waitForTimeout(100);
  const kb2=await page.evaluate(()=>({closed:!document.body.classList.contains('ego-open'),focusBackOnCard:document.activeElement&&document.activeElement.classList.contains('node')}));
  await page.keyboard.press('Tab');await page.waitForTimeout(50);
  R.keyboard={enterOpens:kb1.open,focusOutline:kb1.focusRing,...kb2};
  // hover
  const n=await page.$('#houses .node');const before=await n.evaluate(e=>getComputedStyle(e).backgroundColor);await n.hover();await page.waitForTimeout(250);
  R.hover={before,after:await n.evaluate(e=>getComputedStyle(e).backgroundColor)};
  // glossary + legend popovers
  await page.mouse.move(5,5);await page.click('#glosBtn');await page.waitForTimeout(150);
  R.glossary=await page.evaluate(()=>{const r=document.getElementById('glossary').getBoundingClientRect();return {open:!document.getElementById('glossary').hidden,left:Math.round(r.left),width:Math.round(r.width),items:document.querySelectorAll('.gl-item').length};});
  await page.screenshot({path:`${__dirname}/desktop-${W}-glossary.png`});
  await page.keyboard.press('Escape');await page.click('#legBtn');await page.waitForTimeout(150);
  await page.screenshot({path:`${__dirname}/desktop-${W}-legend.png`});
  await page.keyboard.press('Escape');
  R.jsErrors=errs;out[`${W}x${H}`]=R;await ctx.close();
 }
 console.log(JSON.stringify(out,null,1));await browser.close();
})();
