/**
 * APE 07 - Tarea 3: consulta por acceso aleatorio y medicion del ahorro.
 *
 * Consulta indexada = busqueda binaria sobre el indice (en RAM)
 *                   + UNA sola lectura posicionada en el archivo (disco).
 * Se compara contra la consulta secuencial, que lee el archivo bloque a bloque
 * desde el inicio hasta encontrar el id.
 * Requiere haber ejecutado antes: node lab07_indice.js
 */
const fs = require('fs');
const { performance } = require('perf_hooks');
const { LONGITUD_REGISTRO, INTERVALO_INDICE } = require('./lab07_indice');

const RUTA_CATALOGO = 'catalogo.dat';
const REGISTROS_POR_BLOQUE = 64;   // la lectura secuencial trae 4 KB por lectura
const indice = JSON.parse(fs.readFileSync(RUTA_CATALOGO + '.idx', 'utf8'));

/** Busqueda binaria sobre el indice: ancla con id <= clave buscada. */
function anclaPrevia(id) {
    let bajo = 0, alto = indice.length - 1, resultado = 0, comparaciones = 0;
    while (bajo <= alto) {
        const medio = bajo + Math.floor((alto - bajo) / 2);
        comparaciones++;
        if (indice[medio].id <= id) { resultado = medio; bajo = medio + 1; }
        else { alto = medio - 1; }
    }
    return { ancla: indice[resultado], comparaciones };
}

/** Consulta indexada: 1 lectura a disco. Devuelve null si el id no existe. */
function consultarIndexado(fd, id) {
    const { ancla, comparaciones } = anclaPrevia(id);
    const salto = id - ancla.id;                     // registros a avanzar desde el ancla
    if (salto < 0 || salto >= INTERVALO_INDICE) return { registro: null, comparaciones, lecturas: 0 };
    const posicion = ancla.desplazamiento + salto * LONGITUD_REGISTRO;
    const buffer = Buffer.alloc(LONGITUD_REGISTRO);
    const leidos = fs.readSync(fd, buffer, 0, LONGITUD_REGISTRO, posicion); // UNA lectura dirigida
    const registro = leidos === LONGITUD_REGISTRO ? buffer.toString('utf8').trim() : null;
    return { registro, comparaciones, lecturas: 1 };
}

/** Consulta secuencial: lee bloques desde el byte 0 comparando cada registro. */
function consultarSecuencial(fd, id) {
    const buffer = Buffer.alloc(LONGITUD_REGISTRO * REGISTROS_POR_BLOQUE);
    let posicion = 0, comparaciones = 0, lecturas = 0, leidos;
    while ((leidos = fs.readSync(fd, buffer, 0, buffer.length, posicion)) > 0) {
        lecturas++;
        for (let inicio = 0; inicio + LONGITUD_REGISTRO <= leidos; inicio += LONGITUD_REGISTRO) {
            comparaciones++;
            if (Number(buffer.toString('utf8', inicio, inicio + 10)) === id) {
                return { registro: buffer.toString('utf8', inicio, inicio + LONGITUD_REGISTRO).trim(),
                         comparaciones, lecturas };
            }
        }
        posicion += leidos;
    }
    return { registro: null, comparaciones, lecturas };
}

/** Ejecuta una consulta y le agrega el tiempo en ms. */
function medir(funcion, fd, id) {
    const t0 = performance.now();
    const r = funcion(fd, id);
    return { ...r, ms: performance.now() - t0 };
}

const fd = fs.openSync(RUTA_CATALOGO, 'r');
const totalRegistros = fs.fstatSync(fd).size / LONGITUD_REGISTRO;
const cuadro = [];
for (const id of [1, 54321, 123456, 199999]) {
    const s = medir(consultarSecuencial, fd, id);
    const x = medir(consultarIndexado, fd, id);
    console.log(`id ${id} -> ${x.registro}`);
    cuadro.push({ id,
        'comp. secuencial': s.comparaciones, 'comp. indexada': x.comparaciones,
        'lecturas secuencial': s.lecturas, 'lecturas indexada': x.lecturas,
        'ms secuencial': s.ms.toFixed(3), 'ms indexada': x.ms.toFixed(3) });
}
console.log(`id 250000 (no existe) -> ${consultarIndexado(fd, 250000).registro}`);
fs.closeSync(fd);

console.log(`\nCuadro comparativo (${totalRegistros} registros de ${LONGITUD_REGISTRO} bytes, ` +
            `indice disperso de ${indice.length} anclas):`);
console.table(cuadro);

// Se guarda el cuadro en Markdown para pegarlo en Cuadro_Comparativo_Rendimiento_U2
const columnas = Object.keys(cuadro[0]);
const md = [
    '# Cuadro comparativo de rendimiento (APE 07)', '',
    `- Volumen: ${totalRegistros} registros de ${LONGITUD_REGISTRO} bytes`,
    `- Indice disperso: ${indice.length} anclas (1 de cada ${INTERVALO_INDICE})`,
    `- Lectura secuencial: bloques de ${REGISTROS_POR_BLOQUE} registros (${REGISTROS_POR_BLOQUE * LONGITUD_REGISTRO} bytes)`, '',
    '| ' + columnas.join(' | ') + ' |',
    '|' + columnas.map(() => '---').join('|') + '|',
    ...cuadro.map((f) => '| ' + columnas.map((c) => f[c]).join(' | ') + ' |'), '',
].join('\n');
fs.writeFileSync('Cuadro_Comparativo_Rendimiento_U2.md', md);
console.log('Cuadro guardado en Cuadro_Comparativo_Rendimiento_U2.md');
