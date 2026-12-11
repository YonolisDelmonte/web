const root = new URL("../../", import.meta.url);

async function includeHTML(selector, path) {
    const response = await fetch(new URL(path, root));

    if (!response.ok) {
        throw new Error(`Error cargando ${path}: ${response.status}`);
    }

    const html = await response.text();
    document.querySelector(selector).innerHTML = html.replaceAll("{{root}}", root.href);
}

await Promise.all([includeHTML("#header", "layouts/header.html"), includeHTML("#menu", "layouts/menu.html"), includeHTML("#footer", "layouts/footer.html")]);
