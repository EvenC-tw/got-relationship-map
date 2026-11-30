// contact sheet of every avatar look (for review): node perf/sheet.js
const {chromium}=require('playwright-core');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+__dirname+'/../got-relationship-map.html');await p.waitForTimeout(300);
await p.evaluate(()=>{const G=window.GOT;let h='<div style="display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:#efdfba;font:11px sans-serif">';
 G.CHARS.forEach(c=>{G.AV_LOOKS[c.id].forEach(st=>{const cur=st[0];h+='<div style="width:104px;text-align:center"><div style="width:96px;height:96px;margin:auto;background:#f6ead0;border:2px solid #888">'+'<img src="'+G.avatarURI(c.id,cur,false)+'" style="width:96px;height:96px;display:block;image-rendering:pixelated">'+'</div>'+c.zh+'<br>S'+cur[0]+'E'+cur[1]+'</div>';});});
 document.body.innerHTML=h+'</div>';});
await p.screenshot({path:__dirname+'/../avatar-sheet.png',fullPage:true});await b.close();})();
