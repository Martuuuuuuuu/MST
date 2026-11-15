// MENU  DE HAMBURGUESA
document.addEventListener("DOMContentLoaded", () => {
	const header = document.querySelector(".site-header");
	const menuToggle = document.querySelector(".menu-toggle");
	const navigationLinks = document.querySelectorAll(".main-nav a");
	const sectionLinks = [...navigationLinks].filter((link) => {
		return link.hash && document.getElementById(link.hash.slice(1));
	});

	if (!header) {
		return;
	}

	const updateScrolledState = () => {
		header.classList.toggle("is-scrolled", window.scrollY > 16);
	};

	const updateActiveNavigation = () => {
		const activeSection = sectionLinks
			.map((link) => ({
				link,
				top: document.getElementById(link.hash.slice(1)).getBoundingClientRect().top
					+ window.scrollY
			}))
			.filter((section) => section.top <= window.scrollY + header.offsetHeight + 24)
			.pop();

		sectionLinks.forEach((link) => {
			const isCurrent = activeSection ? link === activeSection.link : link.hash === "#inicio";
			link.classList.toggle("current", isCurrent);
			if (isCurrent) {
				link.setAttribute("aria-current", "location");
			} else {
				link.removeAttribute("aria-current");
			}
		});
	};

	updateScrolledState();
	updateActiveNavigation();
	window.addEventListener("scroll", () => {
		updateScrolledState();
		updateActiveNavigation();
	}, { passive: true });

	if (!menuToggle) {
		return;
	}

	const closeMenu = () => {
		header.classList.remove("menu-open");
		menuToggle.setAttribute("aria-expanded", "false");
		menuToggle.setAttribute("aria-label", "Abrir menú");
	};

	menuToggle.addEventListener("click", () => {
		const isOpen = header.classList.toggle("menu-open");
		menuToggle.setAttribute("aria-expanded", String(isOpen));
		menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
	});

	navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			closeMenu();
		}
	});
});

// Limita la cantidad de cada producto en su apartado de la tienda.
document.addEventListener("DOMContentLoaded", () => {
	const productQuantityInputs = document.querySelectorAll('input[id^="cantidad-"][type="number"]');

	productQuantityInputs.forEach((input) => {
		const normalizeQuantity = () => {
			const parsedValue = Number.parseInt(input.value, 10);
			const quantity = Number.isFinite(parsedValue) ? parsedValue : 1;
			input.value = String(Math.min(2, Math.max(1, quantity)));
		};

		input.addEventListener("input", normalizeQuantity);
		input.addEventListener("change", normalizeQuantity);
	});
});

// Buscador y filtro del catálogo
document.addEventListener("DOMContentLoaded", () => {
	const searchInput = document.querySelector("#buscador-catalogo");
	const categorySelect = document.querySelector("#filtro-catalogo");
	let products = [...document.querySelectorAll(".los-productos > a")];
	const status = document.querySelector("#estado-catalogo");

	if (!searchInput || !categorySelect || !products.length) {
		return;
	}

	const filterProducts = () => {
		products = [...document.querySelectorAll(".los-productos > a")];
		const query = searchInput.value.trim().toLocaleLowerCase("es");
		const category = categorySelect.value;
		let visibleCount = 0;

		products.forEach((product) => {
			const text = product.textContent.toLocaleLowerCase("es");
			const productCategory = product.querySelector(".producto-categoria")?.textContent
				.trim()
				.toLocaleLowerCase("es") || "";
			const matchesSearch = !query || text.includes(query);
			const matchesCategory = category === "todas" || productCategory === category;
			const isVisible = matchesSearch && matchesCategory;
			product.hidden = !isVisible;
			if (isVisible) visibleCount += 1;
		});

		status.textContent = visibleCount === products.length
			? ""
			: `${visibleCount} producto${visibleCount === 1 ? "" : "s"} encontrado${visibleCount === 1 ? "" : "s"}`;
	};

	searchInput.addEventListener("input", filterProducts);
	categorySelect.addEventListener("change", filterProducts);
});

