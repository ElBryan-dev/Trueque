const DESCARGA = 'https://github.com/ElBryan-dev/Trueque/releases/download/v1.0.0/Trueque-1.0.0-instalador.exe'; // Si se deja vacío, los botones de descarga se ocultan.

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement;
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild };
const ico = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`, esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), dos = n => String(n).padStart(2, '0');
if (DESCARGA) { $$('[data-descarga]').forEach(a => { a.href = DESCARGA; a.hidden = false }); $('#cta').href = DESCARGA; $('#cta').textContent = 'Descargar' }

/* ---------- Movimiento: se respeta el ajuste del sistema, y se puede pedir ---------- */
const sistema = matchMedia('(prefers-reduced-motion: reduce)'); let quiere = false; try { quiere = localStorage.getItem('trueque-movimiento') === 'si' } catch {}
const quieto = () => sistema.matches && !quiere;
function verMover() { $('#mover').hidden = !quieto(); raiz.classList.toggle('quieto', quieto()); alDesplazar(); verPausa(); arrancar(1200) }
$('#mover').onclick = () => { quiere = true; try { localStorage.setItem('trueque-movimiento', 'si') } catch {} verMover() };
sistema.addEventListener('change', verMover);

/* ---------- Secuencias de imágenes: se guían con el desplazamiento o con el dedo ---------- */
class Secuencia {
  constructor(lienzo, nombre, n) {
    Object.assign(this, { lienzo, n, pos: 0, meta: 0, vel: 0, c: lienzo.getContext('2d'), visto: -1 });
    this.im = Array.from({ length: n }, (_, i) => ({ src: `img/${nombre}-${dos(i)}.webp` })); this.cargar(0);
  }
  cargar(i) { const x = this.im[i]; if (x.img) return; x.img = new Image(); x.img.onload = () => { x.ok = true; this.visto = -1; this.pintar() }; x.img.src = x.src }
  todas() { this.im.forEach((_, i) => this.cargar(i)) }
  pintar() {
    const v = this.vuelta ? ((this.pos % this.n) + this.n) % this.n : lim(this.pos, 0, this.n - 1), k = Math.round(v) % this.n; if (k === this.visto) return;
    let m = -1; for (let d = 0; d < this.n && m < 0; d++) for (const i of [k - d, k + d]) if (this.im[i]?.ok) { m = i; break }
    if (m < 0) return; if (m === k) this.visto = k; this.c.drawImage(this.im[m].img, 0, 0, this.lienzo.width, this.lienzo.height);
  }
  // Muelle con amortiguación crítica: siempre parte de la posición actual, así que se puede interrumpir
  ir(meta) {
    this.meta = meta; if (quieto()) { this.pos = meta; this.vel = 0; return this.pintar() } if (this.raf) return; let t0 = performance.now();
    const paso = t => { const dt = Math.min(.032, (t - t0) / 1000); t0 = t; const w = this.w || 18; this.vel += (w * w * (this.meta - this.pos) - 2 * w * this.vel) * dt; this.pos += this.vel * dt; this.pintar(); this.raf = Math.abs(this.meta - this.pos) > .01 || Math.abs(this.vel) > .05 ? requestAnimationFrame(paso) : 0 };
    this.raf = requestAnimationFrame(paso);
  }
  arrastrar(px, soltar) {
    const l = this.lienzo; let x0, p0, h = null; l.style.touchAction = 'pan-y';
    l.addEventListener('pointerdown', e => { this.todas(); x0 = e.clientX; p0 = this.pos; h = [[e.timeStamp, e.clientX]]; l.setPointerCapture(e.pointerId) });
    l.addEventListener('pointermove', e => { if (!h) return; h.push([e.timeStamp, e.clientX]); if (h.length > 5) h.shift(); cancelAnimationFrame(this.raf); this.raf = 0; this.vel = 0; this.pos = this.meta = p0 + (e.clientX - x0) / px * (this.sentido || 1); this.pintar() });
    const fin = e => { if (!h) return; const [a, b] = [h[0], h.at(-1)], v = e.type === 'pointerup' && b[0] > a[0] && e.timeStamp - b[0] < 60 ? (b[1] - a[1]) / (b[0] - a[0]) : 0; h = null; soltar(v / px * (this.sentido || 1)) };
    l.addEventListener('pointerup', fin); l.addEventListener('pointercancel', fin);
  }
}
const cristal = new Secuencia($('#cristal'), 'logo', 30); cristal.arrastrar(14, () => cristal.ir(quieto() ? lim(cristal.pos, 0, 29) : avance() * 29)); $('#cristal').style.cursor = 'grab';
addEventListener('load', () => setTimeout(() => cristal.todas(), 200));
const avance = () => { const p = $('.portada'); return lim(scrollY / Math.max(1, p.offsetHeight - innerHeight)) };
function alDesplazar() {
  const l = $('.lema'), c = $('#cristal'); if (quieto()) { l.style.cssText = c.style.transform = ''; return }
  if (scrollY > innerHeight * 2) return; const k = avance(); cristal.ir(k * 29);
  const s = lim((k - .04) / .3), m = lim((k - .16) / .7), q = m * m * (3 - 2 * m); l.style.opacity = 1 - s; l.style.transform = `translateY(${-70 * s}px)`; l.style.visibility = s === 1 ? 'hidden' : '';
  c.style.transform = `translateY(${-q * l.offsetHeight * .62}px) scale(${1 + q * .16})`;
}
addEventListener('scroll', alDesplazar, { passive: true }); addEventListener('resize', alDesplazar);

const pieza = new Secuencia($('#giro'), 'giro', 36); pieza.vuelta = true; pieza.sentido = -1; pieza.w = 7;
const girar = m => { pieza.ir(m); $('#giro').setAttribute('aria-valuenow', ((Math.round(m) % 36 + 36) % 36) * 10) };
pieza.arrastrar(9, v => girar(pieza.pos + lim(v * 260, -30, 30)));
$('#giro').addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); pieza.todas(); girar(Math.round(pieza.meta) + d) } });
new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); pieza.todas(); if (!quieto()) { pieza.pos = -14; girar(0) } }), { threshold: .4 }).observe($('.solido'));

/* ---------- Demostración ---------- */
const PRINCIPIO = ['duna.heic', 'cumbre.heic', 'factura.pdf', 'logo.png', 'contrato.pdf', 'gastos.xlsx', 'pieza.stl', 'clase.mp4', 'entrevista.wav', 'fotos.zip'];
const COLOR = { pdf: '#c8242b', docx: '#2456d6', doc: '#2456d6', rtf: '#2456d6', odt: '#2456d6', pptx: '#c4481c', xlsx: '#0f6b3f', csv: '#0f6b3f', zip: '#8a6414', tar: '#8a6414', gz: '#8a6414' };
let archivos, sel, abierto = false, verCola = false, cola = [], ocupado = false, relojAviso, guion = 0;
const partir = n => { const m = n.match(/^(.+?)(\.tar\.gz|\.[^.]*)$/i); return m ? [m[1], m[2]] : [n, ''] };
const formatoDe = n => { const e = partir(n)[1].slice(1); return e === 'tar.gz' ? 'gz' : e };
const libre = n => { const [b, e] = partir(n); let k = 2, o = n; while (archivos.some(a => a.n === o)) o = `${b} (${k++})${e}`; return o };
const icono = f => A_IMAGEN.includes(f) && f !== 'pdf' ? 'imagen' : AUDIO.includes(f) ? 'audio' : VIDEO.includes(f) ? 'video' : MODELO.includes(f) ? 'cubo' : COMPRIMIDO.includes(f) ? 'zip' : TABLA.includes(f) ? 'tabla' : 'documento';
const espera = ms => new Promise(r => setTimeout(r, quieto() ? Math.min(ms, 350) : ms));
function opciones(fs) {
  const listas = fs.map(f => destinos(f)), c = listas[0].filter(d => listas.every(l => l.includes(d)) && fs.some(f => f !== d)).map(d => ({ accion: 'convertir', f: d, t: `Convertir a ${NOMBRES[d] || d.toUpperCase()}`, i: icono(d) }));
  if (fs.length > 1 && fs.every(f => IMAGEN.includes(f) || f === 'pdf')) c.push({ accion: 'unir', f: 'pdf', t: 'Unir en un solo PDF', i: 'documento' });
  return [c, [fs.every(f => COMPRIMIDO.includes(f)) ? { accion: 'extraer', t: 'Extraer aquí', i: 'zip' } : { accion: 'zip', f: 'zip', t: 'Crear archivo ZIP', i: 'zip' }]];
}
const LOGO = '<path d="M2 6h12V1.5L22.5 8.5 14 11H2z"/><path d="M22 18H10v4.5L1.5 15.5 10 13h12z"/>';
function mini(a) {
  if (a.f === 'carpeta') return `<div class="mini"><div class="carp">${ico('i-carpeta')}</div></div>`;
  const v = VIDEO.includes(a.f), escena = a.v || (v ? 'monte' : '');
  if (escena === 'logo') return `<div class="mini"><div class="foto" style="background:#fff;display:grid;place-items:center"><svg viewBox="-6 -2 36 28" fill="#2456d6">${LOGO}</svg></div></div>`;
  if (escena === 'giro') return `<div class="mini"><div class="foto" style="background-image:url(img/giro-00.webp)"></div></div>`;
  if (escena) return `<div class="mini"><div class="foto" style="background-image:url(img/${escena}.webp)">${v ? '<svg viewBox="0 0 92 68"><circle cx="46" cy="34" r="13" fill="#000a"/><path d="M42 27.500l11 6.500-11 6.500z" fill="#fff"/></svg>' : ''}</div></div>`;
  const c = COLOR[a.f] || '#55565c', audio = AUDIO.includes(a.f);
  const cuerpo = audio ? [9, 17, 26, 14, 30, 20, 11, 22, 8].map((h, i) => `<rect x="${10 + i * 4.6}" y="${36 - h / 2}" width="2.600" height="${h}" rx="1.300" fill="#2456d6"/>`).join('')
    : TABLA.includes(a.f) ? '<path d="M10 20h40v31H10zM10 28h40M10 36h40M10 44h40M23 20v31M36 20v31" fill="none" stroke="#b9c4be"/>' : COMPRIMIDO.includes(a.f) ? '<path d="M30 6v44" stroke="#c9a95a" stroke-width="5" stroke-dasharray="3 3"/>'
    : '<path d="M10 20h26M10 27h40M10 34h40M10 41h31" stroke="#c9cad1" stroke-width="2.500" stroke-linecap="round"/>';
  return `<div class="mini"><div class="hoja"><svg viewBox="0 0 60 78"><path d="M4 1h38l15 15v58a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" fill="#fff" stroke="#c4c6cd"/><path d="M42 1v12a3 3 0 0 0 3 3h12" fill="#eef0f4" stroke="#c4c6cd"/>${cuerpo}<rect x="1" y="56" width="58" height="15" fill="${c}"/><text x="30" y="67.300" text-anchor="middle" font-size="${corto(a.f).length > 4 ? 9 : 11}" font-weight="700" font-family="Segoe UI,sans-serif" fill="#fff">${corto(a.f)}</text></svg></div></div>`;
}
const nuevos = () => PRINCIPIO.map(n => ({ n, f: formatoDe(n), v: { 'duna.heic': 'duna', 'cumbre.heic': 'monte', 'logo.png': 'logo', 'pieza.stl': 'giro' }[n] }));
function reiniciar() { guion++; ocupado = false; archivos = nuevos(); sel = new Set(); abierto = verCola = false; cola = []; clearTimeout(relojAviso); $('#aviso').hidden = true; $('#teclas').classList.remove('ver'); marcarTarea(null); pintarArchivos(); pintarLado() }
function pintarArchivos(foco) {
  const caja = $('#archivos'); caja.textContent = '';
  for (const a of archivos) {
    const b = el(`<button class="archivo${a.nuevo ? ' nuevo' : ''}" aria-pressed="${sel.has(a)}">${mini(a)}<span>${esc(a.n)}</span></button>`);
    b.onclick = () => { if (ocupado) return; guion++; marcarTarea(null); $('#teclas').classList.remove('ver'); sel.has(a) ? sel.delete(a) : sel.add(a); b.setAttribute('aria-pressed', sel.has(a)); if (!sel.size) abierto = false; verCola = false; pintarLado() };
    caja.append(b); if (a === foco) caja.scrollTop = b.offsetTop - caja.offsetTop - 60;
  }
}
function pintarLado() {
  const l = $('#lado'), s = archivos.filter(a => sel.has(a)), n = s.length; l.textContent = '';
  $('#cuenta').textContent = n ? `${n} ${n === 1 ? 'elemento seleccionado' : 'elementos seleccionados'}` : `${archivos.length} elementos`; $('#abrir').disabled = !n || ocupado;
  if (!abierto) return;
  const p = el(`<div class="panel" role="group" aria-label="Panel de Trueque"><div class="cab">${ico('flechas')}${verCola ? 'COLA' : 'TRUEQUE'}<button aria-label="Cerrar">${ico('i-cerrar')}</button></div></div>`); p.querySelector('button').onclick = cerrar; l.append(p);
  if (verCola) { if (!cola.length) p.append(el('<p class="que">Todavía no has convertido nada en esta demostración.</p>')); for (const t of [...cola].reverse()) p.append(el(`<p class="que"><b>${esc(t.origen)}</b><br>Listo: ${esc(t.resumen)}</p>`)); return }
  const [c, z] = opciones(s.map(a => a.f)); p.append(el(`<p class="que">${n === 1 ? esc(s[0].n) : n + ' archivos seleccionados'}</p>`));
  const fila = o => { const b = el(`<button class="op">${ico('i-' + o.i)}<span>${o.t}</span>${ico('i-flecha')}</button>`); b.onclick = () => { guion++; hacer(s, o) }; b.dataset.k = o.accion + (o.f || ''); b.op = o; p.append(b) };
  c.forEach(fila); if (!c.length) p.append(el('<p class="que">No hay un formato común al que convertir esta selección.</p>'));
  p.append(el('<p class="sec">EMPAQUETAR</p>')); z.forEach(fila);
  const v = el('<button class="op"><span>Ver cola</span></button>'); v.onclick = () => { guion++; verCola = true; pintarLado() }; p.append(v);
}
function abrir() { if (!sel.size || ocupado) return; abierto = true; verCola = false; pintarLado(); $('#lado .op')?.focus({ preventScroll: true }) }
function cerrar() { guion++; abierto = verCola = false; $('#teclas').classList.remove('ver'); pintarLado(); $('#abrir').focus({ preventScroll: true }) }
function hacer(s, o) {
  if (ocupado) return; ocupado = true; abierto = false; sel.clear(); pintarArchivos(); pintarLado();
  const verbo = { convertir: o.t.replace('Convertir', 'Convirtiendo'), unir: 'Uniendo en un PDF', zip: 'Creando ZIP', extraer: 'Extrayendo' }[o.accion], a = $('#aviso'), dura = quieto() ? 500 : 1300, t0 = performance.now(), yo = guion;
  clearTimeout(relojAviso); a.hidden = false; a.innerHTML = `<div>${ico('flechas')}<span>${verbo}…</span><b></b></div><progress max="1" value="0"></progress>`;
  const paso = () => {
    if (yo !== guion) return; const k = Math.min(1, (performance.now() - t0) / dura); a.querySelector('progress').value = k; if (k < 1) { a.querySelector('b').textContent = Math.round(k * 100) + ' %'; return setTimeout(paso, 40) }
    const hechos = [], sale = (n, f, v) => { const x = { n: libre(n), f, v, nuevo: true }; hechos.push(x); return x }; archivos.forEach(x => x.nuevo = false);
    const junto = (x, orig) => archivos.splice(archivos.indexOf(orig) + 1, 0, x), base = partir(s[0].n)[0];
    if (o.accion === 'convertir') for (const x of s) { if (x.f === o.f) continue; const b = partir(x.n)[0], imagen = A_IMAGEN.includes(o.f) && o.f !== 'pdf'; junto(x.f === 'pdf' && imagen ? sale(`${b} (${o.f.toUpperCase()})`, 'carpeta') : sale(`${b}.${ext(o.f)}`, o.f, imagen ? x.v || 'monte' : MODELO.includes(o.f) ? x.v : ''), x) }
    else if (o.accion === 'unir') junto(sale(`${base} (unido).pdf`, 'pdf'), s.at(-1)); else if (o.accion === 'zip') junto(sale((s.length === 1 ? (s[0].f === 'carpeta' ? s[0].n : base) : 'Proyecto') + '.zip', 'zip'), s.at(-1)); else for (const x of s) junto(sale(partir(x.n)[0], 'carpeta'), x);
    const resumen = hechos.length === 1 ? hechos[0].n : hechos.length + ' archivos'; cola.push({ origen: s.length === 1 ? s[0].n : s.length + ' archivos', resumen });
    a.innerHTML = `<div>${ico('flechas')}<span>Listo: ${esc(resumen)}</span><b>${ico('i-listo')}</b></div><progress max="1" value="1"></progress>`; ocupado = false; pintarArchivos(hechos[0]); pintarLado(); relojAviso = setTimeout(() => a.hidden = true, 5000);
  }; paso();
}
const TAREAS = [
  ['Unir en un PDF', PRINCIPIO.slice(0, 3), 'unirpdf', 'Dos fotos del teléfono y una factura salen en un solo PDF, en el orden en que estaban.'],
  ['PDF a Word', ['contrato.pdf'], 'convertirdocx', 'El texto llega con sus títulos, negritas, listas y tablas, listo para corregir.'],
  ['Logo a SVG', ['logo.png'], 'convertirsvg', 'Trueque sigue los bordes del logo y lo vuelve a dibujar con curvas.'],
  ['Video a MP3', ['clase.mp4'], 'convertirmp3', 'Se queda solo el sonido de la clase.'],
  ['Todo en un ZIP', PRINCIPIO, 'zipzip', 'Con todo seleccionado, el panel ofrece empaquetarlo en un ZIP.']];
const marcarTarea = i => $$('#tareas button').forEach((b, j) => { b.setAttribute('aria-pressed', i === j); if (i === j) { const t = $('#tareas'); t.scrollTo({ left: b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: quieto() ? 'auto' : 'smooth' }) } });
// Los ejemplos se encadenan solos. Si alguien toca la demostración, esperan 20 s antes de seguir.
let auto = true, enDemo = false, siguiente = 0, corre = -1, tocado = -1e6, relojDemo;
function programar(ms) { clearTimeout(relojDemo); relojDemo = setTimeout(() => { if (auto && enDemo && !ocupado && corre !== guion && !quieto() && !document.hidden) representar(siguiente) }, Math.max(ms, tocado + 20000 - performance.now())) }
const tocar = () => { tocado = performance.now(); programar(0) };
async function representar(i) {
  reiniciar(); const yo = corre = guion; siguiente = (i + 1) % TAREAS.length; const [, ns, k, texto] = TAREAS[i], sigue = () => yo === guion; marcarTarea(i); $('#explica').textContent = texto;
  await espera(250); for (const n of ns) { if (!sigue()) return; sel.add(archivos.find(a => a.n === n)); $$('#archivos .archivo')[PRINCIPIO.indexOf(n)].setAttribute('aria-pressed', true); pintarLado(); await espera(ns.length > 4 ? 60 : 230) }
  await espera(350); if (!sigue()) return; $('#teclas').classList.add('ver'); await espera(800); if (!sigue()) return; $('#teclas').classList.remove('ver'); abierto = true; pintarLado();
  await espera(1400); if (!sigue()) return; const b = $(`#lado [data-k="${k}"]`); b.classList.add('foco'); b.parentElement.scrollTop = b.offsetTop - 200; await espera(1100); if (!sigue()) return; hacer(archivos.filter(a => sel.has(a)), b.op); while (ocupado && sigue()) await espera(100); if (sigue()) { corre = -1; programar(5000) }
}
TAREAS.forEach(([t], i) => { const b = el(`<button aria-pressed="false">${t}</button>`); b.onclick = () => { tocado = -1e6; representar(i) }; $('#tareas').append(b) });
$('#reiniciar').onclick = reiniciar; $('#abrir').onclick = () => { guion++; abrir() };
new IntersectionObserver(e => { enDemo = e[0].isIntersecting; if (enDemo) programar(1500) }, { threshold: .3 }).observe($('#pantalla'));
['pointerdown', 'keydown'].forEach(t => $('#pantalla').addEventListener(t, tocar));
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (enDemo && /^n$/i.test(e.key)) { e.preventDefault(); tocar(); guion += ocupado ? 0 : 1; return abierto ? cerrar() : abrir() }
  if (e.key === 'Escape' && abierto && enDemo) return cerrar();
  const d = { ArrowDown: 1, ArrowUp: -1 }[e.key], ops = $$('#lado .op'), i = ops.indexOf(document.activeElement); if (d && i >= 0) { e.preventDefault(); ops[(i + d + ops.length) % ops.length].focus() }
});

