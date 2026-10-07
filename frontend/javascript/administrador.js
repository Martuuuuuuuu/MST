const opcionesMenu = document.querySelectorAll(".opcion-menu");
const secciones = document.querySelectorAll(".seccion");
const menuLateral = document.querySelector("#menu-lateral");
const botonMenu = document.querySelector("#boton-menu-movil");
const fondoMenu = document.querySelector("#fondo-menu");

opcionesMenu.forEach((opcion) => {
	opcion.addEventListener("click", () => {
		const nombreSeccion = opcion.dataset.seccion;
		const seccionSeleccionada = document.getElementById(nombreSeccion);

		if (!seccionSeleccionada) {
			return;
		}

		opcionesMenu.forEach((elemento) => {
			elemento.classList.remove("seleccionada");
			elemento.removeAttribute("aria-current");
		});
		opcion.classList.add("seleccionada");
		opcion.setAttribute("aria-current", "page");

		secciones.forEach((seccion) => {
			const visible = seccion === seccionSeleccionada;
			seccion.classList.toggle("visible", visible);
			seccion.hidden = !visible;
		});

		cerrarMenu();
	});
});