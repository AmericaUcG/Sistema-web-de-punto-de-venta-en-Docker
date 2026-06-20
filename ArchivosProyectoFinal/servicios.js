
// Variable global para controlar si el botón de "Cancelar" ya fue creado
let botonCancelarCreado = false;

function seleccionarServicio(servicio) {
    document.getElementById('servicios').classList.remove('visible');
    document.getElementById('detallePago').classList.add('visible');

    // Verificar si el botón de cancelar ya fue creado
    if (!botonCancelarCreado) {
        // Crear el botón de "Cancelar"
        const botonCancelar = document.createElement('button');
        botonCancelar.textContent = 'Cancelar';
        botonCancelar.id = 'botonCancelar'; // Asignar un ID para identificarlo
        botonCancelar.classList.add('cancelar'); // Añadir la clase para estilos
        botonCancelar.onclick = function() {
            document.getElementById('detallePago').classList.remove('visible');
            document.getElementById('servicios').classList.add('visible');
        };

        // Añadir el botón de "Cancelar" al lado del botón de "Aceptar"
        const botonAceptar = document.querySelector('#detallePago button');
        botonAceptar.insertAdjacentElement('afterend', botonCancelar);

        // Marcar que el botón de "Cancelar" ya fue creado
        botonCancelarCreado = true;
    }

    // Hacer una solicitud AJAX para obtener la longitud de la referencia
    fetch(`consultar_longitud.php?servicio=${servicio}`)
        .then(response => response.json())
        .then(data => {
            if (data.longitud) {
                // Actualizar el campo de "Referencia" con la longitud obtenida
                const inputReferencia = document.getElementById('referencia');
                inputReferencia.setAttribute('maxlength', data.longitud);
                inputReferencia.setAttribute('placeholder', `Máximo ${data.longitud} caracteres`);

                // Actualizar el campo de "Confirmación" con la misma longitud
                const inputConfirmacion = document.getElementById('confirmacion');
                inputConfirmacion.setAttribute('maxlength', data.longitud);
                inputConfirmacion.setAttribute('placeholder', `Máximo ${data.longitud} caracteres`);
            } else {
                console.error('No se pudo obtener la longitud de la referencia');
            }
        })
        .catch(error => console.error('Error en la solicitud AJAX:', error));
}

function generarPDFPago(idTicket, servicio, referencia, importePagado, idTurno) {
    // Crear un nuevo documento PDF
    const doc = new jspdf.jsPDF();

    // Título del ticket
    doc.setFontSize(18);
    doc.text("Ticket de Pago de Servicio", 10, 10);

    // ID del ticket
    doc.setFontSize(12);
    doc.text(`ID del Ticket: ${idTicket}`, 10, 20);

    // Fecha y hora
    const fechaHora = new Date().toLocaleString();
    doc.text(`Fecha y Hora: ${fechaHora}`, 10, 30);

    // Detalles del servicio
    doc.setFontSize(14);
    doc.text("Detalles del Servicio:", 10, 40);
    doc.setFontSize(12);
    doc.text(`Servicio: ${servicio}`, 10, 50);
    doc.text(`Referencia: ${referencia}`, 10, 60);
    doc.text(`Importe Pagado: $${importePagado.toFixed(2)}`, 10, 70);
    doc.text(`ID Turno: ${idTurno}`, 10, 80);

    // Resumen del pago
    doc.setFontSize(14);
    doc.text("Resumen del Pago:", 10, 90);
    doc.setFontSize(12);
    doc.text(`Total Pagado: $${importePagado.toFixed(2)}`, 10, 100);

    // Guardar el PDF y abrirlo en una nueva pestaña
    const pdfBlob = doc.output("blob");
    const pdfUrl = URL.createObjectURL(pdfBlob);
    window.open(pdfUrl, "_blank");
}

function confirmarPago() {
    const importePagado = parseFloat(document.getElementById('importe').value);
    const confirmarImporte = parseFloat(document.getElementById('importeConfirmado').value);
    const importeRecibido = parseFloat(document.getElementById('importeRecibido').value);
    const referencia = document.getElementById('referencia').value;
    const idTurno = localStorage.getItem('idTurno'); // Obtener el idTurno del localStorage
    const servicioSeleccionado = document.querySelector('#servicios td button[onclick*="seleccionarServicio"]').parentElement.previousElementSibling.textContent; // Obtener el nombre del servicio seleccionado

    // Validar que los campos no estén vacíos
    if (isNaN(importePagado) || isNaN(confirmarImporte) || isNaN(importeRecibido) || referencia.trim() === '') {
        alert("Por favor, completa todos los campos.");
        return;
    }

    // Validar que "Importe Pagado" y "Confirmar Importe" sean iguales
    if (importePagado !== confirmarImporte) {
        alert("Los importes no coinciden. Por favor, verifica los valores.");
        return;
    }

    // Validar el "Importe Recibido"
    if (importeRecibido >= importePagado) {
        // Obtener el idServicio del servicio seleccionado
        fetch(`consultar_longitud.php?servicio=${servicioSeleccionado}`)
            .then(response => response.json())
            .then(data => {
                if (data.idServicio) {
                    // Enviar los datos del ticket al servidor para guardar en la base de datos
                    const formData = new FormData();
                    formData.append('idServicio', data.idServicio);
                    formData.append('total', importePagado);
                    formData.append('referencia', referencia);
                    formData.append('idTurno', idTurno);
                    formData.append('nombreServicio', servicioSeleccionado);

                    fetch('generar_ticket_servicio.php', {
                        method: 'POST',
                        body: formData
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            // Generar el PDF del ticket
                            generarPDFPago(data.idTicket, servicioSeleccionado, referencia, importePagado, idTurno);

                            alert("Pago realizado con éxito y ticket guardado.");
                            document.getElementById('mensajePago').style.display = 'block';
                        } else {
                            alert("Error al guardar el ticket en la base de datos.");
                        }
                    })
                    .catch(error => console.error('Error al guardar el ticket:', error));
                } else {
                    alert("No se pudo obtener el ID del servicio.");
                }
            })
            .catch(error => console.error('Error al obtener el ID del servicio:', error));
    } else {
        alert(`Falta cantidad por pagar. Faltan $${(importePagado - importeRecibido).toFixed(2)}.`);
    }
}


function cancelar() {
    window.location.href = 'venta.html';
}
