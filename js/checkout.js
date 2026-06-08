// checkout.js - Sistema de pago y envío de recibo por email (CORREGIDO)
import { auth, db } from "../auth.js";
import { doc, getDoc, updateDoc, setDoc, collection } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const state = {
  user: null,
  userData: null,
  cart: [],
  totals: {
    subtotal: 0,
    shipping: 5.99,
    discount: 0,
    total: 0
  }
};

const FREE_SHIPPING_THRESHOLD = 100;

const DOM = {
  // Información de envío
  displayName: document.getElementById('displayName'),
  displayEmail: document.getElementById('displayEmail'),
  displayPhone: document.getElementById('displayPhone'),
  displayAddress: document.getElementById('displayAddress'),
  displayCity: document.getElementById('displayCity'),
  
  // Productos y totales
  orderProducts: document.getElementById('orderProducts'),
  orderSubtotal: document.getElementById('orderSubtotal'),
  orderShipping: document.getElementById('orderShipping'),
  orderDiscount: document.getElementById('orderDiscount'),
  orderTotal: document.getElementById('orderTotal'),
  
  // Pago
  payButton: document.getElementById('payButton'),
  cardForm: document.getElementById('cardForm'),
  cardNumber: document.getElementById('cardNumber'),
  cardExpiry: document.getElementById('cardExpiry'),
  cardCVV: document.getElementById('cardCVV'),
  cardName: document.getElementById('cardName'),
  
  // Modal de éxito
  successModal: document.getElementById('successModal'),
  orderNumber: document.getElementById('orderNumber')
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  console.log('💳 Iniciando checkout...');
  
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      console.log('Usuario no autenticado, redirigiendo...');
      window.location.href = 'index.html';
      return;
    }
    
    state.user = user;
    console.log('Usuario autenticado:', user.email);
    
    await loadUserData();
    await loadCart();
    
    // VERIFICACIÓN MEJORADA: Si el carrito está vacío después de cargar, redirigir
    if (state.cart.length === 0) {
      console.log('❌ Carrito vacío, redirigiendo...');
      showNotification('El carrito está vacío. Añade productos primero.', 'error');
      setTimeout(() => window.location.href = 'home.html', 2000);
      return;
    }
    
    renderCheckout();
    setupEventListeners();
  });
});

// Cargar datos del usuario
async function loadUserData() {
  try {
    const userDoc = await getDoc(doc(db, 'usuarios', state.user.uid));
    
    if (userDoc.exists()) {
      state.userData = userDoc.data();
      console.log('✅ Datos del usuario:', state.userData);
      displayUserInfo();
    } else {
      console.log('⚠️ No se encontraron datos del usuario');
      showNotification('Completa tu perfil antes de continuar', 'error');
      setTimeout(() => window.location.href = 'formulario.html', 2000);
    }
  } catch (error) {
    console.error('❌ Error cargando datos del usuario:', error);
    showNotification('Error al cargar datos del usuario', 'error');
  }
}

// Mostrar información del usuario
function displayUserInfo() {
  DOM.displayName.textContent = state.userData.nombre || 'No especificado';
  DOM.displayEmail.textContent = state.user.email;
  DOM.displayPhone.textContent = state.userData.telefono || 'No especificado';
  DOM.displayAddress.textContent = state.userData.direccion || 'No especificado';
  DOM.displayCity.textContent = state.userData.ciudad || 'No especificado';
}

