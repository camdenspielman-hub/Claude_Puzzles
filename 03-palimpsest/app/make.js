// Assembles the single-file game from shell + themes + core + puzzle data.
const fs=require('fs'),p=require('path');const d=__dirname;
const pz=fs.readFileSync(process.argv[2],'utf8'),key=fs.readFileSync(process.argv[2].replace('.json','_key.json'),'utf8');
const body=fs.readFileSync(p.join(d,'shell.html'),'utf8')+'\n<script>\nconst PZ='+pz+';\nconst KEY='+key+';\n'+fs.readFileSync(p.join(d,'themes.js'),'utf8')+'\n'+fs.readFileSync(p.join(d,'core.js'),'utf8')+'\n</script>\n';
fs.writeFileSync(process.argv[3],body); // artifact form (no doctype)
fs.writeFileSync(p.join(d,'..','index.html'),'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html,body{margin:0}[hidden]{display:none!important}</style></head><body>\n'+body+'</body></html>\n');
console.log('built',body.length);
