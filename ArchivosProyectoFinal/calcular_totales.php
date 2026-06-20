<?php
header('Content-Type: application/json');

// Incluir conexión
include 'conexion.php';

if (!isset($_GET['idTurno'])) {
    echo json_encode(['success' => false, 'message' => 'ID de turno no proporcionado.']);
    exit();
}

$idTurno = intval($_GET['idTurno']);

// Calcular el total de efectivo (idMetPa = 1010)
$queryEfectivo = $conn->prepare("SELECT SUM(Cantidad) AS totalEfectivo FROM Pago WHERE idTicket IN (SELECT idTicket FROM Ticket WHERE idTurno = ?) AND idMetPa = 1010");
if (!$queryEfectivo) {
    echo "Error al preparar la consulta de efectivo: " . $conn->error;
    exit();
}
$queryEfectivo->bind_param('i', $idTurno);
$queryEfectivo->execute();
$resultEfectivo = $queryEfectivo->get_result()->fetch_assoc();
$totalEfectivo = $resultEfectivo['totalEfectivo'] ?? 0;

// Calcular el total de electrónico (todos los métodos de pago que no sean Efectivo)
$queryElectronico = $conn->prepare("SELECT SUM(Cantidad) AS totalElectronico FROM Pago WHERE idTicket IN (SELECT idTicket FROM Ticket WHERE idTurno = ?) AND idMetPa != 1010");
if (!$queryElectronico) {
    echo "Error al preparar la consulta electrónica: " . $conn->error;
    exit();
}
$queryElectronico->bind_param('i', $idTurno);
$queryElectronico->execute();
$resultElectronico = $queryElectronico->get_result()->fetch_assoc();
$totalElectronico = $resultElectronico['totalElectronico'] ?? 0;

// Actualizar los totales en la tabla Turno
$queryActualizar = $conn->prepare("UPDATE Turno SET Total_Efectivo = ?, Total_Electronico = ? WHERE idTurno = ?");
if (!$queryActualizar) {
    echo "Error al preparar la consulta de actualización: " . $conn->error;
    exit();
}
$queryActualizar->bind_param('ddi', $totalEfectivo, $totalElectronico, $idTurno);

if ($queryActualizar->execute()) {
    echo json_encode(['success' => true, 'message' => 'Totales actualizados con éxito.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al actualizar los totales.']);
}

// Cerrar conexiones
$queryEfectivo->close();
$queryElectronico->close();
$queryActualizar->close();
$conn->close();
?>
