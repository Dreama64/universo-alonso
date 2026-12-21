// Empaqueta el visor 3D (three.js + texturas) en una sola página HTML y la guarda como
// constants/visor3dHtml.ts.  Uso: node scripts/construir_3d.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync } from 'fs';

const r = await build({ entryPoints: ['visor3d/visor.js'], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const tex = {};
for (const f of readdirSync('visor3d/texturas')) {
  const mime = f.endsWith('.png') ? 'image/png' : 'image/jpeg';
  tex[f.replace(/\.\w+$/, '')] = `data:${mime};base64,` + readFileSync('visor3d/texturas/' + f).toString('base64');
}
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>html,body{margin:0;height:100%;background:#050816;overflow:hidden}canvas{width:100%;height:100%;display:block;touch-action:none;outline:none}</style></head><body><canvas id="c"></canvas><script>window.__TEXTURAS__=${JSON.stringify(tex)};</script><script>${js}</script></body></html>`;
writeFileSync('constants/visor3dHtml.ts', '// GENERADO por scripts/construir_3d.mjs — no editar a mano\nexport const VISOR_3D_HTML = ' + JSON.stringify(html) + ';\n');
console.log('HTML', (html.length / 1024).toFixed(0), 'KB');
