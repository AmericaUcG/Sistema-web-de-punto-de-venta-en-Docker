function servicios(){
    // Redirigir a servicios.html
    window.location.href = "servicios.html";
}

// Función para mostrar un modal y solicitar la cantidad (específica para arqueo)
function solicitarCantidadArqueo(callback) {
    // Crear un contenedor para el modal
    const modalContainer = document.createElement('div');
    modalContainer.setAttribute('id', 'modalCantidadArqueo');
    modalContainer.style.position = 'fixed';
    modalContainer.style.top = '0';
    modalContainer.style.left = '0';
    modalContainer.style.width = '100%';
    modalContainer.style.height = '100%';
    modalContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    modalContainer.style.display = 'flex';
    modalContainer.style.justifyContent = 'center';
    modalContainer.style.alignItems = 'center';
    modalContainer.style.zIndex = '9999';

    // Crear el formulario para ingresar la cantidad
    const form = document.createElement('form');
    form.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 5px; width: 300px;">
            <h3>Ingresar Cantidad</h3>
            <label for="cantidadArqueo">Cantidad:</label>
            <br>
            <input type="number" id="cantidadArqueo" step="0.01" min="0" required>
            <br><br>
            <button type="submit">Aceptar</button>
            <button type="button" id="cancelarCantidadArqueo">Cancelar</button>
        </div>
    `;

    // Agregar el formulario al modal
    modalContainer.appendChild(form);
    document.body.appendChild(modalContainer);

    // Capturar el evento submit del formulario
    form.onsubmit = function (event) {
        event.preventDefault();

        const cantidadArqueo = parseFloat(document.getElementById('cantidadArqueo').value);

        if (isNaN(cantidadArqueo)) {
            alert("Por favor, ingrese una cantidad válida.");
            return;
        }

        callback(cantidadArqueo); // Ejecutar la acción correspondiente con la cantidad
        modalContainer.remove(); // Eliminar el modal después de enviar
    };

    // Agregar funcionalidad al botón de cancelar
    document.getElementById('cancelarCantidadArqueo').onclick = function () {
        modalContainer.remove(); // Eliminar el modal si el usuario cancela
    };
}
// Función para registrar el arqueo
function arqueo() {
    verificarAcceso(function () {
        // Si la autenticación es exitosa, solicitar la cantidad
        solicitarCantidadArqueo(function (cantidadArqueo) {
            // Obtener el idTurno del localStorage
            const idTurno = localStorage.getItem('idTurno');

            if (!idTurno) {
                alert('No se encontró el idTurno en el localStorage.');
                return;
            }

            // Enviar los datos al servidor
            fetch('guardar_arqueo.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    idTurno: idTurno,
                    cantidad: cantidadArqueo
                }),
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert(data.message);
                } else {
                    alert(data.message);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Ocurrió un error al registrar el arqueo.');
            });
        });
    });
}
// Función para reproducir el sonido de timbre
function playTimbreSound() {
    const audio = new Audio('audio.mp3'); // Asegúrate de tener un archivo de sonido llamado 'timbre.mp3' en tu proyecto
    audio.play();
}

// Función para registrar el arqueo
async function registroArqueo() {
    // Obtener el idTurno del localStorage
    const idTurno = localStorage.getItem('idTurno');

    if (!idTurno) {
        alert('No se encontró el idTurno en el localStorage.');
        return;
    }

    // Obtener la fecha y hora actual
    const now = new Date();
    const horaActual = now.toTimeString().split(' ')[0]; // Formato HH:MM:SS
    const fechaActual = now.toISOString().split('T')[0]; // Formato YYYY-MM-DD

    // Calcular la hora hace 30 minutos
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60000);
    const horaHace30Minutos = thirtyMinutesAgo.toTimeString().split(' ')[0];

    // Datos para enviar al servidor
    const datos = {
        idTurno: idTurno,
        horaActual: horaActual,
        fechaActual: fechaActual,
        horaHace30Minutos: horaHace30Minutos
    };

    // Enviar la solicitud al servidor
    try {
        const response = await fetch('registro_arqueo.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datos),
        });

        const result = await response.json();

        if (result.success) {
            playTimbreSound(); // Reproducir el sonido de timbre
            alert(result.message);
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Ocurrió un error al procesar la solicitud.');
    }
}

function cerrarTurno() {
    deseleccionarBotones();
    const idTurno = localStorage.getItem('idTurno');
    if (!idTurno) {
        alert('No hay un turno activo.');
        return;
    }

    verificarAcceso(() => {
        const fechaActual = new Date().toISOString().slice(0, 19).replace('T', ' ');
        
        // 1. Actualizar hora de cierre
        fetch('actualizar_cierre.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idTurno, fechaActual })
        })
        .then(response => response.json())
        .then(data => {
            if (!data.success) throw new Error('Error actualizando cierre: ' + data.message);
            
            // 2. Calcular totales
            return fetch(`calcular_totales.php?idTurno=${idTurno}`);
        })
        .then(response => response.json())
        .then(data => {
            if (!data.success) throw new Error('Error calculando totales: ' + data.message);
            
            // 3. Obtener datos para PDF
            const idEmpleadoCerro = localStorage.getItem('idEmpleado');
            return fetch(`obtener_datos_pdf.php?idTurno=${idTurno}&idEmpleadoCerro=${idEmpleadoCerro}`);
        })
        .then(response => response.json())
        .then(pdfData => {
            if (!pdfData.success) throw new Error('Error obteniendo datos PDF: ' + pdfData.message);
            
            // 4. Generar PDF
            generarPDFCierreTurno(pdfData);
            
            // 5. Limpiar y redirigir DESPUÉS de generar el PDF
            localStorage.removeItem('idTurno');
            alert('Turno cerrado. Redirigiendo...');
            window.location.href = 'login1.html';
        })
        .catch(error => {
            console.error('Error:', error);
            alert(error.message);
        });
    });
}

// Función para generar el PDF de cierre de turno
function generarPDFCierreTurno(datos) {
    const doc = new jspdf.jsPDF();
    
    // Configurar fuente y posición
    doc.setFontSize(12);
    const x = 100; // Columna derecha

    // Datos en esquina superior derecha
    doc.text(`Nombre: ${datos.nombreAbrio}`, x, 10);
    doc.text(`PV: ${datos.pv}`, x, 20);
    doc.text(`Abrió turno: ${datos.nombreAutorizo}`, x, 30);
    doc.text(`Cerró turno: ${datos.nombreCerro}`, x, 40);
    doc.text(`Hora inicio: ${datos.horaInicio}`, x, 50);
    doc.text(`Hora fin: ${datos.horaFin}`, x, 60);
    // 1. TABLA AZUL - VENTAS DEL DÍA
    doc.setFontSize(14);
    doc.text("Ventas del día", 15, 70);
    // Crear la tabla de métodos de pago
    const body = [
        [
            'EFECTIVO', 
            `$${parseFloat(datos.efectivo).toFixed(2)}`, 
            `$${parseFloat(datos.efectivo).toFixed(2)}`, 
            '$0.00'
        ],
        [
            'TARJETA', 
            `$${parseFloat(datos.tarjeta).toFixed(2)}`, 
            `$${parseFloat(datos.tarjeta).toFixed(2)}`, 
            '$0.00'
        ],
        [
            'QR', 
            `$${parseFloat(datos.qr).toFixed(2)}`, 
            `$${parseFloat(datos.qr).toFixed(2)}`, 
            '$0.00'
        ]
    ];

    // Usar autoTable para generar la tabla
    doc.autoTable({
        startY: 80,
        head: [['Método', 'Importe teórico', 'Efectivo Ingresado', 'Diferencia']],
        body: body,
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 40 },
            2: { cellWidth: 40 },
            3: { cellWidth: 40 }
        },
       footStyles: { fillColor: [41, 128, 185], textColor: 255 },
        foot: [
            ['Total', `$${(parseFloat(datos.efectivo) + parseFloat(datos.tarjeta) + parseFloat(datos.qr)).toFixed(2)}`]
        ]
    });

    // 2. TABLA VERDE - ALIVIOS
    doc.setFontSize(14);
    doc.text("Alivios", 15, doc.lastAutoTable.finalY + 10);

    // TABLA DE ALIVIOS (NUEVA)
    const aliviosBody = datos.alivios.map(alivio => [
        datos.nombreAutorizo,    // Autorizó (quien abrió el turno)
        alivio.idArqueo,         // No. Alivio
        `$${parseFloat(alivio.Cantidad).toFixed(2)}`  // Importe
    ]);

    doc.autoTable({
        startY: doc.lastAutoTable.finalY + 10, // 10px debajo de la tabla anterior
        head: [['Autorizó', 'No. Alivio', 'Importe']],
        body: aliviosBody,
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: [22, 160, 133], textColor: 255 }, // Color diferente para distinguir
        columnStyles: {
            0: { cellWidth: 60 },
            1: { cellWidth: 40 },
            2: { cellWidth: 40 }
        },
        footStyles: { fillColor: [22, 160, 133], textColor: 255 },
        foot: [
            ['Total', '', `$${datos.alivios.reduce((sum, a) => sum + parseFloat(a.Cantidad), 0).toFixed(2)}`]
        ]
    });

     // 3. TABLA ROJA - CANCELACIÓN DE VENTAS
    doc.setFontSize(14);
    doc.text("Cancelación de ventas", 15, doc.lastAutoTable.finalY + 10);

    // TABLA DE CANCELACIONES DE VENTAS
const ventasBody = datos.cancelacionesVentas.map(c => [
    c.idEmpleado, // Autorizó (idEmpleado)
    c.idCancelacion,
    `$${parseFloat(c.Importe).toFixed(2)}`
]);

doc.autoTable({
    startY: doc.lastAutoTable.finalY + 10,
    head: [['Autorizó', 'idCancelacion', 'Importe']],
    body: ventasBody,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [231, 76, 60], textColor: 255 },
    footStyles: { fillColor: [231, 76, 60], textColor: 255 },
    foot: [
        ['Total:', '', `$${parseFloat(datos.totalCancelacionesVentas).toFixed(2)}`]
    ]
});


// 4. TABLA AMARILLA - CANCELACIÓN DE ARTÍCULOS
    doc.setFontSize(14);
    doc.text("Cancelación de artículos", 15, doc.lastAutoTable.finalY + 10);

// TABLA DE CANCELACIONES DE ARTÍCULOS
const articulosBody = datos.cancelacionesArticulos.map(c => [
    c.idEmpleado, // Autorizó (idEmpleado)
    c.idCancelacion,
    `$${parseFloat(c.Importe).toFixed(2)}`
]);

doc.autoTable({
    startY: doc.lastAutoTable.finalY + 10,
    head: [['Autorizó', 'idCancelacion', 'Importe']],
    body: articulosBody,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [241, 196, 15], textColor: 255 },
    footStyles: { fillColor: [241, 196, 15], textColor: 255 },
    foot: [
        ['Total:', '', `$${parseFloat(datos.totalCancelacionesArticulos).toFixed(2)}`]
    ]
});
    // Abrir PDF en nueva pestaña
    const pdfUrl = doc.output('bloburl');
    window.open(pdfUrl, '_blank');
}

document.addEventListener('keydown', function (event) {
    switch (event.key) {
        case 'F1': // Cerrar Venta
            event.preventDefault(); // Evita que se abra la ayuda del navegador
            cerrarVenta();
            break;
        case 'F2': // Multiplicar
            activarMultiplicador();
            break;
        case 'F3': // Checar Precio
            activarChecarPrecio();
            break;
        case 'F4': // Repetir
            repetirUltimoProducto();
            break;
        case 'F5': // Cancelar Artículo
            event.preventDefault(); // Evita el refresco de la página
            cancelarArticulo();
            break;
        case 'F6': // Cancelar Venta
            cancelarVenta();
            break;
        case 'F7': // Cerrar Turno
            cerrarTurno();
            break;
        case 'F8': // RegistroArqueo
            registroArqueo();
            break;
       case 'F9': //  Arqueo
            arqueo();
            break;
    }
});

function generarPDFCancelado(idTicket, productosCancelados) {
    // Crear un nuevo documento PDF
    const doc = new jspdf.jsPDF();

    // Título del ticket
    doc.setFontSize(18);
    doc.text("Ticket de Venta Cancelada", 10, 10);

    // ID del ticket
    doc.setFontSize(12);
    doc.text(`ID del Ticket: ${idTicket}`, 10, 20);

    // Fecha y hora
    const fechaHora = new Date().toLocaleString();
    doc.text(`Fecha y Hora: ${fechaHora}`, 10, 30);

    // Lista de productos cancelados
    doc.setFontSize(14);
    doc.text("Productos Cancelados:", 10, 40);

    let y = 50; // Posición vertical inicial para los productos
    productosCancelados.forEach((producto, index) => {
        doc.setFontSize(12);
        doc.text(
            `${index + 1}. ${producto.nombre} - Cantidad: ${Math.abs(producto.cantidad)} - Precio: $${producto.precioU.toFixed(2)} - Total: $${producto.total.toFixed(2)}`,
            10,
            y
        );
        y += 10; // Aumentar la posición vertical para el siguiente producto
    });

    // Resumen de la venta (totales en cero)
    doc.setFontSize(14);
    doc.text("Resumen de la Venta:", 10, y + 10);
    doc.setFontSize(12);
    doc.text(`Subtotal: $0.00`, 10, y + 20);
    doc.text(`IVA: $0.00`, 10, y + 30);
    doc.text(`Total: $0.00`, 10, y + 40);

    // Guardar el PDF y abrirlo en una nueva pestaña
    const pdfBlob = doc.output("blob");
    const pdfUrl = URL.createObjectURL(pdfBlob);
    window.open(pdfUrl, "_blank");
}

function generarTicketCancelado(productosCancelados) {
    // Obtener el idTurno y idEmpleado desde localStorage
    const idTurno = localStorage.getItem("idTurno");
    const idEmpleado = localStorage.getItem("idEmpleado");

    // Datos para enviar al servidor (ticket cancelado)
    const datosTicket = {
        idTurno: idTurno,
        total: 0 // Total en cero para venta cancelada
    };

    // Enviar los datos al servidor para guardar el ticket
    fetch('guardar_ticket.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(datosTicket),
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Obtener el idTicket generado
            const idTicket = data.idTicket;

            // Crear una lista de productos cancelados para la tabla Lista
            const listaProductos = productosCancelados
                .filter(prod => prod.cantidad < 0) // Solo productos cancelados
                .map(prod => ({
                    nombre: prod.nombre,
                    cantidad: Math.abs(prod.cantidad), // Cantidad en positivo
                    vendido: 'no'
                }));

            // Enviar los productos cancelados al servidor para guardar en la tabla Lista
            fetch('guardar_lista.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    idTicket: idTicket,
                    productos: listaProductos
                }),
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Obtener los idLista generados
                    const idListas = data.idListas;

                    // Insertar registros en la tabla Cancelaciones
                    const cancelaciones = idListas.map(idLista => ({
                        Tipo: "venta",
                        idLista: idLista,
                        idEmpleado: idEmpleado
                    }));

                    // Enviar las cancelaciones al servidor
                    fetch('guardar_cancelaciones.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(cancelaciones),
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            // Generar el PDF de venta cancelada
                            generarPDFCancelado(idTicket, productosCancelados);

                            // Limpiar localStorage
                            localStorage.removeItem("productos");
                            localStorage.removeItem("resumen");
                            localStorage.removeItem("idEmpleado");

                            // Redirigir a venta.html
                            window.location.href = "venta.html";
                        } else {
                            alert("Error al guardar las cancelaciones: " + data.message);
                        }
                    })
                    .catch(error => {
                        console.error("Error al enviar las cancelaciones:", error);
                        alert("Hubo un error al guardar las cancelaciones.");
                    });
                } else {
                    alert("Error al guardar los productos cancelados: " + data.message);
                }
            })
            .catch(error => {
                console.error("Error al enviar los productos cancelados:", error);
                alert("Hubo un error al guardar los productos cancelados.");
            });
        } else {
            alert("Error al guardar el ticket cancelado: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error al enviar los datos:", error);
        alert("Hubo un error al guardar el ticket cancelado.");
    });
}

function cerrarVenta() {
    // Obtener los productos actuales de la tabla
    const productos = [];
    document.querySelectorAll("#tablaProductos tbody tr").forEach(row => {
        const columnas = row.querySelectorAll("td");
        productos.push({
            id: parseInt(columnas[0].innerText),
            nombre: columnas[1].innerText,
            cantidad: parseFloat(columnas[2].innerText),
            precioU: parseFloat(columnas[3].innerText.replace('$', '')),
            total: parseFloat(columnas[4].innerText.replace('$', ''))
        });
    });

    // Verificar si hay productos en la tabla
    if (productos.length === 0) {
        alert("No hay productos en la venta. Agregue productos antes de cerrar la venta.");
        return;
    }

    // Calcular el subtotal, IVA y total
    let subtotal = 0;
    productos.forEach(prod => {
        subtotal += prod.total;
    });
    const iva = subtotal * 0.16; // Suponiendo un IVA del 16%
    const total = subtotal + iva;

    // Guardar el resumen en localStorage
    const resumen = {
        subtotal: `$${subtotal.toFixed(2)}`,
        iva: `$${iva.toFixed(2)}`,
        total: `$${total.toFixed(2)}`
    };
    localStorage.setItem("resumen", JSON.stringify(resumen));

    // Guardar los productos en localStorage (opcional, si los necesitas en metodoPago.html)
    localStorage.setItem("productos", JSON.stringify(productos));

    // Redirigir a metodoPago.html
    window.location.href = "metodoPago.html";
    deseleccionarBotones();
}

document.addEventListener("DOMContentLoaded", function() {
    cargarDatosDesdeVenta();  // Cargar productos cuando la página se carga
});

function cancelarVenta() {
    // Verificar acceso antes de continuar
    verificarAcceso(() => {
        // Obtener los productos actuales de la tabla
        const productos = [];
        document.querySelectorAll("#tablaProductos tbody tr").forEach(row => {
            const columnas = row.querySelectorAll("td");
            productos.push({
                id: parseInt(columnas[0].innerText),
                nombre: columnas[1].innerText,
                cantidad: parseFloat(columnas[2].innerText),
                precioU: parseFloat(columnas[3].innerText.replace('$', '')),
                total: parseFloat(columnas[4].innerText.replace('$', ''))
            });
        });

        // Crear una lista de productos con cantidades canceladas
        const productosCancelados = [];
        const productosAgrupados = {};

        // Recorrer los productos originales
        productos.forEach(prod => {
            if (!productosAgrupados[prod.nombre]) {
                productosAgrupados[prod.nombre] = {
                    cantidad: 0,
                    precioU: prod.precioU,
                    total: 0
                };
            }

            // Si la cantidad es positiva, agregar el producto normal
            if (prod.cantidad > 0) {
                productosCancelados.push({
                    id: productosCancelados.length + 1,
                    nombre: prod.nombre,
                    cantidad: prod.cantidad,
                    precioU: prod.precioU,
                    total: prod.total
                });

                // Actualizar la cantidad agrupada
                productosAgrupados[prod.nombre].cantidad += prod.cantidad;
                productosAgrupados[prod.nombre].total += prod.total;
            }
        });

        // Agregar los productos cancelados (cantidades negativas)
        for (const nombre in productosAgrupados) {
            if (productosAgrupados[nombre].cantidad > 0) {
                productosCancelados.push({
                    id: productosCancelados.length + 1,
                    nombre: nombre,
                    cantidad: -productosAgrupados[nombre].cantidad,
                    precioU: productosAgrupados[nombre].precioU,
                    total: -productosAgrupados[nombre].total
                });
            }
        }

        // Recalcular subtotal, IVA y total (deben ser cero)
        const resumen = {
            subtotal: "$0.00",
            iva: "$0.00",
            total: "$0.00"
        };

        // Guardar los productos cancelados en localStorage
        localStorage.setItem("productos", JSON.stringify(productosCancelados));
        localStorage.setItem("resumen", JSON.stringify(resumen));

        // Generar un ticket de venta cancelada
        generarTicketCancelado(productosCancelados);
    });
    deseleccionarBotones();
}

function verificarAcceso(callback) {
    // Crear un contenedor para el modal
    const modalContainer = document.createElement('div');
    modalContainer.setAttribute('id', 'modalLogin');
    modalContainer.style.position = 'fixed';
    modalContainer.style.top = '0';
    modalContainer.style.left = '0';
    modalContainer.style.width = '100%';
    modalContainer.style.height = '100%';
    modalContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    modalContainer.style.display = 'flex';
    modalContainer.style.justifyContent = 'center';
    modalContainer.style.alignItems = 'center';
    modalContainer.style.zIndex = '9999';

    // Crear el formulario de login dentro del modal
    const form = document.createElement('form');
    form.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 5px; width: 300px;">
            <h3>Ingreso de Usuario</h3>
            <label for="idEmpleado">ID de Empleado:</label>
            <br>
            <input type="text" id="idEmpleado" required>
            <br>
            <label for="Contraseña">Contraseña:</label>
            <br>
            <input type="password" id="Contraseña" required>
            <br>
            <button type="submit">Ingresar</button>
            <button type="button" id="cancelarLogin">Cancelar</button>
        </div>
    `;

    // Agregar el formulario al modal
    modalContainer.appendChild(form);
    document.body.appendChild(modalContainer);

    // Capturar el evento submit del formulario
    form.onsubmit = function (event) {
        event.preventDefault();

        const idEmpleado = document.getElementById('idEmpleado').value;
        const password = document.getElementById('Contraseña').value;

        // Enviar la solicitud de verificación al servidor
        fetch('login_process.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `idEmpleado=${encodeURIComponent(idEmpleado)}&Contraseña=${encodeURIComponent(password)}`
        })
        .then(response => response.text())
        .then(data => {
            if (data.includes("Acceso denegado") || data.includes("Contraseña incorrecta")) {
                alert("Acceso denegado. Verifique sus credenciales.");
            } else if (data.includes("No tiene autorización")) {
                alert("No tiene autorización para realizar esta acción.");
            } else {
                callback();  // Si la autenticación es exitosa, ejecutar la acción correspondiente
            }
        })
        .catch(error => {
            console.error("Error al verificar acceso:", error);
            alert("Hubo un problema al verificar el acceso.");
        });

        // Eliminar el formulario y el modal de la página después de enviarlo
        modalContainer.remove();
    };


    // Agregar funcionalidad al botón de cancelar
    document.getElementById('cancelarLogin').onclick = function () {
        // Eliminar el modal si el usuario cancela
        modalContainer.remove();
    };
}
// ✅ Función que agrega el signo $ si el valor no lo tiene
function formatearMoneda(valor) {
    if (typeof valor === "number") {
        return `$${valor.toFixed(2)}`;
    }
    if (typeof valor === "string" && !valor.includes("$")) {
        return `$${parseFloat(valor).toFixed(2)}`;
    }
    return valor; // Si ya tiene $ o es inválido, se deja como está
}
function cargarDatosDesdeVenta() {
    let productos = JSON.parse(localStorage.getItem("productos")) || [];
    let resumen = { subtotal: 0, iva: 0, total: 0 };  // Valores numéricos para facilitar el cálculo

    console.log("Productos cargados:", productos);  // Verifica que se carguen
    const tablaBody = document.getElementById("tablaBody");
    tablaBody.innerHTML = "";  // Limpiar la tabla antes de mostrar los datos
    let nuevoSubtotal = 0;
    productos.forEach(prod => {
        // Asegurar que precioU y total tengan el signo $
        let precioU = formatearMoneda(prod.precioU);
        let total = formatearMoneda(prod.total);
        let cantidad = parseFloat(prod.cantidad);
         nuevoSubtotal += limpiarNumero(prod.total); // Sumar correctamente los totales numéricos
        let fila = `<tr>
            <td>${prod.id}</td>
            <td>${prod.nombre}</td>
            <td>${cantidad}</td>
            <td>${precioU}</td>
            <td>${total}</td>  <!-- Mostrar total calculado -->
        </tr>`;
        tablaBody.innerHTML += fila;
    });
let nuevoIVA = (nuevoSubtotal * 0.16).toFixed(2);
    let nuevoTotal = (nuevoSubtotal + parseFloat(nuevoIVA)).toFixed(2);

    document.getElementById("subtotal").innerText = formatearMoneda(nuevoSubtotal);
    document.getElementById("iva").innerText = formatearMoneda(nuevoIVA);
    document.getElementById("total").innerText = formatearMoneda(nuevoTotal);
    deseleccionarBotones();    
}

