/**
 * @file formularios/marioValidaciones/marioExtras.js
 * Amplía el juego de marioValidaciones.js (lo importa, así que basta con cargar este):
 * - Bloque «?» que se golpea sobre cada campo correcto.
 * - Enemigo junto a cada campo con error; al corregirlo, se le pisa (+50).
 * - Power-ups en los campos opcionales (+200, una vez por campo).
 * - Bandera de checkpoint al completar cada bloque del formulario (+300).
 * - Mapa de niveles abajo, con el héroe avanzando según el progreso.
 * - Reloj en el marcador y bonus de tiempo al terminar.
 * - Castillo con fuegos artificiales al enviar sin errores.
 * - Código secreto ↑↑↓↓←→←→BA: modo estrella (+1000).
 * - Guarda lo escrito (menos contraseñas) y lo recupera al recargar.
 * - Anuncia checkpoints y final a lectores de pantalla (aria-live).
 *
 * Mismas reglas que el resto: funciones con nombre, flechas solo en eventos,
 * constantes y variables al principio.
 */

import { sonar, sumarPuntos, dibujarPixeles } from "./marioValidaciones.js";

// ─── Constantes y variables ───

const PUNTOS_ENEMIGO = 50;
const PUNTOS_POWERUP = 200;
const PUNTOS_BANDERA = 300;
const PUNTOS_KONAMI = 1000;
const SEGUNDOS_BONUS = 300; // por debajo de 5 min hay bonus
const PUNTOS_POR_SEGUNDO = 5;
const DURACION_FINAL = 3000;
const CLAVE_GUARDADO = "inscripcion-partida";
const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

/** Píxeles: X borde, R relleno, B brillo/blanco, S sombra. Diseños originales. */
const PIXELES = {
    enemigo: ["..XXXX..", ".XRRRRX.", "XRBXXBRX", "XRRRRRRX", ".XSSSSX.", "XX....XX"],
    bandera: ["XRRR.", "XRRRR", "XRRR.", "X....", "X....", "X...."],
    estrella: ["...X...", "..XRX..", "XXRRRXX", ".XRBRX.", "..XRX..", ".XX.XX."],
    castillo: ["X.X.X.X.X", "XXXXXXXXX", "XRRRRRRRX", "XRBRRRBRX", "XRRRRRRRX", "XRRRSRRRX", "XRRSSSRRX", "XXXSSSXXX"],
};

const PALETAS = {
    enemigo: { X: "#2a1405", R: "#a0522d", B: "#fff", S: "#e0b07a" },
    bandera: { X: "#ddd", R: "#2ecc71" },
    estrella: { X: "#7a5200", R: "#ffc61a", B: "#fff" },
    castillo: { X: "#222", R: "#9a6b4a", B: "#ffc61a", S: "#111" },
};

const SONIDOS = {
    bloque: [
        [660, 0.04],
        [990, 0.06],
    ],
    pisar: [
        [400, 0.05],
        [200, 0.08],
    ],
    powerup: [
        [392, 0.06],
        [523, 0.06],
        [659, 0.06],
        [784, 0.12],
    ],
    bandera: [
        [523, 0.08],
        [659, 0.08],
        [784, 0.08],
        [1046, 0.2],
    ],
    castillo: [
        [523, 0.12],
        [659, 0.12],
        [784, 0.12],
        [1046, 0.12],
        [784, 0.12],
        [1046, 0.4],
    ],
};

const enemigos = new Map(); // campo → elemento del enemigo
const premiados = new Set(); // power-ups y banderas ya cobrados

let segundos = 0;
let reloj = null;
let posKonami = 0;
let enviando = false;

// ─── Utilidades ───

/** Anuncia un texto a los lectores de pantalla. */
function anunciar(texto) {
    document.querySelector(".juego-anuncio").textContent = texto;
}

/** Indica si el usuario prefiere menos movimiento. */
function menosMovimiento() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Coloca un elemento absoluto respecto al documento, sin salirse de la pantalla. */
function colocar(elemento, x, y) {
    elemento.style.left = Math.max(Math.min(x, window.innerWidth - 40) + window.scrollX, 4) + "px";
    elemento.style.top = Math.max(y + window.scrollY, 4) + "px";
}

// ─── Bloque «?» y enemigos ───

