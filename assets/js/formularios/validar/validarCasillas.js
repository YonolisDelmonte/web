export function validarCasillas(campo) {
    const campoObligatorio = "required" in campo.dataset;
    const marcadas = campo.querySelectorAll('input[type="checkbox"]:checked').length;

    if (campoObligatorio && marcadas === 0) {
        return "marca al menos una opción";
    }

    return "";
}
