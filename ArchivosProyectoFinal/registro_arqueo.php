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
    exit; // Terminar la ejecución si la conexión falla
}

// Obtener los datos enviados desde el frontend
$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Datos no válidos.']);
    exit; // Terminar la ejecución si no hay datos válidos
}

$idTurno = $data['idTurno'];
$horaActual = $data['horaActual'];
$fechaActual = $data['fechaActual'];
$horaHace30Minutos = $data['horaHace30Minutos'];

// Consultar si existe un registro en los últimos 30 minutos
$query = "SELECT Hora FROM RegistroArqueos WHERE idTurno = ? AND Fecha = ? AND Hora BETWEEN ? AND ?";
$stmt = $conn->prepare($query);

if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Error al preparar la consulta: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param('isss', $idTurno, $fechaActual, $horaHace30Minutos, $horaActual);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    // Si existe un registro, devolver un mensaje de error
    $lastRegisterTime = $result->fetch_assoc()['Hora'];
    $timeDifference = strtotime($horaActual) - strtotime($lastRegisterTime);
    $minutesLeft = ceil((1800 - $timeDifference) / 60); // 1800 segundos = 30 minutos

    echo json_encode(['success' => false, 'message' => "Ya llamaste a tu encargado, espera otros $minutesLeft minutos."]);
    $stmt->close();
    $conn->close();
    exit;
} else {
    // Si no existe un registro, insertar uno nuevo
    $insertQuery = "INSERT INTO RegistroArqueos (idTurno, Hora, Fecha) VALUES (?, ?, ?)";
    $insertStmt = $conn->prepare($insertQuery);

    if (!$insertStmt) {
        echo json_encode(['success' => false, 'message' => 'Error al preparar la inserción: ' . $conn->error]);
        $stmt->close();
        $conn->close();
        exit;
    }

    $insertStmt->bind_param('iss', $idTurno, $horaActual, $fechaActual);

    if ($insertStmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Registro de arqueo realizado con éxito.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error al registrar el arqueo: ' . $insertStmt->error]);
    }

    $insertStmt->close();
}

// Cerrar la conexión
$stmt->close();
$conn->close();
?>
