import { multiplicar, PI } from "../comun/calculos.js";

function calcularPerimetro(radio) {
    return multiplicar(2, multiplicar(PI, radio));
}

function mostrarResultado() {
    let radio = Number(document.querySelector("#radioCircunferencia").value);

    let resultado = calcularPerimetro(radio);

    document.querySelector("#mates-04").textContent = `El perímetro de una circunferencia de radio ${radio} es ${resultado.toFixed(2)}`;
}

// Prepara el formulario
function pedirRadioCircunferencia() {
    const formulario = document.querySelector("#formCircunferencia");

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        mostrarResultado();
    });

    formulario.addEventListener("reset", () => {
        document.querySelector("#mates-04").textContent = "";
    });
}

export function iniciar() {
    pedirRadioCircunferencia();
}
