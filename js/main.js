// --- NaturaCrunch CENTRAL JS ---

// 1. Inicializar animaciones AOS (Asegura que esto esté arriba)
if (typeof AOS !== 'undefined') {
    AOS.init({
        duration: 1000,
        once: true
    });
}

// 2. Control del estilo de la Navbar al hacer Scroll
const navbar = document.getElementById('mainNavbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ============================================================
// 3. SISTEMA DE NOTIFICACIONES TOAST PERSONALIZADO (UX MEJORADA)
// ============================================================

// A. Inyectar estilos CSS para el Toast directamente en el HEAD
// Esto mantiene la estética de NaturaCrunch sin editar el archivo CSS externo.
const toastStyles = `
    /* Contenedor principal de Toasts (esquina inferior derecha) */
    #ns-toast-container {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 9999; /* Asegurar que esté por encima de todo */
        display: flex;
        flex-direction: column-reverse; /* Las nuevas aparecen abajo */
        gap: 10px;
    }

    /* Estilo individual de la notificación Toast */
    .ns-toast {
        background-color: #2d3436; /* Fondo oscuro elegante */
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        font-family: 'Poppins', sans-serif;
        font-size: 14px;
        font-weight: 500;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 12px;
        
        /* Animación de entrada y salida */
        transform: translateY(100px);
        opacity: 0;
        transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55), opacity 0.4s ease;
    }

    /* Estado activo (visible) del Toast */
    .ns-toast.ns-toast-show {
        transform: translateY(0);
        opacity: 1;
    }

    /* Icono de check verde */
    .ns-toast i {
        color: #76b852; /* Verde NaturaCrunch */
        font-size: 1.2rem;
    }
`;

// Insertar los estilos en el documento
const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = toastStyles;
document.head.appendChild(styleSheet);

// B. Crear el contenedor de Toasts en el DOM
const container = document.createElement('div');
container.id = 'ns-toast-container';
document.body.appendChild(container);

/**
 * Función central para mostrar una notificación Toast elegante.
 * @param {string} message - El mensaje a mostrar.
 */
function showNaturaToast(message) {
    const toastContainer = document.getElementById('ns-toast-container');
    
    // 1. Crear el elemento del Toast
    const toast = document.createElement('div');
    toast.className = 'ns-toast';
    
    // 2. Estructura interna (Icono + Mensaje)
    toast.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // 3. Añadir al contenedor
    toastContainer.appendChild(toast);
    
    // 4. Forzar un "reflow" para que la animación funcione al añadir la clase
    setTimeout(() => {
        toast.classList.add('ns-toast-show');
    }, 10); // Un pequeño retraso para asegurar que el DOM lo registró

    // 5. Autodestrucción: Desaparecer y eliminar después de 4 segundos
    setTimeout(() => {
        // Primero quitar la clase para animar la salida (fade out / slide down)
        toast.classList.remove('ns-toast-show');
        
        // Esperar a que termine la animación de salida (400ms) antes de eliminar del DOM
        setTimeout(() => {
            toast.remove();
        }, 400); 

    }, 4000); // El mensaje permanece visible por 4 segundos
}

// ============================================================
// 4. EVENT LISTENER PARA BOTONES DE COMPRA
// ============================================================

// Escuchar clics en el documento y filtrar por la clase de botón
document.addEventListener('click', function(e) {
    // Buscar si el clic fue en un botón con la clase 'btn-buy-js'
    const buyButton = e.target.closest('.btn-buy-js');
    
    if (buyButton) {
        // Obtener el nombre del producto del atributo data
        const product = buyButton.getAttribute('data-product');
        
        // Crear el mensaje personalizado
        const message = `¡Excelente elección! <strong>${product}</strong> se ha añadido a tu carrito.`;
        
        // LLAMAR A LA NUEVA FUNCIÓN DE NOTIFICACIÓN ELEGANTE
        showNaturaToast(message);
    }
});
// --- LÓGICA DE NAVEGACIÓN INTELIGENTE ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Ocultar botón de compra si estamos en productos.html
    const isProductsPage = window.location.pathname.includes('productos.html');
    const buyBtn = document.querySelector('.nav-buy-btn');
    
    if (isProductsPage && buyBtn) {
        buyBtn.style.display = 'none';
    }

    // 2. Si estamos en la página de carrito, renderizar los productos guardados
    if (window.location.pathname.includes('carrito.html')) {
        renderCart();
    }
});

// --- SISTEMA DE CARRITO ---

function saveToCart(productName, price) {
    let cart = JSON.parse(localStorage.getItem('naturaCart')) || [];
    
    // Buscar si ya existe el producto
    const existing = cart.find(item => item.name === productName);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name: productName, price: price, qty: 1 });
    }
    
    localStorage.setItem('naturaCart', JSON.stringify(cart));
    showNaturaToast(`¡${productName} añadido al carrito!`);
}

