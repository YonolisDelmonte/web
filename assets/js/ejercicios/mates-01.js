import { sumar, restar, dividir, multiplicar, potencia, raizCuadrada, PI } from "./comun/calculos.js";

function calcularAreaCirculo() {
    let radio = Number(document.querySelector("#radioCirculo").value);
    let message = "El area de un círculo de radio " + radio + " es ";
    let resultado = 0;

    resultado = potencia(radio, 2);
    resultado = multiplicar(PI, resultado);

    message += resultado;

    document.querySelector("#mates-01").textContent = message;
}

function pedirRadioCirculo() {
    let formulario = document.querySelector("#formCirculo");

    formulario.addEventListener("submit", (evento) => {
        // evita que el formulario recargue la página
        evento.preventDefault();
        calcularAreaCirculo();
    });
}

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

    document.querySelector("#mates-01").textContent = message;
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

function calcularEcuacionSegundoGrado() {
    let a = Number(document.querySelector("#numero1").value);
    let b = Number(document.querySelector("#numero2").value);
    let c = Number(document.querySelector("#numero3").value);

    let divisor = multiplicar(2, a);
    console.log(divisor);
    let d2a = potencia(b, 2);
    console.log(d2a);
    let d2b = multiplicar(4, multiplicar(a, c));
    console.log(d2b);

    let d2 = restar(d2a, d2b);
    console.log(d2);
    d2 = raizCuadrada(d2);
    console.log(d2);

    let d1 = multiplicar(-1, b);
    console.log(d1);

    let dividendo = sumar(d1, d2);
    console.log(dividendo);

    let resultado = dividir(dividendo, divisor);
    console.log();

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

pedirRadioCirculo();
pedirCatetos();
pedirVariableDeSegundoGrado();
