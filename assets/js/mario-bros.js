"use strict";
/*
let figuras = document.querySelectorAll("#galeria-mario figure");

console.log("Array de figures de la galeria Mario");
console.log(figuras);

let imagenMariosBros = ["../assets/img/marioBros/bowser.webp", "../assets/img/marioBros/king-boo.webp", "../assets/img/marioBros/lakitu.webp", "../assets/img/marioBros/luigi.webp", "../assets/img/marioBros/mario.webp", "../assets/img/marioBros/setaAzul.webp", "../assets/img/marioBros/wario.webp", "../assets/img/marioBros/yoshi.webp"];

figuras.forEach(function (figura, indice) {
    figura.style.backgroundImage = `url("${imagenMariosBros[indice]}")`;
});
*/
let ulGaleriaMario = document.querySelector("#galeria-mario ul.galeria");

ulGaleriaMario.classList.add("personajes");

let personajesGaleriaMario = ["Mario", "Luigi", "Yoshi", "Bowser", "Wario", "King-Boo", "Seta Azul"];

let bgColoresGaleriaMario = ["steelblue", "salmon", "hotpink", "yellow", "black", "green", "white"];

let figuras = document.querySelectorAll("#galeria-mario figure");
let captions = document.querySelectorAll("#galeria-mario figcaption");

console.log(captions);

const info = document.querySelector("#info");

let itemsPaletaColores = document.querySelectorAll("#paleta-colores ul.paleta li");

let colorSeleccionado = null;

itemsPaletaColores.forEach(function (li, indice) {
    li.style.backgroundColor = li.textContent;
});

function seleccionarColor() {
    colorSeleccionado = this.textContent;
    info.textContent = `Color seleccionado: ${colorSeleccionado}`;
}

function pintarFigura() {
    if (colorSeleccionado === null) {
        info.textContent = "Primero elige un color de la paleta";
        return;
    }

    this.style.backgroundColor = colorSeleccionado;
    info.textContent = `${this.textContent} ahora es ${colorSeleccionado}`;
}

itemsPaletaColores.forEach(function (li, indice) {
    li.onclick = seleccionarColor;
});

figuras.forEach(function (figura, indice) {
    figura.onclick = pintarFigura;
});

let itemGaleria = document.createElement("li");
let figureGaleria = document.createElement("figure");
let figcaptionGaleria = document.createElement("figcaption");

ulGaleriaMario.appendChild(itemGaleria);
itemGaleria.appendChild(figureGaleria);
figureGaleria.appendChild(figcaptionGaleria);

figureGaleria.classList.add("img-before");

personajesGaleriaMario.push("Seta Azul");
console.log(personajesGaleriaMario.length);

captions = document.querySelectorAll("#galeria-mario figcaption");

captions.forEach(function (caption, indice) {
    caption.textContent = personajesGaleriaMario[indice];
});

figuras.forEach(function (figura, indice) {
    figura.style.backgroundColor = bgColoresGaleriaMario[indice];
});
