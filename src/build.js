const fs=require('fs'),vm=require('vm');
const t=fs.readFileSync(__dirname+'/template.html','utf8'),d=fs.readFileSync(__dirname+'/data.js','utf8'),g=fs.readFileSync(__dirname+'/terms.js','utf8'),nm=fs.readFileSync(__dirname+'/names.js','utf8'),avSrc=fs.readFileSync(__dirname+'/avatars.js','utf8'),pt=fs.readFileSync(__dirname+'/portraits.js','utf8'),bio=fs.readFileSync(__dirname+'/bio.js','utf8'),fp=fs.readFileSync(__dirname+'/factions.js','utf8'),sg=fs.readFileSync(__dirname+'/sigils.js','utf8');
if(!t.includes('/*@@DATA@@*/')||!t.includes('/*@@TERMS@@*/')||!t.includes('/*@@NAMES@@*/')||!t.includes('/*@@AVATARS@@*/')||!t.includes('/*@@PORTRAITS@@*/')||!t.includes('/*@@BIO@@*/')||!t.includes('/*@@FACTIONS@@*/')||!t.includes('/*@@SIGILS@@*/'))throw new Error('template placeholders missing');
// drawn avatars are only a fallback now: keep the looks of characters without a photo portrait
const ctx={};vm.runInNewContext(avSrc+';this.AV_PAL=AV_PAL;this.AV_LOOKS=AV_LOOKS;',ctx);vm.runInNewContext(pt+';this.PORTRAITS=PORTRAITS;',ctx);
const keep={};Object.keys(ctx.AV_LOOKS).forEach(id=>{if(!ctx.PORTRAITS[id])keep[id]=ctx.AV_LOOKS[id];});
const av='/*AVATARS_START*/\n// 自繪像素頭像，只用在沒有合適照片的角色（其餘角色用 portraits.js 的像素化照片）\nvar AV_PAL='+JSON.stringify(ctx.AV_PAL)+';\nvar AV_LOOKS='+JSON.stringify(keep)+';\n/*AVATARS_END*/';
fs.writeFileSync(__dirname+'/../got-relationship-map.html',t.replace('/*@@DATA@@*/',()=>d.trim()).replace('/*@@TERMS@@*/',()=>g.trim()).replace('/*@@NAMES@@*/',()=>nm.trim()).replace('/*@@AVATARS@@*/',()=>av).replace('/*@@PORTRAITS@@*/',()=>pt.trim()).replace('/*@@BIO@@*/',()=>bio.trim()).replace('/*@@FACTIONS@@*/',()=>fp.trim()).replace('/*@@SIGILS@@*/',()=>sg.trim()));
console.log('built',Object.keys(keep));
