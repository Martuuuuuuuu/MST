# Historial de cambios
Todos los cambios relevantes realizados en el proyecto MST y en su documentación se registran en este archivo

---

## [v0.8.0] - 2026-10-01 - no estable

### Añadido

* Se implementó el perfil del usuario luego de registrarse, incorporando la posibilidad de consultar y gestionar sus datos personales. (#9e02a87, #03315d8)
* Se modificó el sistema de desplazamiento de la página para indicar en la barra de navegación en qué sección se encuentra actualmente el usuario. (#9e02a87, #03315d8)

### Cambiado

* Se actualizó la navegación de la página para mejorar la identificación de la sección activa durante el desplazamiento. (#03315d8)

---

## [v0.7.0] - 2026-09-23 - no estable

### Añadido

* Se implementó el perfil del usuario y la configuración necesaria para modificar sus datos personales. (#c783b6d)

### Corregido

* Se actualizaron los productos y se corrigieron errores relacionados con la visualización del footer. (#91f7744)

---

## [v0.6.0] - 2026-09-20 - no estable

### Añadido

* Se implementó la estructura SQL de la base de datos dentro del backend. (#ed6ab3a)
* Se integraron las diferentes ramas de desarrollo en una sola rama para posteriormente pasar los cambios a `main`. (#bc7afcb)

### Cambiado

* Se modificó el nombre del campo `contraseña` por `password` para coincidir con la estructura de la base de datos y solucionar problemas en el inicio de sesión y registro. (#baee456)
* Se corrigieron las mayúsculas utilizadas en los nombres de las imágenes. (#4097dfa)

### Documentación

* Se modificó el `CHANGELOG.md`. (#dc1db99)

---

## [v0.5.0] - 2026-09-19 - no estable

### Añadido

* Se incorporó la posibilidad de seleccionar el color de las remeras de manga corta. (#05b08ba)
* Se configuró la protección Dual-Remote para el repositorio. (#44f0325)

### Cambiado

* Se modificaron los productos disponibles en la tienda. (#05b08ba)
* Se cambió el nombre de la carpeta `frontendnew` a `frontend` para organizar la estructura del proyecto. (#fff390c)
* Se realizaron modificaciones en los nombres de diferentes archivos del proyecto. (#c2bd573)

---

## [v0.4.0] - 2026-09-16 - no estable

### Añadido

* Se implementó el sistema de inicio de sesión. (#0fa0fcc)
* Se incorporó una animación en la portada de inicio. (#589af48)

### Cambiado

* Se modificó la barra de navegación de la tienda y se actualizaron los íconos utilizados en la sección del administrador. (#cb534a9)
* Se modificó la sección de tienda mientras continuaba su desarrollo. (#b96f741)
* Se eliminaron archivos de configuración innecesarios de `.vscode`. (#b96f741)

---

## [v0.3.0] - 2026-09-15 - no estable

### Añadido

* Se implementó el panel de administración. (#0efb853)
* Se incorporaron nuevas modificaciones en la sección de la tienda. (#0efb853)

### Cambiado

* Se modificó la portada de inicio y el apartado de productos. (#21b2d8c)

### Documentación

* Se actualizó el README con información sobre la base de datos y sus campos. (#d2be4f4)

---

## [v0.2.0] - 2026-09-10 - no estable

### Añadido

* Se implementaron las imágenes correspondientes al cuaderno de comunicados. (#869701a)
* Se incorporaron las secciones de Equipo y Opiniones. (#7f0d3a3, #e34274a)
* Se agregó la redirección al correo de Gmail de la Cooperadora. (#8c3ba74)
* Se incorporaron modificaciones y contenido adicional en la sección de Equipo. (#a3c2656)

### Cambiado

* Se modificó la pantalla de inicio y se incorporó el footer. (#74b080d)
* Se definieron los colores utilizados para el fondo de la pantalla de inicio. (#6f1071f)
* Se actualizó y finalizó la sección de Opiniones. (#d53237d)

---

## [v0.1.0] - 2026-08-27 - no estable

### Añadido

* Se creó el prototipo inicial de la pantalla de inicio. (#f83953f)
* Se realizó el primer diseño de la portada de inicio de la Cooperadora. (#a147e04)
* Se creó el código JavaScript inicial relacionado con la portada de inicio. (#34874e3)

### Cambiado

* Se realizaron modificaciones en la estructura de carpetas. (#92ef864)
* Se actualizó la lista de archivos del backend incluida en el README. (#faa0164)
* Se creó y actualizó el README general del proyecto. (#5736531, #5a85290)

### Añadido

* Se implementó `setup` en el backend. (#6a74477)
* Se implementó `producto.php` en el backend. (#7932c22)
* Se implementó `logout` en el backend. (#4dabc9c)
* Se implementó `login.php` en el backend. (#8ceba87)
* Se incorporó la carga de productos mediante PHP. (#ad8bc91)

### Corregido

* Se eliminaron archivos duplicados del proyecto y una carpeta duplicada del backend. (#3c48850, #8ceba87)

---

## [v0.0.2] - 2026-07-02 - no estable

### Añadido

* Se agregaron las clases necesarias y se modificaron los estilos de la página. (#34ca72b)
* Se incorporaron las páginas HTML correspondientes a remeras, cuadernos de comunicados, chombas y buzos. (#460645f, #7d34815, #7a1a317, #bad3bb2)
* Se creó el HTML correspondiente al sistema de reservas. (#376cade)
* Se agregaron archivos JavaScript vacíos como parte de la estructura inicial. (#56b44b5)

### Cambiado

* Se cambió el nombre de la carpeta `enlace1` por `tienda`. (#8091ee5)
* Se agregó la descripción de la Cooperadora y de la tienda. (#8091ee5)
* Se realizaron ajustes de zoom en la página. (#b1a4155, #814e351)

---

## [v0.0.1] - 2026-06-30 - no estable

### Añadido

* Se creó la estructura inicial del proyecto web. (#f2db2fa)
* Se agregó el README y se realizaron las primeras modificaciones del proyecto. (#be134b4)
* Se separaron los integrantes del proyecto y se realizaron los primeros ajustes de estilos. (#731fcc3)
* Se incorporaron avances iniciales del diseño web. (#ee34724)
* Se mejoró la barra de navegación y otros elementos de la interfaz. (#322fa8f)
* Se agregó la información sobre el proyecto y la sección "Nosotros" al README. (#e576863)
* Se agregó una imagen de los integrantes. (#c846b0a)

### Cambiado

* Se corrigieron errores de ortografía, tildes y formato en el README. (#d23ce6f, #aeffb8d, #44ff1b8)
* Se modificó la estructura de la carpeta `docs`. (#c466e33)
* Se amplió y mejoró progresivamente la estructura y contenido del README. (#0e592a6, #b67c837, #eab8e70, #ddbac07, #4f8f78e, #05a8adf, #3235513, #10ebbbe, #305ce0a)
* Se eliminaron archivos `.vscode` innecesarios del frontend. (#eedadb8)

### Añadido

* Se comenzó la conexión de la base de datos con el formulario. (#fa2765f)
* Se implementó la conexión con la base de datos. (#3203903)
* Se logró el funcionamiento de la conexión entre el formulario y la base de datos. (#9e37dc7)
* Se actualizó la carpeta grupal dentro de `docs`. (#0f6bbc9)

### Corregido

* Se realizaron mejoras en la estructura y organización del README. (#305ce0a, #10ebbbe, #3235513, #05a8adf, #4f8f78e)

---

## Estado actual

El proyecto MST continúa en desarrollo. El sitio web cuenta con avances en la interfaz, tienda, productos, reservas, sistema de inicio de sesión, perfil de usuario, panel de administración y conexión con la base de datos. Los cambios continúan integrándose y corrigiéndose hasta alcanzar la versión final del proyecto.
