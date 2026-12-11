import { sumar, restar, dividir, multiplicar, potencia, raizCuadrada, PI } from "../comun/calculos.js";

function calcularEcuacionSegundoGrado() {
    let a = Number(document.querySelector("#numero1").value);
    let b = Number(document.querySelector("#numero2").value);
    let c = Number(document.querySelector("#numero3").value);

    let divisor = multiplicar(2, a);
    let d2a = potencia(b, 2);
    let d2b = multiplicar(4, multiplicar(a, c));

    let d2 = restar(d2a, d2b);
    d2 = raizCuadrada(d2);

    let d1 = multiplicar(-1, b);

    let dividendo = sumar(d1, d2);

    let resultado = dividir(dividendo, divisor);

    let message = `x = ${resultado}`;

    document.querySelector("#mates-03").textContent = message;
}

function pedirVariableDeSegundoGrado() {
    let formulario = document.querySelector("#segundoGrado");

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        calcularEcuacionSegundoGrado();
    });
}

export function iniciar() {
    pedirVariableDeSegundoGrado();
}
