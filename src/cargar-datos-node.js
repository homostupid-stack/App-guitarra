// Carga los archivos de /datos desde el disco (para las pruebas y los scripts).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const carpeta = join(dirname(fileURLToPath(import.meta.url)), '..', 'datos');

export const ARCHIVOS = ['notas', 'intervalos', 'acordes', 'escalas', 'colores', 'guitarra'];

export function cargarDatos() {
  return Object.fromEntries(
    ARCHIVOS.map((n) => [n, JSON.parse(readFileSync(join(carpeta, `${n}.json`), 'utf8'))]),
  );
}
