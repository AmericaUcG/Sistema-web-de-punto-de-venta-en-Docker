<?php
header('Content-Type: application/json');

// Incluir conexión
include 'conexion.php';

// Obtener datos del JSON
$data = json_decode(file_get_contents('php://input'), true);
$idTurno = $data['idTurno'];
$fechaActual = $data['fechaActual'];

// Verificar si el turno existe
$queryVerificar = $conn->prepare("SELECT idTurno FROM Turno WHERE idTurno = ?");
$queryVerificar->bind_param('i', $idTurno);
$queryVerificar->execute();
$queryVerificar->store_result();

if ($queryVerificar->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'El turno no existe.']);
    exit();
}

// Actualizar la hora de cierre en la tabla Turno
$queryActualizar = $conn->prepare("UPDATE Turno SET Cierre = ? WHERE idTurno = ?");
$queryActualizar->bind_param('si', $fechaActual, $idTurno);

if ($queryActualizar->execute()) {
    echo json_encode(['success' => true, 'message' => 'Hora de cierre actualizada con éxito.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al actualizar la hora de cierre.']);
}

$queryVerificar->close();
$queryActualizar->close();
$conn->close();
?>
