// 1. VARIABLES GLOBALES Y LOCALSTORAGE
let productos = [];
let carrito = JSON.parse(localStorage.getItem('chukita_carrito')) || [];
let toastTimeout;

const RESENAS_CLIENTES = [
    {
        autor: 'Martín R. - San Miguel',
        calificacion: '5 / 5',
        texto: 'Pedimos el Combo Tokio de 40 piezas y los dumplings, llegó súper fresco y a horario.'
    },
    {
        autor: 'Camila T. - José C. Paz',
        calificacion: '5 / 5',
        texto: 'La hamburguesa de sushi es una locura, bien crocante por fuera y súper abundante.'
    },
    {
        autor: 'Diego F.',
        calificacion: '5 / 5',
        texto: 'Muy buena atención, el pancho de sushi y las ensaladas están riquísimos.'
    }
];

function guardarCarrito() {
    localStorage.setItem('chukita_carrito', JSON.stringify(carrito));
}

function mostrarAvisoCarrito(texto) {
    let toast = document.getElementById('toast-carrito');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-carrito';
        toast.className = 'toast-carrito';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }

    toast.textContent = texto;
    toast.classList.add('visible');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('visible');
    }, 2000);
}

// 2. PROMESAS (.then / .catch) + ASYNC/AWAIT CON FETCH()
function pedirProductosJSON() {
    return fetch('productos.json')
        .then((respuesta) => {
            if (!respuesta.ok) {
                throw new Error('No se pudo cargar el menú');
            }
            return respuesta.json();
        })
        .catch((error) => {
            console.error('Error en fetch:', error);
            throw error;
        });
}

async function iniciarMenu() {
    const estadoEl = document.getElementById('mensaje-estado');
    estadoEl.textContent = 'Cargando menú...';

    try {
        productos = await pedirProductosJSON();
        estadoEl.textContent = '';
        renderizarMenu(productos);
    } catch (error) {
        estadoEl.textContent = 'Error al cargar los productos. Abrí el proyecto con Live Server.';
    }
}

// 3. MANIPULACIÓN DEL DOM (Menú, Carrito y Reseñas)
function renderizarMenu(lista) {
    const contenedor = document.getElementById('menu-container');
    contenedor.innerHTML = '';

    lista.forEach((prod) => {
        const card = document.createElement('div');
        card.className = 'project-card';

        if (prod.disponible) {
            card.innerHTML = `
                <div>
                    <img src="${prod.imagen}" alt="${prod.alt}">
                    <h3>${prod.nombre}</h3>
                    <p>${prod.descripcion}</p>
                </div>
                <div>
                    <span class="price">$${Number(prod.precio).toLocaleString('es-AR')}</span>
                    <button type="button" class="btn-agregar">Agregar al carrito</button>
                </div>
            `;
            const botonAgregar = card.querySelector('.btn-agregar');
            botonAgregar.addEventListener('click', () => {
                agregarAlCarrito(prod.id, botonAgregar);
            });
        } else {
            card.innerHTML = `
                <div>
                    <img src="${prod.imagen}" alt="${prod.alt}">
                    <h3>${prod.nombre}</h3>
                    <p>${prod.descripcion}</p>
                </div>
                <span class="price price-proximamente">Próximamente</span>
            `;
        }

        contenedor.appendChild(card);
    });
}

function agregarAlCarrito(idProducto, botonEl) {
    const prod = productos.find((p) => p.id === idProducto);
    if (!prod) return;

    const enCarrito = carrito.find((item) => item.id === idProducto);
    if (enCarrito) {
        enCarrito.cantidad++;
    } else {
        carrito.push({
            id: prod.id,
            nombre: prod.nombre,
            precio: prod.precio,
            cantidad: 1
        });
    }

    guardarCarrito();
    renderizarCarrito();
    mostrarAvisoCarrito(`Agregaste "${prod.nombre}" al carrito`);

    if (botonEl) {
        const textoOriginal = botonEl.textContent;
        botonEl.textContent = '¡Agregado!';
        botonEl.classList.add('agregado');
        setTimeout(() => {
            botonEl.textContent = textoOriginal;
            botonEl.classList.remove('agregado');
        }, 1000);
    }
}

function cambiarCantidad(idProducto, cambio) {
    const item = carrito.find((i) => i.id === idProducto);
    if (!item) return;

    item.cantidad += cambio;
    if (item.cantidad <= 0) {
        carrito = carrito.filter((i) => i.id !== idProducto);
    }

    guardarCarrito();
    renderizarCarrito();
}

