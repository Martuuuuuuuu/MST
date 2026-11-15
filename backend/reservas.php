<?php
require_once __DIR__ . '/iniciar_sesion.php'; 
header('Content-Type: application/json; charset=utf-8');

function responderReservas(array $datos, int $codigo = 200): void //
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function errorReservas(string $mensaje, int $codigo): void
{
    responderReservas(['mensaje' => $mensaje], $codigo);
}

function usuarioAutenticado(): int
{
    if (($_SESSION['tipo'] ?? '') !== 'usuario' || empty($_SESSION['id_usuario'])) {
        errorReservas('Iniciá sesión con una cuenta de usuario para confirmar la reserva.', 401);
    }

    return (int) $_SESSION['id_usuario'];
}

function administradorAutenticado(PDO $pdo): void
{
    if (($_SESSION['tipo'] ?? '') !== 'administrador' || empty($_SESSION['id_administrador'])) {
        errorReservas('Necesitás iniciar sesión como administrador.', 403);
    }

    $stmt = $pdo->prepare(
        'SELECT id_administrador
         FROM administradores
         WHERE id_administrador = :id AND activo = 1'
    );
    $stmt->execute([':id' => (int) $_SESSION['id_administrador']]);
    if (!$stmt->fetchColumn()) {
        errorReservas('La sesión de administrador no es válida.', 403);
    }
}

function estadoFrontend(string $estado): string
{
    switch ($estado) {
        case 'Aceptada':
            return 'preparando';
        case 'Retirada':
            return 'entregada';
        case 'Rechazada':
        case 'Cancelada':
            return 'cancelada';
        default:
            return 'pendiente';
    }
}

function fechaValida(string $fecha): bool
{
    $valor = DateTimeImmutable::createFromFormat('!Y-m-d', $fecha);
    $errores = DateTimeImmutable::getLastErrors();
    return $valor !== false
        && $valor->format('Y-m-d') === $fecha
        && ($errores === false || ($errores['warning_count'] === 0 && $errores['error_count'] === 0));
}

function hoyLocal(): string
{
    return (new DateTimeImmutable('today', new DateTimeZone('America/Argentina/Buenos_Aires')))->format('Y-m-d');
}

function horaValida(string $hora): bool
{
    $valor = DateTimeImmutable::createFromFormat('!H:i', $hora);
    $errores = DateTimeImmutable::getLastErrors();
    return $valor !== false
        && $valor->format('H:i') === $hora
        && ($errores === false || ($errores['warning_count'] === 0 && $errores['error_count'] === 0));
}

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if (!in_array($metodo, ['GET', 'POST', 'PATCH'], true)) {
    header('Allow: GET, POST, PATCH');
    errorReservas('Método no permitido.', 405);
}

require_once __DIR__ . '/conexion.php';