document.addEventListener("DOMContentLoaded", () => {
	const contenedorCatalogo = document.querySelector(".los-productos");
	if (!contenedorCatalogo) return;

	let catalogo;
	try {
		catalogo = JSON.parse(localStorage.getItem("mst-catalogo-admin") || "[]");
	} catch {
		catalogo = [];
	}
	if (!Array.isArray(catalogo)) return;
	catalogo.forEach((producto) => {
		if (producto?.id === "cuaderno" && producto.categoria === "utiles") {
			producto.id = "lapicera";
		}
		if (producto?.id === "chomba" && producto.categoria === "ropa" && producto.nombre === "Chomba EEST N°1") {
			producto.nombre = "Remera manga corta EEST N°1";
		}
	});

	const categoriasCatalogo = {
		ropa: "Indumentaria escolar",
		cuadernos: "Material escolar",
		utiles: "Material escolar",
		botiquin: "Botiquín",
		limpieza: "Limpieza",
		material_didactico: "Material didáctico"
	};

	const formatoPrecio = new Intl.NumberFormat("es-AR", {
		style: "currency",
		currency: "ARS",
		maximumFractionDigits: 0
	});

	catalogo.forEach((producto) => {
		if (!producto?.id || !producto.nombre || !Number.isSafeInteger(producto.precio)) return;
		const informacionAdicional = [
			producto.descripcion,
			...Object.values(producto.detalles || {})
		].filter((valor) => typeof valor === "string" && valor.trim()).join(" · ");
		const existente = contenedorCatalogo.querySelector(`[data-producto-id="${CSS.escape(producto.id)}"]`);
		if (existente) {
			const nombre = existente.querySelector(".producto-nombre");
			const precio = existente.querySelector(".producto-precio");
			const categoria = existente.querySelector(".producto-categoria");
			const imagen = existente.querySelector(".producto-imagen img");
			let descripcion = existente.querySelector(".producto-descripcion");
			if (nombre) nombre.textContent = producto.nombre;
			if (precio) precio.textContent = formatoPrecio.format(producto.precio);
			if (categoria) categoria.textContent = categoriasCatalogo[producto.categoria] || "Productos";
			if (imagen) {
				imagen.alt = producto.nombre;
				if (producto.imagen) imagen.src = producto.imagen;
			}
			if (informacionAdicional) {
				if (!descripcion) {
					descripcion = document.createElement("p");
					descripcion.className = "producto-descripcion";
					nombre?.after(descripcion);
				}
				if (descripcion) descripcion.textContent = informacionAdicional;
			} else {
				descripcion?.remove();
			}
			return;
		}
		if (!producto.id.startsWith("producto-")) return;
		if (!contenedorCatalogo.querySelector(`[data-producto-id="${CSS.escape(producto.id)}"]`)) {
			const enlace = document.createElement("a");
			enlace.href = "javascript:void(0)";
			enlace.dataset.productoId = producto.id;
			enlace.innerHTML = `
				<div class="producto">
					<div class="producto-imagen">
						<img src="${producto.imagen || "../img/iconos/productos.jpeg"}" alt="">
					</div>
					<div class="producto-detalle">
						<p class="producto-nombre"></p>
						<p class="producto-descripcion"></p>
						<p class="producto-categoria"></p>
						<div class="producto-pie">
							<p class="producto-precio"></p>
							<span class="producto-accion">Ver producto</span>
						</div>
					</div>
				</div>`;
			enlace.querySelector(".producto-nombre").textContent = producto.nombre;
			const descripcion = enlace.querySelector(".producto-descripcion");
			descripcion.textContent = informacionAdicional;
			descripcion.hidden = !informacionAdicional;
			enlace.querySelector(".producto-categoria").textContent = categoriasCatalogo[producto.categoria] || "Productos";
			enlace.querySelector(".producto-precio").textContent = formatoPrecio.format(producto.precio);
			contenedorCatalogo.append(enlace);
		}
	});
	document.querySelector("#buscador-catalogo")?.dispatchEvent(new Event("input", { bubbles: true }));
});

