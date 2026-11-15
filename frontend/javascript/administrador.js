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
		if (!session.autenticado || session.tipo !== "administrador") {
			window.location.replace("inicio.html");
			return;
		}

		const administrador = session.administrador || {};
		const nombreAdministrador = [administrador.nombre, administrador.apellido]
			.filter((parte) => typeof parte === "string" && parte.trim())
			.map((parte) => parte.trim())
			.join(" ");
		document.querySelector("#nombre-administrador").textContent = nombreAdministrador || administrador.email || "Administrador";
		document.querySelector("#email-administrador").textContent = administrador.email || "Panel de gestión";
		document.querySelector(".administrador .avatar").textContent = (nombreAdministrador || "A").charAt(0).toLocaleUpperCase("es");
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
const botonMenuProductos = document.querySelector('.opcion-menu[data-seccion="productos"]');
const subseccionesMenuProductos = document.querySelector("#subsecciones-productos");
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

	const mostrarSubseccionesProductos = nombreSeccion === "productos";
	if (subseccionesMenuProductos) subseccionesMenuProductos.hidden = !mostrarSubseccionesProductos;
	botonMenuProductos?.setAttribute("aria-expanded", String(mostrarSubseccionesProductos));
}

opcionesMenu.forEach((opcion) => {
	opcion.addEventListener("click", () => {
		mostrarSeccion(opcion.dataset.seccion);
		if (opcion.dataset.seccion === "productos") {
			if (buscadorProductos) buscadorProductos.value = "";
			seleccionarCategoriaProductos("todas");
		}
	});
});

document.querySelectorAll("[data-ir]").forEach((enlace) => {
	enlace.addEventListener("click", () => mostrarSeccion(enlace.dataset.ir));
});

// Gestión de usuarios (estado de habilitación de la cuenta, sin presencia en línea).
const listaUsuariosAdmin = document.querySelector("#lista-usuarios-admin");
const buscarUsuarios = document.querySelector("#buscar-usuarios");
const estadoUsuarios = document.querySelector("#estado-usuarios");
const opcionesFiltrosUsuarios = document.querySelector("#opciones-filtros-usuarios");
const botonFiltrosUsuarios = document.querySelector("#boton-filtros-usuarios");
const etiquetaFiltroUsuarios = document.querySelector("#etiqueta-filtro-usuarios");
const botonActualizarUsuarios = document.querySelector("#actualizar-usuarios");
let usuariosAdmin = [];
let estadoFiltroUsuarios = "todos";
let usuariosCargados = false;

const normalizarTextoUsuario = (valor) => String(valor ?? "")
	.normalize("NFD")
	.replace(/[\u0300-\u036f]/g, "")
	.toLocaleLowerCase("es")
	.trim();

