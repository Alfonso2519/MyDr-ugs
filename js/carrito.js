// carrito.js - Gestión del carrito de compras
import { auth, db } from "../auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const state = {
  user: null,
  cart: []
};

const DOM = {
  emptyCart: document.getElementById('emptyCart'),
  cartItems: document.getElementById('cartItems'),
  cartSummary: document.getElementById('cartSummary'),
  subtotal: document.getElementById('subtotal'),
  shipping: document.getElementById('shipping'),
  discount: document.getElementById('discount'),
  total: document.getElementById('total'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  clearCartBtn: document.getElementById('clearCartBtn')
};

const SHIPPING_COST = 5.99;
const FREE_SHIPPING_THRESHOLD = 100;

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  console.log('🛒 Iniciando carrito...');
  
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      console.log('Usuario no autenticado, redirigiendo...');
      window.location.href = 'index.html';
      return;
    }
    
    state.user = user;
    console.log('Usuario autenticado:', user.email);
    
    await loadCart();
    renderCart();
  });
  
  // Event listeners
  DOM.clearCartBtn.addEventListener('click', clearCart);
  DOM.checkoutBtn.addEventListener('click', checkout);
});

// Cargar carrito desde Firebase
async function loadCart() {
  try {
    const userDoc = await getDoc(doc(db, 'usuarios', state.user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      state.cart = userData.cart || [];
      console.log('Carrito cargado desde Firestore:', state.cart);
    } else {
      state.cart = [];
    }
    
    // También verificar localStorage como respaldo
    if (state.cart.length === 0) {
      const localCart = localStorage.getItem('cart');
      if (localCart) {
        try {
          state.cart = JSON.parse(localCart);
          console.log('Carrito recuperado de localStorage:', state.cart);
        } catch (e) {
          console.error('Error parseando localStorage:', e);
        }
      }
    }
    
  } catch (error) {
    console.error('Error cargando carrito:', error);
    
    // Fallback a localStorage
    const localCart = localStorage.getItem('cart');
    if (localCart) {
      try {
        state.cart = JSON.parse(localCart);
      } catch (e) {
        state.cart = [];
      }
    }
  }
}

// Renderizar carrito
function renderCart() {
  console.log('Renderizando carrito con', state.cart.length, 'items');
  
  if (state.cart.length === 0) {
    DOM.emptyCart.style.display = 'flex';
    DOM.cartItems.style.display = 'none';
    DOM.cartSummary.style.display = 'none';
    return;
  }
  
  DOM.emptyCart.style.display = 'none';
  DOM.cartItems.style.display = 'block';
  DOM.cartSummary.style.display = 'block';
  
  // Limpiar items anteriores
  DOM.cartItems.innerHTML = '';
  
  const template = document.getElementById('cartItemTemplate');
  
  state.cart.forEach(item => {
    const clone = template.content.cloneNode(true);
    const cartItem = clone.querySelector('.cart-item');
    
    // Configurar datos
    cartItem.dataset.id = item.id;
    
    // Imagen
    const img = cartItem.querySelector('.item-image img');
    img.src = item.image;
    img.alt = item.name;
    
    // Nombre
    cartItem.querySelector('.item-name').textContent = item.name;
    
    // Precio unitario
    cartItem.querySelector('.price-value').textContent = item.price.toFixed(2);
    
    // Cantidad
    const quantityInput = cartItem.querySelector('.quantity-input');
    quantityInput.value = item.quantity;
    quantityInput.dataset.id = item.id;
    
    // Total del item
    const totalValue = item.price * item.quantity;
    cartItem.querySelector('.total-value').textContent = totalValue.toFixed(2);
    
    // Botones de cantidad
    const minusBtn = cartItem.querySelector('.minus-btn');
    const plusBtn = cartItem.querySelector('.plus-btn');
    minusBtn.dataset.id = item.id;
    plusBtn.dataset.id = item.id;
    
    minusBtn.addEventListener('click', () => updateQuantity(item.id, -1));
    plusBtn.addEventListener('click', () => updateQuantity(item.id, 1));
    
    // Botón eliminar
    const removeBtn = cartItem.querySelector('.remove-btn');
    removeBtn.dataset.id = item.id;
    removeBtn.addEventListener('click', () => removeItem(item.id));
    
    DOM.cartItems.appendChild(clone);
  });
  
  updateSummary();
}

// Actualizar cantidad
async function updateQuantity(productId, change) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;
  
  item.quantity += change;
  
  if (item.quantity <= 0) {
    await removeItem(productId);
    return;
  }
  
  if (item.quantity > 99) {
    item.quantity = 99;
  }
  
  await saveCart();
  renderCart();
}

