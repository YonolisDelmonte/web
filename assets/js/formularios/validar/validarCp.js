/**
 * @file validarCp.js
 * Regla de validación de un código postal español.
 *
 * Este archivo solo dice QUÉ es un valor correcto: tiene una sola función,
 * que devuelve el mensaje de error o "" si el valor es correcto.
 * No sabe nada del id ni de la clase del campo: qué campos se validan con
 * esta función lo decide la tabla VALIDACIONES de inscripcion.js.
 *
 * Recibe el campo entero (no solo su valor) para que todas las funciones
 * de validación se llamen igual desde la tabla: validacion.validar(campo).
 *
 * Es un módulo (se carga con type="module" o con import): funciona siempre
 * en modo estricto, así que no hace falta escribir "use strict".
 */

import { leer, estaVacio, longitudCorrecta, calcularMinimo, calcularMaximo, crearMensajeLongitud, PATRON_CP } from "./utils.js";

/**
 * Valida un código postal español.
 *
 * Comprueba, en este orden:
 * 1. si está vacío: es un error si el campo es obligatorio (required);
 *    si es opcional, es correcto y no se comprueba nada más;
 * 2. que la longitud esté entre minlength y maxlength (en el HTML, 5 y 5);
 * 3. que sean dígitos y los dos primeros estén entre 01 y 52.
 *
 * Los límites se leen del HTML con calcularMinimo y calcularMaximo (utils.js),
 * igual que en validarTexto. Si la longitud no es la correcta, el mensaje lo dice
 * («debe tener 5 caracteres») antes de mirar el patrón.
 *
 * @param {HTMLInputElement} campo - Campo del formulario. Se usan su valor (campo.value),
 *   si es obligatorio (campo.required) y sus atributos minlength y maxlength.
 * @returns {string} El mensaje del primer error, o "" si el campo es correcto.
 * @example
 * // campo.value = "28001"
 * validarCp(campo); // ""
 * // campo.value = "2800"
 * validarCp(campo); // "debe tener 5 caracteres"
 * // campo.value = "53001"
 * validarCp(campo); // "debe tener 5 dígitos y empezar por 01 a 52"
 */
export function validarCp(campo) {
    const texto = leer(campo);
    const minimo = calcularMinimo(campo);
    const maximo = calcularMaximo(campo);

    if (campo.required && estaVacio(texto)) {
        return "campo obligatorio";
    }

    if (estaVacio(texto)) {
        return ""; // opcional y vacío: no hay nada más que comprobar
    }

    if (!longitudCorrecta(texto, minimo, maximo)) {
        return crearMensajeLongitud(minimo, maximo);
    }

    if (!PATRON_CP.test(texto)) {
        return "debe tener 5 dígitos y empezar por 01 a 52";
    }

    return "";
}
