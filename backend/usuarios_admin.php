<?php
require_once 'iniciar_sesion.php';
header('Content-Type: application/json; charset=utf-8');

function responder_usuarios_admin(array $datos, int $codigo = 200): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    responder_usuarios_admin(['ok' => false, 'mensaje' => 'Método no permitido.'], 405);
}

if (($_SESSION['tipo'] ?? '') !== 'administrador' || empty($_SESSION['id_administrador'])) {
    responder_usuarios_admin(['ok' => false, 'mensaje' => 'Necesitás una sesión de administrador.'], 403);
}

require_once 'conexion.php';

try {
    $stmt = $pdo->prepare(
        'SELECT id_administrador
         FROM administradores
         WHERE id_administrador = :id AND email = :email AND activo = 1'
    );
    $stmt->execute([
        ':id' => (int) $_SESSION['id_administrador'],
        ':email' => $_SESSION['email'] ?? ''
    ]);

    if (!$stmt->fetch()) {
        session_unset();
        session_destroy();
        responder_usuarios_admin(['ok' => false, 'mensaje' => 'La sesión de administrador ya no está activa.'], 403);
    }

    $stmt = $pdo->query(
        'SELECT id_usuario, nombre, apellido, dni, telefono, email, fecha_registro, activo
         FROM usuarios
         ORDER BY apellido, nombre, id_usuario'
    );

    responder_usuarios_admin(['ok' => true, 'usuarios' => $stmt->fetchAll()]);
} 
catch (PDOException $error) {
    error_log('No se pudo consultar la lista de usuarios del panel: ' . $error->getMessage());
    responder_usuarios_admin(['ok' => false, 'mensaje' => 'No se pudo consultar la lista de usuarios.'], 500);
}
?>