// Función para asegurarnos de que el número esté limpio antes de operar con él
function limpiarNumero(valor) {
    return parseFloat(valor.toString().replace(/[^0-9.-]/g, "")) || 0;
}
// Función para formatear con signo de moneda
function formatearMoneda2(valor) {
    return `$${parseFloat(valor).toFixed(2)}`;
}
function cancelarArticulo() {
    verificarAcceso(() => {
        // Guardar los productos actuales en localStorage
        const productos = [];
        document.querySelectorAll("#tablaProductos tbody tr").forEach(row => {
            const columnas = row.querySelectorAll("td");
            // Guardar con el formato adecuado (con el signo $)
            const precioU = `$${parseFloat(columnas[3].innerText.replace('$', '')).toFixed(2)}`;
            const total = `$${parseFloat(columnas[4].innerText.replace('$', '')).toFixed(2)}`;

            
            productos.push({
                id: columnas[0].innerText,
                nombre: columnas[1].innerText,
                cantidad: parseFloat(columnas[2].innerText),  // Asegurarse de que la cantidad sea numérica
                precioU: precioU, // parseFloat(columnas[3].innerText.replace('$', '')),  // Eliminar el signo '$' y convertir a número
                total: total //parseFloat(columnas[4].innerText.replace('$', ''))  // Hacer lo mismo con el total
            });
        });

        // Guardar en localStorage
        localStorage.setItem("productos", JSON.stringify(productos));

        // Guardar resumen (Subtotal, IVA y Total)
        const resumen = {
            subtotal: document.getElementById("subtotal").innerText,
            iva: document.getElementById("iva").innerText,
            total: document.getElementById("total").innerText
        };
        localStorage.setItem("resumen", JSON.stringify(resumen));
        console.log("Productos guardados:", JSON.parse(localStorage.getItem("productos")));
        console.log("Resumen guardado:", JSON.parse(localStorage.getItem("resumen")));

        // Enviar a cancelarProducto.html
        window.location.href = "cancelarProducto.html";
    });
    deseleccionarBotones();
}

