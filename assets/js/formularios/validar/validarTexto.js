/**
 * @file validarTexto.js
 * Regla de validación de un texto de tipo nombre o apellidos.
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

import { leer, estaVacio, longitudCorrecta, calcularMinimo, calcularMaximo, crearMensajeLongitud, PATRON_CARACTERES_NOMBRE, PATRON_EMPIEZA_POR_LETRA, PATRON_TERMINA_EN_LETRA, PATRON_SEPARADORES_SEGUIDOS, PATRON_LETRA_TRIPLE } from "./utils.js";

/**
 * Valida un texto de tipo nombre o apellidos.
 *
 * Los límites de longitud se leen de los atributos minlength y maxlength del HTML
 * con calcularMinimo y calcularMaximo (utils.js). Si falta el atributo:
 * - mínimo: 1 si el campo es obligatorio (required), 0 si es opcional;
 * - máximo: LONGITUD_MAXIMA (255).
 *
 * Comprueba, en este orden:
 * 1. si está vacío: es un error si el campo es obligatorio (required);
 *    si es opcional, es correcto y no se comprueba nada más;
 * 2. que la longitud esté entre minlength y maxlength;
 * 3. que solo tenga letras (del alfabeto latino), espacios, guiones y apóstrofos;
 * 4. que empiece por una letra;
 * 5. que termine en una letra;
 * 6. que no tenga dos espacios, guiones o apóstrofos seguidos;
 * 7. que no repita la misma letra tres veces seguidas.
 *
 * El texto se normaliza (NFC) antes de comprobarlo: una tilde escrita aparte
 * ("e" + "´") se une a su letra ("é"), y así cuenta como una sola letra.
 *
 * @param {HTMLInputElement} campo - Campo del formulario. Se usan su valor (campo.value),
 *   si es obligatorio (campo.required) y sus atributos minlength y maxlength
 *   (campo.minLength, campo.maxLength).
 * @returns {string} El mensaje del primer error, o "" si el campo es correcto.
 * @example
 * // <input id="nombre" minlength="2" maxlength="50">
 * // campo.value = "   ana "
 * validarTexto(campo); // ""
 * // campo.value = "Ana3"
 * validarTexto(campo); // "solo puede tener letras del alfabeto latino, espacios, guiones y apóstrofos"
 * // campo.value = "Ana  María"
 * validarTexto(campo); // "no puede tener dos espacios, guiones o apóstrofos seguidos"
 */
export function validarTexto(campo) {
    const texto = leer(campo).normalize("NFC");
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

    if (!PATRON_CARACTERES_NOMBRE.test(texto)) {
        return "solo puede tener letras del alfabeto latino, espacios, guiones y apóstrofos";
    }

    if (!PATRON_EMPIEZA_POR_LETRA.test(texto)) {
        return "debe empezar por una letra";
    }

    if (!PATRON_TERMINA_EN_LETRA.test(texto)) {
        return "debe terminar en una letra";
    }

    if (PATRON_SEPARADORES_SEGUIDOS.test(texto)) {
        return "no puede tener dos espacios, guiones o apóstrofos seguidos";
    }

    if (PATRON_LETRA_TRIPLE.test(texto)) {
        return "no puede repetir la misma letra tres veces seguidas";
    }

    return "";
}