/** Golpea un bloque «?» sobre el extremo derecho del campo. */
function golpearBloque(campo) {
    const caja = campo.getBoundingClientRect();
    const bloque = document.createElement("span");

    bloque.className = "juego-bloque";
    bloque.textContent = "?";
    bloque.setAttribute("aria-hidden", "true");
    document.body.appendChild(bloque);
    colocar(bloque, caja.right - 30, caja.top - 34);
    sonar(SONIDOS.bloque);

    setTimeout(() => {
        bloque.classList.add("usado");
        bloque.textContent = "";
    }, 250);
    setTimeout(() => {
        bloque.remove();
    }, 1400);
}

/** Pone un enemigo junto al campo con error (uno por campo). */
function ponerEnemigo(campo) {
    const caja = campo.getBoundingClientRect();
    const enemigo = document.createElement("span");

    if (enemigos.has(campo)) {
        return;
    }

    enemigo.className = "juego-enemigo";
    enemigo.setAttribute("aria-hidden", "true");
    enemigo.appendChild(dibujarPixeles(PIXELES.enemigo, PALETAS.enemigo, 3));
    document.body.appendChild(enemigo);
    colocar(enemigo, caja.right + 6, caja.top + caja.height / 2 - 9);
    enemigos.set(campo, enemigo);
}

/** El campo ya es correcto: se pisa a su enemigo. */
function pisarEnemigo(campo) {
    const enemigo = enemigos.get(campo);

    if (enemigo === undefined) {
        return;
    }

    enemigos.delete(campo);
    enemigo.classList.add("pisado");
    sumarPuntos(PUNTOS_ENEMIGO);
    sonar(SONIDOS.pisar);
    setTimeout(() => {
        enemigo.remove();
    }, 500);
}

/** Quita todos los enemigos (Borrar). */
function quitarEnemigos() {
    enemigos.forEach((enemigo) => {
        enemigo.remove();
    });
    enemigos.clear();
}

// ─── Progreso: banderas y mapa ───

/** Un campo obligatorio está completo si tiene valor y no está en rojo. */
function campoCompleto(formulario, campo) {
    let lleno;

    if (campo.type === "radio") {
        lleno = formulario.querySelector('input[name="' + campo.name + '"]:checked') !== null;
    } else if (campo.type === "checkbox") {
        lleno = campo.checked;
    } else {
        lleno = campo.value.trim() !== "";
    }

    return lleno && campo.getAttribute("aria-invalid") !== "true";
}

/** Bloques del formulario con algún campo obligatorio: son los «niveles». */
function niveles(formulario) {
    return Array.from(formulario.querySelectorAll("fieldset fieldset")).filter((s) => s.querySelector("[required]") !== null);
}

/** Indica si todos los campos obligatorios de un bloque están completos. */
function nivelCompleto(formulario, nivel) {
    const campos = nivel.querySelectorAll("[required]");
    let i;

    for (i = 0; i < campos.length; i++) {
        if (!campoCompleto(formulario, campos[i])) {
            return false;
        }
    }

    return true;
}

/** Crea el mapa de niveles: una pista con un punto por bloque y el héroe. */
function crearMapa(formulario) {
    const mapa = document.createElement("div");
    const pista = document.createElement("div");
    const heroe = document.createElement("span");
    const lista = niveles(formulario);
    let i;
    let punto;

    mapa.className = "juego-mapa";
    mapa.setAttribute("aria-hidden", "true");
    pista.className = "juego-mapa-pista";
    heroe.className = "juego-mapa-heroe";
    heroe.appendChild(dibujarPixeles(PIXELES.estrella, PALETAS.estrella, 2));

    for (i = 0; i < lista.length; i++) {
        punto = document.createElement("span");
        punto.className = "juego-mapa-punto";
        punto.title = lista[i].querySelector("legend").textContent;
        pista.appendChild(punto);
    }

    pista.appendChild(heroe);
    mapa.append("MUNDO 1-1", pista);
    document.body.appendChild(mapa);
}

