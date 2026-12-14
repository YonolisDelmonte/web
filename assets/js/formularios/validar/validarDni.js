/**
 * @file validarDni.js
 * Validación del campo DNI / NIE de un formulario.
 *
 * Usa las funciones auxiliares de utils.js. No modifica la página:
 * recibe un campo y devuelve el mensaje de error (o "" si es válido).
 *
 * Es un módulo (se carga con type="module" o con import).
 */

import { leer, estaVacio, longitudCorrecta, calcularMinimo, calcularMaximo, crearMensajeLongitud, separarDni, calcularLetraDni } from "./utils.js";

/**
 * Valida el DNI o el NIE escrito en un campo.
 *
 * Antes de comprobarlo, quita los espacios de los extremos y pasa el texto
 * a mayúsculas, así que "12345678z" es válido. El campo no se modifica.
 *
 * Las comprobaciones se hacen en este orden y se devuelve el primer error:
 * 1. Si el campo es obligatorio (required), no puede estar vacío.
 * 2. Si es opcional y está vacío, es válido.
 * 3. La longitud debe respetar minlength y maxlength.
 * 4. El formato debe ser el de un DNI (8 números y una letra)
 *    o el de un NIE (X, Y o Z, 7 números y una letra).
 * 5. La letra de control debe corresponder al número.
 *
 * No se admiten espacios ni guiones intermedios ("12345678-Z" no es válido).
 *
 * @param {HTMLInputElement} campo - Campo del formulario.
 * @returns {string} El mensaje de error, o "" si el valor es válido.
 * @example
 * // <input minlength="9" maxlength="9" required>
 * // campo.value = "12345678z"
 * validarDni(campo); // ""
 *
 * // campo.value = "X1234567L"
 * validarDni(campo); // ""
 *
 * // campo.value = ""
 * validarDni(campo); // "campo obligatorio"
 *
 * // campo.value = "1234"
 * validarDni(campo); // "debe tener 9 caracteres"
 *
 * // campo.value = "1234-678Z"
 * validarDni(campo); // "debe ser un DNI (8 números y una letra) o un NIE (X, Y o Z, 7 números y una letra)"
 *
 * // campo.value = "12345678A"
 * validarDni(campo); // "la letra no corresponde a ese número: revisa el número y la letra"
 */
export function validarDni(campo) {
    const texto = leer(campo).toUpperCase();
    const minimo = calcularMinimo(campo);
    const maximo = calcularMaximo(campo);
    let partes;

    if (campo.required && estaVacio(texto)) {
        return "campo obligatorio";
    }

    if (estaVacio(texto)) {
        return ""; // opcional y vacío: no hay nada más que comprobar
    }

    if (!longitudCorrecta(texto, minimo, maximo)) {
        return crearMensajeLongitud(minimo, maximo);
    }

    partes = separarDni(texto);

    if (partes === null) {
        return "debe ser un DNI (8 números y una letra) o un NIE (X, Y o Z, 7 números y una letra)";
    }

    if (partes.letra !== calcularLetraDni(partes.numero)) {
        return "la letra no corresponde a ese número: revisa el número y la letra";
    }

    return "";
}