// Cargar carrito (MEJORADO CON MÁS LOGS Y VERIFICACIONES)
async function loadCart() {
  try {
    console.log('📦 Cargando carrito para usuario:', state.user.uid);
    
    const userDoc = await getDoc(doc(db, 'usuarios', state.user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      state.cart = userData.cart || [];
      console.log('✅ Carrito cargado desde Firestore:', state.cart);
      console.log(`📊 Total de items: ${state.cart.length}`);
      
      // Si está vacío, intentar desde localStorage
      if (state.cart.length === 0) {
        console.log('⚠️ Carrito vacío en Firestore, intentando localStorage...');
        const localCart = localStorage.getItem('cart');
        if (localCart) {
          try {
            state.cart = JSON.parse(localCart);
            console.log('✅ Carrito recuperado de localStorage:', state.cart);
            
            // Sincronizar con Firestore
            if (state.cart.length > 0) {
              await updateDoc(doc(db, 'usuarios', state.user.uid), {
                cart: state.cart
              });
              console.log('✅ Carrito sincronizado con Firestore');
            }
          } catch (e) {
            console.error('❌ Error parseando localStorage:', e);
          }
        }
      }
    } else {
      console.log('⚠️ Documento de usuario no existe');
      state.cart = [];
    }
    
  } catch (error) {
    console.error('❌ Error cargando carrito:', error);
    
    // Fallback a localStorage
    const localCart = localStorage.getItem('cart');
    if (localCart) {
      try {
        state.cart = JSON.parse(localCart);
        console.log('✅ Carrito cargado desde localStorage (fallback)');
      } catch (e) {
        console.error('❌ Error en fallback:', e);
        state.cart = [];
      }
    }
  }
}

// Renderizar checkout
function renderCheckout() {
  renderProducts();
  calculateTotals();
  updateTotalsDisplay();
}

// Renderizar productos
function renderProducts() {
  DOM.orderProducts.innerHTML = '';
  const template = document.getElementById('productTemplate');
  
  state.cart.forEach(item => {
    const clone = template.content.cloneNode(true);
    
    clone.querySelector('.item-image').src = item.image;
    clone.querySelector('.item-image').alt = item.name;
    clone.querySelector('.item-name').textContent = item.name;
    clone.querySelector('.item-quantity span').textContent = item.quantity;
    clone.querySelector('.item-price').textContent = `€${(item.price * item.quantity).toFixed(2)}`;
    
    DOM.orderProducts.appendChild(clone);
  });
}

// Calcular totales
function calculateTotals() {
  state.totals.subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  state.totals.shipping = state.totals.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 5.99;
  state.totals.discount = 0;
  state.totals.total = state.totals.subtotal + state.totals.shipping - state.totals.discount;
}

// Actualizar display de totales
function updateTotalsDisplay() {
  DOM.orderSubtotal.textContent = `€${state.totals.subtotal.toFixed(2)}`;
  DOM.orderShipping.textContent = state.totals.shipping === 0 ? 'GRATIS' : `€${state.totals.shipping.toFixed(2)}`;
  DOM.orderDiscount.textContent = `-€${state.totals.discount.toFixed(2)}`;
  DOM.orderTotal.textContent = `€${state.totals.total.toFixed(2)}`;
}

// Configurar event listeners
function setupEventListeners() {
  DOM.payButton.addEventListener('click', processPayment);
  
  DOM.cardNumber?.addEventListener('input', formatCardNumber);
  DOM.cardExpiry?.addEventListener('input', formatExpiry);
  DOM.cardCVV?.addEventListener('input', formatCVV);
}

// Formatear número de tarjeta
function formatCardNumber(e) {
  let value = e.target.value.replace(/\s/g, '');
  let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
  e.target.value = formattedValue;
}

// Formatear fecha de vencimiento
function formatExpiry(e) {
  let value = e.target.value.replace(/\D/g, '');
  if (value.length >= 2) {
    value = value.slice(0, 2) + '/' + value.slice(2, 4);
  }
  e.target.value = value;
}

// Formatear CVV
function formatCVV(e) {
  e.target.value = e.target.value.replace(/\D/g, '');
}

// Procesar pago (SIMPLIFICADO - ACEPTA CUALQUIER TARJETA)
async function processPayment() {
  try {
    console.log('💳 Procesando pago...');
    
    // Validar método de pago
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    if (paymentMethod === 'card') {
      // Validación simple - solo verificar que los campos no estén vacíos
      const cardNumber = DOM.cardNumber.value.replace(/\s/g, '');
      const cardExpiry = DOM.cardExpiry.value;
      const cardCVV = DOM.cardCVV.value;
      const cardName = DOM.cardName.value;
      
      if (!cardNumber || cardNumber.length < 13) {
        showNotification('Ingresa un número de tarjeta válido', 'error');
        return;
      }
      
      if (!cardExpiry || cardExpiry.length < 4) {
        showNotification('Ingresa una fecha de vencimiento válida (MM/AA)', 'error');
        return;
      }
      
      if (!cardCVV || cardCVV.length < 3) {
        showNotification('Ingresa el CVV de tu tarjeta', 'error');
        return;
      }
      
      if (!cardName || cardName.trim().length < 3) {
        showNotification('Ingresa el nombre como aparece en la tarjeta', 'error');
        return;
      }
    }
    
    // Deshabilitar botón
    DOM.payButton.disabled = true;
    DOM.payButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando pago...';
    
    showNotification('Procesando tu pago...', 'info');
    
    // Simular procesamiento de pago
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // ✅ PAGO SIEMPRE EXITOSO
    console.log('✅ Pago procesado exitosamente');
    
    // Generar número de orden
    const orderNumber = generateOrderNumber();
    console.log('📝 Número de orden:', orderNumber);
    
    // Guardar pedido en Firebase
    await saveOrder(orderNumber, paymentMethod);
    
    // Enviar email con el recibo
    await sendReceiptEmail(orderNumber);
    
    // Limpiar carrito
    await clearCart();
    
    // Mostrar modal de éxito
    showSuccessModal(orderNumber);
    
  } catch (error) {
    console.error('❌ Error procesando pago:', error);
    showNotification('Error al procesar el pago: ' + error.message, 'error');
    
    // Restaurar botón
    DOM.payButton.disabled = false;
    DOM.payButton.innerHTML = '<i class="fas fa-lock"></i> Realizar Pago Seguro';
  }
}

// Generar número de orden
function generateOrderNumber() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `MYD-${timestamp}-${random}`;
}

