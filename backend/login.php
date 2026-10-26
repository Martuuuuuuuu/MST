<?php
require_once 'iniciar_sesion.php';
require_once 'conexion.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($email === '' || $password === '') {
        header("Location: ../frontend/html/formulario.html?error=Completá todos los campos.");
        exit;
    }

    $stmt = $pdo->prepare(
        'SELECT id_administrador, nombre, apellido, email, password_hash
         FROM administradores
         WHERE email = :email AND activo = 1'
    );
    $stmt->execute(['email' => $email]);
    $administrador = $stmt->fetch();

    if ($administrador) {
        if (!password_verify($password, $administrador['password_hash'])) {
            header("Location: ../frontend/html/formulario.html?error=Email o contraseña incorrectos.");
            exit;
        }

        session_regenerate_id(true);
        $_SESSION = [];
        $_SESSION['tipo'] = 'administrador';
        $_SESSION['id_administrador'] = $administrador['id_administrador'];
        $_SESSION['nombre'] = $administrador['nombre'];
        $_SESSION['apellido'] = $administrador['apellido'];
        $_SESSION['email'] = $administrador['email'];

        header("Location: ../frontend/html/inicio.html");
        exit;
    }

    // Si no se autenticó como administrador, comprobamos una cuenta común.
    $sql = "SELECT * FROM usuarios WHERE email = :email AND activo = 1";
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['email' => $email]);

    $usuario = $stmt->fetch();

    if ($usuario && password_verify($password, $usuario['password_hash'])) {

        session_regenerate_id(true);
        $_SESSION = [];
        $_SESSION['tipo'] = 'usuario';
        $_SESSION['id_usuario'] = $usuario['id_usuario'];
        $_SESSION['nombre'] = $usuario['nombre'];
        $_SESSION['email'] = $usuario['email'];

        // Todos vuelven a la página principal
        header("Location: ../frontend/html/inicio.html");
        exit;
    }

    /* SI NO COINCIDE CON NINGUNA TABLA*/
    header("Location: ../frontend/html/formulario.html?error=Email o contraseña incorrectos.");
    exit;
}
header("Location: ../frontend/html/formulario.html");
exit;
?>