/* ---------- Wi-Fi: se desconecta solo, convierte tres archivos y vuelve a empezar ---------- */
const LOTE = [['contrato.pdf', 'contrato.docx'], ['duna.heic', 'duna.jpg', 'duna'], ['clase.mp4', 'clase.mp3']], WIFI = '<span class="junto">Wi-Fi</span>';
let vez = 0, enWifi = false, relojWifi;
const conexion = con => { const b = $('#wifi'); b.setAttribute('aria-checked', con); b.querySelector('small').textContent = con ? 'Conectado' : 'Desconectado' };
function ponerFila(i, k) {
  const [de, a, v] = LOTE[i], fin = k >= 1, n = fin ? a : de, l = $('#lote').children[i];
  if (l.dataset.n !== n) { l.dataset.n = n; l.innerHTML = `${mini({ n, f: formatoDe(n), v })}<div><b>${n}</b><progress max="1" value="0" aria-label="${de}"></progress></div><span></span>` }
  l.classList.toggle('hecho', fin); l.querySelector('progress').value = lim(k); l.lastChild.innerHTML = fin ? ico('i-listo') : k > 0 ? Math.round(k * 100) + ' %' : '';
}
LOTE.forEach(() => $('#lote').append(el('<li></li>')));
const ponerLote = k => LOTE.forEach((_, i) => ponerFila(i, k)), frase = t => $('#frase').innerHTML = t;
async function convertirLote(con) {
  const yo = ++vez, dura = quieto() ? 250 : 1700; clearTimeout(relojWifi); ponerLote(0); conexion(con); frase(con ? 'Convirtiendo…' : 'Convirtiendo sin conexión…'); await espera(900);
  for (let i = 0; i < LOTE.length; i++) { const t0 = performance.now(); for (let k = 0; k < 1;) { if (yo !== vez) return; k = Math.min(1, (performance.now() - t0) / dura); ponerFila(i, k); await new Promise(r => setTimeout(r, 40)) } await espera(350) }
  if (yo !== vez) return; frase(con ? `Listo. Con ${WIFI} tarda lo mismo.` : `Listo. No ha hecho falta el ${WIFI}.`); vez++; relojWifi = setTimeout(cicloWifi, 5500);
}
// Un ciclo: conectado un momento, se va la conexión y los archivos se convierten igual
async function cicloWifi() {
  if (!auto || !enWifi || quieto() || document.hidden) return; const yo = ++vez; clearTimeout(relojWifi); ponerLote(0); conexion(true); frase('Tres archivos por convertir.'); await espera(2200); if (yo === vez) convertirLote(false);
}
$('#wifi').onclick = () => convertirLote($('#wifi').getAttribute('aria-checked') !== 'true');
new IntersectionObserver(e => { enWifi = e[0].isIntersecting; clearTimeout(relojWifi); if (enWifi) relojWifi = setTimeout(cicloWifi, 700); else vez++ }, { threshold: .4 }).observe($('.vidrio'));

