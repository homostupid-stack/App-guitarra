// Motor de teoría musical.
// No contiene datos: todo lo que sabe lo lee de la carpeta /datos.
// Cada función responde a una pregunta ("¿qué notas tiene un F°?",
// "¿qué acordes salen de C lidio?", "¿dónde está cada nota en el mástil?")
// y devuelve datos, nunca dibujos. Las pantallas dibujan a partir de esto.

export function crearTeoria(datos) {
  const { notas, intervalos, acordes, escalas, colores, guitarra } = datos;

  const letras = notas.letras;
  const indiceLetra = Object.fromEntries(letras.map((l, i) => [l.letra, i]));
  const valorAlteracion = Object.fromEntries(notas.alteraciones.map((a) => [a.simbolo, a.valor]));
  const simboloAlteracion = Object.fromEntries(notas.alteraciones.map((a) => [a.valor, a.simbolo]));
  const intervaloPorId = Object.fromEntries(intervalos.intervalos.map((i) => [i.id, i]));
  const acordePorId = Object.fromEntries(acordes.tipos.map((t) => [t.id, t]));
  const escalaPorId = Object.fromEntries(escalas.escalas.map((e) => [e.id, e]));

  const mod = (n, m) => ((n % m) + m) % m;

  // "Gb" -> { letra: "G", alteracion: -1, clase: 6, nombre: "Gb" }
  function nota(texto) {
    const m = /^([A-G])(bb|b|##|#)?$/.exec(String(texto).trim());
    if (!m) throw new Error(`Nota no válida: "${texto}"`);
    const letra = m[1];
    const alteracion = valorAlteracion[m[2] || ''];
    const clase = mod(letras[indiceLetra[letra]].semitono + alteracion, 12);
    return { letra, alteracion, clase, nombre: letra + (m[2] || '') };
  }

  function intervalo(id) {
    const i = intervaloPorId[id];
    if (!i) throw new Error(`Intervalo no válido: "${id}"`);
    return i;
  }

  // Sube un intervalo desde una nota, respetando el nombre correcto
  // (desde Gb, una cuarta es Cb y no B).
  function transponer(tonica, idIntervalo) {
    const t = nota(tonica);
    const i = intervalo(idIntervalo);
    const indice = mod(indiceLetra[t.letra] + (i.grado - 1), 7);
    const letra = letras[indice].letra;
    const deseada = mod(t.clase + i.semitonos, 12);
    let alteracion = mod(deseada - letras[indice].semitono, 12);
    if (alteracion > 6) alteracion -= 12;
    const simbolo = simboloAlteracion[alteracion];
    if (simbolo === undefined) throw new Error(`No se puede nombrar ${idIntervalo} desde ${tonica}`);
    return letra + simbolo;
  }

  // Qué intervalo hay entre dos notas (dentro de una octava).
  function intervaloEntre(desde, hasta) {
    const a = nota(desde);
    const b = nota(hasta);
    const grado = mod(indiceLetra[b.letra] - indiceLetra[a.letra], 7) + 1;
    const semitonos = mod(b.clase - a.clase, 12);
    const encontrado = intervalos.intervalos.find(
      (i) => i.grado <= 7 && i.grado === grado && i.semitonos === semitonos,
    );
    return encontrado ? encontrado.id : null;
  }

  function colorDeFuncion(funcion) {
    return colores.por_funcion_de_intervalo[funcion];
  }

  function colorDeFamilia(familia) {
    return colores.por_familia_de_acorde[familia];
  }

  function describirNota(tonica, idIntervalo) {
    const i = intervalo(idIntervalo);
    return {
      nota: transponer(tonica, idIntervalo),
      intervalo: i.id,
      nombre_intervalo: i.nombre,
      funcion: i.funcion,
      color: colorDeFuncion(i.funcion),
    };
  }

  function nombreAcorde(tonica, tipo) {
    return nota(tonica).nombre + tipo.simbolo;
  }

  // ¿Qué notas tiene un F°?
  function acorde(tonica, idTipo) {
    const tipo = acordePorId[idTipo];
    if (!tipo) throw new Error(`Tipo de acorde no válido: "${idTipo}"`);
    return {
      nombre: nombreAcorde(tonica, tipo),
      tonica: nota(tonica).nombre,
      tipo: tipo.id,
      familia: tipo.familia,
      color: colorDeFamilia(tipo.familia),
      notas: tipo.intervalos.map((id) => describirNota(tonica, id)),
    };
  }

  // ¿Qué notas tiene la escala de Gb mayor?
  function escala(tonica, idEscala) {
    const e = escalaPorId[idEscala];
    if (!e) throw new Error(`Escala no válida: "${idEscala}"`);
    return {
      nombre: `${nota(tonica).nombre} ${e.nombre.toLowerCase()}`,
      tonica: nota(tonica).nombre,
      escala: e.id,
      notas: e.intervalos.map((id) => describirNota(tonica, id)),
    };
  }

  // A partir de unas notas con tónica, ¿qué acorde es?
  function identificarAcorde(tonica, notasDelAcorde) {
    const ids = notasDelAcorde.map((n) => intervaloEntre(tonica, n));
    const clave = [...ids].sort().join(',');
    const tipo = acordes.tipos.find((t) => [...t.intervalos].sort().join(',') === clave);
    if (!tipo) return { nombre: `${nota(tonica).nombre}(?)`, tipo: null, familia: null, intervalos: ids };
    return {
      nombre: nombreAcorde(tonica, tipo),
      tipo: tipo.id,
      familia: tipo.familia,
      color: colorDeFamilia(tipo.familia),
      intervalos: tipo.intervalos,
    };
  }

  // ¿Qué acordes salen de C lidio? (tríadas con voces=3, cuatriadas con voces=4)
  function armonizar(tonica, idEscala, voces = 3) {
    const e = escala(tonica, idEscala);
    const n = e.notas.length;
    if (n !== 7) throw new Error('Solo se pueden armonizar por terceras escalas de 7 notas');
    return e.notas.map((grado, i) => {
      const notasAcorde = Array.from({ length: voces }, (_, k) => e.notas[(i + 2 * k) % n].nota);
      const id = identificarAcorde(grado.nota, notasAcorde);
      return { grado: i + 1, ...id, tonica: grado.nota, notas: notasAcorde };
    });
  }

  // Alteraciones de una tonalidad mayor (D mayor -> F#, C#).
  function armadura(tonica) {
    return escala(tonica, 'jonico').notas.map((n) => n.nota).filter((x) => x.length > 1);
  }

  // ¿Dónde está cada nota en el mástil?
  // 'notasConIntervalo' es la salida de acorde() o escala().
  function mastil(notasConIntervalo, opciones = {}) {
    const afinacion = opciones.afinacion || guitarra.afinacion_estandar;
    const desde = opciones.desde ?? 0;
    const hasta = opciones.hasta ?? guitarra.trastes;
    const porClase = new Map(notasConIntervalo.map((n) => [nota(n.nota).clase, n]));
    const posiciones = [];
    for (const c of afinacion) {
      const base = nota(c.nota).clase;
      for (let traste = desde; traste <= hasta; traste++) {
        const n = porClase.get(mod(base + traste, 12));
        if (n) posiciones.push({ cuerda: c.cuerda, traste, ...n });
      }
    }
    return posiciones;
  }

  return {
    nota,
    transponer,
    intervaloEntre,
    acorde,
    escala,
    identificarAcorde,
    armonizar,
    armadura,
    mastil,
    colorDeFamilia,
    colorDeFuncion,
    tipos: { acordes: acordes.tipos, escalas: escalas.escalas, intervalos: intervalos.intervalos },
    colores,
    guitarra,
  };
}
