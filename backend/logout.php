<?php
require_once 'iniciar_sesion.php';
session_destroy();
header("Location: ../frontend/html/inicio.html");
exit;
?>