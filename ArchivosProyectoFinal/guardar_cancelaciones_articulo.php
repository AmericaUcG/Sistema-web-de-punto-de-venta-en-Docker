<?php
include 'conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

$idTicket = $data['idTicket'];
$idEmpleado = $data['idEmpleado'];

// Obtener las listas con vendido = 'no' para el idTicket
$sql = "SELECT idLista FROM Lista WHERE idTicket = ? AND vendido = 'no'";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $idTicket);
$stmt->execute();
$result = $stmt->get_result();

$cancelacionesRegistradas = 0;

while ($row = $result->fetch_assoc()) {
    $idLista = $row['idLista'];
    
    // Insertar en Cancelaciones
    $sqlInsert = "INSERT INTO Cancelaciones (Tipo, idLista, idEmpleado) VALUES ('articulo', ?, ?)";
    $stmtInsert = $conn->prepare($sqlInsert);
    $stmtInsert->bind_param("ii", $idLista, $idEmpleado);
    
    if ($stmtInsert->execute()) {
        $cancelacionesRegistradas++;
    } else {
        error_log("Error al insertar cancelación: " . $stmtInsert->error);
    }
    $stmtInsert->close();
}

$stmt->close();
$conn->close();

if ($cancelacionesRegistradas > 0) {
    echo json_encode(["success" => true, "message" => "$cancelacionesRegistradas cancelaciones registradas."]);
} else {
    echo json_encode(["success" => true, "message" => "No se requirieron cancelaciones."]);
}
?>
