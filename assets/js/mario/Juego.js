import { CONFIG } from "./config.js";
import { Mario } from "./Mario.js";
import { Moneda } from "./Moneda.js";

// ===================================
// CLASE JUEGO
// Es el "director": guarda el estado (qué personajes y monedas hay)
// y coordina a Mario y Moneda. Antes eran variables globales sueltas.
// Ahora también controla el reto: tiempo, vidas, Victory y Game Over.
// Depende de: CONFIG, Mario, Moneda
// ===================================

export class Juego {
    constructor(escenario) {
        this.escenario = escenario;

        this.marios = []; // todos los personajes
        this.marioActivo = null; // el que recibe las órdenes
        this.contadorMario = 0; // para elegir el siguiente nombre y sprite

        this.monedas = []; // monedas que hay ahora en el escenario
        this.totalMonedas = 0; // monedas recogidas entre todos

        // Estado del reto
        this.vidas = CONFIG.VIDAS;
        this.tiempo = CONFIG.TIEMPO_RETO;
        this.monedasReto = 0; // monedas recogidas en el ciclo actual
        this.temporizador = null; // id del setInterval
        this.timeoutMonedas = null; // id del setTimeout de la tanda nueva
        this.terminado = false;

        // Elementos del HTML
        this.marcador = document.querySelector("#contadorMonedas");
        this.hudTiempo = document.querySelector("#contadorTiempo");
        this.hudReto = document.querySelector("#contadorReto");
        this.hudVidas = document.querySelector("#contadorVidas");
        this.info = document.querySelector("#info");

        this.crearPantallaFinal();
        this.actualizarHud();
    }

    // ===================================
    // ARRANQUE
    // ===================================

    iniciar() {
        this.generarMonedas();
        this.bucle();
    }

    // ===================================
    // PERSONAJES
    // ===================================

    crearMario() {
        if (this.terminado) return null;

        // Siguiente personaje de la lista (vuelve al principio al acabar)
        const indice = this.contadorMario % CONFIG.NOMBRES.length;
        const nombre = CONFIG.NOMBRES[indice];
        const sprite = CONFIG.SPRITES[indice];

        const nuevoMario = new Mario(nombre, sprite, this.escenario);

        this.registrar(nuevoMario);
        this.contadorMario++;

        nuevoMario.mostrarMensaje(`${nombre} ha sido creado.`);

        // El reto empieza al crear el primer Mario
        if (!this.temporizador) {
            this.iniciarReto();
        }

        return nuevoMario;
    }

    /**
     * Guarda el personaje en la lista y lo convierte en el activo
     */
    registrar(mario) {
        this.marios.push(mario);
        this.marioActivo = mario;
    }

    cambiarMarioActivo() {
        if (this.terminado || this.marios.length === 0) return;

        const indice = (this.marios.indexOf(this.marioActivo) + 1) % this.marios.length;

        this.marioActivo = this.marios[indice];
        this.marioActivo.mostrarMensaje(`${this.marioActivo.nombre} es ahora el personaje activo.`);
    }

    duplicarActivo() {
        if (!this.marioActivo) return;

        this.registrar(this.marioActivo.duplicar());
    }

    // ===================================
    // RETO: TIEMPO, VIDAS, VICTORY Y GAME OVER
    // ===================================

    iniciarReto() {
        this.temporizador = setInterval(() => this.pasarSegundo(), 1000);
    }

    pasarSegundo() {
        this.tiempo--;
        this.actualizarHud();

        if (this.tiempo <= 0) {
            this.perderVida();
        }
    }

    perderVida() {
        this.vidas--;

        if (this.vidas <= 0) {
            this.actualizarHud();
            this.finalizar(false);
            return;
        }

        // Nuevo ciclo: tiempo a 30 y monedas del reto a 0
        this.tiempo = CONFIG.TIEMPO_RETO;
        this.monedasReto = 0;
        this.actualizarHud();

        this.info.textContent = `¡Se acabó el tiempo! Pierdes una vida. Te quedan ${this.vidas}.`;
    }

