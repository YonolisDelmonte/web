// formularios/inscripcion.js
// Valida el campo #nombre del formulario #form-inscripcion

// 1. Comprueba si el campo está vacío
function estaVacio(texto) {
    // "" es un texto sin ningún carácter
    return texto === "";
}

// 2. Comprueba que tenga entre 2 y 50 caracteres
function tieneLongitudCorrecta(texto) {
    // length nos dice cuántos caracteres tiene el texto
    return texto.length >= 2 && texto.length <= 50;
}

// 3. Comprueba que solo tenga caracteres permitidos
function tieneSoloLetras(texto) {
    // Esto es una "expresión regular": un patrón que debe cumplir el texto
    //   ^        empieza el texto
    //   [ ... ]  lista de caracteres permitidos
    //   a-z A-Z  letras sin acentos, minúsculas y mayúsculas
    //   ' -      apóstrofo, espacio y guion (el guion va al final de la lista)
    //   +        uno o más caracteres de la lista
    //   $        termina el texto
    const patron = /^[a-zA-ZáéíóúÁÉÍÓÚàèòÀÈÒïÏüÜñÑçÇ' -]+$/;

    // test() responde true (cumple) o false (no cumple)
    return patron.test(texto);
}

// 4. Decide qué error tiene el nombre
function obtenerError(nombre) {
    // Cada "return" termina la función: solo se devuelve el primer error
    if (estaVacio(nombre)) {
        return "El nombre es obligatorio";
    }

    if (!tieneLongitudCorrecta(nombre)) {
        return "El nombre debe tener entre 2 y 50 caracteres";
    }

    if (!tieneSoloLetras(nombre)) {
        return "El nombre solo puede tener letras, espacios, guiones y apóstrofos";
    }

    // Si llegamos aquí, no hay ningún error
    return "";
}

// 5. Lee el nombre, muestra el resultado y responde si es válido
function validarNombre() {
    const campo = document.querySelector("#nombre");
    const salida = document.querySelector("#error-nombre");

    // Paso 1: leer lo escrito. trim() quita los espacios del principio y del final
    const nombre = campo.value.trim();

    // Paso 2: buscar errores
    const error = obtenerError(nombre);

    // Paso 3: si hay un error, mostrarlo y responder false
    if (error !== "") {
        salida.textContent = error;
        campo.setAttribute("aria-invalid", "true"); // avisa a los lectores de pantalla
        return false;
    }

    // Paso 4: si no hay error, confirmarlo y responder true
    salida.textContent = "Nombre correcto";
    campo.setAttribute("aria-invalid", "false");
    return true;
}

function validarApellido() {
    const campo = document.querySelector("#apellidos");
    const salida = document.querySelector("#error-apellidos");

    const apellido = campo.value.trim();

    const error = obtenerError(apellido);

    if (error !== "") {
        salida.textContent = error;
        campo.setAttribute("aria-invalid", "true"); // avisa a los lectores de pantalla
        return false;
    }

    salida.textContent = "Apellidos correcto";
    campo.setAttribute("aria-invalid", "false");
    return true;
}

// 6. Borra el mensaje de validación
function limpiarMensaje() {
    document.querySelector("#nombre-mensaje").textContent = "";
    document.querySelector("#nombre").removeAttribute("aria-invalid");
}

// 7. Conecta las funciones con los eventos
function prepararFormulario() {
    const formulario = document.querySelector("#form-inscripcion");
    const campo = document.querySelector("#nombre");
    const apellidos = document.querySelector("#apellidos");

    // "blur": el usuario sale del campo
    campo.addEventListener("blur", () => {
        validarNombre();
    });

    apellidos.addEventListener("blur", () => {
        validarApellido();
    });

    // "submit": el usuario pulsa el botón de enviar
    formulario.addEventListener("submit", (evento) => {
        if (!validarNombre()) {
            evento.preventDefault(); // si hay un error, el formulario no se envía
            campo.focus(); // lleva el cursor al campo que hay que corregir
        }
    });

    // "reset": el usuario pulsa el botón de borrar
    formulario.addEventListener("reset", () => {
        limpiarMensaje();
    });
}

// 8. Punto de entrada del archivo
export function iniciar() {
    prepararFormulario();
}

iniciar();