const renderizarUsuariosAdmin = () => {
	if (!listaUsuariosAdmin) return;
	listaUsuariosAdmin.replaceChildren();
	const busqueda = normalizarTextoUsuario(buscarUsuarios?.value);
	let visibles = 0;

	usuariosAdmin.forEach((usuario) => {
		const cuentaActiva = Number(usuario.activo) === 1;
		const coincideEstado = estadoFiltroUsuarios === "todos"
			|| (estadoFiltroUsuarios === "activos" && cuentaActiva)
			|| (estadoFiltroUsuarios === "inactivos" && !cuentaActiva);
		const texto = normalizarTextoUsuario([usuario.nombre, usuario.apellido, usuario.dni, usuario.email, usuario.telefono].join(" "));
		if (!coincideEstado || !texto.includes(busqueda)) return;
		const fila = document.createElement("tr");
		const identidadCelda = document.createElement("td");
		const identidad = document.createElement("div");
		identidad.className = "usuario-tabla";
		const avatar = document.createElement("span");
		avatar.className = "avatar-usuario";
		avatar.setAttribute("aria-hidden", "true");
		avatar.textContent = `${usuario.nombre?.charAt(0) || ""}${usuario.apellido?.charAt(0) || ""}`.toLocaleUpperCase("es");
		const datos = document.createElement("span");
		const nombre = document.createElement("strong");
		nombre.textContent = `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim();
		const email = document.createElement("small");
		email.textContent = usuario.email || "";
		datos.append(nombre, email);
		identidad.append(avatar, datos);
		identidadCelda.append(identidad);

		const dniCelda = document.createElement("td");
		dniCelda.textContent = usuario.dni || "—";
		const contactoCelda = document.createElement("td");
		contactoCelda.textContent = usuario.telefono || "—";
		const fechaCelda = document.createElement("td");
		const fecha = new Date(String(usuario.fecha_registro || "").replace(" ", "T"));
		fechaCelda.textContent = Number.isNaN(fecha.getTime()) ? "—" : new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(fecha);
		const estadoCelda = document.createElement("td");
		const insignia = document.createElement("span");
		insignia.className = `etiqueta-tabla estado-usuario ${cuentaActiva ? "activo" : "inactivo"}`;
		insignia.textContent = cuentaActiva ? "Activo" : "Inactivo";
		estadoCelda.append(insignia);
		fila.append(identidadCelda, dniCelda, contactoCelda, fechaCelda, estadoCelda);
		listaUsuariosAdmin.append(fila);
		visibles += 1;
	});

	if (document.querySelector("#sin-resultados-usuarios")) {
		document.querySelector("#sin-resultados-usuarios").hidden = !usuariosCargados || visibles > 0;
	}
	if (estadoUsuarios) estadoUsuarios.hidden = usuariosCargados;
};

const cargarUsuariosAdmin = async (forzar = false) => {
	if (!listaUsuariosAdmin || (!forzar && usuariosCargados)) return;
	if (estadoUsuarios) {
		estadoUsuarios.textContent = "Cargando usuarios...";
		estadoUsuarios.hidden = false;
	}
	if (botonActualizarUsuarios) botonActualizarUsuarios.disabled = true;

	try {
		const response = await fetch("../../backend/usuarios_admin.php", {
			credentials: "same-origin",
			headers: { Accept: "application/json" }
		});
		const resultado = await response.json();
		if (!response.ok || !resultado.ok || !Array.isArray(resultado.usuarios)) {
			throw new Error(resultado.mensaje || `La consulta respondió con estado ${response.status}.`);
		}
		usuariosAdmin = resultado.usuarios;
		usuariosCargados = true;
		document.querySelector("#total-usuarios").textContent = String(usuariosAdmin.length);
		document.querySelector("#usuarios-activos").textContent = String(usuariosAdmin.filter((usuario) => Number(usuario.activo) === 1).length);
		document.querySelector("#usuarios-inactivos").textContent = String(usuariosAdmin.filter((usuario) => Number(usuario.activo) !== 1).length);
		renderizarUsuariosAdmin();
	} catch (error) {
		console.error("No se pudieron cargar los usuarios del panel.", error);
		if (estadoUsuarios) {
			estadoUsuarios.textContent = "No se pudieron cargar los usuarios. Revisá tu conexión e intentá actualizar.";
			estadoUsuarios.hidden = false;
		}
	} finally {
		if (botonActualizarUsuarios) botonActualizarUsuarios.disabled = false;
	}
};

opcionesMenu.forEach((opcion) => {
	if (opcion.dataset.seccion === "usuarios") opcion.addEventListener("click", () => cargarUsuariosAdmin());
});

buscarUsuarios?.addEventListener("input", renderizarUsuariosAdmin);
botonActualizarUsuarios?.addEventListener("click", () => cargarUsuariosAdmin(true));

botonFiltrosUsuarios?.addEventListener("click", () => {
	if (!opcionesFiltrosUsuarios) return;
	const abrir = opcionesFiltrosUsuarios.hidden;
	opcionesFiltrosUsuarios.hidden = !abrir;
	botonFiltrosUsuarios.setAttribute("aria-expanded", String(abrir));
});

opcionesFiltrosUsuarios?.querySelectorAll("[data-estado-filtro]").forEach((opcion) => {
	opcion.addEventListener("click", () => {
		estadoFiltroUsuarios = opcion.dataset.estadoFiltro;
		if (etiquetaFiltroUsuarios) etiquetaFiltroUsuarios.textContent = opcion.textContent.trim();
		opcionesFiltrosUsuarios.querySelectorAll("[data-estado-filtro]").forEach((otraOpcion) => {
			const seleccionada = otraOpcion === opcion;
			otraOpcion.classList.toggle("seleccionada", seleccionada);
			otraOpcion.setAttribute("aria-pressed", String(seleccionada));
		});
		opcionesFiltrosUsuarios.hidden = true;
		botonFiltrosUsuarios?.setAttribute("aria-expanded", "false");
		renderizarUsuariosAdmin();
	});
});

// Filtro de productos
const buscadorProductos = document.querySelector("#buscar-productos");
const descripcionCategoriaProductos = document.querySelector("#descripcion-categoria-productos");
const resumenProductos = document.querySelector("#resumen-productos");
const tablaProductosContenedor = document.querySelector("#tabla-productos-contenedor");
const etiquetasCategoriasProductos = {
    botiquin: "Medicina",
    material_didactico: "Material didáctico",
    limpieza: "Limpieza",
    ropa: "Ropa",
    utiles: "Útiles"
};
const equivalenciasCategoriasProductos = {
    botiquin: ["botiquin"],
    material_didactico: ["material_didactico"],
    limpieza: ["limpieza"],
    ropa: ["ropa"],
    utiles: ["utiles", "cuadernos"]
};
const nombresCategoriaAdmin = {
    ropa: "Ropa",
    cuadernos: "Útiles escolares",
    utiles: "Útiles escolares",
    botiquin: "Medicina",
    material_didactico: "Material didáctico",
    limpieza: "Limpieza"
};
const nombresDisponibilidadAdmin = {
    consulta: "A consultar",
    disponible: "Disponible",
    agotado: "Agotado"
};
let categoriaFiltroProductos = "todas";

const filtrarProductos = () => {
    const busqueda = buscadorProductos?.value.trim().toLocaleLowerCase("es") || "";
    let productosVisibles = 0;

    document.querySelectorAll("[data-producto]").forEach((producto) => {
        const textoProducto = `${producto.dataset.nombre || ""} ${producto.textContent}`.toLocaleLowerCase("es");
        const coincideBusqueda = textoProducto.includes(busqueda);
        const categoriasAceptadas = equivalenciasCategoriasProductos[categoriaFiltroProductos] || [];
        const coincideCategoria = categoriaFiltroProductos === "todas" || categoriasAceptadas.includes(producto.dataset.categoria);
        producto.hidden = !(coincideBusqueda && coincideCategoria);
        if (!producto.hidden) productosVisibles += 1;
    });

    const avisoSinResultados = document.querySelector("#sin-resultados-productos");
    const hayProductosVisibles = productosVisibles > 0;
    if (tablaProductosContenedor) tablaProductosContenedor.hidden = !hayProductosVisibles;
    if (avisoSinResultados) avisoSinResultados.hidden = hayProductosVisibles;
    if (resumenProductos) resumenProductos.hidden = !hayProductosVisibles;
    if (resumenProductos) {
        const cantidad = productosVisibles === 1 ? "1 producto" : `${productosVisibles} productos`;
        const categoria = categoriaFiltroProductos === "todas" ? "" : ` en ${etiquetasCategoriasProductos[categoriaFiltroProductos]}`;
        resumenProductos.textContent = `Mostrando ${cantidad}${categoria}.`;
    }
    if (descripcionCategoriaProductos) {
        descripcionCategoriaProductos.textContent = categoriaFiltroProductos === "todas"
            ? "Administrá y consultá todos los artículos de la cooperadora."
            : `Productos de la categoría ${etiquetasCategoriasProductos[categoriaFiltroProductos]}.`;
    }
};

function seleccionarCategoriaProductos(categoria) {
    if (categoria !== "todas" && !Object.hasOwn(equivalenciasCategoriasProductos, categoria)) return;
    categoriaFiltroProductos = categoria;
    subseccionesMenuProductos?.querySelectorAll("[data-categoria-producto]").forEach((opcion) => {
        opcion.setAttribute("aria-pressed", String(opcion.dataset.categoriaProducto === categoria));
    });
    filtrarProductos();
}

subseccionesMenuProductos?.querySelectorAll("[data-categoria-producto]").forEach((opcion) => {
    opcion.addEventListener("click", () => {
        mostrarSeccion("productos");
        seleccionarCategoriaProductos(opcion.dataset.categoriaProducto);
    });
});

buscadorProductos?.addEventListener("input", filtrarProductos);
filtrarProductos();

// Formulario de edición de productos
const listaProductosAdmin = document.querySelector("#lista-productos-admin");
const dialogoEditarProducto = document.querySelector("#dialogo-editar-producto");
const formularioEdicionProducto = document.querySelector("#form-editar-producto");
const estadoEdicionProducto = document.querySelector("#estado-edicion-producto");
const claveCatalogoAdmin = "mst-catalogo-admin";
let filaProductoEnEdicion = null;
let cambiosCatalogoAdmin = [];
const leerImagenProducto = (archivo) => new Promise((resolve, reject) => {
    if (!archivo || !archivo.name) {
        resolve("");
        return;
    }
    const lector = new FileReader();
    lector.onload = () => resolve(String(lector.result || ""));
    lector.onerror = () => reject(new Error("No se pudo leer la imagen seleccionada."));
    lector.readAsDataURL(archivo);
});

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

const crearFilaProductoAdmin = (producto) => {
    if (!listaProductosAdmin) return null;
    const filaExistente = [...listaProductosAdmin.querySelectorAll("[data-producto]")]
        .find((fila) => fila.dataset.id === producto.id);
    if (filaExistente) return filaExistente;

    const fila = document.createElement("tr");
    fila.dataset.producto = "";
    fila.dataset.id = producto.id;
    fila.dataset.categoria = producto.categoria;
    fila.dataset.nombre = producto.nombre;
    fila.dataset.precio = String(producto.precio);
    fila.dataset.stock = producto.stock === null ? "" : String(producto.stock);
    fila.dataset.disponibilidad = producto.disponibilidad;
    fila.innerHTML = `
        <td data-label="Producto">
            <div class="producto-tabla">
                <img src="${producto.imagen || "../img/iconos/productos.jpeg"}" alt="">
                <div><h2></h2><span class="producto-tipo"></span></div>
            </div>
        </td>
        <td data-label="Precio"><strong class="precio-tabla"></strong></td>
        <td data-label="Stock"><span class="stock-tabla"></span></td>
        <td data-label="Disponibilidad"><span class="etiqueta-tabla disponibilidad-tabla"></span></td>
        <td><button class="accion-tabla" type="button" data-editar-producto>Editar</button></td>`;
    listaProductosAdmin.append(fila);
    actualizarFilaProducto(fila);
    return fila;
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
            let productosGuardados = JSON.parse(catalogoGuardado);
            let catalogoMigrado = false;
            productosGuardados.forEach((producto) => {
                if (producto?.id === "chomba" && producto.categoria === "ropa" && producto.nombre === "Chomba EEST N°1") {
                    producto.nombre = "Remera manga corta EEST N°1";
                    catalogoMigrado = true;
                }
            });
            const filaCuadernoBase = listaProductosAdmin.querySelector('[data-id="cuaderno"]');
            if (filaCuadernoBase) {
                const nombreCuaderno = filaCuadernoBase.dataset.nombre.trim().toLocaleLowerCase("es");
                for (let indice = productosGuardados.length - 1; indice >= 0; indice -= 1) {
                    const producto = productosGuardados[indice];
                    const nombreProducto = String(producto?.nombre || "").trim().toLocaleLowerCase("es");
                    const esLapiceraResidual = producto?.categoria === "utiles" && (
                        producto.id === "lapicera" ||
                        producto.id === "cuaderno" ||
                        nombreProducto === "lapicera eest n°1"
                    );
                    if (
                        esLapiceraResidual ||
                        (
                            producto?.id !== filaCuadernoBase.dataset.id &&
                            nombreProducto === nombreCuaderno
                        )
                    ) {
                        productosGuardados.splice(indice, 1);
                        catalogoMigrado = true;
                        break;
                    }
                }
            }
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
            if (catalogoMigrado) localStorage.setItem(claveCatalogoAdmin, JSON.stringify(productosGuardados));

            cambiosCatalogoAdmin = productosGuardados.map((producto) => ({ ...producto }));
            productosGuardados.forEach((productoGuardado) => {
                const fila = [...listaProductosAdmin.querySelectorAll("[data-producto]")].find((producto) => producto.dataset.id === productoGuardado.id);
                if (!fila) {
                    crearFilaProductoAdmin(productoGuardado);
                    return;
                }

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
        camposEdicionProducto.namedItem("disponibilidad").value = filaProductoEnEdicion.dataset.disponibilidad;
        const productoGuardado = cambiosCatalogoAdmin.find((producto) => producto.id === filaProductoEnEdicion.dataset.id) || {};
        camposEdicionProducto.namedItem("descripcion").value = productoGuardado.descripcion || "";
        camposEdicionProducto.namedItem("imagen").value = "";
        ocultarErrorEdicion();
        dialogoEditarProducto.showModal();
    });

    formularioEdicionProducto.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!filaProductoEnEdicion) return;

        const datos = new FormData(formularioEdicionProducto);
        const nombre = camposEdicionProducto.namedItem("nombre").value.trim();
        const precio = Number(camposEdicionProducto.namedItem("precio").value);
        const stockIngresado = camposEdicionProducto.namedItem("stock").value;
        const stock = stockIngresado === "" ? null : Number(stockIngresado);
        const categoria = filaProductoEnEdicion.dataset.categoria;
        const disponibilidad = camposEdicionProducto.namedItem("disponibilidad").value;
        const imagen = datos.get("imagen");
        if (
            !nombre ||
            !Number.isSafeInteger(precio) ||
            precio < 0 ||
            (stock !== null && (!Number.isSafeInteger(stock) || stock < 0)) ||
            !Object.hasOwn(nombresCategoriaAdmin, categoria) ||
            !Object.hasOwn(nombresDisponibilidadAdmin, disponibilidad)
        ) {
            mostrarErrorEdicion("Revisá los datos del producto.");
            return;
        }

        if (imagen?.size > 5 * 1024 * 1024) {
            mostrarErrorEdicion("La imagen debe pesar 5 MB o menos.");
            return;
        }
        if (imagen?.name && !["image/jpeg", "image/png", "image/webp"].includes(imagen.type)) {
            mostrarErrorEdicion("La imagen debe estar en formato JPG, PNG o WebP.");
            return;
        }

        const productoExistente = cambiosCatalogoAdmin.find((producto) => producto.id === filaProductoEnEdicion.dataset.id) || {};
        let imagenGuardada = productoExistente.imagen || filaProductoEnEdicion.querySelector("img")?.getAttribute("src") || "";
        if (imagen?.name) {
            try {
                imagenGuardada = await leerImagenProducto(imagen);
            } catch (error) {
                console.error("No se pudo leer la imagen del producto.", error);
                mostrarErrorEdicion("No se pudo leer la imagen seleccionada.");
                return;
            }
        }
        const productoActualizado = {
            ...productoExistente,
            id: filaProductoEnEdicion.dataset.id,
            nombre,
            descripcion: String(datos.get("descripcion") || "").trim(),
            categoria,
            detalles: productoExistente.detalles || {},
            imagen: imagenGuardada,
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
        const imagenFila = filaProductoEnEdicion.querySelector("img");
        if (imagenFila) {
            imagenFila.src = imagenGuardada;
            imagenFila.alt = nombre;
        }
        actualizarFilaProducto(filaProductoEnEdicion);
        filaProductoEnEdicion = null;
        dialogoEditarProducto.close();
        seleccionarCategoriaProductos(categoria === "cuadernos" ? "utiles" : categoria);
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
    const camposBotiquin = document.querySelector("#campos-botiquin");
    const camposLimpieza = document.querySelector("#campos-limpieza");
    const gruposPorCategoria = {
        ropa: camposRopa,
        utiles: camposUtiles,
        botiquin: camposBotiquin,
        limpieza: camposLimpieza
    };

    const actualizarCampos = () => {
        const tipoSeleccionado = tipoProducto.value;
        Object.entries(gruposPorCategoria).forEach(([categoria, grupo]) => {
            if (!grupo) return;
            const activo = categoria === tipoSeleccionado;
            grupo.hidden = !activo;
            grupo.querySelectorAll("input").forEach((campo) => {
                const requiereDatosCompletos = grupo.id !== "campos-botiquin" && grupo.id !== "campos-limpieza";
                campo.required = activo && (requiereDatosCompletos || campo.hasAttribute("data-requerido"));
            });
        });
    };

    botonAbrir.addEventListener("click", () => {
        const categoriaFijada = categoriaFiltroProductos !== "todas";
        tipoProducto.disabled = categoriaFijada;
        tipoProducto.value = categoriaFijada ? categoriaFiltroProductos : "";
        actualizarCampos();
        dialogoNuevoProducto.showModal();
    });

    const cerrarFormulario = () => dialogoNuevoProducto.close();

    dialogoNuevoProducto.addEventListener("close", () => {
        formularioProducto.reset();
        tipoProducto.disabled = false;
        actualizarCampos();
        document.querySelector("#estado-producto").textContent = "";
    });

    botonCerrar.addEventListener("click", cerrarFormulario);
    botonCancelar.addEventListener("click", cerrarFormulario);
    dialogoNuevoProducto.addEventListener("click", (event) => {
        if (event.target === dialogoNuevoProducto) cerrarFormulario();
    });
    tipoProducto.addEventListener("change", actualizarCampos);

    formularioProducto.addEventListener("submit", async (event) => {
        event.preventDefault();

        const estadoProducto = document.querySelector("#estado-producto");
        const datos = new FormData(formularioProducto);
        const nombre = String(datos.get("nombre") || "").trim();
        const precio = Number(datos.get("precio"));
        const stock = Number(datos.get("stock"));
        const categoria = tipoProducto.value;
        const imagen = datos.get("imagen");

        if (!nombre || !Number.isSafeInteger(precio) || precio < 0 ||
            !Number.isSafeInteger(stock) || stock < 0 || !Object.hasOwn(nombresCategoriaAdmin, categoria)) {
            estadoProducto.textContent = "Revisá el nombre, el precio, el stock y el tipo de producto.";
            return;
        }

        if (imagen?.size > 5 * 1024 * 1024) {
            estadoProducto.textContent = "La imagen debe pesar 5 MB o menos.";
            return;
        }
        if (imagen?.name && !["image/jpeg", "image/png", "image/webp"].includes(imagen.type)) {
            estadoProducto.textContent = "La imagen debe estar en formato JPG, PNG o WebP.";
            return;
        }

        let imagenGuardada;
        try {
            imagenGuardada = await leerImagenProducto(imagen);
        } catch (error) {
            console.error("No se pudo leer la imagen del producto.", error);
            estadoProducto.textContent = "No se pudo leer la imagen seleccionada.";
            return;
        }
        const detalles = {};
        gruposPorCategoria[categoria]?.querySelectorAll("input").forEach((campo) => {
            if (campo.value.trim()) detalles[campo.name] = campo.value.trim();
        });
        const nuevoProducto = {
            id: `producto-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            nombre,
            descripcion: String(datos.get("descripcion") || ""),
            categoria,
            detalles,
            precio,
            stock,
            disponibilidad: stock > 0 ? "disponible" : "agotado",
            imagen: imagenGuardada
        };

        let catalogoGuardado = [];
        try {
            const guardado = JSON.parse(localStorage.getItem(claveCatalogoAdmin) || "[]");
            if (!Array.isArray(guardado)) throw new Error("El catálogo guardado no tiene un formato válido.");
            catalogoGuardado = guardado;
        } catch (error) {
            console.error("No se pudo leer el catálogo antes de agregar un producto.", error);
            estadoProducto.textContent = "No se pudo leer el catálogo guardado. Recargá el panel e intentá nuevamente.";
            return;
        }

        const catalogoActualizado = [...catalogoGuardado, nuevoProducto];
        try {
            localStorage.setItem(claveCatalogoAdmin, JSON.stringify(catalogoActualizado));
        } catch (error) {
            console.error("No se pudo guardar el nuevo producto.", error);
            estadoProducto.textContent = "La imagen o el catálogo son demasiado grandes para guardarlos en este navegador.";
            return;
        }

        crearFilaProductoAdmin(nuevoProducto);
        cambiosCatalogoAdmin = catalogoActualizado;
        estadoProducto.textContent = "Producto agregado correctamente.";
        formularioProducto.reset();
        tipoProducto.value = categoria;
        actualizarCampos();
        seleccionarCategoriaProductos(categoria === "cuadernos" ? "utiles" : categoria);
        setTimeout(cerrarFormulario, 800);
    });

    actualizarCampos();
}

