# App de guitarra

App personal para aprender guitarra y teoría musical en castellano, pensada para tablet Android.

## Regla principal: primero los datos, después las pantallas

La app no guarda dibujos de escalas ni de acordes. Guarda **datos** y los **calcula**:

| Carpeta | Qué hay |
| --- | --- |
| `datos/` | Notas, intervalos, tipos de acorde, escalas y modos, afinación y **colores**. Para añadir un acorde o una escala basta con añadir una línea. |
| `src/teoria.js` | El motor: responde preguntas como "¿qué notas tiene un F°?", "¿qué acordes salen de C lidio?" o "¿dónde está cada nota en el mástil?". |
| `src/app-prueba.js` | Pantalla de prueba: dibuja el mástil y la armonización a partir de lo que devuelve el motor. |
| `pruebas/` | Comprobaciones automáticas. Cada una cita de dónde sale el resultado esperado (libro y página). |

## Colores

Todos salen de `datos/colores.json` (paleta de los libros de Brian Callipari):

- **Por tipo de acorde:** mayores rosa, menores azul, aumentados verde, disminuidos lila, dominantes amarillo.
- **Por intervalo en el mástil:** tónica rosa, tercera amarilla, quinta azul turquesa. Séptimas, tensiones y resto de notas: pendiente de confirmar con sus libros.

Ninguna pantalla escribe un color a mano.

## Probar

- Abrir `dist/prueba.html` en cualquier navegador (también en la tablet). No necesita internet.
- `npm test` ejecuta las comprobaciones.
- `npm run empaquetar` vuelve a generar `dist/prueba.html` después de cambiar datos o código.

## Fuentes

- Teoría básica: notas, intervalos, escalas y acordes calculados (pendiente de contrastar con el libro de 1600 acordes).
- Brian Callipari: *Armonía Ilustrada*, *Modos Ilustrados*, *Tensiones Ilustradas* (colores, nombres de modos, ejercicios usados en las pruebas).
- Los libros no se suben a este repositorio: están en Google Drive, carpeta "Guitarra".
