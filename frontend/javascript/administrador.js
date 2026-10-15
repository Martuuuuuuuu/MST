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

const buscadorProductos = document.querySelector("#buscar-productos");
const botonFiltrosProductos = document.querySelector("#boton-filtros-productos");
const opcionesFiltrosProductos = document.querySelector("#opciones-filtros-productos");
const etiquetaFiltroProductos = botonFiltrosProductos?.querySelector(".etiqueta-filtro-producto");
let categoriaFiltroProductos = "todas";

if (buscadorProductos && botonFiltrosProductos && etiquetaFiltroProductos && opcionesFiltrosProductos) {
    const filtrarProductos = () => {
        const busqueda = buscadorProductos.value.trim().toLocaleLowerCase("es");
        let productosVisibles = 0;

        document.querySelectorAll("[data-producto]").forEach((producto) => {
            const textoProducto = `${producto.dataset.nombre || ""} ${producto.textContent}`.toLocaleLowerCase("es");
            const coincideBusqueda = textoProducto.includes(busqueda);
            const coincideCategoria = categoriaFiltroProductos === "todas" || producto.dataset.categoria === categoriaFiltroProductos;
            producto.hidden = !(coincideBusqueda && coincideCategoria);
            if (!producto.hidden) productosVisibles += 1;
        });

        const avisoSinResultados = document.querySelector("#sin-resultados-productos");
        if (avisoSinResultados) avisoSinResultados.hidden = productosVisibles > 0;
    };

    filtrarProductos();

    buscadorProductos.addEventListener("input", filtrarProductos);
    botonFiltrosProductos.addEventListener("click", () => {
        const abrir = opcionesFiltrosProductos.hidden;
        opcionesFiltrosProductos.hidden = !abrir;
        botonFiltrosProductos.setAttribute("aria-expanded", String(abrir));
    });

    opcionesFiltrosProductos.querySelectorAll("[data-categoria-filtro]").forEach((opcion) => {
        opcion.addEventListener("click", () => {
            categoriaFiltroProductos = opcion.dataset.categoriaFiltro;
            etiquetaFiltroProductos.textContent = opcion.textContent.trim();
            opcionesFiltrosProductos.querySelectorAll("[data-categoria-filtro]").forEach((otraOpcion) => {
                const seleccionada = otraOpcion === opcion;
                otraOpcion.classList.toggle("seleccionada", seleccionada);
                otraOpcion.setAttribute("aria-pressed", String(seleccionada));
            });
            opcionesFiltrosProductos.hidden = true;
            botonFiltrosProductos.setAttribute("aria-expanded", "false");
            filtrarProductos();
        });
    });
}

const formularioProducto = document.querySelector("#form-producto");

if (formularioProducto) {
    const botonAbrir = document.querySelector("#abrir-form-producto");
    const botonCerrar = document.querySelector("#cerrar-form-producto");
    const botonCancelar = document.querySelector("#cancelar-form-producto");
    const tipoProducto = document.querySelector("#tipo-producto");
    const camposRopa = document.querySelector("#campos-ropa");
    const camposUtiles = document.querySelector("#campos-utiles");

    const actualizarCampos = () => {
        const tipoSeleccionado = tipoProducto.value;
        const esRopa = tipoSeleccionado === "ropa";
        const sonUtiles = tipoSeleccionado === "utiles";

        camposRopa.hidden = !esRopa;
        camposUtiles.hidden = !sonUtiles;

        camposRopa.querySelectorAll("input").forEach(campo => {
            campo.required = esRopa;
        });

        camposUtiles.querySelectorAll("input").forEach(campo => {
            campo.required = sonUtiles;
        });
    };

    botonAbrir.addEventListener("click", () => {
        actualizarCampos();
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