    finalizar(victoria) {
        this.terminado = true;

        clearInterval(this.temporizador);
        this.temporizador = null;
        this.marioActivo = null; // los controles de movimiento dejan de hacer nada

        this.pantallaFinal.querySelector("h2").textContent = victoria ? "Victory" : "Game Over";
        this.pantallaFinal.className = "final " + (victoria ? "victory" : "gameover");
        this.pantallaFinal.hidden = false;

        this.info.textContent = victoria ? `¡Reto superado! Has conseguido ${CONFIG.MONEDAS_RETO} monedas a tiempo.` : "Te has quedado sin vidas.";
    }

    reiniciarPartida() {
        // Quitar personajes y monedas del escenario
        this.marios.forEach((m) => m.elemento.remove());
        this.monedas.forEach((m) => m.elemento.remove());
        clearTimeout(this.timeoutMonedas);
        clearInterval(this.temporizador);

        this.marios = [];
        this.marioActivo = null;
        this.contadorMario = 0;
        this.monedas = [];
        this.totalMonedas = 0;
        this.marcador.textContent = 0;

        this.vidas = CONFIG.VIDAS;
        this.tiempo = CONFIG.TIEMPO_RETO;
        this.monedasReto = 0;
        this.temporizador = null;
        this.terminado = false;

        this.pantallaFinal.hidden = true;
        this.actualizarHud();
        this.generarMonedas();

        this.info.textContent = "¡Pulsa Crear nuevo Mario para comenzar!";
    }

    actualizarHud() {
        this.hudTiempo.textContent = this.tiempo;
        this.hudReto.textContent = `${this.monedasReto}/${CONFIG.MONEDAS_RETO}`;
        this.hudVidas.textContent = "❤️".repeat(this.vidas) || "💀";
    }

    /**
     * Cartel que tapa el escenario al terminar (Victory o Game Over).
     * Se crea una sola vez y se muestra u oculta con "hidden".
     */
    crearPantallaFinal() {
        this.pantallaFinal = document.createElement("div");
        this.pantallaFinal.hidden = true;
        this.pantallaFinal.innerHTML = `
            <h2></h2>
            <button type="button" class="btn">Jugar de nuevo</button>
        `;

        this.pantallaFinal.querySelector("button").addEventListener("click", () => this.reiniciarPartida());

        this.escenario.appendChild(this.pantallaFinal);
    }

    // ===================================
    // MONEDAS
    // ===================================

    generarMonedas(cantidad = CONFIG.CANTIDAD_MONEDAS) {
        for (let i = 0; i < cantidad; i++) {
            this.monedas.push(new Moneda(this.escenario));
        }
    }

    recogerMoneda(mario, moneda) {
        mario.cogerMoneda(moneda);

        this.monedas = this.monedas.filter((m) => m !== moneda);

        this.totalMonedas++;
        this.marcador.textContent = this.totalMonedas;

        this.monedasReto++;
        this.actualizarHud();

        let mensaje = `${mario.nombre} coge una moneda (lleva ${mario.monedas}).`;

        // Si era la última, programamos una tanda nueva
        if (this.monedas.length === 0) {
            mensaje += " ¡Era la última! Aparecen monedas nuevas.";
            this.timeoutMonedas = setTimeout(() => this.generarMonedas(), 800);
        }

        mario.mostrarMensaje(mensaje);

        // ¿Reto cumplido?
        if (this.monedasReto >= CONFIG.MONEDAS_RETO) {
            this.finalizar(true);
        }
    }

    // ===================================
    // COLISIONES
    // ===================================

    comprobarColisiones() {
        if (this.terminado) return;

        // [...] copia el array: recogerMoneda() lo modifica mientras lo recorremos
        for (const moneda of [...this.monedas]) {
            if (this.terminado) return;
            if (moneda.recogida) continue;

            const rectMoneda = moneda.elemento.getBoundingClientRect();
            const mario = this.marios.find((m) => m.toca(rectMoneda));

            if (mario) {
                this.recogerMoneda(mario, moneda);
            }
        }
    }

    /**
     * Bucle del juego: se repite en cada fotograma.
     * Hace falta porque Mario se mueve con una transición CSS y salta
     * con una animación: su posición real cambia sin que el código lo note.
     */
    bucle() {
        this.comprobarColisiones();
        requestAnimationFrame(() => this.bucle());
    }
}
