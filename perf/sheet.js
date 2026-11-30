// contact sheet of every avatar look (for review): node perf/sheet.js
const {chromium}=require('playwright-core');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+__dirname+'/../got-relationship-map.html');await p.waitForTimeout(300);
await p.evaluate(()=>{const G=window.GOT;let h='<div style="display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:#efdfba;font:11px sans-serif">';
 G.CHARS.forEach(c=>{G.AV_LOOKS[c.id].forEach(st=>{const cur=st[0];h+='<div style="width:72px;text-align:center"><div style="width:64px;height:64px;margin:auto;background:#f6ead0;border:2px solid #888">'+G.avatarSVG(c.id,cur,false).replace('class="pix"','style="width:64px;height:64px;display:block"')+'</div>'+c.zh+'<br>S'+cur[0]+'E'+cur[1]+'</div>';});});
 document.body.innerHTML=h+'</div>';});
await p.screenshot({path:__dirname+'/../avatar-sheet.png',fullPage:true});await b.close();})();
