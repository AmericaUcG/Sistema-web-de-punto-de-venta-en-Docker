<?php
// Establecer conexión con la base de datos
$servername = "mariadb-server"; // Cambia esto si es necesario
$username = "root";
$port = "3306";
$password = "olakase123";
$dbname = "POS"; // Cambia esto según tu base de datos

$conn = new mysqli($servername, $username, $password, $dbname, $port);

// Verificar conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

// Obtener idEmpleado y Contraseña del formulario
$idEmpleado = $_POST['idEmpleado'];
$password = $_POST['Contraseña'];
$idGerente = $_POST['idGerente']; // Obtener el idGerente del campo oculto
// Buscar el empleado por idEmpleado
$sql = "SELECT * FROM Empleados WHERE idEmpleado = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $idEmpleado);
$stmt->execute();
$result = $stmt->get_result();

// Si no se encuentra el empleado
if ($result->num_rows == 0) {
    echo "<script>
        alert('Empleado no encontrado.');
        window.location.href = 'login2.html'; // Redirigir al formulario de login
    </script>";
    exit;
}

$empleado = $result->fetch_assoc();

// Verificar la contraseña
if (password_verify($password, $empleado['Contraseña'])) {
// Registrar el inicio del turno
    $apertura = date('Y-m-d H:i:s'); // Fecha y hora actual
    $cierre = date('Y-m-d H:i:s', strtotime('+2 hours')); // Cierre 2 horas después
    $ipCaja = '192.168.0.1'; // IP de la caja

    // Insertar el nuevo turno en la base de datos
    $sql = "INSERT INTO Turno (idEmpleado, Apertura, Cierre, Abrió, Total_Efectivo, Total_Electronico, ipCaja)
            VALUES (?, ?, ?, ?, 0, 0, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("issis", $idEmpleado, $apertura, $cierre, $idGerente, $ipCaja);
    $stmt->execute();
    $idTurno = $stmt->insert_id; // Obtener el idTurno generado
    // Redirigir a la página de ventas
    echo "<script>
        alert('Turno iniciado correctamente.');
        localStorage.setItem('idTurno', $idTurno); // Guardar el idTurno en localStorage
        window.location.href = 'venta.html'; // Página que se muestra si la autenticación es exitosa
    </script>";
} else {
    // Contraseña incorrecta, mostrar mensaje y redirigir
    echo "<script>
        alert('Contraseña incorrecta. Intenta nuevamente.');
        window.location.href = 'login2.html'; // Redirigir al formulario de login
    </script>";
}

$conn->close();
?>