// Guardar pedido en Firebase
async function saveOrder(orderNumber, paymentMethod) {
  try {
    console.log('💾 Guardando pedido en Firebase...');
    
    const orderData = {
      orderNumber: orderNumber,
      userId: state.user.uid,
      userEmail: state.user.email,
      userName: state.userData.nombre,
      userPhone: state.userData.telefono,
      userAddress: state.userData.direccion,
      userCity: state.userData.ciudad,
      items: state.cart,
      subtotal: state.totals.subtotal,
      shipping: state.totals.shipping,
      discount: state.totals.discount,
      total: state.totals.total,
      paymentMethod: paymentMethod,
      status: 'completed',
      createdAt: new Date().toISOString(),
      createdAtDate: new Date()
    };
    
    // Guardar en colección de pedidos
    await setDoc(doc(db, 'pedidos', orderNumber), orderData);
    console.log('✅ Pedido guardado en colección "pedidos"');
    
    // Actualizar contador de pedidos del usuario
    const userRef = doc(db, 'usuarios', state.user.uid);
    const currentOrders = state.userData.orders || 0;
    await updateDoc(userRef, {
      orders: currentOrders + 1,
      lastOrder: orderNumber,
      lastOrderDate: new Date().toISOString()
    });
    console.log('✅ Datos de usuario actualizados');
    
  } catch (error) {
    console.error('❌ Error guardando pedido:', error);
    throw error;
  }
}