// reservas
const buscarReservas = document.querySelector("#buscar-reservas");
const filtroReservas = document.querySelector("#filtro-reservas");
const filtroMesReservas = document.querySelector("#filtro-mes-reservas");
let filasReservas = [...document.querySelectorAll("#lista-reservas tr[data-estado]")];
const contadorReservas = document.querySelector("#cantidad-reservas-visibles");
const sinResultadosReservas = document.querySelector("#sin-resultados-reservas");
let errorCargaReservas = "";

const normalizarReserva = (valor) => String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();

const filtrarReservas = () => {
    const texto = normalizarReserva(buscarReservas?.value);
    const estado = filtroReservas?.value || "todos";
    const mes = filtroMesReservas?.value || "todos";
    let visibles = 0;

    filasReservas.forEach((fila) => {
        const coincideTexto = normalizarReserva(fila.dataset.reservaBusqueda).includes(texto);
        const coincideEstado = estado === "todos" || fila.dataset.estado === estado;
        const coincideMes = mes === "todos" || fila.dataset.mesReserva === mes;
        const visible = coincideTexto && coincideEstado && coincideMes;
        fila.hidden = !visible;
        if (visible) visibles += 1;
    });

    if (contadorReservas) {
        contadorReservas.textContent = `${visibles} reserva${visibles === 1 ? "" : "s"}`;
    }
    if (sinResultadosReservas) {
        sinResultadosReservas.hidden = visibles > 0;
        sinResultadosReservas.textContent = errorCargaReservas
            || (filasReservas.length === 0 ? "Todavía no hay reservas registradas." : "No se encontraron reservas con esos filtros.");
    }
};