// Función para verificar la clave de acceso (idEmpleado y Contraseña)
function verificarAcceso(callback) {
    // Crear un contenedor para el modal
    const modalContainer = document.createElement('div');
    modalContainer.setAttribute('id', 'modalLogin');
    modalContainer.style.position = 'fixed';
    modalContainer.style.top = '0';
    modalContainer.style.left = '0';
    modalContainer.style.width = '100%';
    modalContainer.style.height = '100%';
    modalContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    modalContainer.style.display = 'flex';
    modalContainer.style.justifyContent = 'center';
    modalContainer.style.alignItems = 'center';
    modalContainer.style.zIndex = '9999';

    // Crear el formulario de login dentro del modal
    const form = document.createElement('form');
    form.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 5px; width: 300px;">
            <h3>Ingreso de Usuario</h3>
            <label for="idEmpleado">ID de Empleado:</label>
            <br>
            <input type="text" id="idEmpleado" required>
            <br>
            <label for="Contraseña">Contraseña:</label>
            <br>
            <input type="password" id="Contraseña" required>
            <br>
            <button type="submit">Ingresar</button>
            <button type="button" id="cancelarLogin">Cancelar</button>
        </div>
    `;

    // Agregar el formulario al modal
    modalContainer.appendChild(form);
    document.body.appendChild(modalContainer);

    // Capturar el evento submit del formulario
    form.onsubmit = function (event) {
        event.preventDefault();

        const idEmpleado = document.getElementById('idEmpleado').value;
        const password = document.getElementById('Contraseña').value;

        // Enviar la solicitud de verificación al servidor
        fetch('login_process.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `idEmpleado=${encodeURIComponent(idEmpleado)}&Contraseña=${encodeURIComponent(password)}`
        })
        .then(response => response.text())
        .then(data => {
            if (data.includes("Acceso denegado") || data.includes("Contraseña incorrecta")) {
                alert("Acceso denegado. Verifique sus credenciales.");
            } else if (data.includes("No tiene autorización")) {
                alert("No tiene autorización para realizar esta acción.");
            } else {
                // Guardar el idEmpleado en localStorage
                localStorage.setItem("idEmpleado", idEmpleado);

                callback();  // Si la autenticación es exitosa, ejecutar la acción correspondiente
            }
        })
        .catch(error => {
            console.error("Error al verificar acceso:", error);
            alert("Hubo un problema al verificar el acceso.");
        });

        // Eliminar el formulario y el modal de la página después de enviarlo
        modalContainer.remove();
    };

    // Agregar funcionalidad al botón de cancelar
    document.getElementById('cancelarLogin').onclick = function () {
        // Eliminar el modal si el usuario cancela
        modalContainer.remove();
    };
}

function repetirUltimoProducto() {
    // Obtener los productos desde localStorage
    let productos = JSON.parse(localStorage.getItem("productos")) || [];

    // Verificar si hay productos en la lista
    if (productos.length === 0) {
        alert('No hay productos en la lista para repetir.');
        return;
    }

    // Obtener el último producto de la lista
    let ultimoProducto = productos[productos.length - 1];

    // Crear un nuevo producto con la misma información
    let nuevoProducto = {
        id: productos.length + 1, // Asignar un nuevo ID consecutivo
        nombre: ultimoProducto.nombre,
        cantidad: 1, // Usar la cantidad positiva
        precioU: ultimoProducto.precioU,
        total: `$${(parseFloat(ultimoProducto.precioU.replace('$', ''))).toFixed(2)}`
    };

    // Agregar el nuevo producto a la lista
    productos.push(nuevoProducto);

    // Guardar la lista actualizada en localStorage
    localStorage.setItem("productos", JSON.stringify(productos));

    // Actualizar la tabla
    cargarDatosDesdeVenta();
    deseleccionarBotones();
}

function cerrarModal() {
    document.getElementById('modalProducto').style.display = 'none';
    deseleccionarBotones();
}

function actualizarTabla() {
    let tabla = document.getElementById('tablaProductos');
    let tbody = tabla.getElementsByTagName('tbody')[0];
    tbody.innerHTML = '';  // Limpiar la tabla antes de agregar los nuevos productos

    let subtotal = 0;
    let iva = 0;
    let total = 0;

    productosAgregados.forEach((producto, index) => {
        let fila = document.createElement('tr');
        
        // Crear celdas para cada producto
        let celdaNo = document.createElement('td');
        celdaNo.textContent = index + 1;  // Número del producto
        fila.appendChild(celdaNo);
        
        let celdaNombre = document.createElement('td');
        celdaNombre.textContent = producto.nombre;
        fila.appendChild(celdaNombre);
        
        let celdaCantidad = document.createElement('td');
        celdaCantidad.textContent = producto.cantidad;
        fila.appendChild(celdaCantidad);
        
        let celdaPrecio = document.createElement('td');
        celdaPrecio.textContent = '$' + producto.precio.toFixed(2);
        fila.appendChild(celdaPrecio);
        
        let celdaTotal = document.createElement('td');
        let totalProducto = producto.cantidad * producto.precio;
        celdaTotal.textContent = '$' + totalProducto.toFixed(2);
        fila.appendChild(celdaTotal);
        
        // Agregar la fila a la tabla
        tbody.appendChild(fila);

        // Actualizar el subtotal, IVA y total
        subtotal += totalProducto;
        iva += totalProducto * 0.16;  // Calculando el IVA
        total = subtotal + iva;
    });

    // Mostrar los totales
    document.getElementById('subtotal').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('iva').textContent = '$' + iva.toFixed(2);
    document.getElementById('total').textContent = '$' + total.toFixed(2);
    deseleccionarBotones();
}


let productosAgregados = [];
let multiplicadorActivo = false;
let checarPrecioActivo = false;
let cantidadIngresada = 1; // Cantidad por defecto
let productoActual = null; // Variable global para almacenar el producto en el modal
// Evento para capturar "Enter"
document.getElementById('idProducto').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        buscarProducto();
    }
});

function buscarProducto() {
    let idProducto = document.getElementById('idProducto').value.trim();
    if (!idProducto) {
        alert('Por favor ingrese un ID de producto.');
        return;
    }

    fetch('producto.php', {
        method: 'POST',
        body: JSON.stringify({ idProducto }),
        headers: { 'Content-Type': 'application/json' }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            if (multiplicadorActivo && checarPrecioActivo) {
                solicitarCantidad(data, true);
            } else if (multiplicadorActivo) {
                solicitarCantidad(data, false);
            } else if (checarPrecioActivo) {
                mostrarModal(data, 1);
            } else {
                agregarProductoATabla(data.Nombre, 1, data.Precio);
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Hubo un error al buscar el producto.');
    });

    document.getElementById('idProducto').value = '';
}

// Función para solicitar cantidad
function solicitarCantidad(producto, mostrarModalDespues) {
    let cantidad = prompt("Ingrese la cantidad:", "1");
    if (cantidad === null || isNaN(cantidad) || cantidad <= 0) {
        alert("Cantidad inválida.");
        return;
    }
    cantidadIngresada = parseInt(cantidad);

    if (mostrarModalDespues) {
        mostrarModal(producto, cantidadIngresada);
    } else {
        agregarProductoATabla(producto.Nombre, cantidadIngresada, producto.Precio);
    }
}

function mostrarModal(producto, cantidad = 1) {
    productoActual = producto; // Guardar el producto en la variable global

    document.getElementById('nombreProducto').textContent = producto.Nombre || 'No disponible';

    let precio = parseFloat(producto.Precio);
    document.getElementById('precioProducto').textContent = !isNaN(precio) ? `$${(precio * cantidad).toFixed(2)}` : '$0.00';

    let cantidadContainer = document.getElementById('cantidadContainer');
    let cantidadTexto = document.getElementById('cantidadTexto');
    let cantidadInput = document.getElementById('cantidadProducto');

    if (multiplicadorActivo && checarPrecioActivo) {
        cantidadTexto.textContent = `Cantidad: ${cantidad}`;
        cantidadContainer.style.display = 'block';
        cantidadInput.style.display = 'none';
    } else {
        cantidadContainer.style.display = 'none';
        cantidadInput.style.display = 'block';
        cantidadInput.value = cantidad;
    }

    document.getElementById('modalProducto').style.display = 'block';
}


// Función para aceptar producto en el modal
function aceptarProducto() {
    let cantidad = cantidadIngresada || 1;
    agregarProductoATabla(productoActual.Nombre, cantidad,productoActual.Precio);
    cerrarModal();
    deseleccionarBotones();
}

// Función para agregar producto a la tabla
function agregarProductoATabla(nombre, cantidad, precioU) {
    deseleccionarBotones();
    let productos = JSON.parse(localStorage.getItem("productos")) || [];
    
    // Verificar que nombre sea un string
    if (typeof nombre !== "string") {
        console.error("Error: El nombre del producto no es una cadena válida.", nombre);
        console.trace();
        return;
    }
    
    // Asegurar que cantidad y precio sean números válidos
    cantidad = parseFloat(cantidad);
    precioU = parseFloat(precioU);
    
    if (isNaN(cantidad) || isNaN(precioU)) {
        console.error("Error: Cantidad o precio no son números válidos.", { cantidad, precioU });
        return;
    }
    
    // Calcular el total del nuevo producto
    let total = (cantidad * precioU).toFixed(2);
    
    // Crear el nuevo producto con numeración consecutiva
    let nuevoProducto = {
        id: productos.length + 1, // Asignar un número consecutivo
        nombre: nombre.trim(),
        cantidad: cantidad,
        precioU: `$${precioU.toFixed(2)}`,
        total: `$${total}`
    };
    
    console.log("Producto agregado:", nuevoProducto); // Depuración
    
    // Agregar el nuevo producto al arreglo
    productos.push(nuevoProducto);
    
    // Guardar en almacenamiento local
    localStorage.setItem("productos", JSON.stringify(productos));
    
    // Mostrar en la tabla
    cargarDatosDesdeVenta();
}

// Función para deseleccionar botones
function deseleccionarBotones() {
    multiplicadorActivo = false;
    checarPrecioActivo = false;
    document.getElementById('btnMultiplicar').classList.remove('seleccionado');
    document.getElementById('btnChecarPrecio').classList.remove('seleccionado');
}

// Funciones para activar botones
function activarMultiplicador() {
    multiplicadorActivo = !multiplicadorActivo;
    actualizarBoton('btnMultiplicar', multiplicadorActivo);
}

function activarChecarPrecio() {
    checarPrecioActivo = !checarPrecioActivo;
    actualizarBoton('btnChecarPrecio', checarPrecioActivo);
}

// Actualizar estilo de botones
function actualizarBoton(idBoton, activo) {
    let boton = document.getElementById(idBoton);
    if (activo) {
        boton.classList.add('seleccionado');
    } else {
        boton.classList.remove('seleccionado');
    }
}