/* ---------- Pausa: los ejemplos avanzan solos y se pueden detener ---------- */
function verPausa() { $$('.pausa').forEach(b => { b.hidden = quieto(); b.innerHTML = ico(auto ? 'i-pausa' : 'i-seguir'); b.setAttribute('aria-label', auto ? 'Pausar las demostraciones' : 'Reanudar las demostraciones'); b.title = auto ? 'Pausar' : 'Reanudar' }); ['#explica', '#cuenta', '#aviso'].forEach(s => $(s).setAttribute('aria-live', auto && !quieto() ? 'off' : 'polite')) }
function arrancar(ms) { programar(ms); clearTimeout(relojWifi); relojWifi = setTimeout(cicloWifi, ms) }
$$('.pausa').forEach(b => b.onclick = () => { auto = !auto; verPausa(); if (auto) { tocado = -1e6; arrancar(400) } else { clearTimeout(relojDemo); clearTimeout(relojWifi) } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) arrancar(1200) });

/* ---------- Comparador, onda ---------- */
function pixelar() {
  const c = $('#pixeles'), w = $('#compara').clientWidth, h = $('#compara').clientHeight, e = Math.min(w / 48, h / 24), q = e * .82, m = document.createElement('canvas'); m.width = Math.ceil(w / q); m.height = Math.ceil(h / q);
  const g = m.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, m.width, m.height); g.scale(1 / q, 1 / q); g.translate((w - 48 * e) / 2, (h - 24 * e) / 2); g.scale(e, e); g.fillStyle = '#2456d6'; g.fill(new Path2D($('.nitido path').getAttribute('d')));
  c.width = w * 2; c.height = h * 2; const o = c.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(m, 0, 0, m.width * q * 2, m.height * q * 2);
}
new ResizeObserver(pixelar).observe($('#compara'));
$('#compara input').oninput = e => $('#compara').style.setProperty('--x', e.target.value + '%');
$('#onda').innerHTML = Array.from({ length: 100 }, (_, i) => { const h = 6 + 80 * Math.abs(Math.sin(i * .21) * Math.sin(i * .073 + 1)) * (.55 + .45 * Math.abs(Math.sin(i * 2.7))); return `<rect x="${i * 6 + 1.5}" y="${(45 - h / 2).toFixed(1)}" width="3" height="${h.toFixed(1)}" rx="1.5"/>` }).join('');