function renderCart() {
    const tableBody = document.getElementById('cartTableBody');
    const totalDisplay = document.getElementById('cartTotal');
    let cart = JSON.parse(localStorage.getItem('naturaCart')) || [];
    let total = 0;

    if (cart.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" class="text-center py-5">Tu carrito está vacío. ¡Ve a por unos snacks!</td></tr>';
        return;
    }

    tableBody.innerHTML = cart.map(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        return `
            <tr>
                <td class="ps-4 py-3 fw-500">${item.name}</td>
                <td class="py-3 text-center">${item.qty}</td>
                <td class="py-3 text-end pe-4 fw-bold text-success">$${subtotal.toFixed(2)}</td>
            </tr>
        `;
    }).join('');

    totalDisplay.innerText = `$${total.toFixed(2)}`;
}

// --- ACTUALIZACIÓN DEL EVENT LISTENER DE COMPRA ---

document.addEventListener('click', function(e) {
    const buyButton = e.target.closest('.btn-buy-js');
    if (buyButton) {
        const product = buyButton.getAttribute('data-product');
        // Extraer precio del texto del botón (ej: "Añadir $4.50" -> 4.50)
        const priceText = buyButton.innerText.match(/\d+\.\d+/);
        const price = priceText ? parseFloat(priceText[0]) : 0;
        
        saveToCart(product, price);
    }
});

// --- LÓGICA DE ACTUALIZACIÓN DEL CONTADOR ---

function updateCartCount() {
    const countElement = document.getElementById('cart-count');
    if (!countElement) return;

    const cart = JSON.parse(localStorage.getItem('naturaCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    
    countElement.innerText = totalItems;

    // Animación de "pulsación" cuando cambia el número
    countElement.classList.add('pulse-anim');
    setTimeout(() => countElement.classList.remove('pulse-anim'), 300);
}

// Modificar tu función saveToCart existente para incluir la actualización
function saveToCart(productName, price) {
    let cart = JSON.parse(localStorage.getItem('naturaCart')) || [];
    
    const existing = cart.find(item => item.name === productName);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name: productName, price: price, qty: 1 });
    }
    
    localStorage.setItem('naturaCart', JSON.stringify(cart));
    
    // Llamamos a la actualización del contador visual
    updateCartCount(); 
    
    // Tu función de Toast que ya teníamos
    showNaturaToast(`¡${productName} añadido al carrito!`);
}

// Ejecutar al cargar la página para mostrar el estado actual
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // Lógica de ocultar botón de la navbar (la que ya tenías)
    const isProductsPage = window.location.pathname.includes('productos.html');
    const navBuyBtn = document.querySelector('.nav-buy-btn');
    if (isProductsPage && navBuyBtn) {
        navBuyBtn.style.display = 'none';
    }
});

// --- FUNCIONES DEL CARRITO ---

function removeFromCart(productName) {
    let cart = JSON.parse(localStorage.getItem('naturaCart')) || [];
    // Filtramos para quitar el producto seleccionado
    cart = cart.filter(item => item.name !== productName);
    localStorage.setItem('naturaCart', JSON.stringify(cart));
    
    // Actualizar visualmente
    renderCart();
    if(typeof updateCartCount === 'function') updateCartCount();
    showNaturaToast(`Producto eliminado`);
}

function renderCart() {
    const tableBody = document.getElementById('cartTableBody');
    const totalDisplay = document.getElementById('cartTotal');
    const cartContent = document.getElementById('cart-content');
    
    if (!tableBody) return;

    let cart = JSON.parse(localStorage.getItem('naturaCart')) || [];
    let total = 0;

    if (cart.length === 0) {
        cartContent.innerHTML = `
            <div class="text-center py-5" data-aos="fade-in">
                <i class="fas fa-shopping-basket fa-4x mb-3 text-muted"></i>
                <h3>Tu carrito está vacío</h3>
                <a href="productos.html" class="btn btn-success rounded-pill mt-3">Ver Productos</a>
            </div>`;
        return;
    }

    tableBody.innerHTML = cart.map(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        return `
            <tr>
                <td class="ps-4 py-3 fw-bold">${item.name}</td>
                <td class="text-center">${item.qty}</td>
                <td class="text-end fw-bold text-success">$${subtotal.toFixed(2)}</td>
                <td class="text-center">
                    <button onclick="removeFromCart('${item.name}')" class="btn btn-sm btn-outline-danger border-0">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    totalDisplay.innerText = `$${total.toFixed(2)}`;
}

// --- LÓGICA DE COMPRA ---

function showCheckoutForm() {
    document.getElementById('cart-content').classList.add('d-none');
    document.getElementById('checkout-form').classList.remove('d-none');
}

function hideCheckoutForm() {
    document.getElementById('checkout-form').classList.add('d-none');
    document.getElementById('cart-content').classList.remove('d-none');
}

function processPurchase() {
    const name = document.getElementById('form-name').value;
    const address = document.getElementById('form-address').value;

    if (!name || !address) {
        showNaturaToast("Por favor, llena todos los campos");
        return;
    }

    // Mensaje de éxito solicitado
    alert(`¡Gracias por tu compra, ${name}! Enviando producto a tu casa en: ${address}`);
    
    // Limpiar carrito tras la compra
    localStorage.removeItem('naturaCart');
    window.location.href = 'index.html'; // Redirigir al inicio
}

// Asegurarnos de que renderice al cargar
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('carrito.html')) {
        renderCart();
    }
});