/** Repinta el mapa y entrega las banderas de los bloques recién completados. */
function actualizarProgreso(formulario) {
    const lista = niveles(formulario);
    const puntos = document.querySelectorAll(".juego-mapa-punto");
    let hechos = 0;
    let i;
    let completo;

    for (i = 0; i < lista.length; i++) {
        completo = nivelCompleto(formulario, lista[i]);
        puntos[i].classList.toggle("hecho", completo);

        if (completo) {
            hechos = hechos + 1;
            darBandera(lista[i]);
        }
    }

    document.querySelector(".juego-mapa-heroe").style.left = (hechos / lista.length) * 100 + "%";
}

/** Bandera de checkpoint: una vez por bloque. */
function darBandera(nivel) {
    const leyenda = nivel.querySelector("legend");
    const clave = "bandera:" + leyenda.textContent;

    if (premiados.has(clave)) {
        return;
    }

    premiados.add(clave);
    leyenda.prepend(dibujarPixeles(PIXELES.bandera, PALETAS.bandera, 3));
    leyenda.classList.add("juego-checkpoint");
    sumarPuntos(PUNTOS_BANDERA);
    sonar(SONIDOS.bandera);
    anunciar("Checkpoint: " + leyenda.textContent + " completado");
}

// ─── Power-ups en campos opcionales ───

/** Un campo opcional rellenado da un power-up (una vez). */
function comprobarPowerup(campo) {
    const clave = "powerup:" + campo.name;
    const relleno = campo.type === "checkbox" ? campo.checked : campo.value.trim().length >= 3;
    const caja = campo.getBoundingClientRect();
    const aviso = document.createElement("span");

    if (campo.required || campo.name === undefined || !relleno || premiados.has(clave)) {
        return;
    }

    premiados.add(clave);
    aviso.className = "juego-powerup";
    aviso.setAttribute("aria-hidden", "true");
    aviso.append(dibujarPixeles(PIXELES.estrella, PALETAS.estrella, 3), " POWER-UP +" + PUNTOS_POWERUP);
    document.body.appendChild(aviso);
    colocar(aviso, caja.left, caja.top - 40);
    sumarPuntos(PUNTOS_POWERUP);
    sonar(SONIDOS.powerup);
    setTimeout(() => {
        aviso.remove();
    }, 1500);
}

// ─── Reloj ───

function pintarReloj() {
    const minutos = String(Math.floor(segundos / 60)).padStart(2, "0");

    document.querySelector(".juego-reloj").textContent = "⏱ " + minutos + ":" + String(segundos % 60).padStart(2, "0");
}

/** Arranca el reloj la primera vez que se entra en un campo. */
function iniciarReloj() {
    if (reloj !== null) {
        return;
    }

    reloj = setInterval(() => {
        segundos = segundos + 1;
        pintarReloj();
    }, 1000);
}

function reiniciarReloj() {
    clearInterval(reloj);
    reloj = null;
    segundos = 0;
    pintarReloj();
}

// ─── Final: castillo ───

/** Muestra el castillo con fuegos artificiales y envía el formulario. */
function llegarAlCastillo(formulario) {
    const fondo = document.createElement("div");
    const bonus = Math.max(SEGUNDOS_BONUS - segundos, 0) * PUNTOS_POR_SEGUNDO;
    const texto = document.createElement("p");
    let i;
    let chispa;

    clearInterval(reloj);
    sumarPuntos(bonus);
    sonar(SONIDOS.castillo);

    fondo.className = "juego-fondo juego-final";
    fondo.setAttribute("role", "status");
    texto.className = "juego-titulo";
    texto.textContent = "¡NIVEL SUPERADO!";
    fondo.append(dibujarPixeles(PIXELES.castillo, PALETAS.castillo, 14), texto);
    fondo.lastChild.insertAdjacentHTML("afterend", '<p class="juego-subtitulo">Bonus de tiempo +' + bonus + "</p>");

    for (i = 0; i < 14; i++) {
        chispa = document.createElement("span");
        chispa.className = "juego-chispa";
        chispa.style.left = Math.random() * 100 + "%";
        chispa.style.top = Math.random() * 60 + "%";
        chispa.style.animationDelay = Math.random() * 1.5 + "s";
        fondo.appendChild(chispa);
    }

    document.body.appendChild(fondo);
    anunciar("¡Nivel superado! Enviando el formulario.");

    setTimeout(
        () => {
            localStorage.removeItem(CLAVE_GUARDADO);
            formulario.submit(); // submit() no vuelve a lanzar el evento
        },
        menosMovimiento() ? 800 : DURACION_FINAL,
    );
}