// Reserva y carrito de productos
(() => {
	const storageKey = "mst-reserva-carrito";
	const productKeyByPage = {
		"remera.html": "remera-algodon",
		"remeracortazul.html": "remera-manga-corta",
		"cuadernillos.html": "cuaderno-comunicados",
		"buzo.html": "buzo"
	};

	const loadArray = (key) => {
		try {
			const value = JSON.parse(localStorage.getItem(key));
			return Array.isArray(value) ? value : [];
		} catch {
			return [];
		}
	};

	const saveArray = (key, value) => localStorage.setItem(key, JSON.stringify(value));

	const currency = new Intl.NumberFormat("es-AR", {
		style: "currency",
		currency: "ARS",
		maximumFractionDigits: 0
	});

	const parsePrice = (value) => Number(String(value || "").replace(/[^0-9]/g, "")) || 0;
	let cart = loadArray(storageKey);

	const ensureStyles = () => {
		if (document.querySelector('link[data-mst-reserva-styles]')) {
			return;
		}
		const stylesheet = document.createElement("link");
		stylesheet.rel = "stylesheet";
		stylesheet.href = "../styles/reservas.css?v=17";
		stylesheet.dataset.mstReservaStyles = "true";
		document.head.append(stylesheet);
	};

	const createCartUI = () => {
		if (!document.querySelector(".site-header")) {
			return;
		}

		const button = document.createElement("button");
		button.type = "button";
		button.className = "reservation-cart-button";
		button.setAttribute("aria-label", "Abrir carrito de reservas");
		button.innerHTML = '<img src="../img/iconos/carrito_compra.png" alt="" aria-hidden="true"><span class="reservation-cart-count">0</span>';

		const catalogHero = document.querySelector(".catalog-hero");
		if (!catalogHero) {
			return;
		}
		catalogHero.append(button);

		const backdrop = document.createElement("div");
		backdrop.className = "reservation-cart-backdrop";
		backdrop.hidden = true;
		backdrop.innerHTML = `
			<aside class="reservation-cart-panel" role="dialog" aria-modal="true" aria-labelledby="reservation-cart-title">
				<div class="reservation-cart-header">
					<div>
						<span class="reservation-cart-eyebrow">Cooperadora</span>
						<h2 id="reservation-cart-title">Mis reservas</h2>
					</div>
					<button class="reservation-cart-close" type="button" aria-label="Cerrar carrito">&times;</button>
				</div>
				<div class="reservation-cart-content"></div>
				<div class="reservation-cart-footer">
					<div><span>Total estimado</span><strong class="reservation-cart-total">$ 0</strong></div>
					<button class="reservation-confirm-button" type="button">Confirmar reserva</button>
				</div>
			</aside>`;
		document.body.append(backdrop);
		const scheduleBackdrop = document.createElement("div");
		scheduleBackdrop.className = "reservation-schedule-backdrop";
		scheduleBackdrop.hidden = true;
		scheduleBackdrop.innerHTML = `
			<div class="reservation-schedule-dialog" role="dialog" aria-modal="true" aria-labelledby="reservation-schedule-title">
				<h2 id="reservation-schedule-title">Fecha de retiro</h2>
				<p>Elegí cuándo vas a retirar tu pedido.</p>
				<label>Fecha <input type="date" class="reservation-schedule-date" required></label>
				<label>Hora <input type="time" class="reservation-schedule-time" required></label>
				<small class="reservation-schedule-error" role="alert"></small>
				<div class="reservation-schedule-actions">
					<button type="button" class="reservation-schedule-cancel">Cancelar</button>
					<button type="button" class="reservation-schedule-confirm">Confirmar pedido</button>
				</div>
			</div>`;
		document.body.append(scheduleBackdrop);

		const closeSchedule = () => {
			scheduleBackdrop.hidden = true;
		};
		scheduleBackdrop.querySelector(".reservation-schedule-cancel").addEventListener("click", closeSchedule);
		scheduleBackdrop.addEventListener("click", (event) => {
			if (event.target === scheduleBackdrop) closeSchedule();
		});

		button.addEventListener("click", () => {
			renderCart();
			backdrop.hidden = false;
			document.body.classList.add("reservation-cart-open");
			backdrop.querySelector(".reservation-cart-close").focus();
		});

		const closeCart = () => {
			backdrop.hidden = true;
			document.body.classList.remove("reservation-cart-open");
			button.focus();
		};
		backdrop.querySelector(".reservation-cart-close").addEventListener("click", closeCart);
		backdrop.addEventListener("click", (event) => {
			if (event.target === backdrop) closeCart();
		});
		document.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && !backdrop.hidden) closeCart();
		});

		backdrop.querySelector(".reservation-confirm-button").addEventListener("click", () => {
			if (!cart.length) return;
			const dateInput = scheduleBackdrop.querySelector(".reservation-schedule-date");
			const today = new Date();
			const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
			dateInput.min = localToday;
			dateInput.value = dateInput.value || localToday;
			scheduleBackdrop.querySelector(".reservation-schedule-error").textContent = "";
			scheduleBackdrop.hidden = false;
			dateInput.focus();
		});

		scheduleBackdrop.querySelector(".reservation-schedule-confirm").addEventListener("click", async (event) => {
			const date = scheduleBackdrop.querySelector(".reservation-schedule-date").value;
			const time = scheduleBackdrop.querySelector(".reservation-schedule-time").value;
			const error = scheduleBackdrop.querySelector(".reservation-schedule-error");
			if (!date || !time) {
				error.textContent = "Completá la fecha y la hora de retiro.";
				return;
			}
			const confirmButton = event.currentTarget;
			confirmButton.disabled = true;
			error.textContent = "";
			try {
				const response = await fetch("../../backend/reservas.php", {
					method: "POST",
					credentials: "same-origin",
					headers: { "Content-Type": "application/json", Accept: "application/json" },
					body: JSON.stringify({
						fecha_retiro: date,
						hora_retiro: time,
						items: cart.map((item) => {
							const pagina = String(item.page || "").split("?")[0].split("/").pop().toLowerCase();
							return {
								productKey: item.productKey || productKeyByPage[pagina] || "",
								quantity: Number(item.quantity),
								talle: item.talle || "",
								color: item.color || ""
							};
						})
					})
				});
				const tipoContenido = response.headers.get("content-type") || "";
				if (!tipoContenido.includes("application/json")) {
					throw new Error("El servidor no devolvió una respuesta válida. Intentá nuevamente.");
				}
				const datos = await response.json();
				if (!response.ok) {
					throw new Error(datos.mensaje || "No se pudo registrar la reserva.");
				}
				if (!datos.reserva?.codigo) {
					throw new Error("El servidor no confirmó el registro de la reserva.");
				}

				cart = [];
				saveArray(storageKey, cart);
				renderCart();
				updateBadge();
				closeSchedule();
				const content = backdrop.querySelector(".reservation-cart-content");
				content.innerHTML = '<div class="reservation-cart-empty"><span>✓</span><h3>Reserva realizada</h3><p></p></div>';
				content.querySelector("p").textContent = `${datos.mensaje} Código: ${datos.reserva.codigo}.`;
				backdrop.querySelector(".reservation-confirm-button").hidden = true;
			} catch (requestError) {
				error.textContent = requestError.message || "No se pudo registrar la reserva.";
			} finally {
				confirmButton.disabled = false;
			}
		});
	};

	const updateBadge = () => {
		const count = document.querySelector(".reservation-cart-count");
		const button = document.querySelector(".reservation-cart-button");
		if (!count || !button) return;
		count.textContent = String(cart.length);
		count.hidden = cart.length === 0;
		button.setAttribute("aria-label", `Abrir carrito de reservas, ${cart.length} producto${cart.length === 1 ? "" : "s"}`);
	};

	const renderCart = () => {
		const content = document.querySelector(".reservation-cart-content");
		const confirm = document.querySelector(".reservation-confirm-button");
		const total = document.querySelector(".reservation-cart-total");
		if (!content || !confirm || !total) return;
		confirm.hidden = false;
		updateBadge();

		if (!cart.length) {
			content.innerHTML = '<div class="reservation-cart-empty"><span>🛒</span><h3>Tu carrito está vacío</h3><p>Elegí un producto para realizar una reserva.</p></div>';
			total.textContent = currency.format(0);
			confirm.disabled = true;
			return;
		}

		confirm.disabled = false;
		content.innerHTML = "";
		let sum = 0;
		cart.forEach((item, index) => {
			sum += item.price * item.quantity;
			const row = document.createElement("article");
			row.className = "reservation-cart-item";
			const details = [
				item.talle ? `Talle: ${item.talle}` : "",
				item.color ? `Color: ${item.color}` : "",
				`Cantidad: ${item.quantity}`
		 ].filter(Boolean).join(" · ");
			row.innerHTML = `
				<img src="${item.image}" alt="">
				<div class="reservation-cart-item-info">
					<h3></h3>
					<p>${details}</p>
					<strong class="reservation-cart-item-total">${currency.format(item.price * item.quantity)}</strong>
				</div>
				<button type="button" class="reservation-item-remove" aria-label="Eliminar ${item.name}" data-index="${index}">&times;</button>`;
			row.querySelector("h3").textContent = item.name;
			if (item.quantity > 1) {
				const unitPrice = document.createElement("span");
				unitPrice.className = "reservation-cart-unit-price";
				unitPrice.textContent = `${currency.format(item.price)} por unidad`;
				row.querySelector(".reservation-cart-item-total").after(unitPrice);
			}
			content.append(row);
		});
		total.textContent = currency.format(sum);
		content.querySelectorAll(".reservation-item-remove").forEach((button) => {
			button.addEventListener("click", () => {
				cart.splice(Number(button.dataset.index), 1);
				saveArray(storageKey, cart);
				renderCart();
			});
		});
	};

	const getSelectedColor = () => {
		const activeColor = document.querySelector(".color-btn.activo");
		if (activeColor?.dataset.color) return activeColor.dataset.color;
		const details = [...document.querySelectorAll(".detalles li")].find((item) =>
			item.firstElementChild?.textContent.trim().toLowerCase() === "color"
		);
		return details?.lastElementChild?.textContent.trim() || "";
	};

	const addCurrentProduct = (event) => {
		event.preventDefault();
		const ficha = document.querySelector(".ficha-producto");
		if (!ficha) return;

		const quantityInput = ficha.querySelector('input[id^="cantidad-"]');
		const sizeSelect = ficha.querySelector('select[id^="talle-"]');
		const product = {
			id: `${location.pathname.split("/").pop()}-${Date.now()}`,
			productKey: ficha.dataset.productKey || productKeyByPage[location.pathname.split("/").pop().toLowerCase()] || "",
			name: ficha.querySelector("h1")?.textContent.trim() || "Producto",
			price: parsePrice(ficha.querySelector(".precio")?.textContent),
			quantity: Math.min(2, Math.max(1, Number.parseInt(quantityInput?.value, 10) || 1)),
			talle: sizeSelect?.value || "",
			color: getSelectedColor(),
			image: ficha.querySelector(".carousel-track img")?.getAttribute("src") || "",
			page: location.href
		};

		cart.push(product);
		saveArray(storageKey, cart);
		updateBadge();
		renderCart();
	};

	document.addEventListener("DOMContentLoaded", () => {
		ensureStyles();
		createCartUI();
		updateBadge();
		renderCart();
		document.querySelectorAll(".boton-reserva").forEach((button) => {
			button.addEventListener("click", addCurrentProduct);
		});
		document.querySelectorAll(".color-btn").forEach((button) => {
			button.addEventListener("click", () => {
				document.querySelectorAll(".color-btn").forEach((item) => item.classList.remove("activo"));
				button.classList.add("activo");
				const label = document.querySelector("#colorSeleccionado");
				if (label) label.textContent = button.dataset.color;
			});
		});
	});
})();

