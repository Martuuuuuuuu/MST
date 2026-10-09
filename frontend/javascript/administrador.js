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