try {
if ($metodo === 'GET') {
    administradorAutenticado($pdo);

    $stmt = $pdo->query(
        'SELECT r.id_reserva, r.fecha_reserva, r.estado, r.observaciones,
                u.nombre AS nombre_cliente, u.apellido AS apellido_cliente, u.email, u.telefono,
                d.cantidad, d.precio_unitario, p.nombre AS nombre_producto,
                t.nombre AS talle, c.nombre AS color
         FROM reservas r
         INNER JOIN usuarios u ON u.id_usuario = r.id_usuario
         LEFT JOIN detalle_reserva d ON d.id_reserva = r.id_reserva
         LEFT JOIN variantes_producto v ON v.id_variante = d.id_variante
         LEFT JOIN productos p ON p.id_producto = v.id_producto
         LEFT JOIN talles t ON t.id_talle = v.id_talle
         LEFT JOIN colores c ON c.id_color = v.id_color
         ORDER BY r.fecha_reserva DESC, r.id_reserva DESC, d.id_detalle ASC'
    );

    $reservas = [];
    foreach ($stmt->fetchAll() as $fila) {
        $id = (int) $fila['id_reserva'];
        if (!isset($reservas[$id])) {
            $observaciones = json_decode((string) ($fila['observaciones'] ?? ''), true);
            $reservas[$id] = [
                'id_reserva' => $id,
                'codigo' => 'RES-' . str_pad((string) $id, 4, '0', STR_PAD_LEFT),
                'cliente' => trim($fila['nombre_cliente'] . ' ' . $fila['apellido_cliente']),
                'email' => $fila['email'],
                'telefono' => $fila['telefono'],
                'fecha_reserva' => $fila['fecha_reserva'],
                'fecha_retiro' => is_array($observaciones) ? ($observaciones['fecha_retiro'] ?? null) : null,
                'hora_retiro' => is_array($observaciones) ? ($observaciones['hora_retiro'] ?? null) : null,
                'estado' => estadoFrontend($fila['estado']),
                'cantidad' => 0,
                'total' => 0.0,
                'productos' => '',
                'items' => []
            ];
        }

        if ($fila['nombre_producto'] === null) {
            continue;
        }

        $nombreProducto = $fila['nombre_producto'];
        $variantes = array_filter([$fila['talle'], $fila['color']]);
        if ($variantes) {
            $nombreProducto .= ' (' . implode(' · ', $variantes) . ')';
        }
        $cantidad = (int) $fila['cantidad'];
        $precio = (float) $fila['precio_unitario'];
        $subtotal = $cantidad * $precio;
        $reservas[$id]['cantidad'] += $cantidad;
        $reservas[$id]['total'] += $subtotal;
        $reservas[$id]['items'][] = [
            'producto' => $nombreProducto,
            'cantidad' => $cantidad,
            'precio_unitario' => $precio,
            'subtotal' => $subtotal
        ];
    }

    foreach ($reservas as &$reserva) {
        $reserva['productos'] = $reserva['items'][0]['producto'] ?? '';
        $reserva['total'] = round($reserva['total'], 2);
    }
    unset($reserva);

    responderReservas(['reservas' => array_values($reservas)]);
}

if ($metodo === 'PATCH') {
    administradorAutenticado($pdo);
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        errorReservas('La solicitud no contiene datos válidos.', 400);
    }
    $idReserva = filter_var($datos['id_reserva'] ?? null, FILTER_VALIDATE_INT);
    $estados = [
        'pendiente' => 'Pendiente',
        'preparando' => 'Aceptada',
        'entregada' => 'Retirada',
        'cancelada' => 'Cancelada'
    ];
    $estado = $estados[$datos['estado'] ?? ''] ?? null;

    if (!$idReserva || !$estado) {
        errorReservas('La reserva o el estado indicados no son válidos.', 422);
    }

    $stmt = $pdo->prepare('UPDATE reservas SET estado = :estado WHERE id_reserva = :id');
    $stmt->execute([':estado' => $estado, ':id' => $idReserva]);
    if ($stmt->rowCount() === 0) {
        $stmt = $pdo->prepare('SELECT id_reserva FROM reservas WHERE id_reserva = :id');
        $stmt->execute([':id' => $idReserva]);
        if (!$stmt->fetchColumn()) {
            errorReservas('No se encontró la reserva indicada.', 404);
        }
    }
    responderReservas(['mensaje' => 'Estado actualizado correctamente.']);
}

$idUsuario = usuarioAutenticado();
$datos = json_decode(file_get_contents('php://input'), true);
if (!is_array($datos)) {
    errorReservas('La solicitud no contiene datos válidos.', 400);
}

$fechaRetiro = trim((string) ($datos['fecha_retiro'] ?? ''));
$horaRetiro = trim((string) ($datos['hora_retiro'] ?? ''));
$items = $datos['items'] ?? null;
if (!fechaValida($fechaRetiro) || $fechaRetiro < hoyLocal() || !horaValida($horaRetiro)) {
    errorReservas('La fecha o la hora de retiro no son válidas.', 422);
}
if (!is_array($items) || count($items) === 0 || count($items) > 100) {
    errorReservas('El carrito está vacío o contiene demasiados productos.', 422);
}

$stmt = $pdo->prepare('SELECT id_usuario FROM usuarios WHERE id_usuario = :id AND activo = 1');
$stmt->execute([':id' => $idUsuario]);
if (!$stmt->fetchColumn()) {
    errorReservas('La cuenta de usuario no está activa.', 403);
}

$consultaVariantes = $pdo->prepare(
    'SELECT v.id_variante, p.nombre AS nombre_producto,
            t.nombre AS talle, c.nombre AS color,
            (SELECT pr.precio
             FROM precios pr
             WHERE pr.id_variante = v.id_variante AND pr.fecha_desde <= NOW()
             ORDER BY pr.fecha_desde DESC, pr.id_precio DESC
             LIMIT 1) AS precio
     FROM variantes_producto v
     INNER JOIN productos p ON p.id_producto = v.id_producto AND p.activo = 1
     LEFT JOIN talles t ON t.id_talle = v.id_talle
     LEFT JOIN colores c ON c.id_color = v.id_color
     WHERE v.id_producto = :id_producto AND v.activo = 1'
);
$productosPermitidos = [
    'remera-manga-corta' => 'Remera manga corta azul',
    'cuaderno-comunicados' => 'Cuaderno ciclo lectivo 2027',
    'remera-algodon' => 'Remera EEST1 algodón',
    'buzo' => 'Buzo EEST N°1'
];
$consultaProducto = $pdo->prepare(
    'SELECT id_producto
     FROM productos
     WHERE BINARY nombre = BINARY :nombre AND activo = 1'
);