// Seccion de opiniones
const opinionsStorageKey = "mst-opiniones";
const opinionsResetKey = "mst-opiniones-reset11";
const readOpinions = () => {
	try {
		const savedOpinions = JSON.parse(localStorage.getItem(opinionsStorageKey));
		return Array.isArray(savedOpinions) ? savedOpinions : [];
	} catch {
		return [];
	}
};

const saveOpinions = (opinions) => {
	try {
		localStorage.setItem(opinionsStorageKey, JSON.stringify(opinions));
		return true;
	} catch {
		return false;
	}
};

const getRegisteredName = () => {
	try {
		return localStorage.getItem("mst-usuario-nombre") || "Comunidad educativa";
	} catch {
		return "Comunidad educativa";
	}
};

const visibleOpinionsLimit = 6;

const renderOpinions = (opinions, opinionsList) => {
	opinionsList.replaceChildren();

	if (opinions.length === 0) {
		const emptyMessage = document.createElement("p");
		emptyMessage.className = "opinions-empty";
		emptyMessage.textContent = "Todavía no hay comentarios.";
		opinionsList.append(emptyMessage);
		return;
	}

	opinions.forEach((opinion, index) => {
		const card = document.createElement("article");
		card.className = "opinion-card";
		card.hidden = index >= visibleOpinionsLimit;

		const quote = document.createElement("p");
		quote.className = "opinion-message";
		quote.textContent = `“${opinion.message}”`;

		const author = document.createElement("p");
		author.className = "opinion-author";
		author.textContent = opinion.name;

		card.append(quote, author);
		opinionsList.append(card);
	});

	if (opinions.length > visibleOpinionsLimit) {
		const toggleButton = document.createElement("button");
		toggleButton.className = "opinions-toggle";
		toggleButton.type = "button";
		toggleButton.setAttribute("aria-expanded", "false");
		toggleButton.setAttribute("aria-label", "Mostrar más comentarios");
		toggleButton.textContent = "↓";

		toggleButton.addEventListener("click", () => {
			const isExpanded = toggleButton.getAttribute("aria-expanded") === "true";
			opinionsList.querySelectorAll(".opinion-card").forEach((card, index) => {
				if (index >= visibleOpinionsLimit) {
					card.hidden = isExpanded;
				}
			});
			toggleButton.setAttribute("aria-expanded", String(!isExpanded));
			toggleButton.setAttribute("aria-label", isExpanded ? "Mostrar más comentarios" : "Ocultar comentarios");
			toggleButton.textContent = isExpanded ? "↓" : "↑";
		});

		opinionsList.append(toggleButton);
	}
};

