<?php
// Incluir el archivo de conexión
include 'conexion.php';

// Obtener el idEmpleado desde la solicitud
$idEmpleado = $_GET['idEmpleado'];

// Preparar la consulta SQL para obtener el nombre y apellido paterno del empleado
$sql = "SELECT Nombre, ApPaterno FROM Empleados WHERE idEmpleado = ?";
$stmt = $conn->prepare($sql);

// Verificar si la preparación de la consulta fue exitosa
if ($stmt === false) {
    die("Error en la preparación de la consulta: " . $conn->error);
}

// Vincular el parámetro
$stmt->bind_param("i", $idEmpleado);

// Ejecutar la consulta
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    // Obtener el nombre y apellido paterno del empleado
    $stmt->bind_result($nombre, $apPaterno);
    $stmt->fetch();
    echo json_encode(["success" => true, "nombre" => $nombre, "apPaterno" => $apPaterno]);
} else {
    echo json_encode(["success" => false, "message" => "Empleado no encontrado"]);
}

// Cerrar la conexión
$stmt->close();
$conn->close();
?>
