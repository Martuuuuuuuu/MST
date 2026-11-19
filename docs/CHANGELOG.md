# Historial de cambios

Todos los cambios relevantes realizados en el proyecto MST y en su documentación se registran en este archivo.

## [v0.11.0] - 2026-11-15 - no estable

### Añadido

* Se implementó el sistema de reservas, incorporando el funcionamiento del carrito de compras para permitir la selección y organización de los productos.
* Se desarrolló el apartado de reservas dentro del panel administrativo para facilitar la consulta y gestión de las solicitudes.
* Se incorporó una sección de analítica para visualizar información general sobre la actividad del sistema.
* Se agregó un nuevo apartado de finanzas destinado a la organización y consulta de los movimientos económicos de la Cooperadora.

### Corregido

* Se solucionaron problemas relacionados con la carga y visualización de los productos.
* Se realizaron ajustes en la integración del carrito de compras y el sistema de reservas.

---

## [v0.10.0] - 2026-10-30 - no estable

### Añadido

* Se incorporaron nuevos productos al catálogo y se organizaron en diferentes subsecciones dentro del panel administrativo.
* Se desarrolló el apartado de usuarios en el dashboard, estableciendo una diferenciación entre las cuentas de usuarios y administradores.
* Se agregaron nuevas imágenes para acompañar la organización de las futuras subsecciones de productos.
* Se incorporaron nuevos apartados al panel administrativo para ampliar las herramientas de gestión.

### Cambiado

* Se mejoró la presentación de las tarjetas de productos en la tienda.
* Se realizaron modificaciones en la organización y visualización del apartado de productos del dashboard.
* Se incorporó un menú de navegación desplegable en el panel administrativo para facilitar el acceso a sus diferentes secciones.
* Se añadieron animaciones de transición al interactuar con los distintos apartados del panel.

---

## [v0.9.0] - 2026-10-09 - no estable

### Añadido

* Se desarrolló una primera versión del panel de administración, comenzando por su apartado de inicio.
* Se incorporó nuevamente el panel administrativo después de reorganizar y recuperar su estructura de desarrollo.
* Se agregaron las carpetas destinadas a la documentación individual de los integrantes y al registro de cambios del proyecto.

### Corregido

* Se realizaron correcciones en el sistema de inicio de sesión para mejorar su funcionamiento.

### Documentación

* Se incorporó el archivo `CHANGELOG.md` para registrar las modificaciones realizadas durante el desarrollo.
* Se actualizaron diferentes apartados del README para mantener organizada la información del proyecto.
* Se completó el informe correspondiente al desarrollo del sistema.

---

## [v0.8.0] - 2026-10-01 - no estable

### Añadido

* Se implementó el perfil del usuario luego de registrarse, incorporando la posibilidad de consultar y gestionar sus datos personales.
* Se modificó el sistema de desplazamiento de la página para indicar en la barra de navegación en qué sección se encuentra actualmente el usuario.

### Cambiado

* Se actualizó la navegación de la página para mejorar la identificación de la sección activa durante el desplazamiento.

---

## [v0.7.0] - 2026-09-23 - no estable

### Añadido

* Se implementó el perfil del usuario y la configuración necesaria para modificar sus datos personales.

### Corregido

* Se actualizaron los productos y se corrigieron errores relacionados con la visualización del footer.

---

## [v0.6.0] - 2026-09-20 - no estable

### Añadido

* Se implementó la estructura SQL de la base de datos dentro del backend.
* Se integraron las diferentes ramas de desarrollo en una sola rama para posteriormente pasar los cambios a `main`.

### Cambiado

* Se modificó el nombre del campo `contraseña` por `password` para coincidir con la estructura de la base de datos y solucionar problemas en el inicio de sesión y registro.
* Se corrigieron las mayúsculas utilizadas en los nombres de las imágenes.

### Documentación

* Se modificó el archivo `CHANGELOG.md`.

---

## [v0.5.0] - 2026-09-19 - no estable

### Añadido

* Se incorporó la posibilidad de seleccionar el color de las remeras de manga corta.
* Se configuró la protección Dual-Remote para el repositorio.

### Cambiado

* Se modificaron los productos disponibles en la tienda.
* Se cambió el nombre de la carpeta `frontendnew` a `frontend` para organizar la estructura del proyecto.
* Se realizaron modificaciones en los nombres de diferentes archivos del proyecto.

---

## [v0.4.0] - 2026-09-16 - no estable

### Añadido

