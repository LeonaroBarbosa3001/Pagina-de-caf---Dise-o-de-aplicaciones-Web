// Origen Café - lógica de la página

const formatearPesos = valor => `$ ${valor.toLocaleString('es-CO')}`;

// --- Reservas ---
function iniciarReservas() {
    const formulario = document.getElementById('reservationForm');
    const confirmacion = document.getElementById('confirmationMessage');

    bloquearFechasPasadas(document.getElementById('reserveDate'));

    formulario.addEventListener('submit', evento => {
        evento.preventDefault();
        mostrarConfirmacion();
        confirmacion.classList.remove('d-none');
        formulario.reset();
    });
}

function bloquearFechasPasadas(campoFecha) {
    const hoy = new Date();
    hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
    campoFecha.min = hoy.toISOString().split('T')[0];
}

function mostrarConfirmacion() {
    const campos = {
        clientName: 'confName',
        reserveDate: 'confDate',
        reserveTime: 'confTime',
        guestCount: 'confGuests'
    };

    Object.entries(campos).forEach(([origen, destino]) => {
        document.getElementById(destino).textContent = document.getElementById(origen).value;
    });
}

// --- Orden de compra ---
function iniciarOrden() {
    const aviso = document.getElementById('orderAlert');
    const totalGeneral = document.getElementById('grandTotal');
    const productos = Array.from(document.querySelectorAll('.order-card tbody tr'), crearProducto);

    const calcularTotal = () =>
        productos.reduce((suma, p) => suma + p.precio * p.cantidad, 0);

    const actualizarTotal = () => {
        totalGeneral.textContent = formatearPesos(calcularTotal());
    };

    productos.forEach(producto => {
        producto.botonMas.addEventListener('click', () => {
            producto.cambiarCantidad(producto.cantidad + 1);
            actualizarTotal();
        });
        producto.botonMenos.addEventListener('click', () => {
            if (producto.cantidad === 0) return;
            producto.cambiarCantidad(producto.cantidad - 1);
            actualizarTotal();
        });
    });

    document.getElementById('btnClearOrder').addEventListener('click', () => {
        productos.forEach(producto => producto.cambiarCantidad(0));
        actualizarTotal();
        aviso.classList.add('d-none');
    });

    document.getElementById('btnConfirmOrder').addEventListener('click', () => {
        if (calcularTotal() === 0) {
            alert('Por favor, selecciona al menos un producto antes de confirmar.');
            return;
        }
        aviso.classList.remove('d-none');
        setTimeout(() => aviso.classList.add('d-none'), 5000);
    });
}

function crearProducto(fila) {
    const textoCantidad = fila.querySelector('.quantity-val');
    const textoTotal = fila.querySelector('.row-total');

    return {
        precio: Number(fila.dataset.price),
        cantidad: 0,
        botonMas: fila.querySelector('.plus-btn'),
        botonMenos: fila.querySelector('.minus-btn'),
        cambiarCantidad(nuevaCantidad) {
            this.cantidad = nuevaCantidad;
            textoCantidad.textContent = nuevaCantidad;
            textoTotal.textContent = formatearPesos(nuevaCantidad * this.precio);
        }
    };
}

iniciarReservas();
iniciarOrden();
