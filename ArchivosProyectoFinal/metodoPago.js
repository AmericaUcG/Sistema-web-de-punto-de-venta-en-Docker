document.addEventListener('keydown', function (event) {
    switch (event.key) {
        case 'Enter': // Aceptar
            document.getElementById("btnAceptar").click();
            break;
        case 'Escape': // Cancelar
            document.getElementById("btnCancelar").click();
            break;
    }
});

function generarPDF(idTicket) {
    // Obtener los productos y el resumen desde localStorage
    const productos = JSON.parse(localStorage.getItem("productos")) || [];
    const resumen = JSON.parse(localStorage.getItem("resumen")) || {};

    // Crear un nuevo documento PDF
    const doc = new jspdf.jsPDF();

    // Título del ticket
    doc.setFontSize(18);
    doc.text("Ticket de Venta", 10, 10);

    // ID del ticket
    doc.setFontSize(12);
    doc.text(`ID del Ticket: ${idTicket}`, 10, 20);

    // Fecha y hora
    const fechaHora = new Date().toLocaleString();
    doc.text(`Fecha y Hora: ${fechaHora}`, 10, 30);

    // Lista de productos
    doc.setFontSize(14);
    doc.text("Productos:", 10, 40);

    let y = 50; // Posición vertical inicial para los productos
    productos.forEach((producto, index) => {
        doc.setFontSize(12);
        doc.text(
            `${index + 1}. ${producto.nombre} - Cantidad: ${producto.cantidad} - Precio: ${producto.precioU} - Total: ${producto.total}`,
            10,
            y
        );
        y += 10; // Aumentar la posición vertical para el siguiente producto
    });

    // Resumen de la venta
    doc.setFontSize(14);
    doc.text("Resumen de la Venta:", 10, y + 10);
    doc.setFontSize(12);
    doc.text(`Subtotal: ${resumen.subtotal}`, 10, y + 20);
    doc.text(`IVA: ${resumen.iva}`, 10, y + 30);
    doc.text(`Total: ${resumen.total}`, 10, y + 40);

    // Guardar el PDF y abrirlo en una nueva pestaña
    const pdfBlob = doc.output("blob");
    const pdfUrl = URL.createObjectURL(pdfBlob);
    window.open(pdfUrl, "_blank");
}

