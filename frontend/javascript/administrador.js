const opcionesMenu = document.querySelectorAll(".opcion-menu[data-seccion]");
const secciones = document.querySelectorAll(".seccion");

function mostrarSeccion(nombreSeccion) {
	const seccionSeleccionada = document.getElementById(nombreSeccion);
	if (!seccionSeleccionada) return;

	opcionesMenu.forEach((opcion) => {
		const seleccionada = opcion.dataset.seccion === nombreSeccion;
		opcion.classList.toggle("seleccionada", seleccionada);
		if (seleccionada) opcion.setAttribute("aria-current", "page");
		else opcion.removeAttribute("aria-current");
	});

	secciones.forEach((seccion) => {
		const visible = seccion === seccionSeleccionada;
		seccion.classList.toggle("visible", visible);
		seccion.hidden = !visible;
	});
}

opcionesMenu.forEach((opcion) => {
	opcion.addEventListener("click", () => mostrarSeccion(opcion.dataset.seccion));
});

document.querySelectorAll("[data-ir]").forEach((enlace) => {
	enlace.addEventListener("click", () => mostrarSeccion(enlace.dataset.ir));
});

const formularioProducto = document.querySelector("#form-producto");

if (formularioProducto) {
    const botonAbrir = document.querySelector("#abrir-form-producto");
    const botonCerrar = document.querySelector("#cerrar-form-producto");
    const botonCancelar = document.querySelector("#cancelar-form-producto");
    const tipoProducto = document.querySelector("#tipo-producto");
    const camposRopa = document.querySelector("#campos-ropa");
    const camposUtiles = document.querySelector("#campos-utiles");

    const actualizarCampos = () => {
        const esRopa = tipoProducto.value === "ropa";

        camposRopa.hidden = !esRopa;
        camposUtiles.hidden = esRopa;

        camposRopa.querySelectorAll("input").forEach(campo => {
            campo.required = esRopa;
        });

        camposUtiles.querySelectorAll("input").forEach(campo => {
            campo.required = !esRopa;
        });
    };

    botonAbrir.addEventListener("click", () => {
        formularioProducto.hidden = false;
        formularioProducto.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const cerrarFormulario = () => {
        formularioProducto.hidden = true;
        formularioProducto.reset();
        actualizarCampos();
    };

    botonCerrar.addEventListener("click", cerrarFormulario);
    botonCancelar.addEventListener("click", cerrarFormulario);
    tipoProducto.addEventListener("change", actualizarCampos);

    actualizarCampos();
}