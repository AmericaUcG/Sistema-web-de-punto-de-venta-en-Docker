<?php
$host = 'mariadb-server';
$user = 'root';
$port = '3306';
$password = 'olakase123';
$dbname = 'POS'; // Nombre de la base de datos

$conn = new mysqli($host, $user, $password, $dbname, $port);

// Verificar la conexi      n
if ($conn->connect_error) {
    die("Conexi      n fallida: " . $conn->connect_error);
}
?>