buscarReservas?.addEventListener("input", filtrarReservas);
filtroReservas?.addEventListener("change", filtrarReservas);
filtroMesReservas?.addEventListener("change", filtrarReservas);

const dialogoReserva = document.querySelector("#dialogo-reserva");
let filaReservaSeleccionada = null;

const nombresEstadosReserva = {
    pendiente: "Pendiente",
    preparando: "Preparando",
    entregada: "Entregada",
    cancelada: "Cancelada"
};

const aplicarEstadoReserva = (fila, estado) => {
    const insignia = fila.querySelector(".estado-reserva");
    insignia.className = `estado-reserva ${estado}`;
    insignia.textContent = nombresEstadosReserva[estado];
    fila.dataset.estado = estado;
};

const actualizarResumenEstadosReserva = () => {
    const resumen = { pendiente: 0, preparando: 0, entregada: 0, cancelada: 0 };
    filasReservas.forEach((fila) => {
        if (resumen[fila.dataset.estado] !== undefined) {
            resumen[fila.dataset.estado] += 1;
        }
    });

    const indicadores = document.querySelectorAll(".indicadores-reservas .indicador > strong");
    if (indicadores.length === 4) {
        indicadores[0].textContent = String(filasReservas.length);
        indicadores[1].textContent = String(resumen.pendiente);
        indicadores[2].textContent = String(resumen.preparando);
        indicadores[3].textContent = String(resumen.entregada);
    }
};

