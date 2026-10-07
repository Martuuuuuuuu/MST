<?php
session_start();
require_once 'conexion.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($email === '' || $password === '') {
        header("Location: ../frontend/html/formulario.html?error=Completá todos los campos.");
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