// Funcionalidad de navegación entre secciones
const autenticarPanel = async () => {
	try {
		const response = await fetch("../../backend/sesion.php", {
			credentials: "same-origin",
			headers: { Accept: "application/json" }
		});
		if (!response.ok) {
			throw new Error(`La consulta de sesión respondió con estado ${response.status}.`);
		}

		const session = await response.json();
		if (!session.autenticado) {
			window.location.replace("inicio.html");
			return;
		}

		document.body.classList.remove("panel-pendiente");
	} catch (error) {
		console.error("No se pudo validar la sesión para mostrar el panel.", error);
		window.location.replace("inicio.html");
	}
};

autenticarPanel();

window.addEventListener("pagehide", () => {
	document.body.classList.add("panel-pendiente");
});

window.addEventListener("pageshow", (event) => {
	if (event.persisted) {
		autenticarPanel();
	}
});

const opcionesMenu = document.querySelectorAll(".opcion-menu[data-seccion]");
const secciones = document.querySelectorAll(".seccion");
const alternarMenuLateral = document.querySelector(".alternar-menu-lateral");
const cerrarMenuLateral = document.querySelector(".cerrar-menu-lateral");
const fondoMenuLateral = document.querySelector(".fondo-menu-lateral");
const vistaMovil = window.matchMedia("(max-width: 700px)");

const establecerMenuLateral = (abierto) => {
	document.body.classList.toggle("menu-lateral-abierto", abierto);
	alternarMenuLateral?.setAttribute("aria-expanded", String(abierto));
	alternarMenuLateral?.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
};

alternarMenuLateral?.addEventListener("click", () => {
	establecerMenuLateral(!document.body.classList.contains("menu-lateral-abierto"));
});

cerrarMenuLateral?.addEventListener("click", () => establecerMenuLateral(false));
fondoMenuLateral?.addEventListener("click", () => establecerMenuLateral(false));
vistaMovil.addEventListener("change", (event) => {
	if (!event.matches) {
		establecerMenuLateral(false);
	}
});

document.addEventListener("keydown", (event) => {
	if (event.key === "Escape") {
		establecerMenuLateral(false);
	}
});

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
	opcion.addEventListener("click", () => {
		mostrarSeccion(opcion.dataset.seccion);
	});
});

document.querySelectorAll("[data-ir]").forEach((enlace) => {
	enlace.addEventListener("click", () => mostrarSeccion(enlace.dataset.ir));
});

// Filtro de productos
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

// Formulario de edición de productos
const listaProductosAdmin = document.querySelector("#lista-productos-admin");
const dialogoEditarProducto = document.querySelector("#dialogo-editar-producto");
const formularioEdicionProducto = document.querySelector("#form-editar-producto");
const estadoEdicionProducto = document.querySelector("#estado-edicion-producto");
const claveCatalogoAdmin = "mst-catalogo-admin";
const nombresCategoriaAdmin = {
    ropa: "Indumentaria",
    cuadernos: "Útiles escolares",
    utiles: "Útiles escolares"
};
const nombresDisponibilidadAdmin = {
    consulta: "A consultar",
    disponible: "Disponible",
    agotado: "Agotado"
};
let filaProductoEnEdicion = null;
let cambiosCatalogoAdmin = [];

const actualizarFilaProducto = (fila) => {
    fila.dataset.nombre = fila.dataset.nombre.trim();
    fila.querySelector(".producto-tabla h2").textContent = fila.dataset.nombre;
    fila.querySelector(".producto-tipo").textContent = nombresCategoriaAdmin[fila.dataset.categoria];
    fila.querySelector(".precio-tabla").textContent = `$ ${Number(fila.dataset.precio).toLocaleString("es-AR")}`;
    fila.querySelector(".stock-tabla").textContent = fila.dataset.stock === "" ? "—" : `${fila.dataset.stock} u.`;

    const disponibilidad = fila.querySelector(".disponibilidad-tabla");
    disponibilidad.textContent = nombresDisponibilidadAdmin[fila.dataset.disponibilidad];
    disponibilidad.dataset.estado = fila.dataset.disponibilidad;

};

