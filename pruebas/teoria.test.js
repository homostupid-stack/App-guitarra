// Pruebas automáticas del motor. Se ejecutan con: npm test
// Cada comprobación cita de dónde sale el resultado esperado.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearTeoria } from '../src/teoria.js';
import { cargarDatos } from '../src/cargar-datos-node.js';

const t = crearTeoria(cargarDatos());
const notas = (x) => x.notas.map((n) => (typeof n === 'string' ? n : n.nota));

test('Escala de C mayor', () => {
  assert.deepEqual(notas(t.escala('C', 'jonico')), ['C', 'D', 'E', 'F', 'G', 'A', 'B']);
});

test('Gb mayor se escribe con Cb (ejercicio de Modos Ilustrados, p. 26: "Calculá la escala de Gb")', () => {
  assert.deepEqual(notas(t.escala('Gb', 'jonico')), ['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F']);
});

test('C# mayor: siete sostenidos', () => {
  assert.deepEqual(notas(t.escala('C#', 'jonico')), ['C#', 'D#', 'E#', 'F#', 'G#', 'A#', 'B#']);
});

test('La tonalidad de D tiene dos sostenidos: F# y C# (Modos Ilustrados, p. 27)', () => {
  assert.deepEqual(t.armadura('D'), ['F#', 'C#']);
});

test('Notas de C°, F° y Eb° (ejercicio de Modos Ilustrados, p. 31)', () => {
  assert.deepEqual(notas(t.acorde('C', 'disminuido')), ['C', 'Eb', 'Gb']);
  assert.deepEqual(notas(t.acorde('F', 'disminuido')), ['F', 'Ab', 'Cb']);
  assert.deepEqual(notas(t.acorde('Eb', 'disminuido')), ['Eb', 'Gb', 'Bbb']);
});

test('Acordes de C lidio: C, D, Em, F#°, G, Am, Bm (Modos Ilustrados, p. 111)', () => {
  const nombres = t.armonizar('C', 'lidio', 3).map((a) => a.nombre);
  assert.deepEqual(nombres, ['C', 'D', 'Em', 'F#°', 'G', 'Am', 'Bm']);
});

test('Sobre E, F, G, A y B de C mayor: Em, F, G, Am, B° (ejercicio de Modos Ilustrados, p. 30)', () => {
  const nombres = t.armonizar('C', 'jonico', 3).map((a) => a.nombre);
  assert.deepEqual(nombres, ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']);
});

test('Cuatriadas de C mayor', () => {
  const nombres = t.armonizar('C', 'jonico', 4).map((a) => a.nombre);
  assert.deepEqual(nombres, ['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7b5']);
});

test('Mixolidio de C: tríadas y cuatriadas (ejercicio de Modos Ilustrados, p. 126)', () => {
  assert.deepEqual(t.armonizar('C', 'mixolidio', 3).map((a) => a.nombre), ['C', 'Dm', 'E°', 'F', 'Gm', 'Am', 'Bb']);
  assert.deepEqual(t.armonizar('C', 'mixolidio', 4).map((a) => a.nombre), ['C7', 'Dm7', 'Em7b5', 'Fmaj7', 'Gm7', 'Am7', 'Bbmaj7']);
});

test('Cada acorde trae el color de su familia (paleta de Brian Callipari)', () => {
  assert.equal(t.acorde('C', 'mayor').color.color, '#E86898');
  assert.equal(t.acorde('D', 'menor').color.color, '#58C0E8');
  assert.equal(t.acorde('G', '7').color.color, '#F8C068');
  assert.equal(t.acorde('B', 'disminuido').color.color, '#8064A4');
  assert.equal(t.acorde('C', 'aumentado').color.color, '#78B858');
});

test('Cada nota trae su intervalo y su color por función', () => {
  const [r, tercera, quinta, septima] = t.acorde('A', 'm7').notas;
  assert.equal(r.intervalo, 'R');
  assert.equal(r.color.color, '#E86898');
  assert.equal(tercera.intervalo, 'b3');
  assert.equal(tercera.color.color, '#F8C068');
  assert.equal(quinta.color.color, '#58C0E8');
  assert.equal(septima.intervalo, 'b7');
});

test('Mástil: posiciones de C mayor en los trastes 0 a 3', () => {
  const pos = t.mastil(t.acorde('C', 'mayor').notas, { desde: 0, hasta: 3 });
  const enCuerda5 = pos.filter((p) => p.cuerda === 5).map((p) => `${p.traste}:${p.nota}`);
  assert.deepEqual(enCuerda5, ['3:C']);
  const enCuerda1 = pos.filter((p) => p.cuerda === 1).map((p) => `${p.traste}:${p.nota}`);
  assert.deepEqual(enCuerda1, ['0:E', '3:G']);
});

test('Identificar acordes a partir de sus notas', () => {
  assert.equal(t.identificarAcorde('G', ['G', 'B', 'D', 'F']).nombre, 'G7');
  assert.equal(t.identificarAcorde('B', ['B', 'D', 'F', 'Ab']).nombre, 'B°7');
});

test('Todos los datos son coherentes: cada acorde y escala usa intervalos que existen', () => {
  for (const a of t.tipos.acordes) for (let i = 0; i < 12; i++) t.acorde(['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'][i], a.id);
  for (const e of t.tipos.escalas) t.escala('C', e.id);
});
