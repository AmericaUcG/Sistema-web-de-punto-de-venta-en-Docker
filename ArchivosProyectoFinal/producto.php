<?php
header('Content-Type: application/json');  // Asegúrate de que se envíe como JSON

$input = json_decode(file_get_contents('php://input'), true);

// Conexión a la base de datos
$mysqli = new mysqli("mariadb-server", "root", "olakase123", "POS");

if ($mysqli->connect_error) {
    echo json_encode(["error" => "Conexión fallida: " . $mysqli->connect_error]);
    exit;
}

if (isset($input['idProducto'])) {
    $idProducto = $mysqli->real_escape_string($input['idProducto']);

    // Consulta para obtener el producto
    $query = "SELECT * FROM Productos WHERE idProducto = '$idProducto'";
    $result = $mysqli->query($query);

    if ($result->num_rows > 0) {
        $producto = $result->fetch_assoc();

        // Enviar respuesta en formato JSON con los detalles del producto
        echo json_encode([
            'Nombre' => $producto['Nombre'],
            'Precio' => $producto['Precio'],
            'Existencias' => $producto['Existencias']
        ]);
    } else {
        echo json_encode(["error" => "Producto no encontrado"]);
    }

    $mysqli->close();
} else {
    echo json_encode(["error" => "No se ha enviado idProducto"]);
}
?>
