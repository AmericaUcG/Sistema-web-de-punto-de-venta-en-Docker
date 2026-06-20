<?php
include 'conexion.php'; // Incluir el archivo de conexión

if (isset($_GET['servicio'])) {
    $servicio = $_GET['servicio'];

    // Consultar la longitud y el idServicio del servicio
    $sql = "SELECT idServicio, longitud FROM Servicios WHERE Nombre = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $servicio);
    $stmt->execute();
    $stmt->bind_result($idServicio, $longitud);
    $stmt->fetch();
    $stmt->close();

    // Devolver la longitud y el idServicio en formato JSON
    echo json_encode(['idServicio' => $idServicio, 'longitud' => $longitud]);
} else {
    echo json_encode(['error' => 'Servicio no especificado']);
}

$conn->close();
?>
