const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
 const page=await ctx.newPage();const errs=[];
 page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 const url='file://'+__dirname+'/got-relationship-map.html';
 await page.goto(url);await page.waitForTimeout(400);
 const results={};
 const def=await page.evaluate(()=>({prog:document.getElementById('progress').textContent,s:document.getElementById('selS').value,e:document.getElementById('selE').value}));
 results.default=def;
 for(const [s,e,shot] of [[1,3,'s1e3'],[4,9,'s4e9'],[8,6,'s8e6']]){
  await page.selectOption('#selS',String(s));await page.selectOption('#selE',String(e));await page.waitForTimeout(350);
  await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(200);
  const st=await page.evaluate(()=>{const S=window.__stats;const btns=[...document.querySelectorAll('.hbtn')].map(b=>b.textContent);
   const secs=[...document.querySelectorAll('section.house')].map(x=>x.querySelector('h2').firstChild.textContent);
   const exp=window.GOT.HOUSES.filter(h=>window.GOT.stateAt(S.cur).list.some(o=>o.house===h.id)).map(h=>h.zh);
   const paths=document.querySelectorAll('#base path').length;
   const small=[...document.querySelectorAll('.hbtn,.node,select')].filter(b=>{const r=b.getBoundingClientRect();return r.height<44||r.width<44;}).length;
   const nodes=document.querySelectorAll('.node').length;const dead=document.querySelectorAll('.node.dead').length;
   return {progress:document.getElementById('progress').textContent,chars:nodes,dead,houses:btns,sectionsMatch:JSON.stringify(secs)===JSON.stringify(btns)&&JSON.stringify(exp)===JSON.stringify(btns),relationships:S.rels,svgLineGroups:S.lines,svgPaths:paths,tapTargetsUnder44:small};});
  await page.screenshot({path:__dirname+'/'+shot+'.png'});
  // house button tap: pick last house
  const target=st.houses[Math.min(st.houses.length-1,6)];
  await page.tap(`.hbtn:has-text("${target}")`);await page.waitForTimeout(900);
  const hf=await page.evaluate((zh)=>{const sec=[...document.querySelectorAll('section.house')].find(x=>x.querySelector('h2').firstChild.textContent===zh);
   const top=sec.getBoundingClientRect().top,hdr=document.getElementById('hdr').getBoundingClientRect().height;
   const others=[...document.querySelectorAll('section.house:not(.focus)')];
   return {house:zh,focused:sec.classList.contains('focus'),bodyFocus:document.body.classList.contains('house-focus'),othersFaded:others.length?getComputedStyle(others[0]).opacity:null,sectionTopMinusHeader:Math.round(top-hdr),scrollY:Math.round(scrollY)};},target);
  await page.waitForTimeout(2300);
  hf.restoredAfter2s=await page.evaluate(()=>!document.body.classList.contains('house-focus')&&!document.querySelector('section.house.focus'));
  st.houseTap=hf;
  // tap a character
  const who={1:'jon',4:'tyrion',8:'jon'}[s];
  await page.tap('#n-'+who);await page.waitForTimeout(450);
  st.charTap=await page.evaluate(()=>({sheetOpen:document.getElementById('sheet').classList.contains('open'),name:document.querySelector('.sh-name')&&document.querySelector('.sh-name').textContent,role:document.querySelector('.sh-role')&&document.querySelector('.sh-role').textContent,relsInPanel:document.querySelectorAll('.rbtn').length,highlightedLines:window.__stats.hiLines,relatedNodes:document.querySelectorAll('.node.rel').length}));
  if(s===1)await page.screenshot({path:__dirname+'/s1e3-panel.png'});
  if(s===8)await page.screenshot({path:__dirname+'/s8e6-panel.png'});
  await page.tap('#sheetClose');await page.waitForTimeout(300);
  results[`S${s}E${e}`]=st;
 }
 // persistence
 await page.reload();await page.waitForTimeout(400);
 results.persistAfterReload=await page.evaluate(()=>document.getElementById('progress').textContent);
 // full-page screenshot S1E3
 await page.selectOption('#selS','1');await page.selectOption('#selE','3');await page.waitForTimeout(300);
 await page.screenshot({path:__dirname+'/s1e3-full.png',fullPage:true});
 results.jsErrors=errs;
 console.log(JSON.stringify(results,null,1));
 await browser.close();
})();
