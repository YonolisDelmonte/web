/**
 * @file inscripcion.js
 * Validación del formulario de inscripción: #nombre, #apellidos, #telefono y #cp.
 * Es el único script que se carga desde inscripcion.html.
 *
 * - Muestra UN solo error (el primero) en <output id="errores">.
 * - Marca cada campo validado con aria-invalid="true" (error) o "false" (correcto).
 *   El color de fondo (rojo o verde claro) lo pone formularios.css.
 *   Un campo opcional (sin required) que se deja vacío no se colorea.
 * - Se valida al enviar (submit) y al salir de cada campo (focusout).
 * - En el HTML, cada campo lleva una clase según su TIPO de validación:
 *   nombre y apellidos → class="validar-texto"     → validarTexto.js
 *   teléfono           → class="validar-telefono"  → validarTelefono.js
 *   código postal      → class="validar-cp"        → validarCp.js
 *
 * Las reglas de cada campo están en su propio archivo; los patrones y las
 * funciones pequeñas (leer, estaVacio…), en utils.js.
 *
 * Reglas del script:
 * - Todas las funciones se declaran con "function" y tienen nombre.
 * - Las funciones flecha (=>) solo se usan en los eventos.
 * - Las constantes y variables se declaran al principio del script
 *   y al principio de cada función.
 *
 * Es un módulo (se carga con type="module" o con import): funciona siempre
 * en modo estricto, así que no hace falta escribir "use strict".
 */

// ─────────────────────────────────────────────────────────────
//      --- Importaciones ---
// ─────────────────────────────────────────────────────────────

import { validarTexto } from "./validar/validarTexto.js";
import { validarTelefono } from "./validar/validarTelefono.js";
import { validarCp } from "./validar/validarCp.js";
import { leer, estaVacio } from "./validar/utils.js";
import { validarEmail } from "./validar/validarEmail.js";
import { validarIgual } from "./validar/validarIgual.js";
import { validarPassword } from "./validar/validarPassword.js";
import { validarDni } from "./validar/validarDni.js";
import { validarModalidad } from "./validar/validarModalidad.js";
import { validarCasillas } from "./validar/validarCasillas.js";
import { estaSinRellenar } from "./validar/utils.js";

// ─────────────────────────────────────────────────────────────
//      --- Constantes y variables del script ---
// ─────────────────────────────────────────────────────────────

/**
 * Tabla que une cada clase del HTML con la función que la valida.
 * La función va SIN paréntesis: se guarda, no se ejecuta.
 * Las tres funciones llegan con import, que se resuelve antes de ejecutar
 * nada: por eso la tabla ya puede usarlas aquí arriba.
 *
 * Para validar un campo nuevo: se escribe su archivo con una función que
 * devuelva "" o el mensaje, se importa arriba, se añade aquí una fila con
 * su clase y se pone esa clase al campo en el HTML.
 * @type {{clase: string, validar: function(HTMLInputElement): string}[]}
 */
const VALIDACIONES = [
    { clase: ".validar-texto", validar: validarTexto }, // #nombre, #apellidos
    { clase: ".validar-telefono", validar: validarTelefono }, // #telefono
    { clase: ".validar-cp", validar: validarCp }, // #cp
    { clase: ".validar-email", validar: validarEmail }, // #email, #email2
    { clase: ".validar-password", validar: validarPassword }, // #password
    { clase: ".validar-igual", validar: validarIgual }, // #email2, #password2
    { clase: ".validar-texto", validar: validarTexto }, // #nombre, #apellidos
    { clase: ".validar-dni", validar: validarDni }, // #dni
    { clase: ".validar-modalidad", validar: validarModalidad }, // #modalidad
    { clase: ".validar-casillas", validar: validarCasillas }, // fieldset#temas
    { clase: ".validar-casillas", validar: estaSinRellenar }, // fieldset#temas
];

/**
 * Bandera: vale true mientras el script mueve el cursor a un campo con error.
 * Sirve para que el "focusout" que provoca ese movimiento no borre el mensaje.
 * @type {boolean}
 */
let enfocandoPorError = false;

// ─────────────────────────────────────────────────────────────
//      --- Buscar errores ---
// ─────────────────────────────────────────────────────────────

/**
 * Indica si un campo tiene alguna función de validación en la tabla VALIDACIONES.
 * Un campo puede llevar una clase "validar-…" que todavía no tiene función
 * (por ejemplo, #dni con "validar-dni"): ese campo no se valida ni se colorea.
 *
 * @param {Element} campo - Elemento del formulario.
 * @returns {boolean} true si alguna clase del campo está en VALIDACIONES.
 * @example
 * tieneValidacion(document.querySelector("#telefono")); // true
 * tieneValidacion(document.querySelector("#dni"));    // false
 */
