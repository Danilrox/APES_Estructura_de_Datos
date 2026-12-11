/**
 * APE 09 - Tarea 1: Arbol Binario de Busqueda (BST).
 *
 * Invariante del BST: toda clave del subarbol izquierdo es MENOR que la del nodo
 * y toda clave del subarbol derecho es MAYOR. Se sostiene en cada insercion.
 */

/** Nodo del arbol: clave de ordenamiento, dato asociado y enlaces a sus hijos. */
class NodoBST {
    constructor(clave, dato) {
        this.clave = clave;
        this.dato = dato;
        this.izq = null;
        this.der = null;
    }
}

class ArbolBinarioBusqueda {
    constructor() {
        this.raiz = null;
        this.comparaciones = 0;
    }

    /** Inserta (o actualiza) la clave manteniendo la invariante de orden. */
    insertar(clave, dato) {
        this.raiz = this._insertar(this.raiz, clave, dato);
    }

    // Recursiva: devuelve el subarbol ya modificado y el padre lo reengancha.
    _insertar(nodo, clave, dato) {
        if (nodo === null) return new NodoBST(clave, dato);
        this.comparaciones++;
        if (clave < nodo.clave)      nodo.izq = this._insertar(nodo.izq, clave, dato);
        else if (clave > nodo.clave) nodo.der = this._insertar(nodo.der, clave, dato);
        else                         nodo.dato = dato; // clave repetida: se actualiza
        return nodo;
    }

    /**
     * Busca una clave de forma recursiva.
     * @returns {{dato: *, pasos: number}} dato encontrado (o null) y nodos visitados.
     */
    buscar(clave) {
        return this._buscar(this.raiz, clave, 0);
    }

    // Recursiva: en cada paso descarta un subarbol completo.
    _buscar(nodo, clave, pasos) {
        if (nodo === null) return { dato: null, pasos };
        pasos++;
        if (clave === nodo.clave) return { dato: nodo.dato, pasos };
        return clave < nodo.clave
            ? this._buscar(nodo.izq, clave, pasos)
            : this._buscar(nodo.der, clave, pasos);
    }

    /** Altura = numero de nodos en el camino mas largo de la raiz a una hoja. */
    altura(nodo = this.raiz) {
        if (nodo === null) return 0;
        return 1 + Math.max(this.altura(nodo.izq), this.altura(nodo.der));
    }
}

module.exports = { NodoBST, ArbolBinarioBusqueda };

// Prueba rapida solo cuando el archivo se ejecuta directamente (no al importarlo).
if (require.main === module) {
    const arbol = new ArbolBinarioBusqueda();
    for (const clave of [50, 30, 70, 20, 40, 60, 80]) {
        arbol.insertar(clave, 'paquete_' + clave);
    }
    console.log('Buscar 60 :', arbol.buscar(60));
    console.log('Buscar 65 :', arbol.buscar(65));
    console.log('Altura    :', arbol.altura());
    console.log('Comparaciones al insertar:', arbol.comparaciones);
}