* Se implementó el sistema de inicio de sesión.
* Se incorporó una animación en la portada de inicio.

### Cambiado

* Se modificó la barra de navegación de la tienda y se actualizaron los íconos utilizados en la sección del administrador.
* Se modificó la sección de tienda mientras continuaba su desarrollo.
* Se eliminaron archivos de configuración innecesarios de `.vscode`.

---

## [v0.3.0] - 2026-09-15 - no estable

### Añadido

* Se implementó el panel de administración.
* Se incorporaron nuevas modificaciones en la sección de la tienda.

### Cambiado

* Se modificó la portada de inicio y el apartado de productos.

### Documentación

* Se actualizó el README con información sobre la base de datos y sus campos.

---

## [v0.2.0] - 2026-09-10 - no estable

### Añadido

* Se implementaron las imágenes correspondientes al cuaderno de comunicados.
* Se incorporaron las secciones de Equipo y Opiniones.
* Se agregó la redirección al correo de Gmail de la Cooperadora.
* Se incorporaron modificaciones y contenido adicional en la sección de Equipo.

### Cambiado

* Se modificó la pantalla de inicio y se incorporó el footer.
* Se definieron los colores utilizados para el fondo de la pantalla de inicio.
* Se actualizó y finalizó la sección de Opiniones.

---

## [v0.1.0] - 2026-08-27 - no estable

### Añadido

* Se creó el prototipo inicial de la pantalla de inicio.
* Se realizó el primer diseño de la portada de inicio de la Cooperadora.
* Se creó el código JavaScript inicial relacionado con la portada de inicio.

### Cambiado

* Se realizaron modificaciones en la estructura de carpetas.
* Se actualizó la lista de archivos del backend incluida en el README.
* Se creó y actualizó el README general del proyecto.

### Añadido

* Se implementó `setup` en el backend.
* Se implementó `producto.php` en el backend.
* Se implementó `logout` en el backend.
* Se implementó `login.php` en el backend.
* Se incorporó la carga de productos mediante PHP.

### Corregido

* Se eliminaron archivos duplicados del proyecto y una carpeta duplicada del backend.

---

## [v0.0.2] - 2026-07-02 - no estable

### Añadido

* Se agregaron las clases necesarias y se modificaron los estilos de la página.
* Se incorporaron las páginas HTML correspondientes a remeras, cuadernos de comunicados, chombas y buzos.
* Se creó el HTML correspondiente al sistema de reservas.
* Se agregaron archivos JavaScript vacíos como parte de la estructura inicial.

### Cambiado

* Se cambió el nombre de la carpeta `enlace1` por `tienda`.
* Se agregó la descripción de la Cooperadora y de la tienda.
* Se realizaron ajustes de zoom en la página.

---

## [v0.0.1] - 2026-06-30 - no estable

### Añadido

* Se creó la estructura inicial del proyecto web.
* Se agregó el README y se realizaron las primeras modificaciones del proyecto.
* Se separaron los integrantes del proyecto y se realizaron los primeros ajustes de estilos.
* Se incorporaron avances iniciales del diseño web.
* Se mejoró la barra de navegación y otros elementos de la interfaz.
* Se agregó la información sobre el proyecto y la sección "Nosotros" al README.
* Se agregó una imagen de los integrantes.

### Cambiado

* Se corrigieron errores de ortografía, tildes y formato en el README.
* Se modificó la estructura de la carpeta `docs`.
* Se amplió y mejoró progresivamente la estructura y contenido del README.
* Se eliminaron archivos `.vscode` innecesarios del frontend.

### Añadido

* Se comenzó la conexión de la base de datos con el formulario.
* Se implementó la conexión con la base de datos.
* Se logró el funcionamiento de la conexión entre el formulario y la base de datos.
* Se actualizó la carpeta grupal dentro de `docs`.

### Corregido

* Se realizaron mejoras en la estructura y organización del README.

---

## Estado actual

El proyecto MST continúa en desarrollo. El sitio web cuenta con avances en la interfaz pública, la tienda online, el catálogo de productos, el carrito de compras, el sistema de reservas, el inicio de sesión y el perfil de usuario. Además, se desarrolló un panel administrativo que permite gestionar productos, usuarios, reservas y diferentes aspectos relacionados con la actividad de la Cooperadora. También se incorporaron apartados de finanzas y analítica para ampliar las herramientas de administración y consulta. Los cambios continúan integrándose, probándose y perfeccionándose para completar las funcionalidades previstas.