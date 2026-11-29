// Pantalla de prueba: mástil interactivo y armonización de escalas.
// Todo lo que se ve se CALCULA con el motor (teoria.js) a partir de /datos.
// No hay ninguna imagen: cambiar un dato cambia lo que se dibuja.
import { crearTeoria } from './teoria.js';

const ARCHIVOS = ['notas', 'intervalos', 'acordes', 'escalas', 'colores', 'guitarra'];

async function cargarDatos() {
  if (globalThis.DATOS) return globalThis.DATOS; // versión empaquetada en un solo archivo
  const partes = await Promise.all(
    ARCHIVOS.map((n) => fetch(`datos/${n}.json`).then((r) => {
      if (!r.ok) throw new Error(`No se pudo leer datos/${n}.json`);
      return r.json();
    })),
  );
  return Object.fromEntries(ARCHIVOS.map((n, i) => [n, partes[i]]));
}

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const FUNCIONES = ['tonica', 'tercera', 'quinta', 'septima', 'tension', 'otra'];

const estado = {
  modo: 'escala', // 'escala' | 'acorde'
  tonica: 'C',
  escala: 'jonico',
  acorde: 'mayor',
  voces: 3,
  etiqueta: 'intervalo', // 'intervalo' | 'nota'
  capas: Object.fromEntries(FUNCIONES.map((f) => [f, true])),
  gradoElegido: null,
};

let t; // motor de teoría

function el(etiqueta, attrs = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'onclick') e.addEventListener('click', v);
    else if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v);
  }
  for (const h of hijos.flat(Infinity)) if (h != null) e.append(h);
  return e;
}

function chip(texto, activo, alPulsar, extra = {}) {
  return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(activo), onclick: alPulsar, ...extra }, texto);
}

function aplicarColores(c) {
  const r = document.documentElement.style;
  r.setProperty('--fondo', c.fondo);
  r.setProperty('--superficie', c.superficie);
  r.setProperty('--texto', c.texto);
  r.setProperty('--texto-suave', c.texto_suave);
  for (const [k, v] of Object.entries(c.por_familia_de_acorde)) r.setProperty(`--${k}`, v.color);
}

function cambiar(cambios) {
  Object.assign(estado, cambios);
  pintar();
}

// ---------- Mástil (SVG calculado) ----------
function dibujarMastil(notasConIntervalo) {
  const NS = 'http://www.w3.org/2000/svg';
  const g = t.guitarra;
  const trastes = 15;
  const cuerdas = g.afinacion_estandar.length;
  const izq = 56, arriba = 34, anchoTraste = 74, sep = 40;
  const ancho = izq + anchoTraste * trastes + 24;
  const alto = arriba + sep * (cuerdas - 1) + 46;
  const s = (tag, a) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) n.setAttribute(k, v); return n; };
  const svg = s('svg', { viewBox: `0 0 ${ancho} ${alto}`, role: 'img' });
  const xTraste = (f) => izq + f * anchoTraste;
  const yCuerda = (c) => arriba + (c - 1) * sep;
  const xNota = (f) => (f === 0 ? izq - 26 : xTraste(f) - anchoTraste / 2);

  svg.append(s('rect', { x: izq, y: arriba - 12, width: anchoTraste * trastes, height: sep * (cuerdas - 1) + 24, rx: 6, fill: '#1c1c1c' }));
  for (const m of g.marcas.filter((m) => m <= trastes)) {
    const x = xTraste(m) - anchoTraste / 2;
    const yMed = arriba + (sep * (cuerdas - 1)) / 2;
    if (g.marcas_dobles.includes(m)) {
      svg.append(s('circle', { cx: x, cy: yMed - sep, r: 6, fill: '#333' }), s('circle', { cx: x, cy: yMed + sep, r: 6, fill: '#333' }));
    } else svg.append(s('circle', { cx: x, cy: yMed, r: 6, fill: '#333' }));
    const num = s('text', { x, y: alto - 10, 'text-anchor': 'middle', 'font-size': 14, fill: t.colores.texto_suave });
    num.textContent = m; svg.append(num);
  }
  for (let f = 0; f <= trastes; f++) {
    svg.append(s('line', { x1: xTraste(f), x2: xTraste(f), y1: arriba - 12, y2: yCuerda(cuerdas) + 12, stroke: f === 0 ? '#BDBDBD' : '#3d3d3d', 'stroke-width': f === 0 ? 6 : 2 }));
  }
  g.afinacion_estandar.forEach((c) => {
    svg.append(s('line', { x1: izq, x2: xTraste(trastes), y1: yCuerda(c.cuerda), y2: yCuerda(c.cuerda), stroke: '#6a6a6a', 'stroke-width': 1 + c.cuerda * 0.35 }));
  });

  const posiciones = t.mastil(notasConIntervalo, { desde: 0, hasta: trastes })
    .filter((p) => estado.capas[p.funcion]);
  for (const p of posiciones) {
    const grupo = s('g', {});
    const titulo = s('title', {}); titulo.textContent = `${p.nota} · ${p.nombre_intervalo} · cuerda ${p.cuerda}, traste ${p.traste}`;
    grupo.append(titulo);
    grupo.append(s('circle', { cx: xNota(p.traste), cy: yCuerda(p.cuerda), r: 16, fill: p.color.color }));
    const txt = s('text', { x: xNota(p.traste), y: yCuerda(p.cuerda) + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: p.color.texto });
    txt.textContent = estado.etiqueta === 'intervalo' ? p.intervalo : p.nota;
    grupo.append(txt);
    svg.append(grupo);
  }
  svg.setAttribute('aria-label', `Mástil con ${posiciones.length} notas marcadas`);
  return svg;
}

