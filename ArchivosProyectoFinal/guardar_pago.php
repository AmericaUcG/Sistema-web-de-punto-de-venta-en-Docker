<?php
// Incluir el archivo de conexión
include 'conexion.php';

// Obtener los datos enviados desde JavaScript
$data = json_decode(file_get_contents('php://input'), true);

// Extraer los datos
$idTicket = $data['idTicket'];
$pagos = $data['pagos'];

// Preparar la consulta SQL para insertar en Pago
$sql = "INSERT INTO Pago (idTicket, idMetPa, Cantidad) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);

// Verificar si la preparación de la consulta fue exitosa
if ($stmt === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

// Insertar cada método de pago
foreach ($pagos as $pago) {
    $idMetPa = $pago['idMetPa'];
    $cantidad = $pago['cantidad'];

    // Vincular los parámetros
    $stmt->bind_param("iid", $idTicket, $idMetPa, $cantidad);

    // Ejecutar la consulta
    if (!$stmt->execute()) {
        echo json_encode(["success" => false, "message" => "Error al guardar el pago: " . $stmt->error]);
        $stmt->close();
        $conn->close();
        exit;
    }
}

// Éxito
echo json_encode(["success" => true, "message" => "Pagos guardados correctamente."]);

// Cerrar la conexión
$stmt->close();
$conn->close();
?>