/* ---------- Buscador de formatos ---------- */
let familia = 'imagen', tiene = 'heic', pide = 'jpg', programas = [...TODOS];
const PRIMERO = { imagen: 'heic', documento: 'pdf' }, puede = f => destinos(f, programas).length > 0;
const PIDE = { heic: 'jpg', pdf: 'docx', png: 'svg', xlsx: 'csv', mp4: 'mp3', stl: 'obj', docx: 'pdf', zip: 'gz', gif: 'mp4', md: 'docx', wav: 'mp3' };
for (const x of FAMILIAS) { const b = el(`<button data-f="${x.id}">${x.t}</button>`); b.onclick = () => { familia = x.id; elegir(PRIMERO[x.id] || x.f[0]) }; $('#familias').append(b) }
function elegir(f) { tiene = f; const l = cambios(f, TODOS); pide = PIDE[f] || l[0]; formatos() }
function formatos() {
  const foco = document.activeElement?.closest?.('.buscador') && document.activeElement.dataset.f, caja = foco && document.activeElement.parentElement;
  $$('#familias button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === familia));
  const llenar = (c, fs, act, ok, clic) => { c.textContent = ''; for (const f of fs) { const b = el(`<button data-f="${f}" aria-pressed="${f === act}">${corto(f)}</button>`); b.disabled = !ok(f); b.onclick = () => clic(f); c.append(b) } };
  llenar($('#tengo'), FAMILIAS.find(x => x.id === familia).f, tiene, () => true, elegir);
  const todos = cambios(tiene, TODOS), hay = cambios(tiene, programas); llenar($('#quiero'), todos, hay.includes(pide) ? pide : null, f => hay.includes(f), f => { pide = f; formatos() });
  const p = necesita(tiene) || (pide === 'blend' ? 'blender' : L('odt rtf').includes(pide) ? 'office' : ''), falta = !hay.includes(pide);
  $('#nota').innerHTML = `<b>De ${corto(tiene)} a ${corto(pide)}</b> ${nota(tiene, pide)}${p ? ` ${falta ? 'Te falta' : 'Usa'} ${PROGRAMAS[p]}.` : ''}`;
  $('#n-cambios').textContent = FORMATOS.reduce((n, f) => n + cambios(f, programas).length, 0); $('#n-formatos').textContent = FORMATOS.filter(puede).length;
  if (foco && caja.id !== 'familias') caja.querySelector(`[data-f="${foco}"]`)?.focus({ preventScroll: true });
}
const PARA = { blender: 'Archivos BLEND', ghostscript: 'Abrir EPS', office: 'DOC, XLS, ODT y otros' };
for (const p of TODOS) { const x = el(`<label><span>${PROGRAMAS[p]}<small>${PARA[p]}</small></span><input type="checkbox" role="switch" checked></label>`); x.lastChild.onchange = e => { programas = e.target.checked ? [...programas, p] : programas.filter(q => q !== p); formatos() }; $('#programas').append(x) }

/* ---------- Arranque: la demostración empieza con el panel abierto ---------- */
verMover(); reiniciar(); PRINCIPIO.slice(0, 3).forEach((n, i) => sel.add(archivos[i])); abierto = true; pintarArchivos(); pintarLado(); formatos(); ponerLote(1); frase(`Listo. No ha hecho falta el ${WIFI}.`);
