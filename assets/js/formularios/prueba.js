// formularios/inscripcion.js (versión inicial)
// Valida solo nombre, apellidos y teléfono, mostrando UN solo error (el primero)
// en <output id="errores">.
// Se valida al enviar (submit) y al salir de cada campo (focusout).
//
// En el HTML cada campo lleva una clase según su TIPO de validación:
//   - nombre y apellidos → class="validar-texto"
//   - teléfono           → class="validar-telefono"
//
// Reglas: todas las funciones se declaran con "function" y tienen nombre.
// Las funciones flecha (=>) solo se usan en los eventos.

// Al mover el foco al campo incorrecto, el campo anterior lanza su "focusout".
// Si ese campo es correcto, borraría el error que acabamos de mostrar.
// Para evitarlo se levanta una "bandera" mientras se llama a focus().

const PATRON_LETRAS = /^[a-zA-ZáéíóúÁÉÍÓÚàèòÀÈÒïÏüÜñÑçÇ' -]+$/;
const PATRON_TELEFONO = /^[6789]\d{8}$/;
const PATRON_CP = /^(0[1-9]|[1-4][0-9]|5[0-2])[0-9]{3}$/;

let enfocandoPorError = false;

// ─────────────────────────────────────────────────────────────
// 1. Funciones auxiliares
// ─────────────────────────────────────────────────────────────

// Texto escrito en el campo, sin espacios al principio ni al final
function leer(campo) {
    return campo.value.trim();
}

// ¿El texto está vacío?
function estaVacio(texto) {
    return texto === "";
}

// ─────────────────────────────────────────────────────────────
// 2. Funciones de validación
//    Devuelven el mensaje de error o "" si el campo es correcto
// ─────────────────────────────────────────────────────────────

// ¿El texto tiene una longitud entre mínimo y máximo (ambos incluidos)?
function longitudCorrecta(texto, minimo, maximo) {
    return texto.length >= minimo && texto.length <= maximo;
}

// validar-texto → nombre, apellidos
// (los límites se leen de minlength y maxlength del HTML)
function validarTexto(campo) {
    console.log("---- validadTexto(): " + campo.value);
    const texto = leer(campo);

    const minimo = campo.minLength > 0 ? campo.minLength : 0;
    const maximo = campo.maxLength > 0 ? campo.maxLength : Infinity;

    if (estaVacio(texto)) return "campo obligatorio";

    if (!longitudCorrecta(texto, minimo, maximo)) {
        return "debe tener entre " + minimo + " y " + maximo + " caracteres";
    }

    if (!PATRON_LETRAS.test(texto)) return "solo puede tener letras, espacios, guiones y apóstrofos";

    return "";
}

// validar-telefono → 9 dígitos que empiezan por 6, 7, 8 o 9
function validarTelefono(campo) {
    console.log("---- validarTelefono(): ");
    const texto = leer(campo);
    console.log(texto);

    if (estaVacio(texto)) return "campo obligatorio";

    if (!PATRON_TELEFONO.test(texto)) return "debe tener 9 dígitos y empezar por 6, 7, 8 o 9";

    return "";
}

function validarCp(campo) {
    console.log("--- validarCodigoPostal ---");
    const texto = leer(campo);
    console.log(texto);

    if (estaVacio(texto)) return "campo obligatorio";

    if (!PATRON_CP.test(texto)) {
        return "Introduzca un Código Postal correcto";
    }

    return "";
}

// ─────────────────────────────────────────────────────────────
// 3. Lista que une cada clase con su función
// ─────────────────────────────────────────────────────────────

const VALIDACIONES = [
    { clase: ".validar-texto", validar: validarTexto },
    { clase: ".validar-telefono", validar: validarTelefono },
    { clase: ".validar-cp", validar: validarCp },
];

// ─────────────────────────────────────────────────────────────
// 4. Buscar errores
// ─────────────────────────────────────────────────────────────

// Devuelve el primer error de UN campo ("" si no tiene ninguno)
function errorDeCampo(campo) {
    console.log("---- errorDeCampo() ---- ");

    for (let i = 0; i < VALIDACIONES.length; i++) {
        console.log(i);

        const validacion = VALIDACIONES[i];

        if (campo.matches(validacion.clase)) {
            console.log(validacion.clase);
            return validacion.validar(campo);
        }
    }
    return "";
}

// Recorre los campos en el orden de la página y devuelve el primero con error (o null)
function buscarPrimerError(formulario) {
    console.log("--- buscarPrimerError() ---");
    const campos = formulario.querySelectorAll('[class*="validar-"]');

    for (let i = 0; i < campos.length; i++) {
        const mensaje = errorDeCampo(campos[i]);
        if (mensaje !== "") return { campo: campos[i], mensaje: mensaje };
    }
    return null;
}

// ─────────────────────────────────────────────────────────────
// 5. Mostrar y borrar el error en la <output>
// ─────────────────────────────────────────────────────────────

function mostrarError(campo, mensaje) {
    document.querySelector("#errores").textContent = campo.id + ": " + mensaje;
}

function limpiarError() {
    document.querySelector("#errores").textContent = "";
}

function enfocarCampo(campo) {
    enfocandoPorError = true;
    campo.focus();
    enfocandoPorError = false;
}

// ─────────────────────────────────────────────────────────────
// 6. Eventos
//    Las funciones flecha solo aparecen aquí y llaman a funciones con nombre.
// ─────────────────────────────────────────────────────────────

// Al pulsar Enviar: muestra el primer error de todo el formulario
function comprobarFormulario(formulario, evento) {
    console.log("--- comprobarFormulario() ");

    const error = buscarPrimerError(formulario);

    if (error === null) {
        // limpiarError();
        return; // sin errores: el formulario se envía
    }

    mostrarError(error.campo, error.mensaje);
    evento.preventDefault(); // si hay un error, el formulario no se envía
    enfocarCampo(error.campo);
}

// Al salir de un campo: valida solo ese campo
function comprobarCampoAlSalir(evento) {
    if (enfocandoPorError) {
        // el foco lo ha movido el submit: no tocar el error
        return;
    }
    const campo = evento.target;

    console.log("--- comprobarAlSalir() -----");
    console.log(campo);
    console.log(campo.value);
    console.log("----------------------");

    console.log("campo matches");
    console.log(campo.matches('[class*="validar-"]'));

    if (!campo.matches('[class*="validar-"]')) {
        // el campo no tiene validación
        return;
    }

    console.log("Mensaje antes de errorDeCampo()");
    const mensaje = errorDeCampo(campo);
    console.log("Mensaje después de errorDeCampo()");
    console.log(mensaje);

    if (mensaje === "") {
        limpiarError();
    } else {
        mostrarError(campo, mensaje);
    }
}

function iniciar() {
    const formulario = document.querySelector("#form-inscripcion");

    formulario.addEventListener("submit", (evento) => {
        comprobarFormulario(formulario, evento);
    });

    // "focusout" es como blur, pero se propaga: sirve para todos los campos a la vez
    formulario.addEventListener("focusout", (evento) => {
        comprobarCampoAlSalir(evento);
    });

    formulario.addEventListener("reset", () => {
        limpiarError();
    });
}

iniciar();