document.addEventListener("DOMContentLoaded", () => {
	const opinionForm = document.querySelector("#opinion-form");
	const opinionsList = document.querySelector("#opinions-list");
	const opinionStatus = document.querySelector("#opinion-status");
	const opinionMessage = document.querySelector("#opinion-message");

	if (!opinionForm || !opinionsList || !opinionStatus || !opinionMessage) {
		return;
	}

	const resizeOpinionMessage = () => {
		opinionMessage.style.height = "auto";
		opinionMessage.style.height = `${opinionMessage.scrollHeight}px`;
	};

	opinionMessage.addEventListener("input", resizeOpinionMessage);
	resizeOpinionMessage();

	if (!localStorage.getItem(opinionsResetKey)) {
		localStorage.removeItem(opinionsStorageKey);
		localStorage.setItem(opinionsResetKey, "true");
	}

	let opinions = readOpinions();
	renderOpinions(opinions, opinionsList);

	opinionForm.addEventListener("submit", (event) => {
		event.preventDefault();

		const formData = new FormData(opinionForm);
		const message = formData.get("message").trim();

		if (!message) {
			opinionStatus.textContent = "Escribí tu opinión antes de publicarla.";
			return;
		}

		const newOpinion = { name: getRegisteredName(), message };
		opinions = [newOpinion, ...opinions];

		if (!saveOpinions(opinions)) {
			opinionStatus.textContent = "No se pudo guardar la opinión en este navegador.";
			return;
		}

		renderOpinions(opinions, opinionsList);
		opinionForm.reset();
		resizeOpinionMessage();
		opinionStatus.textContent = "Tu opinión fue publicada.";
	});
});