// Eliminar item
async function removeItem(productId) {
  const itemName = state.cart.find(i => i.id === productId)?.name || 'Producto';
  
  state.cart = state.cart.filter(item => item.id !== productId);
  
  await saveCart();
  renderCart();
  
  showNotification(`${itemName} eliminado del carrito`);
}

// Vaciar carrito
async function clearCart() {
  if (state.cart.length === 0) return;
  
  if (!confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
    return;
  }
  
  state.cart = [];
  await saveCart();
  renderCart();
  
  showNotification('Carrito vaciado');
}

// Guardar carrito en Firebase y localStorage
async function saveCart() {
  try {
    const userRef = doc(db, 'usuarios', state.user.uid);
    await updateDoc(userRef, {
      cart: state.cart,
      ultima_actualizacion: new Date().toISOString()
    });
    
    console.log('Carrito guardado en Firestore');
  } catch (error) {
    console.error('Error guardando en Firestore:', error);
  }
  
  // Guardar también en localStorage
  try {
    localStorage.setItem('cart', JSON.stringify(state.cart));
  } catch (error) {
    console.error('Error guardando en localStorage:', error);
  }
}

// Actualizar resumen
function updateSummary() {
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const discount = 0; // Por ahora sin descuentos
  const total = subtotal + shipping - discount;
  
  DOM.subtotal.textContent = `€${subtotal.toFixed(2)}`;
  DOM.shipping.textContent = shipping === 0 ? 'GRATIS' : `€${shipping.toFixed(2)}`;
  DOM.discount.textContent = `-€${discount.toFixed(2)}`;
  DOM.total.textContent = `€${total.toFixed(2)}`;
  
  // Mensaje de envío gratis
  if (subtotal < FREE_SHIPPING_THRESHOLD && subtotal > 0) {
    const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
    showShippingMessage(`Añade €${remaining.toFixed(2)} más para envío GRATIS`);
  } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    showShippingMessage('¡Envío GRATIS!', true);
  }
}

// Mostrar mensaje de envío
function showShippingMessage(message, isSuccess = false) {
  let msgElement = document.querySelector('.shipping-message');
  
  if (!msgElement) {
    msgElement = document.createElement('div');
    msgElement.className = 'shipping-message';
    DOM.cartSummary.insertBefore(msgElement, DOM.checkoutBtn);
  }
  
  msgElement.textContent = message;
  msgElement.style.color = isSuccess ? '#00ff88' : '#00ffff';
  msgElement.style.textAlign = 'center';
  msgElement.style.padding = '10px';
  msgElement.style.marginBottom = '15px';
  msgElement.style.fontSize = '0.9rem';
  msgElement.style.fontFamily = "'Roboto Mono', monospace";
  msgElement.style.background = isSuccess 
    ? 'rgba(0, 255, 136, 0.1)' 
    : 'rgba(0, 255, 255, 0.1)';
  msgElement.style.borderRadius = '6px';
  msgElement.style.border = isSuccess
    ? '1px solid rgba(0, 255, 136, 0.3)'
    : '1px solid rgba(0, 255, 255, 0.3)';
}

// Proceder al checkout
function checkout() {
  if (state.cart.length === 0) {
    showNotification('El carrito está vacío', 'error');
    return;
  }
  
  // Redirigir a la página de checkout
  window.location.href = 'checkout.html';
}

// Notificación
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: ${type === 'success' ? 'rgba(0, 255, 136, 0.9)' : 'rgba(255, 0, 85, 0.9)'};
    color: white;
    padding: 10px 15px;
    border-radius: 6px;
    font-family: 'Roboto Mono', monospace;
    font-size: 0.85rem;
    z-index: 9999;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}
