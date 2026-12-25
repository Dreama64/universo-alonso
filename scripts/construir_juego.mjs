// Convierte juego/juego.html en constants/juegoHtml.ts.  Uso: node scripts/construir_juego.mjs
import { readFileSync, writeFileSync } from 'fs';
const html = readFileSync('juego/juego.html', 'utf8');
writeFileSync('constants/juegoHtml.ts', '// GENERADO por scripts/construir_juego.mjs — no editar a mano\nexport const JUEGO_HTML = ' + JSON.stringify(html) + ';\n');
console.log('HTML', (html.length / 1024).toFixed(0), 'KB');
