<?php
// Establecer conexión con la base de datos
$servername = "mariadb-server"; 
$username = "root";
$port = "3306";
$password = "olakase123";
$dbname = "POS"; 
$conn = new mysqli($servername, $username, $password, $dbname, $port);

// Verificar conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

// Obtener id y Contraseña del formulario
$idEmpleado = $_POST['idEmpleado'];
$password = $_POST['Contraseña'];

// Buscar el empleado por idEmpleado
$sql = "SELECT * FROM Empleados WHERE idEmpleado = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $idEmpleado);
$stmt->execute();
$result = $stmt->get_result();

// Si no se encuentra el empleado 
if ($result->num_rows == 0) {
    // Mostrar mensaje y redirigir
    echo "<script>
        alert('Empleado no encontrado.');
        window.location.href = 'login1.html'; // Redirigir al formulario de login
    </script>";
    exit;
}

$empleado = $result->fetch_assoc();

// Verificar el cargo del empleado (Gerente o Encargado)
if ($empleado['Cargo'] == 'Gerente' || $empleado['Cargo'] == 'Encargado') {
    // Comparar la contraseña desencriptada (si usas password_hash, no se puede desencriptar, solo verificar)
    if (password_verify($password, $empleado['Contraseña'])) {
        // Redirigir a otro formulario si la contraseña es correcta
        echo "<script>
            alert('Acceso exitoso.');
            window.location.href = 'login2.html?idGerente=' + $idEmpleado; // Página que se muestra si la autenticación es exitosa
        </script>";
    } else {
        // Contraseña incorrecta, mostrar mensaje y redirigir
        echo "<script>
            alert('Contraseña incorrecta. Intenta nuevamente.');
            window.location.href = 'login1.html'; // Redirigir al formulario de login
        </script>";
    }
} else {
    // El empleado no tiene autorización, mostrar mensaje y redirigir
    echo "<script>
        alert('No tiene autorización para realizar esta acción.');
        window.location.href = 'login1.html'; // Redirigir al formulario de login
    </script>";
}

$conn->close();
?>
