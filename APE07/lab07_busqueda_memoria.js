/**
 * APE 07 - Tarea 1: busqueda secuencial frente a busqueda binaria en memoria.
 *
 * Precondicion de la busqueda binaria: el arreglo debe estar ORDENADO por la
 * clave (orden total). Si no lo esta, descartar la mitad deja de ser seguro.
 */
const { performance } = require('perf_hooks');

/** Genera `cantidad` registros ya ordenados por id (1, 2, 3, ...). */
function generarCatalogo(cantidad) {
    const catalogo = [];
    for (let i = 0; i < cantidad; i++) {
        catalogo.push({ id: i + 1, destino: 'ruta_' + ((i * 7919) % 500) });
    }
    return catalogo;
}

/** Busqueda secuencial: revisa uno por uno. No exige orden. O(n) */
function buscarSecuencial(catalogo, id) {
    let comparaciones = 0;
    for (let i = 0; i < catalogo.length; i++) {
        comparaciones++;
        if (catalogo[i].id === id) return { indice: i, comparaciones };
    }
    return { indice: -1, comparaciones };
}

/** Busqueda binaria: mira el centro y descarta la mitad. EXIGE orden. O(log n) */
function buscarBinaria(catalogo, id) {
    let bajo = 0, alto = catalogo.length - 1, comparaciones = 0;
    while (bajo <= alto) {
        const medio = bajo + Math.floor((alto - bajo) / 2); // evita desbordes
        comparaciones++;
        if (catalogo[medio].id === id) return { indice: medio, comparaciones };
        if (catalogo[medio].id < id) bajo = medio + 1;   // descarta la mitad izquierda
        else alto = medio - 1;                            // descarta la mitad derecha
    }
    return { indice: -1, comparaciones };
}

/** Ejecuta una busqueda y devuelve su resultado junto con el tiempo en ms. */
function medir(funcion, catalogo, id) {
    const t0 = performance.now();
    const resultado = funcion(catalogo, id);
    return { ...resultado, ms: performance.now() - t0 };
}

if (require.main === module) {
    const clave = 999999;
    const filas = [];
    for (const n of [10000, 100000, 1000000]) {
        const catalogo = generarCatalogo(n);
        const objetivo = Math.min(clave, n - 1);
        const s = medir(buscarSecuencial, catalogo, objetivo);
        const b = medir(buscarBinaria, catalogo, objetivo);
        filas.push({ registros: n, clave: objetivo,
            'comp. secuencial': s.comparaciones, 'comp. binaria': b.comparaciones,
            'log2(n)': Math.log2(n).toFixed(2),
            'ms secuencial': s.ms.toFixed(3), 'ms binaria': b.ms.toFixed(3) });
    }
    console.table(filas);

    // Demostracion de la precondicion: mismo contenido, pero desordenado.
    const desordenado = generarCatalogo(1000).reverse();
    console.log('Arreglo desordenado, buscar id 10:');
    console.log('  secuencial ->', buscarSecuencial(desordenado, 10).indice, '(lo encuentra)');
    console.log('  binaria    ->', buscarBinaria(desordenado, 10).indice, '(falla aunque el id existe)');
}

module.exports = { generarCatalogo, buscarSecuencial, buscarBinaria };
