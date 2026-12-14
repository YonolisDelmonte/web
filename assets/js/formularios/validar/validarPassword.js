/**
 * Validación de campos de contraseña.
 *
 * @module validarPassword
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
 * Los límites de longitud se obtienen con `calcularMinimo` y `calcularMaximo`,
 * y los patrones de caracteres se definen en `utils.js`.
 *
 * La función no modifica el campo ni muestra el mensaje en la página.
 *
 * @param {HTMLInputElement} campo - Campo de contraseña a validar. Se leen su
 *     valor (`value`) y si es obligatorio (`required`).
 * @returns {string} Mensaje de error, o una cadena vacía (`""`) si la
 *     contraseña es válida o si el campo es opcional y está vacío.
 *
 * @example
 * const campo = document.querySelector("#password");
 * const error = validarPassword(campo);
 * campo.setCustomValidity(error);
 * campo.reportValidity();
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