// PERFIL DE USUARIO
// Consulta el estado de la sesión y adapta el menú de navegación al usuario actual.
document.addEventListener("DOMContentLoaded", async () => {
	const navigation = document.querySelector(".main-nav");

	if (!navigation) {
		return;
	}

	navigation.querySelectorAll('a[href="administrador.html"]').forEach((link) => link.remove());

	try {
		const response = await fetch("../../backend/sesion.php", {
			credentials: "same-origin",
			headers: { Accept: "application/json" }
		});
		const session = await response.json();

		if (session.autenticado) {
			renderAuthenticatedMenu(navigation, session);
		}
	} catch (error) {
		// Si la página se abre sin servidor PHP, conservamos el menú público original.
		console.warn("No se pudo consultar la sesión del usuario.", error);
	}
});

// Crea las iniciales que se muestran dentro del avatar del botón de perfil.
const getProfileInitials = (user) => {
	const firstName = (user.nombre || "").trim().charAt(0);
	const lastName = (user.apellido || "").trim().charAt(0);
	return `${firstName}${lastName}`.toUpperCase() || "U";
};

const renderAuthenticatedMenu = (navigation, session) => {
	navigation.querySelectorAll("a").forEach((link) => {
		const href = link.getAttribute("href") || "";
		const text = link.textContent.toLowerCase();
		const isAuthenticationLink = href.includes("formulario.html")
			|| href.includes("registro.html")
			|| href.includes("register.html")
			|| text.includes("iniciar sesión")
			|| text.includes("registrarse");

		if (isAuthenticationLink) {
			link.remove();
		}
	});

	const esAdministrador = session.tipo === "administrador";
	if (esAdministrador && !navigation.querySelector('a[href="administrador.html"]')) {
		const panelLink = document.createElement("a");
		panelLink.href = "administrador.html";
		panelLink.textContent = "Panel";
		navigation.insertBefore(panelLink, navigation.querySelector(".profile-menu"));
	}

	if (!navigation.querySelector(".profile-menu")) {
		const profileMenu = document.createElement("div");
		const user = session.usuario || session.administrador || session;
		profileMenu.className = "profile-menu";
		profileMenu.innerHTML = `
			<button class="profile-button" type="button" aria-label="Cuenta de ${escapeHtml(user.nombre || "usuario")}" title="${escapeHtml(user.nombre || "Mi perfil")}" aria-expanded="false" aria-controls="profile-panel">
				<span class="profile-avatar" aria-hidden="true">${getProfileInitials(user)}</span>
				<span class="profile-name">${escapeHtml(user.nombre || "Mi perfil")}</span>
			</button>
			<div class="profile-panel" id="profile-panel" hidden>
				<button class="profile-option" type="button" data-profile-action="settings">Configuración</button>
				<button class="profile-option profile-logout" type="button" data-profile-action="logout">Cerrar sesión</button>
			</div>`;
		navigation.append(profileMenu);
		bindProfileMenu(profileMenu, session);
	}

	const profileMenu = navigation.querySelector(".profile-menu");
	const panelLink = navigation.querySelector('a[href="administrador.html"]');
	const menuToggle = document.querySelector(".menu-toggle");
	const placeProfileMenu = () => {
		const isVerySmallScreen = window.matchMedia("(max-width: 500px)").matches;
		const isHamburgerVisible = menuToggle
			&& window.getComputedStyle(menuToggle).display !== "none";

		if (isVerySmallScreen && isHamburgerVisible) {
			navigation.append(profileMenu);
			if (panelLink) {
				navigation.insertBefore(panelLink, profileMenu);
			}
		} else if (isHamburgerVisible) {
			if (panelLink && panelLink.parentElement !== navigation) {
				navigation.append(panelLink);
			}
			menuToggle.after(profileMenu);
		} else {
			navigation.append(profileMenu);
			if (panelLink) {
				navigation.insertBefore(panelLink, profileMenu);
			}
		}
	};

	placeProfileMenu();
	window.addEventListener("resize", placeProfileMenu);
};

