<?php
// Incluir el archivo de conexión
include 'conexion.php';

// Obtener los datos enviados desde JavaScript
$data = json_decode(file_get_contents('php://input'), true);

// Preparar la consulta SQL para insertar en Cancelaciones
$sql = "INSERT INTO Cancelaciones (Tipo, idLista, idEmpleado) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);

// Verificar si la preparación de la consulta fue exitosa
if ($stmt === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

// Insertar cada cancelación
foreach ($data as $cancelacion) {
    $tipo = $cancelacion['Tipo'];
    $idLista = $cancelacion['idLista'];
    $idEmpleado = $cancelacion['idEmpleado'];

    // Vincular los parámetros
    $stmt->bind_param("sii", $tipo, $idLista, $idEmpleado);

    // Ejecutar la consulta
    if (!$stmt->execute()) {
        echo json_encode(["success" => false, "message" => "Error al guardar la cancelación: " . $stmt->error]);
        $stmt->close();
        $conn->close();
        exit;
    }
}

// Éxito
echo json_encode(["success" => true, "message" => "Cancelaciones guardadas correctamente."]);

// Cerrar la conexión
$stmt->close();
$conn->close();
?>
