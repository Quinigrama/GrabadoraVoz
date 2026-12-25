/* Mi Voz · revisa y mide el curso de inglés. Uso: node herramientas/revisar-curso.mjs
   Comprueba que no falte nada y que la dificultad suba: cada lección tiene un mínimo de palabras por oración y de palabras antiguas recuperadas. */
import fs from 'fs';
globalThis.window = {}; const raiz = new URL('..', import.meta.url);
for (const f of ['curso-datos.js', 'curso-mems.js']) (0, eval)(fs.readFileSync(new URL(f, raiz), 'utf8'));
const { CURSO: C, MEMS: M, TEXTOS: T } = window, W = C.flatMap(d => d.palabras.map(p => ({ w: p[0], es: p[2], fr: p[3], as: p[5], dia: d.dia, lec: d.leccion })));
const IRR = { have: '|has', move: '|moving', write: '|writing', drop: '|dropped|dropping', wrap: '|wrapped|wrapping' };
const has = (w, t) => new RegExp("(?<![a-z'])(" + w.toLowerCase() + '(?:s|es|ing|ed|d)?' + (IRR[w] || '') + ")(?![a-z]|'t)", 'i').test(t);
const txt = d => d.dialogo.map(l => l[1]).join(' '), media = a => a.reduce((x, y) => x + y, 0) / a.length;
let mal = 0; const err = m => { mal++; console.log('✗', m); };
const v1 = {}, v2 = {}; W.forEach(x => { if (v1[x.w]) err('palabra repetida: ' + x.w); if (v2[x.es]) err('misma traducción: ' + x.w + ' y ' + v2[x.es]); v1[x.w] = 1; v2[x.es] = x.w; });
C.forEach((d, i) => { if (d.dia !== i + 1 || d.palabras.length !== 10 || d.dialogo.length < 10 || !d.notas || d.notas.length < 3 || !d.ejercicio || d.ejercicio.length < 3) err('día ' + d.dia + ' incompleto');
  if (d.dialogo.some(l => l.length !== 3 || !l[2])) err('día ' + d.dia + ': línea sin traducir'); const f = d.palabras.map(p => p[0]).filter(w => !has(w, txt(d))); if (f.length) err('diálogo ' + d.dia + ' sin ' + f); });
W.forEach(x => { if (!has(x.w, x.fr)) err('frase de ' + x.w); if (!M[x.w] || !new RegExp('(?<!\\p{L})' + M[x.w][1] + '(?!\\p{L})', 'iu').test(x.as)) err('mem de ' + x.w); });
T.forEach(t => { const x = t.frases.map(f => f[0]).join(' '), f = W.filter(w => w.lec === t.leccion && !has(w.w, x)).map(w => w.w); if (f.length) err('texto ' + t.leccion + ' sin ' + f); });
const minimo = L => L < 5 ? 0 : Math.min(12, 6 + (L - 5) * 0.4);   // palabras por oración que se piden a cada lección
console.log('lección | líneas | palabras/oración (mínimo) | antiguas por diálogo');
[...new Set(C.map(d => d.leccion))].forEach(L => { const ds = C.filter(d => d.leccion === L), t = ds.map(txt).join(' '), o = t.split(/(?<=[.?!…]["']?)\s+/).filter(s => s.split(/\s+/).length > 2), n = media(o.map(s => s.split(/\s+/).length)), r = media(ds.map(d => W.filter(x => x.dia < d.dia && has(x.w, txt(d))).length));
  console.log(String(L).padStart(7), '|', media(ds.map(d => d.dialogo.length)).toFixed(1), '|', n.toFixed(1), '(' + minimo(L).toFixed(1) + ')', '|', r.toFixed(1)); if (n < minimo(L)) err('lección ' + L + ' demasiado fácil'); });
const ult = Math.max(...C.map(d => d.leccion)), nunca = W.filter(x => x.lec < ult && !C.some(d => d.leccion > x.lec && has(x.w, txt(d))) && !T.some(t => t.leccion > x.lec && has(x.w, t.frases.map(f => f[0]).join(' '))));
console.log('No vuelven a salir en lecciones posteriores: ' + nunca.length + ' de ' + W.filter(x => x.lec < ult).length + '\n' + nunca.map(x => x.w).join(', '));
console.log(mal ? mal + ' fallos' : 'Todo correcto'); process.exitCode = mal ? 1 : 0;
