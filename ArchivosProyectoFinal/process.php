<?php
// Conexión a la base de datos
// Mostrar todos los errores
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
$host = 'mariadb-server'; 
$user = 'root'; 
$port = '3306';
$password = 'olakase123';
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
$inicio_Labores = $_POST['Inicio_Labores'];
$cargo = $_POST['Cargo'];
$tienda = $_POST['Tienda'];
$diferencias = $_POST['Diferencias'];
// Cifrar la contraseña con SHA-256 
$cifradaContraseña = password_hash($contraseña, PASSWORD_DEFAULT);

// Insertar los datos en la base de datos
$sql = "INSERT INTO Empleados (Nombre, Inicio_Labores, ApPaterno, ApMaterno, Cargo, Tienda, Telefono, RFC, Direccion, Diferencias, Contraseña) 
        VALUES ('$nombre','$inicio_Labores', '$apPaterno', '$apMaterno', '$cargo', '$tienda', '$telefono', '$rfc', '$direccion', '$diferencias', '$cifradaContraseña')";

if ($conn->query($sql) === TRUE) {
    echo "Empleado registrado correctamente.";
} else {
    echo "Error: " . $sql . "<br>" . $conn->error;
}

// Cerrar la conexión
$conn->close();
?>
