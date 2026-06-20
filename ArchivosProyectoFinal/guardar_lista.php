<?php
// Incluir el archivo de conexión
include 'conexion.php';

// Obtener los datos enviados desde JavaScript
$data = json_decode(file_get_contents('php://input'), true);

// Extraer los datos
$idTicket = $data['idTicket'];
$productos = $data['productos'];

// Preparar la consulta SQL para obtener el idProducto
$sqlProducto = "SELECT idProducto FROM Productos WHERE Nombre = ?";
$stmtProducto = $conn->prepare($sqlProducto);

// Verificar si la preparación de la consulta fue exitosa
if ($stmtProducto === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

// Preparar la consulta SQL para insertar en Lista
$sqlLista = "INSERT INTO Lista (idTicket, idProducto, Cantidad, vendido) VALUES (?, ?, ?, ?)";
$stmtLista = $conn->prepare($sqlLista);

// Verificar si la preparación de la consulta fue exitosa
if ($stmtLista === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

// Array para almacenar los idLista generados
$idListas = [];

// Insertar cada producto
foreach ($productos as $producto) {
    $nombreProducto = $producto['nombre'];
    $cantidad = $producto['cantidad'];
    $vendido = $producto['vendido'];

    // Obtener el idProducto desde la tabla Productos
    $stmtProducto->bind_param("s", $nombreProducto);
    $stmtProducto->execute();
    $stmtProducto->store_result();

    if ($stmtProducto->num_rows > 0) {
        $stmtProducto->bind_result($idProducto);
        $stmtProducto->fetch();

        // Insertar en la tabla Lista
        $stmtLista->bind_param("iiis", $idTicket, $idProducto, $cantidad, $vendido);

        if ($stmtLista->execute()) {
            // Obtener el idLista generado
            $idLista = $stmtLista->insert_id;
            $idListas[] = $idLista; // Guardar el idLista
        } else {
            echo json_encode(["success" => false, "message" => "Error al guardar el producto: " . $stmtLista->error]);
            $stmtProducto->close();
            $stmtLista->close();
            $conn->close();
            exit;
        }
    } else {
        echo json_encode(["success" => false, "message" => "Producto no encontrado: " . $nombreProducto]);
        $stmtProducto->close();
        $stmtLista->close();
        $conn->close();
        exit;
    }
}

// Éxito
echo json_encode(["success" => true, "message" => "Productos guardados correctamente.", "idListas" => $idListas]);

// Cerrar las conexiones
$stmtProducto->close();
$stmtLista->close();
$conn->close();
?>
