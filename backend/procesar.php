<?php
// Procesa el alta de una cuenta nueva (formulario registro.html).
require_once 'conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../frontend/html/registro.html');
    exit;
}

$nombre    = trim($_POST['nombre'] ?? '');
$apellido  = trim($_POST['apellido'] ?? '');
$email     = trim($_POST['email'] ?? '');
$dni       = trim($_POST['dni'] ?? '');
$telefono  = trim($_POST['telefono'] ?? '');
$password  = $_POST['password'] ?? '';
$password2 = $_POST['password2'] ?? '';

$datos = [
    'nombre' => $nombre,
    'apellido' => $apellido,
    'email' => $email,
    'dni' => $dni,
    'telefono' => $telefono,
];

$errores = [];

if ($nombre === '' || $apellido === '' || $email === '' || $dni === '' || $telefono === '') {
    $errores[] = 'Completá todos los campos.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errores[] = 'El email ingresado no es válido.';
}
if (!preg_match('/^.{8,}$/us', $password)) {
    $errores[] = 'La contraseña debe tener al menos 8 caracteres.';
}
if (!preg_match('/\p{Lu}/u', $password) || !preg_match('/[0-9]/', $password)) {
    $errores[] = 'La contraseña debe incluir al menos una mayúscula y al menos un número.';
}
if ($password !== $password2) {
    $errores[] = 'Las contraseñas no coinciden.';
}

if (!empty($errores)) {
    $datos['error'] = implode(' ', $errores);
    header('Location: ../frontend/html/registro.html?' . http_build_query($datos));
    exit;
}

try {
    $stmt = $pdo->prepare(
        'SELECT id_usuario FROM usuarios WHERE email = :email OR dni = :dni LIMIT 1'
    );
    $stmt->execute([
        ':email' => $email,
        ':dni' => $dni,
    ]);

    if ($stmt->fetch()) {
        $datos['error'] = 'Ya existe un usuario con ese email o DNI.';
        header('Location: ../frontend/html/registro.html?' . http_build_query($datos));
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO usuarios (nombre, apellido, dni, telefono, email, password_hash)
         VALUES (:nombre, :apellido, :dni, :telefono, :email, :password_hash)'
    );
    $stmt->execute([
        ':nombre' => $nombre,
        ':apellido' => $apellido,
        ':dni' => $dni,
        ':telefono' => $telefono,
        ':email' => $email,
        ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
    ]);

    header('Location: ../frontend/html/formulario.html?registro=ok&email=' . urlencode($email));
    exit;
} catch (PDOException $e) {
    $datos['error'] = 'No se pudo registrar la cuenta. Revisá los datos e intentá nuevamente.';
    if ((int) $e->errorInfo[1] === 1062) {
        $datos['error'] = 'El email o DNI ya están registrados.';
    }

    header('Location: ../frontend/html/registro.html?' . http_build_query($datos));
    exit;
}
?>