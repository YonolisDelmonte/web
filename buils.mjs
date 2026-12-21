#!/usr/bin/env node
/**
 * build.mjs · Resuelve los includes en la compilación (sin dependencias, Node 18+)
 *
 * Qué hace:
 *  1. Copia el sitio a /dist
 *  2. En cada .html rellena los elementos vacíos #header, #menu y #footer con sus parciales
 *  3. Sustituye {{root}} por la ruta relativa a la raíz según la profundidad de la página
 *  4. Elimina el <script> de includes.html.js, que ya no hace falta
 *
 * Uso:  node build.mjs
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

/* ---------- CONFIGURACIÓN ---------- */
const ORIGEN = "."; // raíz del sitio
const DESTINO = "dist"; // carpeta de salida

// id del elemento vacío → archivo parcial que se incrusta dentro
// (los mismos que carga assets/js/includes.html.js)
const PARCIALES = {
    header: "layouts/header.html",
    menu: "layouts/menu.html",
    footer: "layouts/footer.html",
};

// Script de includes que se elimina de las páginas compiladas
const SCRIPT_INCLUDES = /<script\b[^>]*includes\.html\.js[^>]*>\s*<\/script>[ \t]*\r?\n?/gi;

// Rutas que no se publican
const EXCLUIR = [DESTINO, "node_modules", ".git", ".github", "build.mjs", "package.json", "package-lock.json", ...Object.values(PARCIALES)];
/* --------------------------------------------------------------------- */

const alPosix = (ruta) => ruta.split(sep).join("/");

function* archivos(dir) {
    for (const entrada of readdirSync(dir, { withFileTypes: true })) {
        const ruta = join(dir, entrada.name);
        const rel = alPosix(relative(ORIGEN, ruta));
        if (EXCLUIR.some((x) => rel === x || rel.startsWith(x + "/"))) continue;
        if (entrada.isDirectory()) yield* archivos(ruta);
        else yield rel;
    }
}

// Carga los parciales una sola vez
const parciales = {};
for (const [id, ruta] of Object.entries(PARCIALES)) {
    try {
        parciales[id] = readFileSync(join(ORIGEN, ruta), "utf8").trim();
    } catch {
        console.warn(`⚠ No se encuentra el parcial "${ruta}" (#${id}): se omite`);
    }
}

function compilar(html, rel) {
    const profundidad = rel.split("/").length - 1;
    const root = "../".repeat(profundidad); // "" en la raíz, "../" en un nivel, etc.

    // <header id="header"></header> → con el contenido del parcial
    for (const [id, contenido] of Object.entries(parciales)) {
        const vacio = new RegExp(`(<([a-z][a-z0-9]*)\\b[^>]*\\bid=["']${id}["'][^>]*>)\\s*(</\\2>)`, "i");
        html = html.replace(vacio, (_, apertura, _tag, cierre) => `${apertura}\n${contenido}\n${cierre}`);
    }

    return html.replace(/\{\{\s*root\s*\}\}/g, root).replace(SCRIPT_INCLUDES, "");
}

rmSync(DESTINO, { recursive: true, force: true });

let paginas = 0;
let otros = 0;
for (const rel of archivos(ORIGEN)) {
    const salida = join(DESTINO, rel);
    mkdirSync(dirname(salida), { recursive: true });

    if (rel.endsWith(".html")) {
        writeFileSync(salida, compilar(readFileSync(join(ORIGEN, rel), "utf8"), rel));
        paginas++;
    } else {
        copyFileSync(join(ORIGEN, rel), salida);
        otros++;
    }
}

console.log(`✔ ${paginas} páginas compiladas y ${otros} archivos copiados en ${DESTINO}/`);