// Escapa texto antes de insertarlo en el HTML creado dinámicamente.
const escapeHtml = (value) => String(value)
	.replaceAll("&", "&amp;")
	.replaceAll("<", "&lt;")
	.replaceAll(">", "&gt;")
	.replaceAll('"', "&quot;")
	.replaceAll("'", "&#039;");

// Conecta el botón del avatar con el panel de opciones del perfil.
const bindProfileMenu = (profileMenu, session) => {
	const profileButton = profileMenu.querySelector(".profile-button");
	const profilePanel = profileMenu.querySelector(".profile-panel");

	profileButton.addEventListener("click", () => {
		const isOpen = profileButton.getAttribute("aria-expanded") === "true";
		profileButton.setAttribute("aria-expanded", String(!isOpen));
		profilePanel.hidden = isOpen;
	});

	const settingsButton = profileMenu.querySelector('[data-profile-action="settings"]');
	if (settingsButton) {
		settingsButton.addEventListener("click", () => {
			openProfileDialog(session);
			profilePanel.hidden = true;
			profileButton.setAttribute("aria-expanded", "false");
		});
	}

	profileMenu.querySelector('[data-profile-action="logout"]').addEventListener("click", () => {
		// El backend destruye la sesión y devuelve a la página de inicio.
		window.location.href = "../../backend/logout.php";
	});
};