function tieneValidacion(campo) {
    let i;

    for (i = 0; i < VALIDACIONES.length; i++) {
        if (campo.matches(VALIDACIONES[i].clase)) {
            return true;
        }
    }

    return false;
}

/**
 * Devuelve el primer error de UN campo.
 * Recorre la tabla VALIDACIONES y ejecuta la función de cada clase que tenga el campo.
 *
 * @param {HTMLInputElement} campo - Campo que se valida.
 * @returns {string} El mensaje del primer error, o "" si no tiene ninguno.
 */
function errorDeCampo(campo) {
    let i;
    let validacion;
    let mensaje;

    for (i = 0; i < VALIDACIONES.length; i++) {
        validacion = VALIDACIONES[i];

        if (campo.matches(validacion.clase)) {
            mensaje = validacion.validar(campo);

            if (mensaje !== "") {
                return mensaje;
            }
        }
    }

    return "";
}

/**
 * Recorre los campos del formulario en el orden de la página
 * y devuelve el primero que tiene error.
 * Cada campo que comprueba queda marcado en verde o en rojo (marcarCampo).
 * Los campos que hay después del primer error no se comprueban ni se marcan.
 *
 * @param {HTMLFormElement} formulario - Formulario que se valida.
 * @returns {{campo: HTMLInputElement, mensaje: string} | null}
 *   El campo con error y su mensaje, o null si no hay ningún error.
 */
function buscarPrimerError(formulario) {
    const campos = formulario.querySelectorAll('[class*="validar-"]');
    let i;
    let mensaje;

    for (i = 0; i < campos.length; i++) {
        if (!tieneValidacion(campos[i])) {
            continue; // sin función de validación: se salta
        }

        mensaje = errorDeCampo(campos[i]);
        marcarCampo(campos[i], mensaje);

        if (mensaje !== "") {
            return { campo: campos[i], mensaje: mensaje };
        }
    }

    return null;
}

// ─────────────────────────────────────────────────────────────
//      --- Mostrar y borrar el error en la <output> ---
// ─────────────────────────────────────────────────────────────

/**
 * Escribe el mensaje de error en #errores, precedido del id del campo,
 * y apunta en data-campo de qué campo es.
 *
 * @param {HTMLInputElement} campo - Campo que tiene el error.
 * @param {string} mensaje - Mensaje de error.
 * @returns {void}
 * @example
 * mostrarError(campo, "campo obligatorio"); // #errores: "nombre: campo obligatorio"
 */
function mostrarError(campo, mensaje) {
    const salida = document.querySelector("#errores");

    salida.textContent = campo.id + ": " + mensaje;
    salida.dataset.campo = campo.id;
}

/**
 * Borra el mensaje de #errores SOLO si es del campo indicado.
 * Así, salir bien de un campo no borra el error que tenga otro.
 *
 * @param {HTMLInputElement} campo - Campo que ya es correcto.
 * @returns {void}
 */
function limpiarError(campo) {
    const salida = document.querySelector("#errores");

    if (salida.dataset.campo === campo.id) {
        salida.textContent = "";
        delete salida.dataset.campo;
    }
}

/**
 * Borra el mensaje de #errores, sea del campo que sea.
 * Se usa al enviar sin errores y al pulsar Borrar.
 *
 * @returns {void}
 */
function limpiarTodo() {
    const salida = document.querySelector("#errores");

    salida.textContent = "";
    delete salida.dataset.campo;
}

/**
 * Marca un campo como correcto o incorrecto con el atributo aria-invalid.
 * - aria-invalid="true"  → el CSS pone el fondo rojo claro.
 * - aria-invalid="false" → el CSS pone el fondo verde claro.
 * - Sin aria-invalid     → sin color. Es lo que pasa con un campo opcional
 *                          (sin required) que se ha dejado vacío: no hay nada
 *                          que dar por bueno ni por malo.
 * Los lectores de pantalla anuncian "no válido" cuando vale "true".
 *
 * @param {HTMLInputElement} campo - Campo que se acaba de validar.
 * @param {string} mensaje - Mensaje de error, o "" si el campo es correcto.
 * @returns {void}
 * @example
 * marcarCampo(campo, "");                  // aria-invalid="false" (verde)
 * marcarCampo(campo, "campo obligatorio"); // aria-invalid="true"  (rojo)
 * // campo opcional y vacío:
 * marcarCampo(campo, "");                  // sin aria-invalid (sin color)
 */
