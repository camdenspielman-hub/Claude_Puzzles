// Assembles the single-file game: shell (HTML + CSS) followed by the scripts, in dependency order.
//   node src/build.js [artifact-form-output.html]
// Writes ../index.html (a complete document). The optional argument receives the same page without
// <!doctype>/<html>/<head>/<body>, which is the form a hosted artifact wants.
const fs = require('fs'), p = require('path'), d = __dirname;
const rd = f => fs.readFileSync(p.join(d, f), 'utf8');
const scripts = ['engine.js', 'world.js', 'levels.js', 'key.js', 'audio.js', 'fx.js', 'render.js', 'game.js'];
const body = rd('shell.html') + scripts.map(f => '\n<script>\n' + rd(f).replace(/<\/script/g, '<\\/script') + '\n</script>').join('') + '\n';
fs.writeFileSync(p.join(d, '..', 'index.html'), '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html,body{margin:0}[hidden]{display:none!important}</style></head><body>\n' + body + '</body></html>\n');
if (process.argv[2]) fs.writeFileSync(process.argv[2], body);
console.log('built index.html', (body.length / 1024).toFixed(1) + ' KB');