const abrirDetalleReserva = (fila, productos = []) => {
    if (!dialogoReserva) return;
    filaReservaSeleccionada = fila;
    const celdas = fila.querySelectorAll("td");
    const cliente = fila.querySelector(".cliente-reserva");
    const parsearMontoReserva = (valor) => {
        if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
        return Number(String(valor || "").replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")) || 0;
    };
    const total = parsearMontoReserva(fila.dataset.totalReserva);
    const cantidadFila = Number(fila.dataset.cantidadReserva) || 1;
    const productosFactura = Array.isArray(productos) && productos.length
        ? productos.map((producto) => {
            const cantidad = Number(producto.cantidad) || 1;
            const precioUnitario = parsearMontoReserva(producto.precio_unitario ?? producto.precio);
            const subtotalIngresado = parsearMontoReserva(producto.subtotal);
            return {
                nombre: String(producto.producto || producto.nombre || producto.name || "Producto"),
                cantidad,
                precioUnitario,
                subtotal: subtotalIngresado || precioUnitario * cantidad
            };
        })
        : [{
            nombre: celdas[2].textContent.trim(),
            cantidad: cantidadFila,
            precioUnitario: total / cantidadFila,
            subtotal: total
        }];
    const formatoMoneda = new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    });
    const lineasProductosReserva = document.querySelector("#lineas-productos-reserva");
    lineasProductosReserva.replaceChildren();
    productosFactura.forEach((producto) => {
        const filaProducto = document.createElement("tr");
        [producto.nombre, String(producto.cantidad), formatoMoneda.format(producto.precioUnitario), formatoMoneda.format(producto.subtotal)]
            .forEach((valor) => {
                const celda = document.createElement("td");
                celda.textContent = valor;
                filaProducto.append(celda);
            });
        lineasProductosReserva.append(filaProducto);
    });

    document.querySelector("#titulo-detalle-reserva").textContent = `Comprobante ${celdas[0].textContent.trim()}`;
    document.querySelector("#detalle-cliente-reserva").textContent = cliente.querySelector("strong").textContent.trim();
    document.querySelector("#detalle-contacto-reserva").textContent = cliente.querySelector("small").textContent.trim();
    document.querySelector("#detalle-total-reserva").textContent = formatoMoneda.format(total);
    document.querySelector("#detalle-fecha-reserva").textContent = celdas[3].textContent.trim();
    document.querySelector("#estado-detalle-reserva").value = fila.dataset.estado;
    dialogoReserva.showModal();
};

