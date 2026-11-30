"use strict";

/**
 * OPERACIONES BÁSICAS
 */

export function sumar(a, b) {
    return a + b;
}

export function restar(a, b) {
    return a - b;
}

export function multiplicar(a, b) {
    return a * b;
}

export function dividir(a, b) {
    return a / b;
}

/**
 * POTENCIAS Y RAÍCES
 */

export function potencia(base, exponente) {
    return base ** exponente;
}

export function raizCuadrada(numero) {
    return Math.sqrt(numero);
}

export function raizCubica(numero) {
    return Math.cbrt(numero);
}

/**
 * TRIGONOMETRÍA
 */

export function seno(radianes) {
    return Math.sin(radianes);
}

export function coseno(radianes) {
    return Math.cos(radianes);
}

export function tangente(radianes) {
    return Math.tan(radianes);
}

/**
 * LOGARITMOS
 */

export function logaritmoNatural(numero) {
    return Math.log(numero);
}

export function logaritmoBase10(numero) {
    return Math.log10(numero);
}

/**
 * CONSTANTES
 */

export const PI = Math.PI;
export const E = Math.E;
