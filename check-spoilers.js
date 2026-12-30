let termTextsChecked=0;
// Self-check: data integrity + spoiler safety for every episode S1E1–S8E6
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/got-relationship-map.html','utf8');
const data=html.slice(html.indexOf('/*DATA_START*/'),html.indexOf('/*DATA_END*/'));
const core=html.match(/var EPS=[\s\S]*?window\.GOT=\{[^\n]*\n/)[0];
const terms=html.includes('/*TERMS_START*/')?html.slice(html.indexOf('/*TERMS_START*/'),html.indexOf('/*TERMS_END*/')):'var TERMS=[];';
const names=html.includes('/*NAMES_START*/')?html.slice(html.indexOf('/*NAMES_START*/'),html.indexOf('/*NAMES_END*/')):'var NAME_NOTES=[];';
const avs=html.includes('/*AVATARS_START*/')?html.slice(html.indexOf('/*AVATARS_START*/'),html.indexOf('/*AVATARS_END*/')):'var AV_LOOKS={},AV_PAL={};';
const pts=html.includes('/*PORTRAITS_START*/')?html.slice(html.indexOf('/*PORTRAITS_START*/'),html.indexOf('/*PORTRAITS_END*/')):'var PORTRAITS={},PORTRAIT_CREDITS=[];';
const bio=html.includes('/*BIO_START*/')?html.slice(html.indexOf('/*BIO_START*/'),html.indexOf('/*BIO_END*/')):'var BIO={};';
const fac=html.includes('/*FACTIONS_START*/')?html.slice(html.indexOf('/*FACTIONS_START*/'),html.indexOf('/*FACTIONS_END*/')):'var FACTION_PROFILES={};';
const mapd=html.includes('/*MAP_START*/')?html.slice(html.indexOf('/*MAP_START*/'),html.indexOf('/*MAP_END*/')):'var MAP_REGIONS=[],MAP_MARKERS=[];';
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(data+'\n'+terms+'\n'+names+'\n'+avs+'\n'+pts+'\n'+bio+'\n'+fac+'\n'+mapd+'\n'+core,ctx);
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
// English-name notes: integrity + minimum episodes for nicknames/titles (when first earned/used on screen)
const NN=G.NAME_NOTES||[],nids=new Set(),KINDS=['place','group','words','nickname','surname'];
const NOTE_MIN={'kingslayer':[1,3],'the-imp':[1,1],'littlefinger':[1,3],'the-spider':[1,3],'khaleesi':[1,2],'mother-of-dragons':[2,1],'lord-snow':[1,3],'onion-knight':[2,1],'blackfish':[3,3],'mad-king':[1,2],'the-mountain':[1,4],'grey-worm':[3,5],'giantsbane':[3,1],'high-sparrow':[5,3],'sand':[4,1],'of-tarth':[2,3],'of-myr':[3,5],'unsullied':[3,1],'faceless-men':[5,3],'kingsguard':[1,3],'castle-black':[1,3]};
const houseFirst={};for(let s=1;s<=8;s++)for(let e=1;e<=G.EPS[s];e++)G.stateAt([s,e]).houses.forEach(h=>{if(!houseFirst[h.id])houseFirst[h.id]=[s,e];});
NN.forEach(n=>{if(!/^[a-z0-9-]+$/.test(n.id)||nids.has(n.id))errors.push('note bad/dup id '+n.id);nids.add(n.id);
 if(!KINDS.includes(n.kind)||!n.en||!n.text||!Array.isArray(n.from)||!n.on)errors.push('note malformed '+n.id);
 if(n.from[1]<1||n.from[1]>G.EPS[n.from[0]])errors.push('note bad episode '+n.id);
 if(NOTE_MIN[n.id]&&ix(n.from)<ix(NOTE_MIN[n.id]))errors.push(`note ${n.id} from ${ep(n.from)} earlier than allowed ${ep(NOTE_MIN[n.id])}`);
 if(['nickname','surname'].includes(n.kind)&&!(n.on.char||[]).length)errors.push('nickname note without character '+n.id);
 (n.on.char||[]).forEach(id=>{const c=G.CHARS.find(x=>x.id===id);if(!c)errors.push('note bad char '+n.id+' '+id);else if(ix(n.from)<ix(c.introduced))warn.push(`note ${n.id} from ${ep(n.from)} before ${id} is introduced (${ep(c.introduced)}); shown from intro`);});
 (n.on.term||[]).forEach(id=>{if(!(G.TERMS||[]).some(t=>t.id===id))errors.push('note bad term '+n.id+' '+id);});
 (n.on.house||[]).forEach(id=>{if(!hids.has(id))errors.push('note bad house '+n.id+' '+id);});});
// pixel-avatar looks: same rules as roles + earliest episode for every story-driven look change
const AVL=G.AV_LOOKS||{},hasX=(sp,x)=>(sp.x||[]).includes(x);
const LOOK_MIN=[
 ['jaime','stump',sp=>hasX(sp,'stump'),[3,3]],['jaime','gold hand',sp=>hasX(sp,'goldhand'),[4,1]],
 ['cersei','short hair',sp=>sp.h&&sp.h[0]==='cropped',[5,10]],['cersei','crown',sp=>hasX(sp,'crown'),[6,10]],
 ['theon','Reek look',sp=>hasX(sp,'grime')||(sp.h&&sp.h[0]==='cropped'),[4,2]],['tyrion','face scar',sp=>hasX(sp,'nosescar'),[2,10]],
 ['arya','short hair',sp=>sp.h&&sp.h[0]==='pixie',[1,10]],['arya','blind',sp=>hasX(sp,'blind'),[5,10]],
 ['bran','wheelchair',sp=>hasX(sp,'wheelchair'),[1,4]],['bran','three-eyed-raven cloak',sp=>sp.c&&sp.c[0]==='cloak',[7,3]],
 ['mountain','undead helm',sp=>hasX(sp,'helm'),[5,10]],['benjen','Coldhands mask',sp=>hasX(sp,'mask'),[6,6]],
 ['joffrey','crown',sp=>hasX(sp,'crown'),[1,7]],['tommen','crown',sp=>hasX(sp,'crown'),[4,5]],['renly','crown',sp=>hasX(sp,'crown'),[2,3]],
 ['sansa','dark dress',sp=>sp.c&&sp.c[1]==='#1e1a1c',[4,8]],['barristan','robe',sp=>sp.c&&sp.c[0]==='robe',[3,10]],
 ['daario','second look',sp=>sp.h&&sp.h[1]==='dbrown',[4,1]],['dany','dark coat',sp=>sp.c&&sp.c[1]==='#2a2426',[7,1]],['viserys','molten crown',sp=>hasX(sp,'moltencrown'),[1,6]]];
let lookChecks=0,creditChecks=0;const lookChanges=[];
// photo portraits: first look at intro, increasing, credit recorded; later photos only from their (safe) episode
const PT=G.PORTRAITS||{},PC=G.PORTRAIT_CREDITS||[],FREE=/^(CC BY(-SA)? [0-9.]+( [a-z]+)?|CC0|Public domain)$/i;
// reviewed later-stage portrait episodes per character (exact from-episodes;
// a later look not listed here fails the check until human-reviewed for spoilers)
const PHOTO_MIN={tommen:[[4,3]],myrcella:[[5,4]],daario:[[4,1]],mountain:[[2,1],[4,7]],raven:[[6,2]],nightking:[[6,5]],
 tyrion:[[3,1],[5,1],[7,1],[8,6]],jon:[[3,1],[5,3],[6,10],[8,1]],cersei:[[4,2],[5,10],[6,10],[8,1]],
 dany:[[3,4],[5,1],[7,1],[8,6]],sansa:[[3,8],[4,8],[6,9],[8,6]],arya:[[1,10],[5,2],[7,4],[8,3]],
 jaime:[[3,3],[4,1],[7,7],[8,2]],bran:[[4,10],[7,3],[8,6]],theon:[[2,6],[4,2],[6,7],[8,1]],
 sam:[[3,8],[6,10],[8,1]],davos:[[5,10],[7,1],[8,6]],jorah:[[4,8],[7,5],[8,3]],varys:[[5,1],[7,1],[8,5]],
 brienne:[[4,4],[6,2],[8,2]],hound:[[3,8],[6,7],[8,5]],littlefinger:[[4,5],[6,10],[7,7]],
 margaery:[[3,2],[5,3],[6,10]],robb:[[1,10],[3,1]],tywin:[[2,10],[4,1]],joffrey:[[1,7],[4,2]],lancel:[[5,1]]};
let photoChars=0,photoLooks=0;
G.CHARS.forEach(c=>{const L=PT[c.id];if(!L)return;photoChars++;
 if(ix(L[0][0])!==ix(c.introduced))errors.push(`portrait ${c.id} first look ${ep(L[0][0])} must start at intro ${ep(c.introduced)}`);
 L.forEach((st,i)=>{photoLooks++;if(i&&ix(st[0])<=ix(L[i-1][0]))errors.push('portrait looks not increasing '+c.id);if(st[0][1]<1||st[0][1]>G.EPS[st[0][0]])errors.push('portrait bad episode '+c.id);
  if(i){lookChanges.push(c.id+'@'+ep(st[0]));if(!(PHOTO_MIN[c.id]||[]).some(m=>ix(m)===ix(st[0])))errors.push('portrait later look not reviewed '+c.id+'@'+ep(st[0]));}
  if(st[3]==='jpg'){if(!/^\/9j\//.test(st[1]))errors.push('portrait not a jpeg '+c.id);}else if(!/^iVBORw0KGgo/.test(st[1]))errors.push('portrait not a png '+c.id);
  const k=PC[st[2]];if(!k||!k[0]||!k[1]||!k[2]||!k[4])errors.push('portrait credit missing '+c.id);else if(k[5]&&!FREE.test(k[2]))errors.push('portrait marked free with non-free license '+c.id+' '+k[2]);});});
Object.keys(PT).forEach(id=>{if(!G.CHARS.some(c=>c.id===id))errors.push('portrait for unknown character '+id);});
G.CHARS.forEach(c=>{if(PT[c.id])return;const L=AVL[c.id];if(!L||!L.length){errors.push('avatar missing '+c.id);return;}
 if(ix(L[0][0])!==ix(c.introduced))errors.push(`avatar ${c.id} first look ${ep(L[0][0])} must start at intro ${ep(c.introduced)}`);
 L.forEach((st,i)=>{if(i&&ix(st[0])<=ix(L[i-1][0]))errors.push('avatar looks not increasing '+c.id);if(st[0][1]<1||st[0][1]>G.EPS[st[0][0]])errors.push('avatar bad episode '+c.id);if(i)lookChanges.push(c.id+'@'+ep(st[0]));});});
Object.keys(AVL).forEach(id=>{if(!G.CHARS.some(c=>c.id===id))errors.push('avatar for unknown character '+id);});
let noteTextsChecked=0;const noteFirstShown={};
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
// biography entries: integrity, gating, refs
const BIO=G.BIO||{};let bioEntries=0;const bioPerSeason={};
Object.keys(BIO).forEach(cid=>{const ch=G.CHARS.find(c=>c.id===cid);if(!ch){errors.push('bio unknown char '+cid);return;}
 let prev=0;(BIO[cid]||[]).forEach(b=>{bioEntries++;bioPerSeason[b[0]]=(bioPerSeason[b[0]]||0)+1;
  if(b[1]<1||b[1]>G.EPS[b[0]])errors.push('bio bad episode '+cid+' '+b[0]+'.'+b[1]);
  if(ix([b[0],b[1]])<ix(ch.introduced))errors.push('bio before intro '+cid+' S'+b[0]+'E'+b[1]);
  if(ix([b[0],b[1]])<prev)errors.push('bio unsorted '+cid);prev=ix([b[0],b[1]]);
  if(!b[2]||b[2].length<10)errors.push('bio text too short '+cid+' S'+b[0]+'E'+b[1]);
  (b[3]||[]).forEach(r=>{const [kind,id]=[r.split(':')[0],r.split(':').slice(1).join(':')];
   if(kind==='char'){const tc=G.CHARS.find(c=>c.id===id);if(!tc)errors.push('bio bad ref '+r+' in '+cid);else if(ix(tc.introduced)>ix([b[0],b[1]]))errors.push('bio ref to unintroduced char '+r+' in '+cid+' S'+b[0]+'E'+b[1]);}
   else if(kind==='term'){const tm=(G.TERMS||[]).find(x=>x.id===id);if(!tm)errors.push('bio bad ref '+r+' in '+cid);else if(ix(tm.introduced)>ix([b[0],b[1]]))errors.push('bio ref to unintroduced term '+r+' in '+cid+' S'+b[0]+'E'+b[1]);}
   else if(kind==='house'){if(!hids.has(id))errors.push('bio bad ref '+r+' in '+cid);}
   else errors.push('bio bad ref kind '+r+' in '+cid);});});});
// faction profiles: every faction, first segment at first visibility, increasing, refs introduced, no full-name leaks
const FP=G.FACTION_PROFILES||{};let fpEntries=0;const fpPerHouse={};
G.HOUSES.forEach(h=>{const L=FP[h.id];if(!L||L.length<3){errors.push('faction profile missing/short '+h.id);return;}
 fpPerHouse[h.id]=L.length;
 if(!houseFirst[h.id]||ix([L[0][0],L[0][1]])!==ix(houseFirst[h.id]))errors.push(`faction profile ${h.id} first segment ${ep([L[0][0],L[0][1]])} != first visible ${houseFirst[h.id]?ep(houseFirst[h.id]):'?'}`);
 let prev=0;L.forEach(b=>{fpEntries++;
  if(b[1]<1||b[1]>G.EPS[b[0]])errors.push('faction profile bad episode '+h.id+' '+b[0]+'.'+b[1]);
  if(ix([b[0],b[1]])<=prev)errors.push('faction profile not strictly increasing '+h.id);prev=ix([b[0],b[1]]);
  if(!b[2]||b[2].length<40)errors.push('faction profile text too short '+h.id+' S'+b[0]+'E'+b[1]);
  (b[3]||[]).forEach(r=>{const kind=r.split(':')[0],id=r.split(':').slice(1).join(':');
   if(kind==='char'){const tc=G.CHARS.find(c=>c.id===id);if(!tc)errors.push('faction profile bad ref '+r+' in '+h.id);else if(ix(tc.introduced)>ix([b[0],b[1]]))errors.push('faction profile ref to unintroduced char '+r+' in '+h.id+' S'+b[0]+'E'+b[1]);}
   else if(kind==='term'){const tm=(G.TERMS||[]).find(x=>x.id===id);if(!tm)errors.push('faction profile bad ref '+r+' in '+h.id);else if(ix(tm.introduced)>ix([b[0],b[1]]))errors.push('faction profile ref to unintroduced term '+r+' in '+h.id+' S'+b[0]+'E'+b[1]);}
   else if(kind==='house'){if(!hids.has(id))errors.push('faction profile bad ref '+r+' in '+h.id);}
   else errors.push('faction profile bad ref kind '+r+' in '+h.id);});
  G.CHARS.forEach(ch=>{if(b[2].includes(ch.zh)&&ix(ch.introduced)>ix([b[0],b[1]]))errors.push(`faction profile ${h.id} S${b[0]}E${b[1]} names unintroduced ${ch.zh}`);});
 });});
Object.keys(FP).forEach(id=>{if(!hids.has(id))errors.push('faction profile unknown faction '+id);});
// territory map: regions, control segments, markers
const MR=G.MAP_REGIONS||[],MM=G.MAP_MARKERS||[];let mapSegs=0;const rids=new Set();
if(MR.length<10)errors.push('map regions too few '+MR.length);
MR.forEach(r=>{if(rids.has(r.id))errors.push('map dup region '+r.id);rids.add(r.id);
 if(!r.zh||!r.path||!Array.isArray(r.label)||!r.control||!r.control.length)errors.push('map region malformed '+r.id);
 let prev=0;r.control.forEach(x=>{mapSegs++;
  if(x[1]<1||x[1]>G.EPS[x[0]])errors.push('map bad episode '+r.id+' '+x[0]+'.'+x[1]);
  if(ix([x[0],x[1]])<=prev)errors.push('map control not strictly increasing '+r.id);prev=ix([x[0],x[1]]);
  if(!hids.has(x[2]))errors.push('map bad faction '+r.id+' '+x[2]);
  if(x[3]&&!hids.has(x[3]))errors.push('map bad contested faction '+r.id+' '+x[3]);
  if(x[3]===x[2])errors.push('map contested==controller '+r.id);
  if(!x[4]||x[4].length<10)errors.push('map note too short '+r.id+' S'+x[0]+'E'+x[1]);
  G.CHARS.forEach(ch=>{if(x[4].includes(ch.zh)&&ix(ch.introduced)>ix([x[0],x[1]]))errors.push(`map ${r.id} S${x[0]}E${x[1]} names unintroduced ${ch.zh}`);});});
 if(ix([r.control[0][0],r.control[0][1]])!==ix([1,1]))errors.push('map region first control must start S1E1 '+r.id);});
MM.forEach(m=>{if(!m[0]||m[4]<1||m[4]>G.EPS[m[3]])errors.push('map marker malformed '+m[0]);
 if(!hids.has(m[5]))errors.push('map marker bad faction '+m[0]+' '+m[5]);
 if(!['start','middle','end'].includes(m[6]))errors.push('map marker bad anchor '+m[0]);
 if(!m[9]||m[9].length<8)errors.push('map marker note too short '+m[0]);
 if(m[10]!==0&&m[10]!==1)errors.push('map marker bad priority '+m[0]);
 G.CHARS.forEach(ch=>{if(m[9]&&m[9].includes(ch.zh)&&ix(ch.introduced)>ix([m[3],m[4]]))errors.push(`map marker ${m[0]} names unintroduced ${ch.zh}`);});
 const tm=(G.TERMS||[]).find(x=>x.zh===m[0]||x.zh.startsWith(m[0]));if(tm&&ix([m[3],m[4]])<ix(tm.introduced))errors.push('map marker '+m[0]+' before term introduced');});
['孿河城','臨冬城','君臨','凱岩城','龍石島','高庭','陽戟城','鷹巢城','派克','奔流城'].forEach(n=>{const m=MM.find(x=>x[0]===n);if(!m||m[10]!==1)errors.push('map major seat missing/not major '+n);});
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
 st.list.forEach(o=>{G.bioAt(o.id,cur).forEach(b=>{if(ix(b.from)>c)errors.push(ep(cur)+' bio too early '+o.id);texts.push({who:o.id,t:b.text});});});
 MR.forEach(r=>{const seg=r.control.filter(x=>ix([x[0],x[1]])<=c).pop();if(!seg)errors.push(ep(cur)+' map region no control '+r.id);else texts.push({who:'map:'+r.id,t:r.zh+' '+seg[4]});});
 MM.forEach(m=>{if(ix([m[3],m[4]])<=c)texts.push({who:'map-marker',t:m[0]+' '+(m[9]||'')});});
 st.houses.forEach(h=>{const segs=G.factionProfileAt(h.id,cur);if(!segs.length)errors.push(ep(cur)+' faction profile empty '+h.id);segs.forEach(b=>{if(ix(b.from)>c)errors.push(ep(cur)+' faction profile too early '+h.id);texts.push({who:'house:'+h.id,t:b.text});});});
 const vt=G.termsAt(cur);let termTexts=0;
 vt.forEach(t=>{const src=G.TERMS.find(x=>x.id===t.id);if(ix(src.introduced)>c)errors.push(ep(cur)+' term too early '+t.id);
  const exp=src.segments.filter(x=>ix(x.from)<=c).pop();if(!exp||exp.text!==t.text)errors.push(ep(cur)+' term wrong segment '+t.id);
  if(ix(t.from)>c)errors.push(ep(cur)+' term text too early '+t.id);
  texts.push({who:'term:'+t.id,t:t.zh});texts.push({who:'term:'+t.id,t:t.text});termTexts++;
  nameIndex.forEach(([n,ch])=>{if(t.text.includes(n)&&ix(ch.introduced)>ix(t.from))termWarn.add(`${t.id} ${ep(t.from)} mentions ${n} (map introduces ${ch.id} at ${ep(ch.introduced)})`);});});
 G.TERMS.forEach(t=>{if(ix(t.introduced)<=c&&!vt.some(v=>v.id===t.id))errors.push(ep(cur)+' term missing '+t.id);});
 st.list.forEach(o=>{const ai=G.avatarInfo(o.id,cur,o.dead);lookChecks++;if(!ai){errors.push(ep(cur)+' no avatar '+o.id);return;}
  if(ai.gray!==!!o.dead)errors.push(ep(cur)+' avatar grayscale flag wrong '+o.id);
  if(ai.photo){if(ix(ai.from)>c)errors.push(ep(cur)+' portrait too early '+o.id);return;}
  const lk=G.lookAt(o.id,cur);if(!lk){errors.push(ep(cur)+' no avatar look '+o.id);return;}
  if(ix(lk.from)>c)errors.push(ep(cur)+' avatar look too early '+o.id);
  LOOK_MIN.forEach(([id,what,pred,min])=>{if(id===o.id&&pred(lk.spec)&&c<ix(min))errors.push(`${ep(cur)} avatar ${id} shows ${what} before ${ep(min)}`);});
  const svg=G.avatarSVG(o.id,cur,o.dead);if(!svg.includes('crispEdges'))errors.push('avatar svg '+o.id);
  if(o.dead&&/fill="#(?!([0-9a-f]{2})\1\1)/.test(svg))errors.push(ep(cur)+' dead avatar not grayscale '+o.id);});
 G.creditsAt(cur).forEach(k=>{creditChecks++;const ch=G.CHARS.find(x=>x.id===k.id);if(ix(ch.introduced)>c)errors.push(ep(cur)+' credit for unseen character '+k.id);if(k.from&&ix(k.from)>c)errors.push(ep(cur)+' credit for future look '+k.id);});
 // notes actually renderable at this episode: notesAt() for every visible house / character / term
 const shown=[];st.houses.forEach(h=>G.notesAt(cur,'house',h.id).forEach(n=>shown.push([n,'house:'+h.id])));
 st.list.forEach(o=>G.notesAt(cur,'char',o.id).forEach(n=>shown.push([n,o.id])));vt.forEach(t=>G.notesAt(cur,'term',t.id).forEach(n=>shown.push([n,'term:'+t.id])));
 shown.forEach(([n,who])=>{if(ix(n.from)>c)errors.push(ep(cur)+' note too early '+n.id);if(!noteFirstShown[n.id])noteFirstShown[n.id]=ep(cur);
  if(NOTE_MIN[n.id]&&c<ix(NOTE_MIN[n.id]))errors.push(ep(cur)+' note shown before allowed '+n.id);texts.push({who,t:n.en+' '+n.text});noteTextsChecked++;});
 NN.forEach(n=>{if(ix(n.from)>c&&shown.some(x=>x[0]===n))errors.push(ep(cur)+' gated note visible '+n.id);});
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
G.notesAt([1,3],'char','jon').concat(...['dany','jaime','tyrion','varys','davos'].map(id=>s13.vis[id]?G.notesAt([1,3],'char',id):[])).forEach(n=>t13.push((n.on.char||[])[0]+': '+n.en+' '+n.text));
const forbid13=['Mother of Dragons','Onion','Spider','萊安娜之子','伊耿','間諜','詹姆之子','詹姆所生','生父','生母','秘密成婚','瓦里斯回報','暗中通報','紅色婚禮','龍之母'];
forbid13.forEach(w=>t13.forEach(t=>{if(t.includes(w))errors.push('S1E3 forbidden "'+w+'": '+t);}));
t13.filter(t=>t.startsWith('jon')||/(^|-)jon[-:]/.test(t)).forEach(t=>{if(/雷加|坦格利安|萊安娜/.test(t))errors.push('S1E3 Jon text mentions '+t);});
const jonRole=s13.vis.jon.role,jorahRole=s13.vis.jorah.role,joffRels=s13.rels.filter(r=>r.b==='joffrey').map(r=>r.a+':'+r.label),rhaeRole=s13.vis.rhaegar.role;
const mustAbsent13=['tywin','stannis','margaery','olenna','oberyn','ramsay','shae','walder','brienne','missandei','ygritte','nightking','euron'].filter(id=>s13.vis[id]);
if(mustAbsent13.length)errors.push('S1E3 should not show '+mustAbsent13);
const deadAt=(id,e)=>G.stateAt(e).vis[id]&&G.stateAt(e).vis[id].dead;
const deathChecks=[['ned',[1,8],false],['ned',[1,9],true],['robert',[1,6],false],['robert',[1,7],true],['viserys',[1,6],true],['robb',[3,8],false],['robb',[3,9],true],['joffrey',[4,2],true],['tywin',[4,9],false],['tywin',[4,10],true],['oberyn',[4,8],true],['jon',[5,10],true],['jon',[6,1],true],['jon',[6,2],false],['hodor',[6,5],true],['tommen',[6,10],true],['littlefinger',[7,6],false],['littlefinger',[7,7],true],['cersei',[8,4],false],['cersei',[8,5],true],['jaime',[8,5],true],['dany',[8,5],false],['dany',[8,6],true]];
deathChecks.forEach(([id,e,exp])=>{if(!!deadAt(id,e)!==exp)errors.push(`death check ${id} at ${ep(e)} expected ${exp}`);});
// secondary affiliations: valid ids, time-gated, never equal to primary at any active episode
const SEC=G.RAW_SECONDARY||[];let secChecks=0;
SEC.forEach(([id,fid,from,until])=>{
 const ch=G.CHARS.find(x=>x.id===id);
 if(!ch){errors.push('secondary unknown char '+id);return;}
 if(!hids.has(fid))errors.push('secondary bad faction '+id+' '+fid);
 if(ix(from)<ix(ch.introduced))errors.push('secondary before intro '+id+' '+fid);
 if(until&&ix(until)<ix(from))errors.push('secondary until before from '+id+' '+fid);
 for(let s=1;s<=8;s++)for(let e=1;e<=G.EPS[s];e++){
  const st=G.stateAt([s,e]),o=st.vis[id];secChecks++;
  const active=ix(from)<=ix([s,e])&&(!until||ix(until)>=ix([s,e]));
  if(active&&o&&o.house!==fid&&!o.secondary.includes(fid))errors.push(`secondary missing ${id} in ${fid} at ${ep([s,e])}`);
  if(o&&o.secondary.includes(o.house))errors.push(`secondary equals primary ${id} at ${ep([s,e])}`);
 }
});
// deceased reachable: at death episode and at S8E6 every deceased char is in state list (faction list source)
let deadReachable=0;
G.CHARS.filter(c=>c.death).forEach(c=>{
 [c.death,[8,6]].forEach(e=>{const st=G.stateAt(e);if(!st.vis[c.id])errors.push(`deceased ${c.id} missing at ${ep(e)}`);else deadReachable++;});
});
const ros36=G.stateAt([3,6]).vis['ros'];
if(!ros36||!ros36.dead)errors.push('Ros should be visible+dead at S3E6');
const thoros36=G.stateAt([3,6]).vis['thoros'];
if(!thoros36||thoros36.house!=='rhl'||!thoros36.secondary.includes('brotherhood'))errors.push('Thoros secondary brotherhood missing at S3E6');

console.log(JSON.stringify({terms:G.TERMS.length,termsVisible:{S1E3:G.termsAt([1,3]).length,S4E9:G.termsAt([4,9]).length,S8E6:G.termsAt([8,6]).length},termWarnings:[...termWarn],avatarLookChecks:lookChecks,creditChecks,photoChars,photoLooks,avatarLookChanges:lookChanges,lookMinRules:LOOK_MIN.length,nameNotes:NN.length,noteTextsChecked,noteFirstShown,noteWarnings:warn,S1E1notes:{jon:G.notesAt([1,1],'char','jon').map(n=>n.id),dany:G.notesAt([1,1],'char','dany').map(n=>n.id)},S1E3notes:{jon:G.notesAt([1,3],'char','jon').map(n=>n.id),dany:G.notesAt([1,3],'char','dany').map(n=>n.id),jaime:G.notesAt([1,3],'char','jaime').map(n=>n.id)},termTextsChecked,bioEntries,bioPerSeason,factionProfileEntries:fpEntries,mapRegions:MR.length,mapControlSegments:mapSegs,mapMarkers:MM.length,factionProfilePerHouse:fpPerHouse,characters:G.CHARS.length,relationships:G.RELS.length,houses:G.HOUSES.length,episodesChecked:checkedEps.length,visibleTextsChecked:visibleTextCount,
 S1E3:{jonRole,jorahRole,rhaegarRole:rhaeRole,joffreyParents:joffRels,visibleChars:s13.list.length,rels:s13.rels.length},deathChecks:deathChecks.length,secondaryEntries:SEC.length,secChecks,deadReachable,errors},null,1));
process.exit(errors.length?1:0);
