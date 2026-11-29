let termTextsChecked=0;
// Self-check: data integrity + spoiler safety for every episode S1E1–S8E6
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/got-relationship-map.html','utf8');
const data=html.slice(html.indexOf('/*DATA_START*/'),html.indexOf('/*DATA_END*/'));
const core=html.match(/var EPS=[\s\S]*?window\.GOT=\{[^\n]*\n/)[0];
const terms=html.includes('/*TERMS_START*/')?html.slice(html.indexOf('/*TERMS_START*/'),html.indexOf('/*TERMS_END*/')):'var TERMS=[];';
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(data+'\n'+terms+'\n'+core,ctx);
const G=ctx.window.GOT,ix=a=>a[0]*100+a[1],ep=a=>`S${a[0]}E${a[1]}`;
let errors=[],warn=[];
const ids=new Set();G.CHARS.forEach(c=>{if(ids.has(c.id))errors.push('dup id '+c.id);ids.add(c.id);});
const hids=new Set(G.HOUSES.map(h=>h.id));
G.CHARS.forEach(c=>{
 c.houses.forEach(h=>{if(!hids.has(h.house))errors.push(c.id+' bad house');if(ix(h.from)<ix(c.introduced))errors.push(c.id+' house before intro');});
 c.roles.forEach(r=>{if(ix(r.from)<ix(c.introduced))errors.push(c.id+' role before intro: '+r.text);});
 if(!c.roles.length||ix(c.roles[0].from)!==ix(c.introduced))errors.push(c.id+' first role must start at intro');
 if(c.death&&ix(c.death)<ix(c.introduced))errors.push(c.id+' death before intro');
 for(let i=1;i<c.roles.length;i++)if(ix(c.roles[i].from)<ix(c.roles[i-1].from))errors.push(c.id+' roles unsorted');
});
// glossary terms: {id, zh, en, category, introduced, segments:[{from,text}]}
const tids=new Set(),CATS=G.TERM_CATS||[];
(G.TERMS||[]).forEach(t=>{
 if(!t.id||!/^[a-z0-9-]+$/.test(t.id))errors.push('term bad id '+t.id);if(tids.has(t.id))errors.push('term dup id '+t.id);tids.add(t.id);
 if(!t.zh||!t.en||!Array.isArray(t.introduced)||!Array.isArray(t.segments)||!t.segments.length)errors.push('term malformed '+t.id);
 else{if(!CATS.includes(t.category))errors.push('term bad category '+t.id+': '+t.category);
  if(ix(t.segments[0].from)!==ix(t.introduced))errors.push('term first segment must start at introduced '+t.id);
  t.segments.forEach((x,i)=>{if(!x.text)errors.push('term empty text '+t.id);if(i&&ix(x.from)<=ix(t.segments[i-1].from))errors.push('term segments not strictly increasing '+t.id);
   if(x.from[1]<1||x.from[1]>G.EPS[x.from[0]])errors.push('term bad episode '+t.id);});}
});
// heuristic: a term text that names a character before that character is introduced in the map data (warning, for human review)
const nameIndex=G.CHARS.flatMap(c=>{const full=c.zh,given=full.split('·')[0];return [[full,c],...(given.length>=2&&given!==full?[[given,c]]:[])];});
const termWarn=new Set();
const types=new Set(['blood','marriage','sworn','love','other']);
G.RELS.forEach(r=>{
 const A=G.CHARS.find(c=>c.id===r.a),B=G.CHARS.find(c=>c.id===r.b);
 if(!A||!B){errors.push('bad rel endpoint '+r.a+'-'+r.b);return;}
 if(!types.has(r.type))errors.push('bad type '+r.type);
 if(ix(r.from)<Math.max(ix(A.introduced),ix(B.introduced)))errors.push(`rel ${r.a}-${r.b} "${r.label}" from ${ep(r.from)} before both introduced`);
 if(r.until&&ix(r.until)<=ix(r.from))errors.push('rel until<=from '+r.a+'-'+r.b);
});
// keyword -> earliest episode it may appear in ANY visible text
const KW=[['伊耿',[7,7]],['秘密成婚',[7,7]],['婚生',[7,7]],['生父',[1,7]],['生母',[6,10]],['萊安娜·史塔克',[6,10],'jon'],['舅甥',[6,10]],['表兄',[6,10]],
 ['詹姆所生',[1,7]],['詹姆與瑟曦所生',[1,7]],['名義上',[1,7]],['瓦里斯回報',[1,8]],['暗中通報',[1,8]],['毒殺瓊恩',[4,5]],['唆使',[4,5]],['毒死喬佛里',[7,3]],
 ['紅色婚禮',[3,9]],['臭佬',[4,2]],['龍之母',[1,10]],['北境之王',[1,10]],['夜王',[4,4]],['三眼烏鴉',[1,4]],['死而復生',[3,5]],['擋住門',[6,5]],['出賣',[1,7]],['弒父',[6,2]],['私生子之戰',[6,9]]];
const checkedEps=[];let visibleTextCount=0;
for(let s=1;s<=8;s++)for(let e=1;e<=G.EPS[s];e++){
 const cur=[s,e],c=ix(cur),st=G.stateAt(cur);checkedEps.push(ep(cur));
 const texts=[];
 st.list.forEach(o=>{if(ix(o.c.introduced)>c)errors.push(ep(cur)+' char too early '+o.id);
  o.hist.forEach(r=>{if(ix(r.from)>c)errors.push(ep(cur)+' role too early '+o.id);texts.push({who:o.id,t:r.text});});
  if(o.dead&&ix(o.c.death)>c)errors.push(ep(cur)+' death too early '+o.id);});
 st.rels.forEach(r=>{if(ix(r.from)>c)errors.push(ep(cur)+' rel too early');texts.push({who:r.a+'|'+r.b,t:r.label});});
 const vt=G.termsAt(cur);let termTexts=0;
 vt.forEach(t=>{const src=G.TERMS.find(x=>x.id===t.id);if(ix(src.introduced)>c)errors.push(ep(cur)+' term too early '+t.id);
  const exp=src.segments.filter(x=>ix(x.from)<=c).pop();if(!exp||exp.text!==t.text)errors.push(ep(cur)+' term wrong segment '+t.id);
  if(ix(t.from)>c)errors.push(ep(cur)+' term text too early '+t.id);
  texts.push({who:'term:'+t.id,t:t.zh});texts.push({who:'term:'+t.id,t:t.text});termTexts++;
  nameIndex.forEach(([n,ch])=>{if(t.text.includes(n)&&ix(ch.introduced)>ix(t.from))termWarn.add(`${t.id} ${ep(t.from)} mentions ${n} (map introduces ${ch.id} at ${ep(ch.introduced)})`);});});
 G.TERMS.forEach(t=>{if(ix(t.introduced)<=c&&!vt.some(v=>v.id===t.id))errors.push(ep(cur)+' term missing '+t.id);});
 termTextsChecked+=termTexts;
 visibleTextCount+=texts.length;
 texts.forEach(x=>KW.forEach(([k,min,who])=>{if(x.t.includes(k)&&ix(min)>c&&(!who||x.who.split('|').includes(who)))errors.push(`${ep(cur)} keyword "${k}" (allowed from ${ep(min)}) in ${x.who}: ${x.t}`);}));
 // Jon-specific: nothing about Targaryen/Rhaegar/Lyanna-as-mother before reveals
 texts.filter(x=>x.who.split('|').includes('jon')).forEach(x=>{
  if(c<ix([6,10])&&/萊安娜|生母|雷加|坦格利安|伊耿/.test(x.t))errors.push(ep(cur)+' Jon leak: '+x.t);
  if(c<ix([7,7])&&/雷加|伊耿|婚生/.test(x.t))errors.push(ep(cur)+' Jon father leak: '+x.t);});
 st.rels.forEach(r=>{const pair=[r.a,r.b].sort().join('-');
  if((pair==='jon-lyanna')&&c<ix([6,10]))errors.push('Lyanna-Jon rel leak '+ep(cur));
  if((pair==='jon-rhaegar'||pair==='dany-jon')&&r.type==='blood'&&c<ix([7,7]))errors.push('Rhaegar/Dany-Jon blood leak '+ep(cur));
  if(r.a==='jaime'&&['joffrey','myrcella','tommen'].includes(r.b)&&c<ix([1,7]))errors.push('Jaime father leak '+ep(cur));
  if(pair==='jorah-varys'&&c<ix([1,8]))errors.push('Jorah spy leak '+ep(cur));});
}
// explicit S1E3 assertions
const s13=G.stateAt([1,3]),t13=[];G.termsAt([1,3]).forEach(t=>{t13.push('term '+t.id+': '+t.zh);t13.push('term '+t.id+': '+t.text);});s13.list.forEach(o=>o.hist.forEach(r=>t13.push(o.id+': '+r.text)));s13.rels.forEach(r=>t13.push(r.a+'-'+r.b+': '+r.label));
const forbid13=['萊安娜之子','伊耿','間諜','詹姆之子','詹姆所生','生父','生母','秘密成婚','瓦里斯回報','暗中通報','紅色婚禮','龍之母'];
forbid13.forEach(w=>t13.forEach(t=>{if(t.includes(w))errors.push('S1E3 forbidden "'+w+'": '+t);}));
t13.filter(t=>t.startsWith('jon')||/(^|-)jon[-:]/.test(t)).forEach(t=>{if(/雷加|坦格利安|萊安娜/.test(t))errors.push('S1E3 Jon text mentions '+t);});
const jonRole=s13.vis.jon.role,jorahRole=s13.vis.jorah.role,joffRels=s13.rels.filter(r=>r.b==='joffrey').map(r=>r.a+':'+r.label),rhaeRole=s13.vis.rhaegar.role;
const mustAbsent13=['tywin','stannis','margaery','olenna','oberyn','ramsay','shae','walder','brienne','missandei','ygritte','nightking','euron'].filter(id=>s13.vis[id]);
if(mustAbsent13.length)errors.push('S1E3 should not show '+mustAbsent13);
const deadAt=(id,e)=>G.stateAt(e).vis[id]&&G.stateAt(e).vis[id].dead;
const deathChecks=[['ned',[1,8],false],['ned',[1,9],true],['robert',[1,6],false],['robert',[1,7],true],['viserys',[1,6],true],['robb',[3,8],false],['robb',[3,9],true],['joffrey',[4,2],true],['tywin',[4,9],false],['tywin',[4,10],true],['oberyn',[4,8],true],['jon',[5,10],true],['jon',[6,1],true],['jon',[6,2],false],['hodor',[6,5],true],['tommen',[6,10],true],['littlefinger',[7,6],false],['littlefinger',[7,7],true],['cersei',[8,4],false],['cersei',[8,5],true],['jaime',[8,5],true],['dany',[8,5],false],['dany',[8,6],true]];
deathChecks.forEach(([id,e,exp])=>{if(!!deadAt(id,e)!==exp)errors.push(`death check ${id} at ${ep(e)} expected ${exp}`);});
console.log(JSON.stringify({terms:G.TERMS.length,termsVisible:{S1E3:G.termsAt([1,3]).length,S4E9:G.termsAt([4,9]).length,S8E6:G.termsAt([8,6]).length},termWarnings:[...termWarn],termTextsChecked,characters:G.CHARS.length,relationships:G.RELS.length,houses:G.HOUSES.length,episodesChecked:checkedEps.length,visibleTextsChecked:visibleTextCount,
 S1E3:{jonRole,jorahRole,rhaegarRole:rhaeRole,joffreyParents:joffRels,visibleChars:s13.list.length,rels:s13.rels.length},deathChecks:deathChecks.length,errors},null,1));
process.exit(errors.length?1:0);