$detalles = [];
foreach ($items as $item) {
    if (!is_array($item)) {
        errorReservas('Hay un producto con datos inválidos en el carrito.', 422);
    }
    $cantidad = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
    $claveProducto = $item['productKey'] ?? null;
    if (!is_string($claveProducto) || !isset($productosPermitidos[$claveProducto])) {
        errorReservas('Un producto del carrito no está configurado en la base de datos. No se guardó la reserva.', 422);
    }
    if (!$cantidad || $cantidad < 1 || $cantidad > 100) {
        errorReservas('Hay un producto con una cantidad inválida.', 422);
    }

    $talleIngresado = $item['talle'] ?? '';
    $colorIngresado = $item['color'] ?? '';
    if (!is_scalar($talleIngresado) || !is_scalar($colorIngresado)) {
        errorReservas('Hay una variante con datos inválidos en el carrito.', 422);
    }
    $talleSolicitado = trim((string) $talleIngresado);
    $colorSolicitado = trim((string) $colorIngresado);
    $consultaProducto->execute([':nombre' => $productosPermitidos[$claveProducto]]);
    $productosCoincidentes = $consultaProducto->fetchAll(PDO::FETCH_COLUMN);
    if (count($productosCoincidentes) !== 1) {
        errorReservas('Un producto del carrito no está configurado de forma única en la base de datos. No se guardó la reserva.', 422);
    }
    $consultaVariantes->execute([':id_producto' => (int) $productosCoincidentes[0]]);
    $coincidencias = array_values(array_filter(
        $consultaVariantes->fetchAll(),
        static function (array $variante) use ($talleSolicitado, $colorSolicitado): bool {
            return ($talleSolicitado === '' || strcasecmp((string) $variante['talle'], $talleSolicitado) === 0)
                && ($colorSolicitado === '' || strcasecmp((string) $variante['color'], $colorSolicitado) === 0);
        }
    ));

    if (count($coincidencias) !== 1 || $coincidencias[0]['precio'] === null) {
        errorReservas('No se pudo identificar la variante y el precio actual de un producto. Revisá talle y color.', 422);
    }

    $variante = $coincidencias[0];
    $idVariante = (int) $variante['id_variante'];
    if (!isset($detalles[$idVariante])) {
        $detalles[$idVariante] = [
            'id_variante' => $idVariante,
            'nombre_producto' => $variante['nombre_producto'],
            'talle' => $variante['talle'],
            'color' => $variante['color'],
            'cantidad' => 0,
            'precio_unitario' => (float) $variante['precio']
        ];
    }
    $detalles[$idVariante]['cantidad'] += $cantidad;
}

try {
    $pdo->beginTransaction();
    $observaciones = json_encode([
        'fecha_retiro' => $fechaRetiro,
        'hora_retiro' => $horaRetiro
    ], JSON_UNESCAPED_UNICODE);
    $stmt = $pdo->prepare(
        'INSERT INTO reservas (id_usuario, estado, observaciones)
         VALUES (:id_usuario, :estado, :observaciones)'
    );
    $stmt->execute([
        ':id_usuario' => $idUsuario,
        ':estado' => 'Pendiente',
        ':observaciones' => $observaciones
    ]);
    $idReserva = (int) $pdo->lastInsertId();

    $stmtDetalle = $pdo->prepare(
        'INSERT INTO detalle_reserva (id_reserva, id_variante, cantidad, precio_unitario)
         VALUES (:id_reserva, :id_variante, :cantidad, :precio_unitario)'
    );
    $total = 0.0;
    foreach ($detalles as $detalle) {
        $stmtDetalle->execute([
            ':id_reserva' => $idReserva,
            ':id_variante' => $detalle['id_variante'],
            ':cantidad' => $detalle['cantidad'],
            ':precio_unitario' => $detalle['precio_unitario']
        ]);
        $total += $detalle['cantidad'] * $detalle['precio_unitario'];
    }
    $pdo->commit();
} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if (!($error instanceof PDOException)) {
        throw $error;
    }
    error_log('No se pudo guardar la reserva: ' . $error->getMessage());
    errorReservas('No se pudo guardar la reserva. Intentá nuevamente.', 500);
}

responderReservas([
    'mensaje' => 'Reserva registrada correctamente.',
    'reserva' => [
        'id_reserva' => $idReserva,
        'codigo' => 'RES-' . str_pad((string) $idReserva, 4, '0', STR_PAD_LEFT),
        'total' => round($total, 2),
        'fecha_retiro' => $fechaRetiro,
        'hora_retiro' => $horaRetiro,
        'estado' => 'pendiente'
    ]
], 201);
} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Error de base de datos en reservas.php: ' . $error->getMessage());
    errorReservas('No se pudo completar la operación de reservas. Intentá nuevamente.', 500);
}
