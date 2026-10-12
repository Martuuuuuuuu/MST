<?php
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Productos | Cooperadora EEST N°1</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Pahawh+Hmong&family=Nunito:ital,wght@0,200..1000;1,200..1000&family=PT+Serif:ital,wght@0,400;0,700;1,400;1,700&family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../styles/tienda.css">
    <link rel="stylesheet" href="../styles/perfil.css">
</head>
<body>
    <header class="site-header">
        <a class="brand" href="inicio.html">
            <img class="brand-logo" src="../img/logos/cooperadora.png" alt="Logo de la cooperadora">
            <span class="brand-text">Cooperadora <small>Escuela Técnica N°1 Eduardo Ader</small></span>
        </a>
        <button class="menu-toggle" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="main-navigation">
            <span></span>
            <span></span>
            <span></span>
        </button>
        <nav class="main-nav" id="main-navigation" aria-label="Navegación principal">
            <a href="inicio.html">Inicio</a>
            <a href="inicio.html#equipo">Equipo</a>
            <a href="inicio.html#opiniones">Opiniones</a>
            <a class="current" aria-current="page" href="tienda.html">Productos</a>
            <a href="formulario.html">Iniciar sesión</a>
            <a href="registro.html">Registrarse</a>
        </nav>
    </header>
    <main>
        <div class="catalog-hero">
            <h2>Productos disponibles</h2>
        </div>
        <section class="los-productos" aria-label="Catálogo de productos">
            <a href="cuadernillos.html">
                <div class="cuadernillo">
                    <div class="producto-imagen">
                        <img src="../img/productos/cuadernoComunicados1.jpeg" alt="Cuaderno de comunicados">
                    </div>
                    <div class="producto-detalle">
                        <p class="producto-precio">$ 10.000</p>
                        <p class="producto-nombre">Cuaderno de comunicados <span>Ciclo lectivo 2027</span></p>
                        <p class="producto-categoria">Material escolar</p>
                    </div>
                </div>
            </a>
            <a href="remera.html">
                <div class="remera"> 
                    <div class="producto-imagen">
                        <img src="../img/productos/remera1.jpeg" alt="Remera EEST1">
                    </div>
                    <div class="producto-detalle">
                        <p class="producto-precio">$ 15.000</p>
                        <p class="producto-nombre">Remera EEST N°1 <span>Algodón</span></p>
                        <p class="producto-categoria">Indumentaria escolar</p>
                    </div>
                </div>
            </a>
            <a href="remeracortazul.html">
                <div class="chomba">
                    <div class="producto-imagen">
                        <img src="../img/productos/remeracortazul1.jpeg" alt="remera azul EEST1">
                    </div>
                    <div class="producto-detalle">
                        <p class="producto-precio">$ 20.000</p>
                        <p class="producto-nombre">Chomba EEST N°1 <span>Azul institucional</span></p>
                        <p class="producto-categoria">Indumentaria escolar</p>
                    </div>
                </div>
            </a>
            <a href="buzo.html">
                <div class="buzo">
                    <div class="producto-imagen">
                        <img src="../img/productos/buzo1.jpeg" alt="Buzo EEST1">
                    </div>
                    <div class="producto-detalle">
                        <p class="producto-precio">$ 30.000</p>
                        <p class="producto-nombre">Buzo EEST N°1 <span>Algodón</span></p>
                        <p class="producto-categoria">Indumentaria escolar</p>
                    </div>
                </div>
            </a>
        </section>
    </main>
    <footer class="site-footer">
        <div class="footer-content">
            <div class="footer-brand">
                <a class="footer-logo" href="inicio.html#inicio">Cooperadora <small>Escolar</small></a>
                <span>Trabajamos para acompañar y fortalecer a nuestra comunidad educativa.</span>
                <a class="footer-action" href="tienda.html">Conocé nuestros productos <span aria-hidden="true">→</span></a>
            </div>
            <div class="footer-column">
                <h2><span class="footer-heading-icon icon-clock" aria-hidden="true"></span> Atención</h2>
                <p>Lunes a viernes<br><strong>12:00 a 17:00 hs</strong></p>
            </div>
            <div class="footer-column">
                <h2><span class="fa fa-user-circle-o" aria-hidden="true"></span> Contacto</h2>
                <div class="footer-socials">
                    <a href="https://www.instagram.com/cooperadoraetuno/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><img src="../img/logos/instagram.png" alt=""><span>@cooperadoraetuno</span></a>
                    <a href="https://www.facebook.com/cooperadoraetuno" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><img src="../img/logos/facebook.png" alt=""><span>@Asoc.Cooperadora Tecnica 1. VL</span></a>
                    <a href="https://mail.google.com/mail/u/0/?tab=rm&ogbl#inbox?compose=CllgCJNvwPHwtNwfVxHcxbZHlqFLBWMBVCcSrnmMbrhGnzsMdmbMWwWgLNNGBmxVJHKDWVHbWGq" target="_blank" rel="noopener noreferrer" aria-label="Telegram"><img src="../img/logos/gmail.png" alt=""><span>cooperadoraet1@gmail.com</span></a>
                    <a href="https://t.me/s/eest1?before=265" target="_blank" rel="noopener noreferrer" aria-label="Telegram"><img src="../img/logos/telegram.png" alt=""><span>EESTN°1</span></a>
                </div>
            </div>
            <div class="footer-column footer-links">
                <h2><span class="footer-heading-icon icon-explore" aria-hidden="true"></span> Explorar</h2>
                <a href="inicio.html">Inicio</a>
                <a href="inicio.html#equipo">Equipo</a>
                <a href="https://eest.tecnica1vl.org/" target="_blank" rel="noopener noreferrer">Pagina principal</a>
                <a href="tienda.html">Productos</a>
                <a href="inicio.html#opiniones">Opiniones</a>

            </div>
        </div>
        <div class="footer-bottom">
            <span>© 2026 Cooperadora EEST N°1. Todos los derechos reservados.</span>
            <span>Proyecto MST · Sitio web institucional</span>
        </div>
    </footer>
    <script src="../javascript/Script.js"></script>
</body>
</html>
?>