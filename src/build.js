const fs=require('fs');
const t=fs.readFileSync(__dirname+'/template.html','utf8'),d=fs.readFileSync(__dirname+'/data.js','utf8');
fs.writeFileSync(__dirname+'/../got-relationship-map.html',t.replace('/*@@DATA@@*/',d.trim()));
console.log('built');