document.querySelectorAll(".accion-reserva").forEach((boton) => {
    boton.addEventListener("click", () => abrirDetalleReserva(boton.closest("tr")));
});

const cerrarDetalleReserva = () => {
    filaReservaSeleccionada = null;
    dialogoReserva?.close();
};

document.querySelector("#cerrar-detalle-reserva")?.addEventListener("click", cerrarDetalleReserva);
document.querySelector("#cancelar-detalle-reserva")?.addEventListener("click", cerrarDetalleReserva);
dialogoReserva?.addEventListener("click", (event) => {
    if (event.target === dialogoReserva) cerrarDetalleReserva();
});

document.querySelector("#guardar-detalle-reserva")?.addEventListener("click", async () => {
    if (!filaReservaSeleccionada) return;
    const nuevoEstado = document.querySelector("#estado-detalle-reserva").value;
    if (!Object.hasOwn(nombresEstadosReserva, nuevoEstado)) {
        window.alert("Seleccioná un estado válido para la reserva.");
        return;
    }

    try {
        const respuesta = await fetch("../../backend/reservas.php", {
            method: "PATCH",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
                id_reserva: Number(filaReservaSeleccionada.dataset.idReserva),
                estado: nuevoEstado
            })
        });
        const tipoContenido = respuesta.headers.get("content-type") || "";
        if (!tipoContenido.includes("application/json")) {
            throw new Error("El servidor no devolvió JSON. Verificá que reservas.php esté disponible.");
        }
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.mensaje || "No se pudo actualizar la reserva.");
    } catch (error) {
        window.alert(error.message);
        return;
    }

    aplicarEstadoReserva(filaReservaSeleccionada, nuevoEstado);
    actualizarResumenEstadosReserva();
    filtrarReservas();
    cerrarDetalleReserva();
});

