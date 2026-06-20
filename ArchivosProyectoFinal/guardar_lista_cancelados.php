<?php
include 'conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

$idTicket = $data['idTicket'];
$productos = $data['productos'];

$sql = "INSERT INTO Lista (idTicket, idProducto, Cantidad, vendido) VALUES (?, ?, ?, 'no')";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

foreach ($productos as $producto) {
    $idProducto = $producto['id'];
    $cantidad = abs($producto['cantidad']); // Cantidad en positivo

    $stmt->bind_param("iii", $idTicket, $idProducto, $cantidad);

    if (!$stmt->execute()) {
        echo json_encode(["success" => false, "message" => "Error al guardar el producto no vendido: " . $stmt->error]);
        $stmt->close();
        $conn->close();
        exit;
    }
}

echo json_encode(["success" => true, "message" => "Productos no vendidos guardados correctamente."]);

$stmt->close();
$conn->close();
?>