// ─── Código secreto ───

function comprobarKonami(tecla) {
    posKonami = tecla.toLowerCase() === KONAMI[posKonami] ? posKonami + 1 : 0;

    if (posKonami === KONAMI.length) {
        posKonami = 0;
        document.body.classList.add("juego-estrella");
        sumarPuntos(PUNTOS_KONAMI);
        sonar(SONIDOS.powerup);
        anunciar("Código secreto: modo estrella activado");
    }
}

// ─── Guardar partida ───

/** Guarda los valores del formulario, sin contraseñas. */
function guardar(formulario) {
    const datos = {};
    const campos = formulario.querySelectorAll("input, select, textarea");
    let i;

    for (i = 0; i < campos.length; i++) {
        if (campos[i].type === "password" || campos[i].type === "submit" || campos[i].type === "reset") {
            continue;
        }

        datos[campos[i].id] = campos[i].type === "checkbox" || campos[i].type === "radio" ? campos[i].checked : campos[i].value;
    }

    try {
        localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(datos));
    } catch (error) {
        // sin almacenamiento: el juego sigue igual
    }
}

/** Recupera los valores guardados, si los hay. */
function restaurar(formulario) {
    let datos;
    let id;
    let campo;

    try {
        datos = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
    } catch (error) {
        datos = null;
    }

    if (datos === null) {
        return;
    }

    for (id in datos) {
        campo = formulario.querySelector("#" + CSS.escape(id));

        if (campo === null) {
            continue;
        }

        if (typeof datos[id] === "boolean") {
            campo.checked = datos[id];
        } else {
            campo.value = datos[id];
        }
    }

    anunciar("Partida guardada recuperada");
}

// ─── Observar la validación y preparar ───

function vigilar(cambios, formulario) {
    let i;
    let campo;
    let valor;

    for (i = 0; i < cambios.length; i++) {
        campo = cambios[i].target;
        valor = campo.getAttribute("aria-invalid");

        if (valor === cambios[i].oldValue) {
            continue;
        }

        if (valor === "false") {
            golpearBloque(campo);
            pisarEnemigo(campo);
        } else if (valor === "true") {
            ponerEnemigo(campo);
        }
    }

    actualizarProgreso(formulario);
}

function iniciar() {
    const formulario = document.querySelector("#form-inscripcion");
    const tiempo = document.createElement("div");
    const anuncio = document.createElement("p");
    const observador = new MutationObserver((cambios) => {
        vigilar(cambios, formulario);
    });

    tiempo.className = "juego-reloj";
    document.querySelector(".juego-puntos").after(tiempo);
    anuncio.className = "juego-anuncio";
    anuncio.setAttribute("aria-live", "polite");
    document.body.appendChild(anuncio);

    restaurar(formulario);
    crearMapa(formulario);
    pintarReloj();
    actualizarProgreso(formulario);

    observador.observe(formulario, { subtree: true, attributes: true, attributeFilter: ["aria-invalid"], attributeOldValue: true });

    formulario.addEventListener("focusin", () => {
        iniciarReloj();
    });

    formulario.addEventListener("focusout", (evento) => {
        comprobarPowerup(evento.target);
    });

    formulario.addEventListener("change", (evento) => {
        comprobarPowerup(evento.target);
        actualizarProgreso(formulario);
        guardar(formulario);
    });

    formulario.addEventListener("input", () => {
        guardar(formulario);
    });

    // inscripcion.js se carga antes: si hay errores, ya ha frenado el envío
    formulario.addEventListener("submit", (evento) => {
        if (evento.defaultPrevented || enviando) {
            return;
        }

        evento.preventDefault();
        enviando = true;
        llegarAlCastillo(formulario);
    });

    formulario.addEventListener("reset", () => {
        quitarEnemigos();
        reiniciarReloj();
        premiados.clear();
        document.body.classList.remove("juego-estrella");
        localStorage.removeItem(CLAVE_GUARDADO);
        formulario.querySelectorAll(".juego-checkpoint svg").forEach((bandera) => {
            bandera.remove();
        });
        setTimeout(() => {
            actualizarProgreso(formulario); // tras vaciarse los campos
        }, 0);
    });

    document.addEventListener("keydown", (evento) => {
        comprobarKonami(evento.key);
    });
}

iniciar();
