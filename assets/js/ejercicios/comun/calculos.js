/**
 * calculos.js
 * Librería de operaciones matemáticas para los ejercicios.
 * NO MODIFICAR: los alumnos solo importan y usan estas funciones.
 *
 * Uso:
 *   import { sumar, multiplicar } from "../calculos.js";
 */

// ───────────── Constantes ─────────────
export const PI = Math.PI;
export const E = Math.E;
export const VELOCIDAD_LUZ = 299792458; // m/s
export const RADIO_TIERRA = 6371; // km (radio medio)

// ───────────── Validaciones internas (no se exportan) ─────────────
function validar(nombre, ...valores) {
    for (const v of valores) {
        if (typeof v !== "number" || !Number.isFinite(v)) {
            throw new Error(`${nombre}(): se esperaba un número y se ha recibido "${v}"`);
        }
    }
}

function comprobarResultado(nombre, resultado) {
    if (!Number.isFinite(resultado)) {
        throw new Error(`${nombre}(): el resultado no es un número real finito`);
    }
    return resultado;
}

// ───────────── Operaciones básicas ─────────────

/** Devuelve a + b */
export function sumar(a, b) {
    validar("sumar", a, b);
    return comprobarResultado("sumar", a + b);
}

/** Devuelve a - b */
export function restar(a, b) {
    validar("restar", a, b);
    return comprobarResultado("restar", a - b);
}

/** Devuelve a × b */
export function multiplicar(a, b) {
    validar("multiplicar", a, b);
    return comprobarResultado("multiplicar", a * b);
}

/** Devuelve a ÷ b */
export function dividir(a, b) {
    validar("dividir", a, b);
    if (b === 0) throw new Error("dividir(): no se puede dividir entre cero");
    return comprobarResultado("dividir", a / b);
}

/** Cambia el signo: devuelve -a */
export function opuesto(a) {
    validar("opuesto", a);
    return -a;
}

// ───────────── Potencias, raíces y logaritmos ─────────────

/** Devuelve base elevado a exponente */
export function potencia(base, exponente) {
    validar("potencia", base, exponente);
    return comprobarResultado("potencia", Math.pow(base, exponente));
}

export function exponencial(base, exponente) {
    validar("exponencial", base, exponente);
    return comprobarResultado("exponencial", Math.pow(base, exponente));
}

/** Devuelve la raíz cuadrada de n (n >= 0) */
export function raizCuadrada(n) {
    validar("raizCuadrada", n);
    if (n < 0) throw new Error("raizCuadrada(): no existe la raíz real de un número negativo");
    return Math.sqrt(n);
}

/** Devuelve el logaritmo natural (neperiano) de n (n > 0) */
export function logaritmoNatural(n) {
    validar("logaritmoNatural", n);
    if (n <= 0) throw new Error("logaritmoNatural(): el número debe ser mayor que cero");
    return Math.log(n);
}

// ───────────── Trigonometría (ángulos en RADIANES) ─────────────

/** Convierte grados a radianes */
export function gradosARadianes(grados) {
    validar("gradosARadianes", grados);
    return (grados * Math.PI) / 180;
}

/** Seno de un ángulo en radianes */
export function seno(radianes) {
    validar("seno", radianes);
    return Math.sin(radianes);
}

/** Coseno de un ángulo en radianes */
export function coseno(radianes) {
    validar("coseno", radianes);
    return Math.cos(radianes);
}

/** Arco seno (devuelve radianes). El valor debe estar entre -1 y 1 */
export function arcoSeno(valor) {
    validar("arcoSeno", valor);
    if (valor < -1 || valor > 1) throw new Error("arcoSeno(): el valor debe estar entre -1 y 1");
    return Math.asin(valor);
}

// ───────────── Otras ─────────────

/** Factorial de un entero n >= 0 */
export function factorial(n) {
    validar("factorial", n);
    if (!Number.isInteger(n) || n < 0) {
        throw new Error("factorial(): solo admite enteros mayores o iguales que cero");
    }
    let resultado = 1;
    for (let i = 2; i <= n; i++) resultado *= i;
    return comprobarResultado("factorial", resultado);
}
