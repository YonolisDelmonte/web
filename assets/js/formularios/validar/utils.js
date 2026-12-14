/**
 * @file utils.js
 * Constantes y funciones pequeñas que usan las funciones de validación.
 * No tocan la página: reciben un dato y devuelven un resultado.
 *
 * - Los patrones (expresiones regulares) de todos los campos.
 *   Los de nombre y apellidos usan Unicode (\p{…}), por eso llevan la bandera u.
 * - LONGITUD_MAXIMA: el máximo de caracteres si un campo no tiene maxlength.
 * - leer, estaVacio y longitudCorrecta.
 * - calcularMinimo, calcularMaximo y crearMensajeLongitud: leen los límites
 *   minlength y maxlength del HTML y construyen el mensaje de error.
 *
 * Cada archivo importa solo lo que necesita, por ejemplo:
 *   import { leer, estaVacio, PATRON_TELEFONO } from "./utils.js";
 *
 * Es un módulo (se carga con type="module" o con import): funciona siempre
 * en modo estricto, así que no hace falta escribir "use strict".
 */

// ─────────────────────────────────────────────────────────────
//      --- Patrones de validación ---
// ─────────────────────────────────────────────────────────────

/**
 * Nombre y apellidos: caracteres permitidos.
 * - \p{Script=Latin} → cualquier letra del alfabeto latino, en cualquier idioma:
 *                       á, ñ, ç, ü, ł, ø, ß, ª… (no admite cirílico, griego, chino…).
 * - \p{M}             → marcas que se combinan con una letra (una tilde escrita aparte).
 * - ' ’               → apóstrofo recto (teclado) y curvo (autocorrector del móvil).
 * - espacio y guion.
 * La bandera u (Unicode) es obligatoria para usar \p{…}.
 *
 * Para aceptar letras de cualquier alfabeto, cambiar \p{Script=Latin} por \p{L}:
 *   /^[\p{L}\p{M} '’-]+$/u
 * @type {RegExp}
 */
