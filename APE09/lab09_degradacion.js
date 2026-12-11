/**
 * APE 09 - Tarea 3: degradacion del BST.
 * Mismas claves, dos ordenes de insercion: aleatorio vs ya ordenado.
 */
const { ArbolBinarioBusqueda } = require('./lab09_bst');

function construir(claves) {
    const arbol = new ArbolBinarioBusqueda();
    for (const c of claves) arbol.insertar(c, null);
    return arbol;
}

// Mezcla de Fisher-Yates: mismas claves en orden aleatorio.
function mezclar(arreglo) {
    const copia = [...arreglo];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

const tamanios = [1000, 2000, 4000];
const filas = [];

for (const n of tamanios) {
    const ordenadas = Array.from({ length: n }, (_, i) => i + 1);
    const casos = [['Aleatorio', mezclar(ordenadas)], ['Ya ordenado', ordenadas]];

    for (const [etiqueta, claves] of casos) {
        const arbol = construir(claves);
        const r = arbol.buscar(n);
        filas.push({
            n,
            insercion: etiqueta,
            altura: arbol.altura(),
            'pasos buscar(n)': r.pasos,
            'log2(n)': Number(Math.log2(n).toFixed(2)),
        });
    }
}

console.table(filas);
