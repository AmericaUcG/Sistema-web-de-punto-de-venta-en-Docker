<?php
include 'conexion.php';  // Incluir la conexión a la base de datos

// Recibir el código del producto a buscar
if (isset($_GET['codigo'])) {
    $codigo = $_GET['codigo'];

    // Preparar la consulta SQL para buscar el producto por código
    $sql = "SELECT * FROM Productos WHERE idProducto = '$codigo'";
    $result = $conn->query($sql);

    // Verificar si el producto fue encontrado
    if ($result->num_rows > 0) {
        // El producto existe, devolverlo en formato JSON
        $producto = $result->fetch_assoc();
        echo json_encode([
            'nombre' => $producto['Nombre'],  // El nombre del producto
            'precio' => floatval($producto['Precio'])  // El precio del producto
        ]);
    } else {
        // El producto no existe
        echo json_encode(["error" => "Producto no encontrado"]);
    }
} else {
    // Si no se recibe el código, retornar un error
    echo json_encode(["error" => "No se ha proporcionado un código"]);
}

$conn->close();  // Cerrar la conexión
?>