const cargarReservasAdministrador = async () => {
    const tabla = document.querySelector("#lista-reservas");
    if (!tabla) return;
    tabla.replaceChildren();
    errorCargaReservas = "";
    try {
        const respuesta = await fetch(`../../backend/reservas.php?v=${Date.now()}`, {
            credentials: "same-origin",
            headers: { Accept: "application/json" }
        });
        const tipoContenido = respuesta.headers.get("content-type") || "";
        if (!tipoContenido.includes("application/json")) {
            throw new Error("El servidor no devolvió JSON. Verificá que reservas.php esté disponible.");
        }
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.mensaje || "No se pudieron cargar las reservas.");

        datos.reservas.forEach((reserva) => {
            const fila = document.createElement("tr");
            const mesISO = String(reserva.fecha_reserva).match(/^\d{4}-(\d{2})-\d{2}/)?.[1];
            const fechaCreacion = new Date(String(reserva.fecha_reserva).replace(" ", "T"));
            const nombres = reserva.cliente.split(" ");
            const iniciales = `${nombres.shift()?.charAt(0) || ""}${nombres.pop()?.charAt(0) || ""}`.toUpperCase();
            fila.dataset.idReserva = reserva.id_reserva;
            fila.dataset.codigoReserva = String(reserva.codigo || "");
            fila.dataset.cantidadReserva = String(reserva.cantidad || 1);
            fila.dataset.totalReserva = String(reserva.total || 0);
            fila.dataset.estado = reserva.estado;
            fila.dataset.mesReserva = mesISO
                ? String(Number(mesISO))
                : Number.isNaN(fechaCreacion.getTime()) ? "" : String(fechaCreacion.getMonth() + 1);
            fila.dataset.reservaBusqueda = `${reserva.codigo} ${reserva.cliente} ${reserva.productos} ${reserva.email} ${reserva.telefono || ""}`.toLocaleLowerCase("es");
            fila.innerHTML = `
                <td><strong>#${reserva.codigo}</strong></td>
                <td><div class="cliente-reserva"><span class="avatar-reserva">${iniciales}</span><div><strong></strong><small></small></div></div></td>
                <td></td><td></td><td><span class="estado-reserva"></span></td>
                <td><button class="accion-reserva" type="button">Ver</button></td>`;
            fila.querySelector(".cliente-reserva strong").textContent = reserva.cliente;
            fila.querySelector(".cliente-reserva small").textContent = [reserva.email, reserva.telefono].filter(Boolean).join(" · ");
            fila.children[2].textContent = reserva.productos;
            const fechaRetiro = String(reserva.fecha_retiro || "");
            const partesFecha = fechaRetiro.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            const fechaFormateada = partesFecha ? `${partesFecha[3]}/${partesFecha[2]}/${partesFecha[1]}` : reserva.fecha_reserva;
            fila.children[3].textContent = [fechaFormateada, reserva.hora_retiro].filter(Boolean).join(" ");
            const insignia = fila.querySelector(".estado-reserva");
            insignia.classList.add(reserva.estado);
            insignia.textContent = nombresEstadosReserva[reserva.estado] || reserva.estado;
            fila.querySelector(".accion-reserva").addEventListener("click", () => abrirDetalleReserva(fila, reserva.items));
            tabla.append(fila);
        });

        filasReservas = [...tabla.querySelectorAll("tr[data-estado]")];
        actualizarResumenEstadosReserva();
        filtrarReservas();
    } catch (error) {
        errorCargaReservas = "No se pudieron cargar las reservas. Recargá la página o intentá más tarde.";
        console.error("No se pudieron cargar las reservas desde el servidor.", error);
        filasReservas = [];
        actualizarResumenEstadosReserva();
        filtrarReservas();
    }
};

document.querySelectorAll('.opcion-menu[data-seccion="reservas"]').forEach((opcion) => {
    opcion.addEventListener("click", cargarReservasAdministrador);
});

window.addEventListener("pageshow", cargarReservasAdministrador);

actualizarResumenEstadosReserva();
filtrarReservas();
cargarReservasAdministrador();
