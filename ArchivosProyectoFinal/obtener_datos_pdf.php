<?php
include 'conexion.php';

header('Content-Type: application/json');

try {
    $idTurno = $_GET['idTurno'] ?? null;
    $idCerro = $_GET['idEmpleadoCerro'] ?? null;

    if (!$idTurno || !$idCerro) {
        throw new Exception('Faltan parámetros requeridos');
    }

    // Obtener datos del turno
    $stmt = $conn->prepare("SELECT * FROM Turno WHERE idTurno = ?");
    $stmt->bind_param('i', $idTurno);
    if (!$stmt->execute()) {
        throw new Exception('Error ejecutando consulta: ' . $stmt->error);
    }
    $turno = $stmt->get_result()->fetch_assoc();

    if (!$turno) {
        throw new Exception('Turno no encontrado');
    }

    // Función para obtener nombre completo
    function getNombreCompleto($conn, $id) {
        $stmt = $conn->prepare("SELECT Nombre, ApPaterno, ApMaterno FROM Empleados WHERE idEmpleado = ?");
        $stmt->bind_param('i', $id);
        if (!$stmt->execute()) {
            throw new Exception('Error buscando empleado: ' . $stmt->error);
        }
        $res = $stmt->get_result()->fetch_assoc();
        return $res ? "{$res['Nombre']} {$res['ApPaterno']} {$res['ApMaterno']} ($id)" : "Desconocido ($id)";
    }

    // Obtener tickets del turno
    $stmtTickets = $conn->prepare("SELECT idTicket FROM Ticket WHERE idTurno = ?");
    $stmtTickets->bind_param('i', $idTurno);
    $stmtTickets->execute();
    $resultTickets = $stmtTickets->get_result();

    $ticketIds = array();
    while ($row = $resultTickets->fetch_assoc()) {
        $ticketIds[] = $row['idTicket'];
    }

    // Calcular totales de pagos
    $efectivoTotal = 0;
    $tarjetaTotal = 0;
    $qrTotal = 0;

    if (!empty($ticketIds)) {
        $placeholders = implode(',', array_fill(0, count($ticketIds), '?'));
        $stmtPagos = $conn->prepare("
            SELECT idMetPa, SUM(Cantidad) as total 
            FROM Pago 
            WHERE idTicket IN ($placeholders) 
            GROUP BY idMetPa
        ");
        $types = str_repeat('i', count($ticketIds));
        $stmtPagos->bind_param($types, ...$ticketIds);
        $stmtPagos->execute();
        $resultPagos = $stmtPagos->get_result();

        while ($row = $resultPagos->fetch_assoc()) {
            switch ($row['idMetPa']) {
                case 1010:
                    $efectivoTotal = $row['total'];
                    break;
                case 1011:
                case 1012:
                    $tarjetaTotal += $row['total'];
                    break;
                case 1013:
                    $qrTotal = $row['total'];
                    break;
            }
        }
    }
    // Obtener alivios del turno
    $stmtAlivios = $conn->prepare("SELECT idArqueo, Cantidad FROM Arqueos WHERE idTurno = ?");
    $stmtAlivios->bind_param('i', $idTurno);
    $stmtAlivios->execute();
    $resultAlivios = $stmtAlivios->get_result();
    
    $alivios = array();
    while ($row = $resultAlivios->fetch_assoc()) {
        $alivios[] = [
            'idArqueo' => $row['idArqueo'],
             'Cantidad' => $row['Cantidad']
        ];
    }
    // Obtener cancelaciones de ventas
$cancelacionesVentas = [];
$stmtCancelVentas = $conn->prepare("
    SELECT c.idCancelacion, c.idEmpleado, SUM(l.Cantidad * p.Precio) as Importe
    FROM Cancelaciones c
    JOIN Lista l ON c.idLista = l.idLista
    JOIN Productos p ON l.idProducto = p.idProducto
    WHERE c.Tipo = 'venta' AND l.idTicket IN (
        SELECT idTicket FROM Ticket WHERE idTurno = ?
    )
    GROUP BY c.idCancelacion, c.idEmpleado
");
$stmtCancelVentas->bind_param('i', $idTurno);
$stmtCancelVentas->execute();
$resultCancelVentas = $stmtCancelVentas->get_result();
while ($row = $resultCancelVentas->fetch_assoc()) {
    $cancelacionesVentas[] = $row;
}

   // Obtener cancelaciones de artículos
   $cancelacionesArticulos = [];
   $stmtCancelArticulos = $conn->prepare("
       SELECT c.idCancelacion, c.idEmpleado, SUM(l.Cantidad * p.Precio) as Importe
       FROM Cancelaciones c
       JOIN Lista l ON c.idLista = l.idLista
       JOIN Productos p ON l.idProducto = p.idProducto
       WHERE c.Tipo = 'articulo' AND l.idTicket IN (
           SELECT idTicket FROM Ticket WHERE idTurno = ?
       )
       GROUP BY c.idCancelacion, c.idEmpleado
   ");
   $stmtCancelArticulos->bind_param('i', $idTurno);
   $stmtCancelArticulos->execute();
   $resultCancelArticulos = $stmtCancelArticulos->get_result();
   while ($row = $resultCancelArticulos->fetch_assoc()) {
       $cancelacionesArticulos[] = $row;
   }
    $response = [
        'nombreAbrio' => getNombreCompleto($conn, $turno['idEmpleado']),
        'usuarioAbrio' => $turno['idEmpleado'],
        'pv' => $turno['ipCaja'],
        'nombreAutorizo' => getNombreCompleto($conn, $turno['Abrió']),
        'nombreCerro' => getNombreCompleto($conn, $idCerro),
        'horaInicio' => date('H:i:s', strtotime($turno['Apertura'])),
        'horaFin' => date('H:i:s', strtotime($turno['Cierre'])),
        'efectivo' => $efectivoTotal,
        'tarjeta' => $tarjetaTotal,
        'qr' => $qrTotal,
        'alivios' => $alivios,
        'cancelacionesVentas' => $cancelacionesVentas,
        'cancelacionesArticulos' => $cancelacionesArticulos,
        'totalCancelacionesVentas' => array_sum(array_column($cancelacionesVentas, 'Importe')),
        'totalCancelacionesArticulos' => array_sum(array_column($cancelacionesArticulos, 'Importe')),
        'success' => true
    ];

    echo json_encode($response);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
