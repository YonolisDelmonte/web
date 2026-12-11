import { sumar, restar, dividir, multiplicar, potencia, raizCuadrada, PI } from "../comun/calculos.js";

function calcularTeoremaPitagoras() {
    let a = Number(document.querySelector("#catetoA").value);
    let b = Number(document.querySelector("#catetoB").value);
    let message = "La hipotenusa de un triángulo rectánculo de ";
    let resultado = 0;
    let aa = 0;
    let bb = 0;
    let suma = 0;

    aa = potencia(a, 2);
    bb = potencia(b, 2);
    suma = sumar(aa, bb);
    resultado = raizCuadrada(suma);

    message = `message ${a} x ${b} es ${resultado}`;

    document.querySelector("#mates-02").textContent = message;
}

function pedirCatetos() {
    let formulario = document.querySelector("#formPitagoras");

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        calcularTeoremaPitagoras();
    });

    formulario.addEventListener("reset", () => {
        document.querySelector("#mates-02").textContent = "";
    });
}

export function iniciar() {
    pedirCatetos();
}
