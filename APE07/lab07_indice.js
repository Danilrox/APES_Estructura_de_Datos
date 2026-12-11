/**
 * APE 07 - Tarea 2: archivo de registros de longitud fija e indice disperso.
 *
 * Como todos los registros miden lo mismo, el registro k empieza en el byte
 * k * LONGITUD_REGISTRO: se puede saltar a el sin leer los anteriores.
 * El indice disperso guarda solo 1 de cada INTERVALO_INDICE registros (anclas).
 */
const fs = require('fs');

const LONGITUD_REGISTRO = 64;   // bytes por registro (incluye el salto de linea)
const INTERVALO_INDICE = 100;   // un ancla cada 100 registros
const CANTIDAD = 200000;
const RUTA_CATALOGO = 'catalogo.dat';

/** Arma un registro de exactamente LONGITUD_REGISTRO bytes: id|destino|peso. */
function formatearRegistro(id, destino, pesoKg) {
    const linea = String(id).padStart(10, '0') + '|' +
                  destino.padEnd(30, ' ') + '|' +
                  pesoKg.toFixed(2).padStart(10, ' ');
    return Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1, ' ') + '\n', 'utf8');
}

/**
 * Escribe el catalogo (ya ordenado por id) y su indice disperso en `ruta`.idx.
 * @returns {number} cantidad de anclas del indice.
 */
function construirCatalogo(ruta, cantidad) {
    const fd = fs.openSync(ruta, 'w');
    const indiceDisperso = [];
    for (let i = 0; i < cantidad; i++) {
        const id = i + 1;
        if (i % INTERVALO_INDICE === 0) {
            // El ancla guarda la clave y el byte exacto donde empieza ese registro
            indiceDisperso.push({ id, desplazamiento: i * LONGITUD_REGISTRO });
        }
        fs.writeSync(fd, formatearRegistro(id, 'ruta_' + (i % 500), (i % 950) + 0.5));
    }
    fs.closeSync(fd);
    fs.writeFileSync(ruta + '.idx', JSON.stringify(indiceDisperso));
    return indiceDisperso.length;
}

if (require.main === module) {
    const anclas = construirCatalogo(RUTA_CATALOGO, CANTIDAD);
    const bytesCatalogo = fs.statSync(RUTA_CATALOGO).size;
    const bytesIndice = fs.statSync(RUTA_CATALOGO + '.idx').size;
    console.log(`Catalogo escrito: ${CANTIDAD} registros de ${LONGITUD_REGISTRO} bytes.`);
    console.log(`Anclas en el indice disperso: ${anclas} (1 de cada ${INTERVALO_INDICE}).`);
    console.table([
        { archivo: RUTA_CATALOGO, bytes: bytesCatalogo, KB: (bytesCatalogo / 1024).toFixed(1) },
        { archivo: RUTA_CATALOGO + '.idx', bytes: bytesIndice, KB: (bytesIndice / 1024).toFixed(1) },
    ]);
    console.log(`El indice ocupa el ${(100 * bytesIndice / bytesCatalogo).toFixed(2)} % del catalogo.`);
    // Un indice denso tendria 1 entrada por registro: unas ${INTERVALO_INDICE} veces mas grande.
    console.log(`Un indice denso tendria ${CANTIDAD} entradas (~${(bytesIndice * INTERVALO_INDICE / 1024).toFixed(0)} KB).`);
}

module.exports = { LONGITUD_REGISTRO, INTERVALO_INDICE, formatearRegistro, construirCatalogo };
