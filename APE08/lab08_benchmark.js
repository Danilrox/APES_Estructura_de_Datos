// APE 08 - Tarea 3: planificador lineal vs Min-Heap sobre tres volumenes.
const fs = require('fs');
const { performance } = require('perf_hooks');
const { MinHeapEnergetico } = require('./lab08_min_heap');
const { generarTareas, extraerMenorConsumoLineal } = require('./lab08_planificador_lineal');

function despacharConHeap(lote) {
    const heap = new MinHeapEnergetico();
    const t0 = performance.now();
    for (const tarea of lote) heap.insertar(tarea);
    let energiaDespachada = 0;
    while (heap.tamano > 0) energiaDespachada += heap.extraerMinimo().consumoWh;
    const t1 = performance.now();
    return { ms: t1 - t0, comparaciones: heap.comparaciones, energiaDespachada };
}

function despacharLineal(lote) {
    const tareas = lote.slice();
    let comparaciones = 0;
    let energiaDespachada = 0;
    const t0 = performance.now();
    while (tareas.length > 0) {
        comparaciones += tareas.length;
        energiaDespachada += extraerMenorConsumoLineal(tareas).consumoWh;
    }
    const t1 = performance.now();
    return { ms: t1 - t0, comparaciones, energiaDespachada };
}

const filas = [];
for (const n of [1000, 5000, 20000]) {
    const lote = generarTareas(n);
    const heap = despacharConHeap(lote);
    const lineal = despacharLineal(lote);

    console.log(`n=${n} | Heap: ${heap.ms.toFixed(2)} ms | comparaciones: ${heap.comparaciones}`);
    console.log(`n=${n} | Lineal: ${lineal.ms.toFixed(2)} ms | comparaciones: ${lineal.comparaciones}`);
    console.log(`n=${n} | Energia total despachada: ${heap.energiaDespachada.toFixed(2)} Wh`);

    filas.push({
        n,
        'Heap (ms)': Number(heap.ms.toFixed(2)),
        'Heap comparaciones': heap.comparaciones,
        'Lineal (ms)': Number(lineal.ms.toFixed(2)),
        'Lineal comparaciones': lineal.comparaciones,
        'Energia (Wh)': Number(heap.energiaDespachada.toFixed(2)),
        'n log2 n': Math.round(n * Math.log2(n)),
        'n^2 / 2': n * n / 2
    });
}

console.table(filas);

const columnas = Object.keys(filas[0]);
const md = [
    '# Cuadro comparativo de rendimiento (APE 08)', '',
    `| ${columnas.join(' | ')} |`,
    `|${columnas.map(() => '---').join('|')}|`,
    ...filas.map(f => `| ${columnas.map(c => f[c]).join(' | ')} |`),
    ''
].join('\n');
fs.writeFileSync('Cuadro_Comparativo_Rendimiento_U2.md', md);
console.log('Cuadro guardado en Cuadro_Comparativo_Rendimiento_U2.md');
