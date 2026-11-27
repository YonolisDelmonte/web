// ===============================================================
// 1a: SELECCIONAR VARIAS FIGURAS, COLOREARLAS Y ROTULARLASa
// Conceptos: querySelectorAll, array, forEach, style, textContent
// ===============================================================

// 1. Seleccionamos TODAS las figuras de la galería (devuelve una lista)
const figuras = document.querySelectorAll("#galeria-mario figure");
console.log(figuras.length); // debe salir 6

// 2. Un array con 6 colores (uno por figura)
const colores = ["yellow", "orange", "gold", "mediumseagreen", "dodgerblue", "orchid"];
// const colores = ["yellow", "orange", "gold", "mediumseagreen"];
console.log(colores);

// 4. Recorremos las figuras: "indice" vale 0, 1, 2...
figuras.forEach((figura, indice) => {
    figura.style.backgroundColor = colores[indice];
    // figura.classList.add("foto-mario");

    // querySelector también se puede usar sobre UN elemento:
    // busca solo dentro de esa figura
    figura.querySelector("figcaption").textContent = colores[indice];
});

let pepe = document.querySelector("#info");

let mario = document.querySelector("#mario");
console.log(mario);

pepe.textContent = figuras.length;

let output = document.querySelector("info");
output.textContent = figuras.length;
console.log("==============================");
console.log(output);
console.log(output.textContent);
console.log("==============================");

output.textContent += "Mario es el mejor";

// EJERCICIOS
// a) Cambia un color del array y recarga la página.
// b) ¿Qué pasa si el array tiene solo 4 colores? (mira la consola y la pantalla)
// c) Haz que #info diga cuántas figuras hay en la galería.
// d) ¿Por qué no hemos usado document.querySelector("figure")?
//    (Pista: ¿cuántas figuras hay en toda la página?)

// Crear otro item a la lista galeria del article galeria-mario

let listaGaleria = document.querySelector("#galeria-mario ul.galeria");
console.log("-------------------------------");
console.log(listaGaleria);
console.log("-------------------------------");

let = itemGaleria = document.createElement("li");

listaGaleria.appendChild(itemGaleria);

let figureGaleria = document.createElement("figure");

itemGaleria.appendChild(figureGaleria);

let figcaptionGaleria = document.createElement("figcaption");

figureGaleria.appendChild(figcaptionGaleria);

figuras = document.querySelectorAll("#galeria-mario figure");
console.log(figuras.length);

// figuras[0].classList.add("foto-mario");
// figuras[3].classList.add("foto-mario");

figuras[figuras - 1].classList.add("img-before");
figuras[figuras - 1].textContent = colores[figuras.length - 1];

figuras[figuras - 1].style.backgroundColor = colores[figuras.length - 1];
