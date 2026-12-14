import { estaVacio, longitudCorrecta, calcularMinimo, calcularMaximo, crearMensajeLongitud, PATRON_MAYUSCULA, PATRON_MINUSCULA, PATRON_NUMERO, PATRON_ESPECIAL } from "./utils.js";

/**
 * Valida una contraseña.
 *
 * Comprueba, en este orden:
 * 1. si está vacía: error si el campo es obligatorio; correcto si es opcional;
 * 2. que la longitud esté entre minlength y maxlength (en el HTML, 8 y 64);
 * 3. que tenga al menos una mayúscula;
 * 4. que tenga al menos una minúscula;
 * 5. que tenga al menos un número;
 * 6. que tenga al menos un carácter especial (! @ # $ % & * ?…).
 *
 * La contraseña NO se recorta con leer(): un espacio al principio o al final
 * también forma parte de ella. Por eso se usa campo.value tal cual.
 *
 * @param {HTMLInputElement} campo - Campo del formulario (type="password").
 * @returns {string} El mensaje del primer error, o "" si el campo es correcto.
 * @example
 * // campo.value = "Secreto24!"
 * validarPassword(campo); // ""
 * // campo.value = "secreto24!"
 * validarPassword(campo); // "debe tener al menos una mayúscula"
 * // campo.value = "Secreto24"
 * validarPassword(campo); // "debe tener al menos un carácter especial (! @ # $ % & * ?…)"
 * // campo.value = "Secret!"
 * validarPassword(campo); // "debe tener entre 8 y 64 caracteres"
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