function marcarCampo(campo, mensaje) {
    const esCorrecto = mensaje === "";
    const esOpcionalVacio = !campo.required && estaVacio(leer(campo));

    if (esOpcionalVacio) {
        campo.removeAttribute("aria-invalid");
        return;
    }

    campo.setAttribute("aria-invalid", esCorrecto ? "false" : "true");
}

/**
 * Quita la marca de color de todos los campos del formulario.
 * Se usa al pulsar Borrar, para que los campos vuelvan a su aspecto inicial.
 *
 * @param {HTMLFormElement} formulario - Formulario que se ha vaciado.
 * @returns {void}
 */
function desmarcarTodos(formulario) {
    const marcados = formulario.querySelectorAll("[aria-invalid]");
    let i;

    for (i = 0; i < marcados.length; i++) {
        marcados[i].removeAttribute("aria-invalid");
    }
}

/**
 * Mueve el cursor a un campo.
 * Mientras lo hace, levanta la bandera enfocandoPorError para que el "focusout"
 * del campo anterior no borre el mensaje que se acaba de mostrar.
 *
 * @param {HTMLInputElement} campo - Campo al que se lleva el cursor.
 * @returns {void}
 */
function enfocarCampo(campo) {
    enfocandoPorError = true; // levanto la bandera
    campo.focus(); // aquí salta el focusout del campo anterior...
    enfocandoPorError = false; // ...y ya ha terminado: bajo la bandera
}

// ─────────────────────────────────────────────────────────────
//      --- Eventos ---
//      Las funciones flecha solo aparecen aquí y llaman a funciones con nombre.
// ─────────────────────────────────────────────────────────────

/**
 * Se ejecuta al pulsar Enviar.
 * Busca el primer error de todo el formulario:
 * - si no hay ninguno, borra el mensaje y deja que el formulario se envíe;
 * - si hay uno, frena el envío, muestra el mensaje y lleva el cursor al campo.
 *
 * @param {HTMLFormElement} formulario - Formulario que se envía.
 * @param {SubmitEvent} evento - Evento submit.
 * @returns {void}
 */
function comprobarFormulario(formulario, evento) {
    const error = buscarPrimerError(formulario);

    if (error === null) {
        limpiarTodo();
        return; // sin errores: el formulario se envía
    }

    evento.preventDefault(); // hay un error: el formulario no se envía
    mostrarError(error.campo, error.mensaje);
    enfocarCampo(error.campo);
}

/**
 * Se ejecuta al salir de cualquier campo del formulario.
 * Valida solo el campo que se acaba de dejar, lo marca en verde o en rojo
 * y muestra o borra su mensaje.
 *
 * @param {FocusEvent} evento - Evento focusout; evento.target es el campo que se deja.
 * @returns {void}
 */
function comprobarCampoAlSalir(evento) {
    const campo = evento.target;
    let mensaje;

    if (enfocandoPorError) {
        return; // el foco lo ha movido el submit: no tocar el error
    }

    if (!tieneValidacion(campo)) {
        return; // el campo no tiene validación
    }

    mensaje = errorDeCampo(campo);
    marcarCampo(campo, mensaje);

    if (mensaje === "") {
        limpiarError(campo);
    } else {
        mostrarError(campo, mensaje);
    }
}

/**
 * Prepara el script: pone los escuchadores de eventos en el formulario.
 * "focusout" es como blur, pero se propaga: un solo escuchador sirve para todos los campos.
 *
 * @returns {void}
 */
function iniciar() {
    const formulario = document.querySelector("#form-inscripcion");

    formulario.addEventListener("submit", (evento) => {
        comprobarFormulario(formulario, evento);
    });

    formulario.addEventListener("focusout", (evento) => {
        comprobarCampoAlSalir(evento);
    });

    formulario.addEventListener("reset", () => {
        limpiarTodo();
        desmarcarTodos(formulario);
    });
}

iniciar();

const formulario = document.getElementById("buscador");
const entrada = document.getElementById("direccion");
const mapa = document.getElementById("mapa");

const mostrarMapa = () => {
    // encodeURIComponent convierte espacios, comas y tildes para la URL
    const lugar = encodeURIComponent(entrada.value);
    mapa.src = `https://www.google.com/maps?q=${lugar}&output=embed`;
};

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault(); // evita que se recargue la página
    mostrarMapa();
});

mostrarMapa(); // mapa inicial
