<?php
include 'conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

$idTurno = $data['idTurno'];
$total = $data['total'];
$idEmpleado = $data['idEmpleado'];
$fecha = date('Y-m-d H:i:s');

$sql = "INSERT INTO Ticket (idServicio, Fecha, total, referencia, idTurno) VALUES (NULL, ?, ?, NULL, ?)";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

$stmt->bind_param("sdii", $fecha, $total, $idTurno);

if ($stmt->execute()) {
    $idTicket = $stmt->insert_id; // Obtener el idTicket generado
    echo json_encode(["success" => true, "message" => "Ticket cancelado guardado correctamente.", "idTicket" => $idTicket]);
} else {
    echo json_encode(["success" => false, "message" => "Error al guardar el ticket cancelado: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
