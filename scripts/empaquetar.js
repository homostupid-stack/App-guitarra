// Junta datos + motor + pantalla en un solo archivo HTML (dist/prueba.html)
// que se abre en cualquier navegador, también en la tablet, sin servidor.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cargarDatos } from '../src/cargar-datos-node.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (p) => readFileSync(join(raiz, p), 'utf8');

const teoria = leer('src/teoria.js').replace(/^export /gm, '');
const app = leer('src/app-prueba.js').replace(/^import .*$/gm, '');
const css = leer('src/estilos.css');
const datos = JSON.stringify(cargarDatos()).replace(/</g, '\\u003c');

const html = leer('index.html')
  .replace('<link rel="stylesheet" href="src/estilos.css">', `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="src/app-prueba.js"></script>',
    `<script>globalThis.DATOS = ${datos};</script>\n<script type="module">\n${teoria}\n${app}\n</script>`);

mkdirSync(join(raiz, 'dist'), { recursive: true });
writeFileSync(join(raiz, 'dist', 'prueba.html'), html);
console.log('Creado dist/prueba.html');