// Muestra un formulario reutilizable para modificar la información del usuario.
const openProfileDialog = async (session) => {
	let user = session.usuario || session.administrador || session;

	try {
		const response = await fetch("../../backend/perfil.php", {
			credentials: "same-origin",
			headers: { Accept: "application/json" }
		});
		const profileResponse = await response.json();
		if (profileResponse.ok) {
			user = profileResponse.usuario;
		}
	} catch (error) {
		console.warn("No se pudo cargar la configuración del perfil.", error);
	}

	const dialog = document.createElement("dialog");
	dialog.className = "profile-dialog";
	dialog.style.left = "auto";
	dialog.style.right = "24px";
	dialog.style.top = "50%";
	dialog.style.transform = "translateY(-50%)";
	dialog.style.margin = "0";
	dialog.innerHTML = `
		<form class="profile-form" method="dialog">
			<div class="profile-dialog-header">
				<div>
					<p class="profile-kicker">Mi cuenta</p>
					<h2>Configuración del perfil</h2>
				</div>
				<button class="profile-close" type="button" aria-label="Cerrar configuración">×</button>
			</div>
			<div class="profile-fields">
				<label>Nombre<input name="nombre" value="${escapeHtml(user.nombre || "")}" required></label>
				<label>Apellido<input name="apellido" value="${escapeHtml(user.apellido || "")}" required></label>
				<label>DNI<input name="dni" value="${escapeHtml(user.dni || "")}" required></label>
				<label>Teléfono<input name="telefono" value="${escapeHtml(user.telefono || "")}" required></label>
				<label class="profile-field-wide">Email<input name="email" type="email" value="${escapeHtml(user.email || "")}" required></label>
				<label class="profile-field-wide">Nueva contraseña <small>(opcional)</small><input name="password" type="password" minlength="6" autocomplete="new-password"></label>
			</div>
			<p class="profile-status" role="status"></p>
			<div class="profile-dialog-actions">
				<button class="profile-cancel" type="button">Cancelar</button>
				<button class="profile-save" type="submit">Guardar cambios</button>
			</div>
		</form>`;

	document.body.append(dialog);
	dialog.showModal();
	bindProfileDialog(dialog);
};

// Envía los cambios al backend y actualiza el menú cuando se guardan correctamente.
const bindProfileDialog = (dialog) => {
	const form = dialog.querySelector(".profile-form");
	const status = dialog.querySelector(".profile-status");

	const closeDialog = () => {
		dialog.close();
		dialog.remove();
	};

	dialog.querySelector(".profile-close").addEventListener("click", closeDialog);
	dialog.querySelector(".profile-cancel").addEventListener("click", closeDialog);

	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		status.textContent = "Guardando cambios...";

		try {
			const response = await fetch("../../backend/perfil.php", {
				method: "POST",
				body: new FormData(form),
				credentials: "same-origin",
				headers: { Accept: "application/json" }
			});
			const result = await response.json();

			if (!result.ok) {
				status.textContent = result.mensaje;
				return;
			}

			status.textContent = result.mensaje;
			setTimeout(closeDialog, 700);
			window.location.reload();
		} catch (error) {
			status.textContent = "No se pudo conectar con el servidor.";
		}
	});
};
