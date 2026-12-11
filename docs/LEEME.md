# Práctica de guitarra (versión instalable)

Copia de la app «Práctica de guitarra» de claude.ai preparada para instalarse en la tablet y funcionar sin conexión.

- `index.html`: la app (la misma que en claude.ai).
- `sw.js`: guarda la app, los sonidos y el lector de PDF en el aparato para usarla sin internet.
- `snd/`: sonidos de guitarra (FluidR3, licencia MIT, ver `snd/LICENSE.txt`).
- `lib/`: lector de PDF (pdf.js 3.11.174, licencia Apache 2.0).

El libro de Guitar Aerobics y sus pistas de audio **no** están aquí: se cargan desde la app una vez en cada aparato y se guardan solo en ese aparato.
El progreso se guarda en cada aparato por separado (la sincronización de claude.ai no funciona fuera de claude.ai).
