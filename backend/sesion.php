<?php
// Inicia la sesión existente para poder consultar al usuario actual.
require_once 'iniciar_sesion.php';
header('Content-Type: application/json; charset=utf-8');

// Devuelve una respuesta JSON consistente para que el frontend pueda procesarla.
function responder(array $datos, int $codigo = 200): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

// Si no hay una sesión activa, informamos al frontend que la persona no inició sesión.
if (empty($_SESSION['tipo']) || empty($_SESSION['nombre'])) {
    responder(['autenticado' => false]);
    
}

require_once 'conexion.php';

if ($_SESSION['tipo'] === 'administrador') {
    $emailAdministrador = (string) ($_SESSION['email'] ?? '');
    $stmt = $pdo->prepare(
        'SELECT id_administrador, nombre, apellido, email
         FROM administradores
         WHERE id_administrador = :id AND email = :email AND activo = 1'
    );
    $stmt->execute([
        ':id' => $_SESSION['id_administrador'] ?? 0,
        ':email' => $emailAdministrador
    ]);
    $administrador = $stmt->fetch();

    if (!$administrador) {
        session_unset();
        session_destroy();
        responder(['autenticado' => false]);
    }

    responder([
        'autenticado' => true,
        'tipo' => 'administrador',
        'administrador' => $administrador
    ]);
}

if ($_SESSION['tipo'] !== 'usuario') {
    responder(['autenticado' => false]);
}

// Entregamos únicamente los datos públicos y editables del usuario autenticado.
$stmt = $pdo->prepare(
    'SELECT id_usuario, nombre, apellido, dni, telefono, email
     FROM usuarios
     WHERE id_usuario = :id AND activo = 1'
);
$stmt->execute([':id' => $_SESSION['id_usuario'] ?? 0]);
$usuario = $stmt->fetch();

// Si el usuario fue desactivado o la sesión quedó inválida, se considera cerrada.
if (!$usuario) {
    session_unset();
    session_destroy();
    responder(['autenticado' => false]);
}

responder([
    'autenticado' => true,
    'tipo' => 'usuario',
    'usuario' => $usuario
]);
?>
