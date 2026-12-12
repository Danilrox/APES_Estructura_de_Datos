// APE 08 - Tarea 2: Min-Heap binario sobre arreglo (sin punteros, solo aritmetica de indices).
// Padre de i: floor((i - 1) / 2). Hijos de i: 2i + 1 y 2i + 2.
class MinHeapEnergetico {
    constructor() {
        this.datos = [];
        this.comparaciones = 0;
    }

    padre(i)   { return Math.floor((i - 1) / 2); }
    hijoIzq(i) { return 2 * i + 1; }
    hijoDer(i) { return 2 * i + 2; }
    get tamano() { return this.datos.length; }

    /** Tarea de menor consumo sin extraerla. O(1) */
    verMinimo() { return this.datos.length > 0 ? this.datos[0] : null; }

    intercambiar(a, b) {
        const temp = this.datos[a];
        this.datos[a] = this.datos[b];
        this.datos[b] = temp;
    }

    // Flotacion (sift-up): sube el nodo hasta restaurar la propiedad de orden. O(log n)
    insertar(tarea) {
        this.datos.push(tarea);
        let i = this.datos.length - 1;
        while (i > 0) {
            this.comparaciones++;
            if (this.datos[i].consumoWh >= this.datos[this.padre(i)].consumoWh) break;
            this.intercambiar(i, this.padre(i));
            i = this.padre(i);
        }
    }

    // Hundimiento (sift-down): baja la raiz hasta restaurar el orden. O(log n)
    extraerMinimo() {
        if (this.datos.length === 0) return null;
        const minimo = this.datos[0];
        const ultimo = this.datos.pop();
        if (this.datos.length > 0) {
            this.datos[0] = ultimo;
            let i = 0;
            while (true) {
                let menor = i;
                const izq = this.hijoIzq(i);
                const der = this.hijoDer(i);
                if (izq < this.datos.length) {
                    this.comparaciones++;
                    if (this.datos[izq].consumoWh < this.datos[menor].consumoWh) menor = izq;
                }
                if (der < this.datos.length) {
                    this.comparaciones++;
                    if (this.datos[der].consumoWh < this.datos[menor].consumoWh) menor = der;
                }
                if (menor === i) break;
                this.intercambiar(i, menor);
                i = menor;
            }
        }
        return minimo;
    }

    /** Propiedad de orden: ningun nodo consume menos que su padre. O(n) */
    cumplePropiedad() {
        for (let i = 1; i < this.datos.length; i++) {
            if (this.datos[i].consumoWh < this.datos[this.padre(i)].consumoWh) return false;
        }
        return true;
    }
}

module.exports = { MinHeapEnergetico };

if (require.main === module) {
    const heap = new MinHeapEnergetico();
    const consumos = [42.5, 17.3, 88.1, 5.9, 63.0, 12.4, 29.7];
    let propiedadOk = true;

    consumos.forEach((consumoWh, i) => {
        heap.insertar({ id: `T-${i}`, consumoWh });
        propiedadOk = propiedadOk && heap.cumplePropiedad();
    });
    console.log('Arreglo interno:', heap.datos.map(t => t.consumoWh).join(' | '));
    console.log('Raiz (menor consumo):', heap.verMinimo());

    const orden = [];
    while (heap.tamano > 0) {
        orden.push(heap.extraerMinimo().consumoWh);
        propiedadOk = propiedadOk && heap.cumplePropiedad();
    }
    console.log('Orden de despacho:', orden.join(' -> '));
    console.log('Propiedad de orden tras cada operacion:', propiedadOk);
}
