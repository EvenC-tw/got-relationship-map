const fs=require('fs');
const t=fs.readFileSync(__dirname+'/template.html','utf8'),d=fs.readFileSync(__dirname+'/data.js','utf8'),g=fs.readFileSync(__dirname+'/terms.js','utf8');
if(!t.includes('/*@@DATA@@*/')||!t.includes('/*@@TERMS@@*/'))throw new Error('template placeholders missing');
fs.writeFileSync(__dirname+'/../got-relationship-map.html',t.replace('/*@@DATA@@*/',()=>d.trim()).replace('/*@@TERMS@@*/',()=>g.trim()));
console.log('built');
