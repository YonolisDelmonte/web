function generarUsuario({ nombre, apellido }) {
    const nombreLimpio = nombre.trim();
    const apellidoLimpio = apellido.trim();

    const inicialNombre = nombre.charAt(0);
    const inicialApellido = apellido.charAt(0);

    const iniciales = `${inicialNombre}.${inicialApellido}.`.toLocaleUpperCase();

    const apellidoJunto = apellidoLimpio.replaceAll(" ", "");

    const usuario = `${inicialNombre}${inicialApellido}`.toLocaleLowerCase();

    const longitudNombre = usuario.length;

    return { iniciales, usuario, longitudNombre };
}

export function iniciar() {
    const formUsuario = document.querySelector("#formUsuario");
    const salidaUsuario = formUsuario.querySelector("output");

    let message = "";

    formUsuario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const datos = new FormData(formUsuario);

        const nombre = datos.get("usuarioNombre");
        const apellido = datos.get("usuarioApellido");

        const resultado = generarUsuario({ nombre, apellido });

        message = `iniciales: ${resultado.iniciales}`;
        message += ` | `;
        message += `usuario: ${resultado.usuario}`;
        message += ` `;
        message += `(longitud: ${resultado.longitudNombre})`;

        salidaUsuario.value = message;
    });
}
