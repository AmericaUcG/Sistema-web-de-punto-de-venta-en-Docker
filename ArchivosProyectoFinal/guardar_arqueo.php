<?php
header('Content-Type: application/json'); // Asegura que la respuesta sea JSON

// Configuración de la conexión a la base de datos
$host = 'mariadb-server';
$user = 'root';
$port = '3306';
$password = 'olakase123';
$dbname = 'POS';

// Crear la conexión
$conn = new mysqli($host, $user, $password, $dbname, $port);

// Verificar la conexión
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Conexión fallida: ' . $conn->connect_error]);
    exit;
}

// Obtener los datos enviados desde el frontend
$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Datos no válidos.']);
    exit;
}

$idTurno = $data['idTurno'];
$cantidad = $data['cantidad'];
$fecha = date('Y-m-d H:i:s'); // Fecha y hora actual

// Insertar el arqueo en la tabla
$query = "INSERT INTO Arqueos (idTurno, Cantidad, Fecha) VALUES (?, ?, ?)";
$stmt = $conn->prepare($query);

if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Error al preparar la consulta: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param('ids', $idTurno, $cantidad, $fecha);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Arqueo registrado con éxito.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al registrar el arqueo: ' . $stmt->error]);
}

// Cerrar la conexión
$stmt->close();
$conn->close();
?>