function renderizarCarrito() {
    const listaEl = document.getElementById('carrito-lista');
    const totalEl = document.getElementById('carrito-total');

    if (carrito.length === 0) {
        listaEl.innerHTML = '<p>Todavía no agregaste productos al carrito.</p>';
        totalEl.textContent = 'Total: $0';
        return;
    }

    listaEl.innerHTML = '';
    let total = 0;

    carrito.forEach((item) => {
        total += item.precio * item.cantidad;

        const fila = document.createElement('div');
        fila.className = 'carrito-item';
        fila.innerHTML = `
            <span><strong>${item.nombre}</strong> (x${item.cantidad}) - $${(item.precio * item.cantidad).toLocaleString('es-AR')}</span>
            <div>
                <button type="button" aria-label="Restar uno">-</button>
                <button type="button" aria-label="Sumar uno">+</button>
            </div>
        `;

        const botones = fila.querySelectorAll('button');
        botones[0].addEventListener('click', () => cambiarCantidad(item.id, -1));
        botones[1].addEventListener('click', () => cambiarCantidad(item.id, 1));

        listaEl.appendChild(fila);
    });

    totalEl.textContent = `Total: $${total.toLocaleString('es-AR')}`;
}

function renderizarResenas() {
    const lista = document.getElementById('lista-comentarios');
    if (!lista) return;

    lista.innerHTML = '';

    RESENAS_CLIENTES.forEach((item) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'comentario-card';
        tarjeta.innerHTML = `
            <div class="comentario-header">
                <strong>${item.autor}</strong>
                <span class="comentario-rating">${item.calificacion}</span>
            </div>
            <p class="comentario-texto">"${item.texto}"</p>
        `;
        lista.appendChild(tarjeta);
    });
}

// 4. ENVÍO ASINCRÓNICO DEL PEDIDO (Simulando respuesta de API REST con Promise)
function enviarPedidoSimulado(datosPedido) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                ok: true,
                numeroPedido: Math.floor(100 + Math.random() * 900),
                datos: datosPedido
            });
        }, 600);
    });
}

async function manejarEnvioFormulario(evento) {
    evento.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const direccion = document.getElementById('direccion').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();
    const resultadoBox = document.getElementById('resultado-pedido');
    const btnEnviar = document.getElementById('btn-enviar');

    if (carrito.length === 0) {
        resultadoBox.className = 'resultado-box error';
        resultadoBox.textContent = 'Agregá al menos un producto al carrito antes de confirmar.';
        return;
    }

    localStorage.setItem('chukita_cliente', JSON.stringify({ nombre, telefono, direccion }));

    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando pedido...';

    try {
        const respuesta = await enviarPedidoSimulado({
            nombre,
            telefono,
            direccion,
            mensaje,
            items: carrito
        });

        carrito = [];
        guardarCarrito();
        renderizarCarrito();
        document.getElementById('mensaje').value = '';

        resultadoBox.className = 'resultado-box ok';
        resultadoBox.textContent = `Pedido #${respuesta.numeroPedido} recibido, ${nombre}. Te lo enviamos a ${direccion}.`;
    } catch (error) {
        resultadoBox.className = 'resultado-box error';
        resultadoBox.textContent = 'Ocurrió un error al enviar el pedido.';
    } finally {
        btnEnviar.disabled = false;
        btnEnviar.textContent = 'Confirmar Pedido';
    }
}

// 5. INICIALIZACIÓN AL CARGAR LA PÁGINA
document.addEventListener('DOMContentLoaded', () => {
    renderizarCarrito();
    renderizarResenas();
    iniciarMenu();

    const btnMenuLateral = document.getElementById('btn-menu-lateral');
    const navLateral = document.getElementById('nav-lateral');

    btnMenuLateral.addEventListener('click', () => {
        const abierto = navLateral.classList.toggle('abierto');
        btnMenuLateral.setAttribute('aria-expanded', abierto);
    });

    navLateral.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLateral.classList.remove('abierto');
            btnMenuLateral.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('click', (e) => {
        if (!navLateral.contains(e.target) && !btnMenuLateral.contains(e.target)) {
            navLateral.classList.remove('abierto');
            btnMenuLateral.setAttribute('aria-expanded', 'false');
        }
    });

    document.getElementById('btn-vaciar').addEventListener('click', () => {
        carrito = [];
        guardarCarrito();
        renderizarCarrito();
    });

    document.getElementById('pedido-form').addEventListener('submit', manejarEnvioFormulario);
});