if (listaProductosAdmin && dialogoEditarProducto && formularioEdicionProducto) {
    const camposEdicionProducto = formularioEdicionProducto.elements;
    const mostrarErrorEdicion = (mensaje) => {
        estadoEdicionProducto.textContent = mensaje;
        estadoEdicionProducto.hidden = false;
    };
    const ocultarErrorEdicion = () => {
        estadoEdicionProducto.textContent = "";
        estadoEdicionProducto.hidden = true;
    };

    try {
        const catalogoGuardado = localStorage.getItem(claveCatalogoAdmin);
        if (catalogoGuardado !== null) {
            const productosGuardados = JSON.parse(catalogoGuardado);
            const datosInvalidos = !Array.isArray(productosGuardados) || productosGuardados.some((producto) => (
                !producto ||
                typeof producto.id !== "string" ||
                typeof producto.nombre !== "string" ||
                !Object.hasOwn(nombresCategoriaAdmin, producto.categoria) ||
                !Number.isSafeInteger(producto.precio) ||
                producto.precio < 0 ||
                (producto.stock !== null && (!Number.isSafeInteger(producto.stock) || producto.stock < 0)) ||
                !Object.hasOwn(nombresDisponibilidadAdmin, producto.disponibilidad)
            ));
            if (datosInvalidos) throw new Error("Los datos guardados del catálogo no tienen un formato válido.");

            cambiosCatalogoAdmin = productosGuardados.map((producto) => ({
                id: producto.id,
                nombre: producto.nombre,
                categoria: producto.categoria,
                precio: producto.precio,
                stock: producto.stock,
                disponibilidad: producto.disponibilidad
            }));
            productosGuardados.forEach((productoGuardado) => {
                const fila = [...listaProductosAdmin.querySelectorAll("[data-producto]")].find((producto) => producto.dataset.id === productoGuardado.id);
                if (!fila) return;

                fila.dataset.nombre = productoGuardado.nombre;
                fila.dataset.categoria = productoGuardado.categoria;
                fila.dataset.precio = String(productoGuardado.precio);
                fila.dataset.stock = productoGuardado.stock === null ? "" : String(productoGuardado.stock);
                fila.dataset.disponibilidad = productoGuardado.disponibilidad;
                actualizarFilaProducto(fila);
            });
        }
    } catch (error) {
        console.error("No se pudo cargar el catálogo guardado del administrador.", error);
        mostrarErrorEdicion("No se pudieron cargar los cambios guardados de este catálogo.");
    }

    [...listaProductosAdmin.querySelectorAll("[data-producto]")].forEach(actualizarFilaProducto);

    listaProductosAdmin.addEventListener("click", (event) => {
        const botonEditar = event.target.closest("[data-editar-producto]");
        if (!botonEditar) return;

        filaProductoEnEdicion = botonEditar.closest("[data-producto]");
        if (!filaProductoEnEdicion) return;

        camposEdicionProducto.namedItem("nombre").value = filaProductoEnEdicion.dataset.nombre;
        camposEdicionProducto.namedItem("precio").value = filaProductoEnEdicion.dataset.precio;
        camposEdicionProducto.namedItem("stock").value = filaProductoEnEdicion.dataset.stock;
        camposEdicionProducto.namedItem("categoria").value = filaProductoEnEdicion.dataset.categoria;
        camposEdicionProducto.namedItem("disponibilidad").value = filaProductoEnEdicion.dataset.disponibilidad;
        ocultarErrorEdicion();
        dialogoEditarProducto.showModal();
    });

    formularioEdicionProducto.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!filaProductoEnEdicion) return;

        const nombre = camposEdicionProducto.namedItem("nombre").value.trim();
        const precio = Number(camposEdicionProducto.namedItem("precio").value);
        const stockIngresado = camposEdicionProducto.namedItem("stock").value;
        const stock = stockIngresado === "" ? null : Number(stockIngresado);
        const categoria = camposEdicionProducto.namedItem("categoria").value;
        const disponibilidad = camposEdicionProducto.namedItem("disponibilidad").value;
        if (
            !nombre ||
            !Number.isSafeInteger(precio) ||
            precio < 0 ||
            (stock !== null && (!Number.isSafeInteger(stock) || stock < 0)) ||
            !Object.hasOwn(nombresCategoriaAdmin, categoria) ||
            !Object.hasOwn(nombresDisponibilidadAdmin, disponibilidad)
        ) {
            mostrarErrorEdicion("Revisá el nombre, el precio, el stock, la categoría y la disponibilidad.");
            return;
        }

        const productoActualizado = {
            id: filaProductoEnEdicion.dataset.id,
            nombre,
            categoria,
            precio,
            stock,
            disponibilidad
        };
        const catalogoActualizado = [
            ...cambiosCatalogoAdmin.filter((producto) => producto.id !== productoActualizado.id),
            productoActualizado
        ];

        try {
            localStorage.setItem(claveCatalogoAdmin, JSON.stringify(catalogoActualizado));
        } catch (error) {
            console.error("No se pudieron guardar los cambios del producto.", error);
            mostrarErrorEdicion("No se pudieron guardar los cambios en este navegador.");
            return;
        }

        cambiosCatalogoAdmin = catalogoActualizado;
        filaProductoEnEdicion.dataset.nombre = nombre;
        filaProductoEnEdicion.dataset.categoria = categoria;
        filaProductoEnEdicion.dataset.precio = String(precio);
        filaProductoEnEdicion.dataset.stock = stock === null ? "" : String(stock);
        filaProductoEnEdicion.dataset.disponibilidad = disponibilidad;
        actualizarFilaProducto(filaProductoEnEdicion);
        filaProductoEnEdicion = null;
        dialogoEditarProducto.close();
        buscadorProductos?.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const cerrarEdicionProducto = () => {
        filaProductoEnEdicion = null;
        ocultarErrorEdicion();
    };
    document.querySelector("#cerrar-edicion-producto")?.addEventListener("click", () => dialogoEditarProducto.close());
    document.querySelector("#cancelar-edicion-producto")?.addEventListener("click", () => dialogoEditarProducto.close());
    dialogoEditarProducto.addEventListener("click", (event) => {
        if (event.target === dialogoEditarProducto) dialogoEditarProducto.close();
    });
    dialogoEditarProducto.addEventListener("close", cerrarEdicionProducto);
}

// Formulario de creación de productos
const formularioProducto = document.querySelector("#form-producto");
const dialogoNuevoProducto = document.querySelector("#dialogo-nuevo-producto");

if (formularioProducto && dialogoNuevoProducto) {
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
        dialogoNuevoProducto.showModal();
    });

    const cerrarFormulario = () => dialogoNuevoProducto.close();

    dialogoNuevoProducto.addEventListener("close", () => {
        formularioProducto.reset();
        actualizarCampos();
    });

    botonCerrar.addEventListener("click", cerrarFormulario);
    botonCancelar.addEventListener("click", cerrarFormulario);
    dialogoNuevoProducto.addEventListener("click", (event) => {
        if (event.target === dialogoNuevoProducto) cerrarFormulario();
    });
    tipoProducto.addEventListener("change", actualizarCampos);

    actualizarCampos();
}
