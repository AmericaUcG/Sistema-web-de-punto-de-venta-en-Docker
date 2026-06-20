<?php
include 'conexion.php'; // Incluir el archivo de conexión

// Función para devolver errores en formato JSON
function devolverError($mensaje) {
    echo json_encode(['success' => false, 'error' => $mensaje]);
    exit;
}

try {
    // Verificar que todos los datos estén presentes
    if (!isset($_POST['idServicio']) || !isset($_POST['total']) || !isset($_POST['referencia']) || !isset($_POST['idTurno']) || !isset($_POST['nombreServicio'])) {
        devolverError('Datos incompletos.');
    }

    // Recibir los datos del ticket
    $idServicio = $_POST['idServicio'];
    $total = $_POST['total'];
    $referencia = $_POST['referencia'];
    $idTurno = $_POST['idTurno'];
    $nombreServicio = $_POST['nombreServicio'];

    // Insertar el ticket en la base de datos
    $sql = "INSERT INTO Ticket (idServicio, Fecha, total, referencia, idTurno) VALUES (?, NOW(), ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        devolverError('Error al preparar la consulta SQL: ' . $conn->error);
    }
    $stmt->bind_param("idsi", $idServicio, $total, $referencia, $idTurno);
    if (!$stmt->execute()) {
        devolverError('Error al ejecutar la consulta SQL: ' . $stmt->error);
    }
    $idTicket = $stmt->insert_id; // Obtener el ID del ticket insertado
    $stmt->close();

    // Registrar el pago en la tabla Pago
    $idMetPa = 1010; // Siempre es efectivo
    $cantidad = $total;

    $sqlPago = "INSERT INTO Pago (idTicket, idMetPa, Cantidad) VALUES (?, ?, ?)";
    $stmtPago = $conn->prepare($sqlPago);
    if (!$stmtPago) {
        devolverError('Error al preparar la consulta SQL para el pago: ' . $conn->error);
    }
    $stmtPago->bind_param("iid", $idTicket, $idMetPa, $cantidad);
    if (!$stmtPago->execute()) {
        devolverError('Error al ejecutar la consulta SQL para el pago: ' . $stmtPago->error);
    }
    $stmtPago->close();

    // Devolver éxito y el ID del ticket
    echo json_encode(['success' => true, 'idTicket' => $idTicket]);
} catch (Exception $e) {
    devolverError('Error inesperado: ' . $e->getMessage());
}

$conn->close();
?>
