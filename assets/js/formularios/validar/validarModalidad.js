import { estaVacio } from "./utils.js";

export const NIVEL_AVANZADO = "2";

export const NIVEL_INTERMEDIO = "1";

export const NIVEL_PRINCIPIANTE = "0";

export const MODALIDAD_TELEFORMACION = "3";

export function leerNivel(formulario) {
    const marcado = formulario.querySelector('input[name="nivel"]:checked');

    if (marcado === null) {
        return "";
    }

    return marcado.value;
}

export function validarModalidad(campo) {
    const nivel = leerNivel(campo.form);
    const modalidad = campo.value;

    if (estaVacio(nivel)) {
        return "elige antes tu nivel de conocimientos";
    }

    if (campo.required && estaVacio(modalidad)) {
        return "campo obligatorio";
    }

    if (nivel === NIVEL_AVANZADO && modalidad === MODALIDAD_TELEFORMACION) {
        return "con nivel avanzado no se puede elegir teleformación";
    }

    return "";
}
