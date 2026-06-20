<?php
// Conexión a la base de datos
// Mostrar todos los errores
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
$host = 'mariadb-server';  // Si estás usando WSL, 'localhost' o '127.0.0.1' debería funcionar
$user = 'root'; // Tu usuario de MariaDB
$port = '3307';
$password = 'olakase123'; // Tu contraseña de MariaDB (si tiene)
$dbname = 'POS'; // Nombre de la base de datos

$conn = new mysqli($host, $user, $password, $dbname, $port);

// Verificar la conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

// Recibir los datos del formulario
$nombre = $_POST['Nombre'];
$apPaterno = $_POST['ApPaterno'];
$apMaterno = $_POST['ApMaterno'];
$telefono = $_POST['Telefono'];
$rfc = $_POST['RFC'];
$direccion = $_POST['Direccion'];
$contraseña = $_POST['Contraseña'];

// Cifrar la contraseña con SHA-256 (puedes usar bcrypt si lo prefieres)
$cifradaContraseña = hash('sha256', $contraseña);

// Insertar los datos en la base de datos
$sql = "INSERT INTO Empleados (Nombre, ApPaterno, ApMaterno, Telefono, RFC, Direccion, Contraseña) 
        VALUES ('$nombre', '$apPaterno', '$apMaterno', '$telefono', '$rfc', '$direccion', '$cifradaContraseña')";

if ($conn->query($sql) === TRUE) {
    echo "Empleado registrado correctamente.";
} else {
    echo "Error: " . $sql . "<br>" . $conn->error;
}

// Cerrar la conexión
$conn->close();
?>