// ---------- Pantalla ----------
function pintar() {
  const app = document.getElementById('app');
  app.replaceChildren();
  let actual, escalaActual = null, grados = null;
  try {
    if (estado.modo === 'escala') {
      escalaActual = t.escala(estado.tonica, estado.escala);
      if (escalaActual.notas.length === 7) grados = t.armonizar(estado.tonica, estado.escala, estado.voces);
      const elegido = grados && estado.gradoElegido != null ? grados[estado.gradoElegido] : null;
      actual = elegido && elegido.tipo ? t.acorde(elegido.tonica, elegido.tipo) : escalaActual;
    } else {
      actual = t.acorde(estado.tonica, estado.acorde);
    }
  } catch (e) {
    app.append(el('div', { class: 'aviso', role: 'alert' }, `No se pudo calcular: ${e.message}. Prueba con otra tónica.`));
    return;
  }

  app.append(el('header', {},
    el('h1', {}, 'Mástil y armonía'),
    el('p', { class: 'subtitulo' }, 'Prueba técnica · todo se calcula a partir de los datos, sin imágenes'),
  ));

  // Controles
  const tonicas = el('div', { class: 'fila', role: 'group', 'aria-label': 'Tónica' },
    t.tonicas.map((n) => chip(n, estado.tonica === n, () => cambiar({ tonica: n, gradoElegido: null }))));
  const modo = el('div', { class: 'fila', role: 'group', 'aria-label': 'Ver' },
    chip('Escala', estado.modo === 'escala', () => cambiar({ modo: 'escala', gradoElegido: null })),
    chip('Acorde', estado.modo === 'acorde', () => cambiar({ modo: 'acorde', gradoElegido: null })));
  const tipos = estado.modo === 'escala'
    ? t.tipos.escalas.map((e) => chip(e.nombre, estado.escala === e.id, () => cambiar({ escala: e.id, gradoElegido: null })))
    : t.tipos.acordes.map((a) => chip(a.simbolo ? `${estado.tonica}${a.simbolo}` : estado.tonica, estado.acorde === a.id, () => cambiar({ acorde: a.id }), { title: a.nombre, 'aria-label': a.nombre }));

  app.append(el('section', { class: 'panel controles' },
    el('div', {}, el('h2', {}, 'Tónica'), tonicas),
    el('div', {}, el('h2', {}, 'Ver'), modo,
      el('div', { class: 'fila', style: 'margin-top:16px', role: 'group', 'aria-label': estado.modo === 'escala' ? 'Escala' : 'Tipo de acorde' }, tipos)),
  ));

  // Mástil
  const capas = el('div', { class: 'fila', role: 'group', 'aria-label': 'Capas visibles' },
    FUNCIONES.map((f) => {
      const c = t.colores.por_funcion_de_intervalo[f];
      const b = chip('', estado.capas[f], () => cambiar({ capas: { ...estado.capas, [f]: !estado.capas[f] } }));
      b.classList.add('capa');
      b.append(el('span', { class: 'punto', style: `background:${c.color}` }), c.nombre);
      return b;
    }),
    el('span', { style: 'flex-grow:1' }),
    chip('Intervalos', estado.etiqueta === 'intervalo', () => cambiar({ etiqueta: 'intervalo' })),
    chip('Notas', estado.etiqueta === 'nota', () => cambiar({ etiqueta: 'nota' })));

  const resumen = el('div', { class: 'resumen' },
    el('span', { class: 'nombre' }, actual.nombre),
    actual !== escalaActual && escalaActual
      ? chip(`Volver a ${escalaActual.nombre}`, false, () => cambiar({ gradoElegido: null }))
      : null,
    el('span', { class: 'notas' }, actual.notas.map((n, i) => [i ? ' · ' : '', el('b', {}, n.nota), ` (${n.intervalo})`])));

  app.append(el('section', { class: 'panel' }, resumen, capas,
    el('div', { class: 'mastil-caja', style: 'margin-top:16px' }, dibujarMastil(actual.notas))));

  // Armonización
  if (grados) {
    const familias = t.colores.por_familia_de_acorde;
    app.append(el('section', { class: 'panel' },
      el('div', { class: 'fila', style: 'justify-content:space-between;margin-bottom:16px' },
        el('h2', { style: 'margin:0' }, `Acordes de ${escalaActual.nombre}`),
        el('div', { class: 'fila', role: 'group', 'aria-label': 'Voces' },
          chip('Tríadas', estado.voces === 3, () => cambiar({ voces: 3 })),
          chip('Cuatriadas', estado.voces === 4, () => cambiar({ voces: 4 })))),
      el('div', { class: 'armonia' }, grados.map((a, i) => {
        const col = a.color || { color: '#555', texto: '#F2F2F2' };
        return el('button', {
          class: 'grado', type: 'button', 'aria-pressed': String(estado.gradoElegido === i),
          'aria-label': `Grado ${ROMANOS[i]}: ${a.nombre}, notas ${a.notas.join(' ')}. Ver en el mástil`,
          onclick: () => cambiar({ gradoElegido: estado.gradoElegido === i ? null : i }),
        },
        el('span', { class: 'romano' }, ROMANOS[i]),
        el('span', { class: 'circulo', style: `background:${col.color};color:${col.texto}` }, a.nombre),
        el('span', { class: 'sus-notas' }, a.notas.join(' ')));
      })),
      el('div', { class: 'leyenda' }, Object.values(familias).map((f) => el('span', {}, el('i', { style: `background:${f.color}` }), f.nombre))),
    ));
  }

  app.append(el('p', { class: 'pie' }, 'Colores según los libros de Brian Callipari. Pulsa un acorde para verlo en el mástil.'));
}

async function iniciar() {
  try {
    const datos = await cargarDatos();
    t = crearTeoria(datos);
    t.tonicas = datos.notas.tonicas_habituales;
    aplicarColores(datos.colores);
    pintar();
  } catch (e) {
    document.getElementById('app').replaceChildren(
      el('div', { class: 'aviso', role: 'alert' },
        `No se pudieron cargar los datos (${e.message}). `,
        el('button', { class: 'chip', type: 'button', onclick: () => location.reload() }, 'Reintentar')));
  }
}

iniciar();