document.addEventListener("DOMContentLoaded", function () {
// Obtener el resumen de la venta desde localStorage
    const resumen = JSON.parse(localStorage.getItem("resumen"));

    // Verificar si el resumen existe
    if (!resumen) {
        alert("No hay datos de la venta. Redirigiendo al punto de venta.");
        window.location.href = "venta.html"; // Redirigir a la página de venta
        return; // Detener la ejecución del código
    }

    // Obtener el total de la venta
    const totalVenta = parseFloat(resumen.total.replace("$", "")); // Convertir a número

    // Mostrar el total de la venta en la página
    document.getElementById("totalVenta").textContent = `$${totalVenta.toFixed(2)}`;

    // Referencias a los elementos del formulario
    const efectivoInput = document.getElementById("efectivo");
    const debitoInput = document.getElementById("debito");
    const creditoInput = document.getElementById("credito");
    const qrInput = document.getElementById("qr");
    const importePagadoElement = document.getElementById("importePagado");
    const cambioElement = document.getElementById("cambio");

    // Función para calcular el importe pagado y el cambio
    function calcularPago() {
        const efectivo = parseFloat(efectivoInput.value) || 0;
        const debito = parseFloat(debitoInput.value) || 0;
        const credito = parseFloat(creditoInput.value) || 0;
        const qr = parseFloat(qrInput.value) || 0;

        const importePagado = efectivo + debito + credito + qr;
        const cambio = importePagado - totalVenta;

        // Mostrar el importe pagado y el cambio
        importePagadoElement.textContent = `$${importePagado.toFixed(2)}`;
        cambioElement.textContent = `$${Math.max(cambio, 0).toFixed(2)}`; // Cambio no puede ser negativo
    }

    // Función para verificar que no se exceda el total de la venta (excepto en efectivo)
    function verificarExceso(event) {
        const input = event.target;
        const valor = parseFloat(input.value) || 0;

        // Calcular el importe pagado actual
        const efectivo = parseFloat(efectivoInput.value) || 0;
        const debito = parseFloat(debitoInput.value) || 0;
        const credito = parseFloat(creditoInput.value) || 0;
        const qr = parseFloat(qrInput.value) || 0;
        const importePagado = efectivo + debito + credito + qr;

        // Calcular el saldo restante
        const saldoRestante = totalVenta - (importePagado - valor);

        // Si el campo no es efectivo y el valor excede el saldo restante, ajustarlo
        if (input !== efectivoInput && valor > saldoRestante) {
            input.value = saldoRestante.toFixed(2);
        }

        calcularPago(); // Actualizar el importe pagado y el cambio
    }

    // Función para autocompletar con la cantidad restante al presionar Enter
    function autocompletarRestante(event) {
        if (event.key === "Enter") {
            const input = event.target;
            const valor = parseFloat(input.value) || 0;

            // Calcular el importe pagado actual
            const efectivo = parseFloat(efectivoInput.value) || 0;
            const debito = parseFloat(debitoInput.value) || 0;
            const credito = parseFloat(creditoInput.value) || 0;
            const qr = parseFloat(qrInput.value) || 0;
            const importePagado = efectivo + debito + credito + qr;

            // Calcular el saldo restante
            const saldoRestante = totalVenta - importePagado;

            // Autocompletar con el saldo restante
            input.value = saldoRestante.toFixed(2);

            calcularPago(); // Actualizar el importe pagado y el cambio
        }
    }

    // Escuchar cambios en los inputs
    efectivoInput.addEventListener("input", verificarExceso);
    debitoInput.addEventListener("input", verificarExceso);
    creditoInput.addEventListener("input", verificarExceso);
    qrInput.addEventListener("input", verificarExceso);

    // Escuchar la tecla Enter en los inputs
    efectivoInput.addEventListener("keypress", autocompletarRestante);
    debitoInput.addEventListener("keypress", autocompletarRestante);
    creditoInput.addEventListener("keypress", autocompletarRestante);
    qrInput.addEventListener("keypress", autocompletarRestante);

    // Manejar el botón "Aceptar"
    document.getElementById("btnAceptar").addEventListener("click", function () {
    const importePagado = parseFloat(importePagadoElement.textContent.replace("$", ""));
    if (importePagado >= totalVenta) {
        // Obtener los datos de la venta desde localStorage
        const productos = JSON.parse(localStorage.getItem("productos")) || [];
        const resumen = JSON.parse(localStorage.getItem("resumen")) || {};
        const idTurno = localStorage.getItem("idTurno");

        // Datos para enviar al servidor (ticket)
        const datosTicket = {
            idTurno: idTurno,
            total: parseFloat(resumen.total.replace("$", "")) // Convertir el total a número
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

                // Agrupar los productos por nombre y calcular la cantidad neta
                const productosAgrupados = {};

                productos.forEach(prod => {
                    const nombreProducto = prod.nombre;
                    const cantidad = prod.cantidad;

                    if (!productosAgrupados[nombreProducto]) {
                        productosAgrupados[nombreProducto] = {
                            nombre: nombreProducto,
                            cantidadVendida: 0,
                            cantidadCancelada: 0
                        };
                    }

                    if (cantidad >= 0) {
                        // Producto vendido
                        productosAgrupados[nombreProducto].cantidadVendida += cantidad;
                    } else {
                        // Producto cancelado
                        productosAgrupados[nombreProducto].cantidadCancelada += Math.abs(cantidad);
                    }
                });

                // Crear la lista de productos para la tabla Lista
                const listaProductos = [];

                for (const nombre in productosAgrupados) {
                    const producto = productosAgrupados[nombre];

                    // Calcular la cantidad neta vendida
                    const cantidadNeta = producto.cantidadVendida - producto.cantidadCancelada;

                    if (cantidadNeta > 0) {
                        // Registrar la cantidad neta vendida
                        listaProductos.push({
                            nombre: nombre,
                            cantidad: cantidadNeta,
                            vendido: 'si'
                        });
                    }

                    if (producto.cantidadCancelada > 0) {
                        // Registrar las cancelaciones
                        listaProductos.push({
                            nombre: nombre,
                            cantidad: producto.cantidadCancelada,
                            vendido: 'no'
                        });
                    }
                }

                // Enviar los productos al servidor para guardar en la tabla Lista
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
                        const idEmpleado = localStorage.getItem('idEmpleado');
                        // Registrar cancelaciones
                        return fetch('guardar_cancelaciones_articulo.php', {
                            method: 'POST',
                            headers: {
                            'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                               idTicket: idTicket,
                               idEmpleado: idEmpleado
                            }),
                        });
                   } else {
                        throw new Error("Error al guardar la lista");
                   }
                })
               .then(response => response.json())
               .then(data => {
                    if (data.success) {
                        // Obtener los montos de pago
                        const efectivo = parseFloat(document.getElementById("efectivo").value) || 0;
                        const debito = parseFloat(document.getElementById("debito").value) || 0;
                        const credito = parseFloat(document.getElementById("credito").value) || 0;
                        const qr = parseFloat(document.getElementById("qr").value) || 0;

                        // Crear la lista de pagos
                        const pagos = [];
                        if (efectivo > 0) pagos.push({ idMetPa: 1010, cantidad: efectivo });
                        if (debito > 0) pagos.push({ idMetPa: 1011, cantidad: debito });
                        if (credito > 0) pagos.push({ idMetPa: 1012, cantidad: credito });
                        if (qr > 0) pagos.push({ idMetPa: 1013, cantidad: qr });

                        // Enviar los pagos al servidor para guardar en la tabla Pago
                        fetch('guardar_pago.php', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                idTicket: idTicket,
                                pagos: pagos
                            }),
                        })
                        .then(response => response.json())
                        .then(data => {
                            if (data.success) {
                                // Generar el PDF
                                generarPDF(idTicket);

                                // Limpiar localStorage
                                localStorage.removeItem("productos");
                                localStorage.removeItem("resumen");

                                // Redirigir a venta.html
                                window.location.href = "venta.html";
                            } else {
                                alert("Error al guardar los pagos: " + data.message);
                            }
                        })
                        .catch(error => {
                            console.error("Error al enviar los pagos:", error);
                            alert("Hubo un error al guardar los pagos.");
                        });
                    } else {
                        alert("Error al guardar los productos: " + data.message);
                    }
                })
                .catch(error => {
                    console.error("Error al enviar los productos:", error);
                    alert("Hubo un error al guardar los productos.");
                });
            } else {
                alert("Error al guardar el ticket: " + data.message);
            }
        })
        .catch(error => {
            console.error("Error al enviar los datos:", error);
            alert("Hubo un error al guardar el ticket.");
        });
    } else {
        alert("El importe pagado es insuficiente.");
    }
});
    // Manejar el botón "Cancelar"
    document.getElementById("btnCancelar").addEventListener("click", function () {
            // Redirigir a otra página (opcional)
            window.location.href = "venta.html";
    });
});