// Enviar email con recibo usando EmailJS (CON IMÁGENES)
async function sendReceiptEmail(orderNumber) {
  try {
    console.log('📧 Preparando envío de email...');
    
    // URL base de tu sitio de Firebase
    const baseUrl = 'https://loginsacbe2.web.app';
    console.log('🌐 Base URL:', baseUrl);
    
    // Preparar HTML de productos con imágenes
    const productsHtml = state.cart.map(item => {
      // URL completa de la imagen
      const imageUrl = `${baseUrl}/${item.image}`;
      console.log('📸 URL de imagen:', imageUrl);
      
      return `
        <div class="product-item">
          <table>
            <tr>
              <td class="product-image-cell">
                <img src="${imageUrl}" alt="${item.name}" class="product-image" style="width:100px;height:100px;border-radius:8px;border:2px solid #00ffff;display:block;" />
              </td>
              <td class="product-details-cell">
                <p class="product-name" style="font-size:18px;font-weight:bold;color:#00ffff;margin:0 0 8px 0;">${item.name}</p>
                <p class="product-quantity" style="font-size:15px;color:#e0e0e0;margin:5px 0;">Cantidad: ${item.quantity}</p>
                <p class="product-price" style="font-size:18px;color:#00ff88;font-weight:bold;margin:5px 0;">€${(item.price * item.quantity).toFixed(2)}</p>
              </td>
            </tr>
          </table>
        </div>
      `;
    }).join('');
    
    // Preparar datos del email
    const emailData = {
      to_email: state.user.email,
      email: state.user.email,  
      to_name: state.userData.nombre || 'Cliente',
      
      order_number: orderNumber,
      order_date: new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      products_html: productsHtml,
      subtotal: `€${state.totals.subtotal.toFixed(2)}`,
      shipping: state.totals.shipping === 0 ? 'GRATIS' : `€${state.totals.shipping.toFixed(2)}`,
      total: `€${state.totals.total.toFixed(2)}`,
      shipping_address: `${state.userData.direccion || 'No especificado'}, ${state.userData.ciudad || 'No especificado'}`,
      phone: state.userData.telefono || 'No especificado'
    };
    
    console.log('📨 Datos del email preparados');
    console.log('🔍 Total de productos:', state.cart.length);
    
    // Enviar email real con EmailJS
    try {
      await emailjs.send(
        'service_rsgam77',      // ← REEMPLAZA con tu Service ID
        'template_ehmb9bo',     // ← REEMPLAZA con tu Template ID
        emailData
      );
      console.log('✅ Email enviado exitosamente a:', state.user.email);
    } catch (emailError) {
      console.error('❌ Error enviando email:', emailError);
      // No lanzamos error para que el pago siga completándose
    }
    
  } catch (error) {
    console.error('❌ Error preparando email:', error);
  }
}


// Limpiar carrito
async function clearCart() {
  try {
    console.log('🧹 Limpiando carrito...');
    
    const userRef = doc(db, 'usuarios', state.user.uid);
    await updateDoc(userRef, {
      cart: [],
      ultima_actualizacion: new Date().toISOString()
    });
    
    localStorage.removeItem('cart');
    state.cart = [];
    
    console.log('✅ Carrito limpiado');
  } catch (error) {
    console.error('❌ Error limpiando carrito:', error);
  }
}

// Mostrar modal de éxito
function showSuccessModal(orderNumber) {
  DOM.orderNumber.textContent = orderNumber;
  DOM.successModal.style.display = 'flex';
  
  // Confetti desactivado
  // createConfetti();
  
  // Botón para volver a la tienda
  setTimeout(() => {
    const continueBtn = document.querySelector('.continue-shopping-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        window.location.href = 'home.html';
      });
    }
  }, 100);
}

// Crear efecto confetti
function createConfetti() {
  const colors = ['#00ffff', '#ff00aa', '#00ff88', '#9d00ff', '#ffaa00'];
  
  for (let i = 0; i < 100; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.style.cssText = `
        position: fixed;
        width: ${5 + Math.random() * 10}px;
        height: ${5 + Math.random() * 10}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}%;
        top: -20px;
        opacity: 1;
        transform: rotate(${Math.random() * 360}deg);
        animation: confettiFall ${2 + Math.random() * 3}s linear forwards;
        z-index: 99999;
        border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
      `;
      
      document.body.appendChild(confetti);
      
      setTimeout(() => confetti.remove(), 5000);
    }, i * 30);
  }
}

// Agregar animación de confetti al CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes confettiFall {
    to {
      top: 100vh;
      opacity: 0;
      transform: translateX(${Math.random() * 400 - 200}px) rotate(1080deg);
    }
  }
`;
document.head.appendChild(style);

// Notificación
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  
  let bgColor = 'rgba(0, 255, 255, 0.9)';
  if (type === 'success') bgColor = 'rgba(0, 255, 136, 0.9)';
  if (type === 'error') bgColor = 'rgba(255, 0, 85, 0.9)';
  
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 15px 24px;
    border-radius: 8px;
    font-family: 'Roboto Mono', monospace;
    font-size: 0.95rem;
    font-weight: 500;
    z-index: 9999;
    animation: slideInRight 0.3s ease;
    box-shadow: 0 6px 20px rgba(0,0,0,0.4);
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

// Agregar animaciones
const animStyle = document.createElement('style');
animStyle.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(animStyle);
