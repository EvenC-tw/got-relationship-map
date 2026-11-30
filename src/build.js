const fs=require('fs');
const t=fs.readFileSync(__dirname+'/template.html','utf8'),d=fs.readFileSync(__dirname+'/data.js','utf8'),g=fs.readFileSync(__dirname+'/terms.js','utf8'),nm=fs.readFileSync(__dirname+'/names.js','utf8'),av=fs.readFileSync(__dirname+'/avatars.js','utf8');
if(!t.includes('/*@@DATA@@*/')||!t.includes('/*@@TERMS@@*/')||!t.includes('/*@@NAMES@@*/')||!t.includes('/*@@AVATARS@@*/'))throw new Error('template placeholders missing');
fs.writeFileSync(__dirname+'/../got-relationship-map.html',t.replace('/*@@DATA@@*/',()=>d.trim()).replace('/*@@TERMS@@*/',()=>g.trim()).replace('/*@@NAMES@@*/',()=>nm.trim()).replace('/*@@AVATARS@@*/',()=>av.trim()));
console.log('built');