export const PATRON_CARACTERES_NOMBRE = /^[\p{Script=Latin}\p{M} '’-]+$/u;

/**
 * Nombre y apellidos: el primer carácter es una letra (no un guion ni un apóstrofo).
 * \p{L} = cualquier letra.
 * @type {RegExp}
 */
export const PATRON_EMPIEZA_POR_LETRA = /^\p{L}/u;

/**
 * Nombre y apellidos: el último carácter es una letra (o una tilde que va con ella).
 * @type {RegExp}
 */
export const PATRON_TERMINA_EN_LETRA = /[\p{L}\p{M}]$/u;

/**
 * Nombre y apellidos: dos separadores seguidos (espacio, guion o apóstrofo).
 * Encaja con "Ana  María", "Ana--María", "Ana -María"… Si encaja, es un error.
 * - [ '’-] → un separador.
 * - {2,}   → dos o más seguidos.
 * @type {RegExp}
 */
export const PATRON_SEPARADORES_SEGUIDOS = /[ '’-]{2,}/;

/**
 * Nombre y apellidos: la misma letra tres veces seguidas ("Annna", "aaaa").
 * Si encaja, es un error: suele ser una tecla pulsada de más.
 * - (\p{L}) → una letra, que se guarda como grupo 1.
 * - \1\1    → el grupo 1 otras dos veces.
 * - i       → sin distinguir mayúsculas ("Aaa" también cuenta).
 * @type {RegExp}
 */
export const PATRON_LETRA_TRIPLE = /(\p{L})\1\1/iu;

/**
 * 9 dígitos; el primero es 6, 7, 8 o 9.
 * - ^      → empieza aquí: nada antes.
 * - [6789] → el primer carácter es un 6, un 7, un 8 o un 9.
 * - \d{8}  → después, exactamente 8 dígitos (\d = un dígito del 0 al 9).
 * - $      → termina aquí: nada después. En total, 9 dígitos.
 *
 * Ojo: el HTML tiene maxlength="9". Si el usuario pega "612 345 678",
 * el navegador lo corta a "612 345 6" ANTES de que se ejecute este código,
 * y el patrón falla en el espacio.
 * @type {RegExp}
 */
export const PATRON_TELEFONO = /^[6789]\d{8}$/;

/**
 * 5 dígitos; los dos primeros son una provincia: de 01 a 52.
 * - ^                           → empieza aquí: nada antes.
 * - (0[1-9]|[1-4][0-9]|5[0-2])  → la provincia: 01-09, 10-49 o 50-52.
 *                                  La barra | significa «o».
 * - [0-9]{3}                    → después, exactamente 3 dígitos.
 * - $                           → termina aquí: nada después. En total, 5 dígitos.
 *
 * Ojo: en el HTML el campo es type="text" con inputmode="numeric", NO type="number".
 * Un number perdería el cero inicial: "08001" se convertiría en 8001.
 * @type {RegExp}
 */
export const PATRON_CP = /^(0[1-9]|[1-4][0-9]|5[0-2])[0-9]{3}$/;

/**
 * Correo electrónico: algo@algo.algo, sin espacios.
 * - [^\s@]+   → uno o más caracteres que no son espacios ni @.
 * - @         → una arroba.
 * - \.[^\s@]{2,} → un punto y al menos dos caracteres (es, com, info…).
 * Es un patrón sencillo: comprueba la forma, no que el correo exista.
 * @type {RegExp}
 */
export const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Contraseña: al menos una letra mayúscula, de cualquier idioma (también Ñ, Ç…).
 * - \p{Lu} → una letra mayúscula (Letter, uppercase).
 * - Sin ^ ni $: basta con que haya UNA en cualquier sitio.
 * La bandera u (Unicode) es obligatoria para usar \p{…}.
 * @type {RegExp}
 */
export const PATRON_MAYUSCULA = /\p{Lu}/u;

/**
 * Contraseña: al menos una letra minúscula, de cualquier idioma (también ñ, ç…).
 * - \p{Ll} → una letra minúscula (Letter, lowercase).
 * @type {RegExp}
 */
export const PATRON_MINUSCULA = /\p{Ll}/u;

/**
 * Contraseña: al menos un número.
 * - \d → un dígito del 0 al 9.
 * @type {RegExp}
 */
export const PATRON_NUMERO = /\d/;

/**
 * Contraseña: al menos un carácter especial: ! @ # $ % & * ? - _ . , ; : …
 * Cuenta como especial todo lo que NO es letra, número ni espacio:
 * - [^ … ]  → cualquier carácter menos los de dentro;
 * - \p{L}   → una letra de cualquier idioma;
 * - \p{N}   → un número;
 * - \s      → un espacio (un espacio no cuenta como carácter especial).
 * @type {RegExp}
 */
export const PATRON_ESPECIAL = /[^\p{L}\p{N}\s]/u;

// ─────────────────────────────────────────────────────────────
//      --- Longitud máxima por defecto ---
// ─────────────────────────────────────────────────────────────

/**
 * Máximo de caracteres de un campo que no tiene maxlength en el HTML.
 * Evita que el máximo sea Infinity y que el mensaje diga «entre 2 y Infinity».
 * 255 es un límite habitual para un campo de texto corto.
 * @type {number}
 */
export const LONGITUD_MAXIMA = 255;

// ─────────────────────────────────────────────────────────────
//      --- Funciones auxiliares ---
// ─────────────────────────────────────────────────────────────

/**
 * Lee el texto escrito en un campo, sin espacios al principio ni al final.
 * El campo no se modifica: solo se devuelve una copia recortada.
 *
 * @param {HTMLInputElement} campo - Campo del formulario.
 * @returns {string} El valor del campo sin espacios en los extremos.
 * @example
 * // campo.value = "   ana "
 * leer(campo); // "ana"
 */
export function leer(campo) {
    return campo.value.trim();
}

/**
 * Indica si un texto está vacío.
 *
 * @param {string} texto - Texto que se comprueba.
 * @returns {boolean} true si el texto es "".
 * @example
 * estaVacio("");    // true
 * estaVacio("ana"); // false
 */
export function estaVacio(texto) {
    return texto === "";
}

/**
 * Indica si la longitud de un texto está entre un mínimo y un máximo (ambos incluidos).
 *
 * @param {string} texto - Texto que se comprueba.
 * @param {number} minimo - Número mínimo de caracteres.
 * @param {number} maximo - Número máximo de caracteres.
 * @returns {boolean} true si la longitud está dentro de los límites.
 * @example
 * longitudCorrecta("ana", 2, 50); // true
 * longitudCorrecta("a", 2, 50);   // false
 */
export function longitudCorrecta(texto, minimo, maximo) {
    return texto.length >= minimo && texto.length <= maximo;
}

// ─────────────────────────────────────────────────────────────
//      --- Límites de longitud (minlength y maxlength) ---
// ─────────────────────────────────────────────────────────────

/**
 * Calcula el mínimo de caracteres de un campo.
 * - Si el campo tiene minlength, se usa ese valor.
 * - Si no lo tiene (campo.minLength vale -1): 1 si el campo es obligatorio
 *   (required), para que no pueda quedar vacío; 0 si es opcional.
 *
 * @param {HTMLInputElement} campo - Campo del formulario.
 * @returns {number} El mínimo de caracteres.
 * @example
 * // <input minlength="9" required>
 * calcularMinimo(campo); // 9
 * // <input required>
 * calcularMinimo(campo); // 1
 * // <input>
 * calcularMinimo(campo); // 0
 */
export function calcularMinimo(campo) {
    const minimoPorDefecto = campo.required ? 1 : 0;

    return campo.minLength > 0 ? campo.minLength : minimoPorDefecto;
}

/**
 * Calcula el máximo de caracteres de un campo.
 * - Si el campo tiene maxlength, se usa ese valor.
 * - Si no lo tiene (campo.maxLength vale -1), se usa LONGITUD_MAXIMA.
 *
 * @param {HTMLInputElement} campo - Campo del formulario.
 * @returns {number} El máximo de caracteres.
 * @example
 * // <input maxlength="50">
 * calcularMaximo(campo); // 50
 * // <input>
 * calcularMaximo(campo); // 255
 */
export function calcularMaximo(campo) {
    return campo.maxLength > 0 ? campo.maxLength : LONGITUD_MAXIMA;
}

/**
 * Construye el mensaje de error de longitud.
 * Si el mínimo y el máximo son iguales, pide un número exacto de caracteres.
 *
 * @param {number} minimo - Mínimo de caracteres.
 * @param {number} maximo - Máximo de caracteres.
 * @returns {string} El mensaje de error.
 * @example
 * crearMensajeLongitud(2, 50); // "debe tener entre 2 y 50 caracteres"
 * crearMensajeLongitud(9, 9);  // "debe tener 9 caracteres"
 */
export function crearMensajeLongitud(minimo, maximo) {
    if (minimo === maximo) {
        return "debe tener " + minimo + " caracteres";
    }

    return "debe tener entre " + minimo + " y " + maximo + " caracteres";
}
