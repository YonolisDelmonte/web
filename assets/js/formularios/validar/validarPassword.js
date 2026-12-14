/**
 * Validación de campos de contraseña.
 *
 * @module validarPassword
 * @see module:utils
 */

import { estaVacio, longitudCorrecta, calcularMinimo, calcularMaximo, crearMensajeLongitud, PATRON_MAYUSCULA, PATRON_MINUSCULA, PATRON_NUMERO, PATRON_ESPECIAL } from "./utils.js";

/**
 * Valida la contraseña escrita en un campo de formulario y devuelve el
 * mensaje del primer error encontrado.
 *
 * Las comprobaciones se hacen en este orden y se detienen en la primera que falla:
 * 1. Campo obligatorio vacío.
 * 2. Campo opcional vacío (se considera válido).
 * 3. Longitud dentro de los límites del campo.
 * 4. Al menos una letra mayúscula.
 * 5. Al menos una letra minúscula.
 * 6. Al menos un número.
 * 7. Al menos un carácter especial.
 *
 * Límites de longitud:
 * - Mínimo: `minlength`; si no existe, 1 en campos obligatorios y 0 en opcionales.
 * - Máximo: `maxlength`; si no existe, `LONGITUD_MAXIMA` (255).
 *
 * El valor no se recorta (no se usa `leer`): los espacios del principio y del
 * final cuentan para la longitud, y un texto de solo espacios no está vacío.
 *
 * La función no modifica el campo ni muestra el mensaje en la página.
 *
 * @param {HTMLInputElement} campo - Campo de contraseña a validar. Se leen su
 *     valor (`value`) y si es obligatorio (`required`).
 * @returns {string} `""` si la contraseña es válida (o el campo es opcional y
 *     está vacío). En otro caso, uno de estos mensajes:
 *     - `"campo obligatorio"`
 *     - el de longitud, creado por `crearMensajeLongitud`
 *     - `"debe tener al menos una mayúscula"`
 *     - `"debe tener al menos una minúscula"`
 *     - `"debe tener al menos un número"`
 *     - `"debe tener al menos un carácter especial (! @ # $ % & * ?…)"`
 *
 * @example
 * // <input type="password" minlength="8" maxlength="20" required>
 * // Según lo escrito en el campo:
 * validarPassword(campo); // valor ""         → "campo obligatorio"
 * validarPassword(campo); // valor "Ab1!"     → "debe tener entre 8 y 20 caracteres"
 * validarPassword(campo); // valor "abcdef1!" → "debe tener al menos una mayúscula"
 * validarPassword(campo); // valor "Abcdef1!" → resultado ""
 */
export function validarPassword(campo) {
    const texto = campo.value;
    const minimo = calcularMinimo(campo);
    const maximo = calcularMaximo(campo);

    if (campo.required && estaVacio(texto)) {
        return "campo obligatorio";
    }

    if (estaVacio(texto)) {
        return ""; // opcional y vacía: no hay nada más que comprobar
    }

    if (!longitudCorrecta(texto, minimo, maximo)) {
        return crearMensajeLongitud(minimo, maximo);
    }

    if (!PATRON_MAYUSCULA.test(texto)) {
        return "debe tener al menos una mayúscula";
    }

    if (!PATRON_MINUSCULA.test(texto)) {
        return "debe tener al menos una minúscula";
    }

    if (!PATRON_NUMERO.test(texto)) {
        return "debe tener al menos un número";
    }

    if (!PATRON_ESPECIAL.test(texto)) {
        return "debe tener al menos un carácter especial (! @ # $ % & * ?…)";
    }

    return "";
}
