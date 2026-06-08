// home.js - Mantener la funcionalidad completa
import { auth, db } from "../auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const state = {
  user: null,
  products: [],
  cart: []
};

const DOM = {
  cartHeaderCount: document.getElementById('cartHeaderCount'),
  productsGrid: document.getElementById('productsGrid')
};

// Productos de ejemplo
const sampleProducts = [
  {
    id: '1',
    name: 'Blue Pill',
    subtitle: 'Dietilamida de Ácido Lisérgico (LSD)',
    description: 'Psicodélico clásico que altera profundamente la percepción, el pensamiento y el sentido del tiempo, pudiendo inducir sinestesia y experiencias de disolución del ego.',    price: 89.99,
    originalPrice: 109.99,
    image: 'Productos/Blue_Pill.png',
    stock: 42,
    rating: 4.5,
    reviews: 128,
    discount: '18%'
  },
  {
    id: '2',
    name: 'Green Leaf',
    subtitle: 'Δ9-Tetrahidrocannabinol (THC)',
    description: 'Cannabinoide psicoactivo que produce euforia, relajación, aumento del apetito y alteración de la percepción sensorial y temporal.',
    price: 74.50,
    originalPrice: null,
    image: 'Productos/Green_Pill.png',
    stock: 28,
    rating: 4.8,
    reviews: 89,
    discount: null
  },
  {
    id: '3',
    name: 'Code Relief',
    subtitle: 'Fosfato de Codeína',
    description: 'Opioide de baja potencia utilizado para dolor leve a moderado y supresión de la tos, con efectos sedantes y analgésicos.',
    price: 112.75,
    originalPrice: 149.99,
    image: 'Productos/Purple_Pill.png',
    stock: 15,
    rating: 4.3,
    reviews: 203,
    discount: '25%'
  },
  {
    id: '4',
    name: 'Oxy Strong',
    subtitle: 'Clorhidrato de Oxicodona',
    description: 'Opioide semisintético de alta potencia que produce analgesia profunda, euforia y alto riesgo de dependencia.',
    price: 65.25,
    originalPrice: 79.99,
    image: 'Productos/Red_Pill.png',
    stock: 67,
    rating: 4.7,
    reviews: 156,
    discount: '18%'
  },
  {
    id: '5',
    name: 'Pink Fusion',
    subtitle: '2C-B + MDMA',
    description: 'Combinación de feniletilaminas con efectos entactógenos y psicodélicos, generando euforia intensa, empatía y visuales geométricos.',
    price: 95.00,
    originalPrice: null,
    image: 'Productos/Devil_Pill.png',
    stock: 31,
    rating: 4.4,
    reviews: 92,
    discount: null
  },
  {
    id: '6',
    name: 'Empathy Rush',
    subtitle: 'MDMA',
    description: 'Entactógeno estimulante que aumenta la liberación de serotonina, produciendo euforia, conexión emocional y energía elevada.',
    price: 52.99,
    originalPrice: 69.99,
    image: 'Productos/Thunder_Pill.png',
    stock: 84,
    rating: 4.6,
    reviews: 187,
    discount: '24%'
  },

  {
    id: '7',
    name: 'Calm Night',
    subtitle: 'Clonazepam',
    description: 'Benzodiacepina de acción prolongada con efectos ansiolíticos, sedantes y anticonvulsivantes que reducen la excitabilidad cerebral.',
    price: 95.00,
    originalPrice: null,
    image: 'Productos/Star_Pill.png',
    stock: 31,
    rating: 4.4,
    reviews: 92,
    discount: null
  },
  {
    id: '8',
    name: 'Spirit Vine',
    subtitle: 'DMT + Inhibidores de la MAO (Ayahuasca)',
    description: 'Bebida psicoactiva tradicional que induce experiencias visionarias intensas, introspección profunda y estados místicos.',
    price: 52.99,
    originalPrice: 69.99,
    image: 'Productos/Eye_Pill.png',
    stock: 84,
    rating: 4.6,
    reviews: 187,
    discount: '24%'
  },
  {
    id: '9',
    name: 'Shadow Bloom',
    subtitle: 'Escopolamina (Hioscina)',
    description: 'Alcaloide anticolinérgico que puede inducir delirio, amnesia y alucinaciones realistas con alto riesgo de toxicidad.',
    price: 52.99,
    originalPrice: 69.99,
    image: 'Productos/Flower_Pill.png',
    stock: 84,
    rating: 4.6,
    reviews: 187,
    discount: '24%'
  },
  {
    id: '10',
    name: 'Deep Void',
    subtitle: 'Clorhidrato de Ketamina',
    description: 'Anestésico disociativo que bloquea receptores NMDA, generando analgesia, despersonalización y experiencias extracorporales.',
    price: 52.99,
    originalPrice: 69.99,
    image: 'Productos/Think_Pill2.png',
    stock: 84,
    rating: 4.6,
    reviews: 187,
    discount: '24%'
  },
  
];

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  console.log('🏪 Iniciando productos...');
  
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      console.log('Usuario no autenticado, redirigiendo...');
      window.location.href = 'index.html';
      return;
    }
    
    state.user = user;
    console.log('Usuario autenticado:', user.email);
    
    try {
      const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        state.cart = userData.cart || [];
        console.log('Carrito cargado desde Firestore:', state.cart);
      } else {
        // Si no existe el documento, crearlo
        console.log('Documento de usuario no existe, creando...');
        state.cart = [];
      }
      
      // También verificar localStorage como respaldo
      const localCart = localStorage.getItem('cart');
      if (localCart && state.cart.length === 0) {
        try {
          state.cart = JSON.parse(localCart);
          console.log('Carrito recuperado de localStorage:', state.cart);
        } catch (e) {
          console.error('Error parseando localStorage:', e);
        }
      }
      
      updateCartCount();
      
    } catch (error) {
      console.error('Error cargando carrito:', error);
      // Intentar cargar desde localStorage
      const localCart = localStorage.getItem('cart');
      if (localCart) {
        try {
          state.cart = JSON.parse(localCart);
          console.log('Carrito cargado desde localStorage (fallback):', state.cart);
        } catch (e) {
          state.cart = [];
        }
      }
      updateCartCount();
    }
    
    loadAndRenderProducts();
  });
});

// Cargar y renderizar productos
function loadAndRenderProducts() {
  state.products = sampleProducts;
  renderProducts();
}

// Renderizar productos
function renderProducts() {
  DOM.productsGrid.innerHTML = '';
  
  const template = document.getElementById('productTemplate');
  
  state.products.forEach(product => {
    const clone = template.content.cloneNode(true);
    const productCard = clone.querySelector('.product-card-professional');
    
    // Configurar datos
    productCard.dataset.id = product.id;
    
    // Imagen
    const img = productCard.querySelector('.product-main-image');
    img.src = product.image;
    img.alt = product.name;
    
    // Nombre
    productCard.querySelector('.product-name-professional').textContent = product.name;

    //Subtitulo
    productCard.querySelector('.product-subtitle-professional').textContent = product.subtitle;

    
    // Descripción
    productCard.querySelector('.product-description-professional').textContent = product.description;
    
    // Rating
    productCard.querySelector('.reviews-count').textContent = `(${product.reviews})`;
    
    // Precio
    const currentPrice = productCard.querySelector('.current-price-professional');
    currentPrice.textContent = `€${product.price.toFixed(2)}`;
    
    const originalPrice = productCard.querySelector('.original-price-professional');
    if (product.originalPrice) {
      originalPrice.textContent = `€${product.originalPrice.toFixed(2)}`;
    } else {
      originalPrice.style.display = 'none';
    }
    
    // Descuento
    const discountBadge = productCard.querySelector('.discount-badge');
    if (product.discount) {
      discountBadge.textContent = `-${product.discount}`;
    } else {
      discountBadge.style.display = 'none';
    }
    
    // Stock
    productCard.querySelector('.stock-available').textContent = product.stock;
    
    // Configurar eventos
    const quantityInput = clone.querySelector('.quantity-input');
    const minusBtn = clone.querySelector('.minus-btn');
    const plusBtn = clone.querySelector('.plus-btn');
    const viewDetailsBtn = clone.querySelector('.view-details-btn-professional');
    const addBtn = clone.querySelector('.add-to-cart-btn-professional');
    const buyBtn = clone.querySelector('.buy-now-btn-professional');
    
    // Configurar IDs
    quantityInput.dataset.id = product.id;
    minusBtn.dataset.id = product.id;
    plusBtn.dataset.id = product.id;
    viewDetailsBtn.dataset.id = product.id;
    addBtn.dataset.id = product.id;
    buyBtn.dataset.id = product.id;
    
    // Eventos de cantidad
    minusBtn.addEventListener('click', () => {
      let value = parseInt(quantityInput.value);
      if (value > 1) quantityInput.value = value - 1;
    });
    
    plusBtn.addEventListener('click', () => {
      let value = parseInt(quantityInput.value);
      if (value < 99) quantityInput.value = value + 1;
    });
    
    // Evento del botón Ver detalles
    viewDetailsBtn.addEventListener('click', () => {
      window.location.href = `producto-detalle.html?id=${product.id}`;
    });
    
    // Eventos de botones
    addBtn.addEventListener('click', () => addToCart(product, parseInt(quantityInput.value)));
    buyBtn.addEventListener('click', async () => {
      await addToCart(product, parseInt(quantityInput.value));
      // Redirigir al carrito después de agregar el producto
      window.location.href = 'carrito.html';
    });
    
    DOM.productsGrid.appendChild(clone);
  });
}

// Agregar al carrito
async function addToCart(product, quantity) {
  if (!state.user) {
    showNotification('Debes iniciar sesión primero', 'error');
    return;
  }
  
  try {
    console.log('Agregando al carrito:', product.name, 'cantidad:', quantity);
    
    const existingItem = state.cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
      console.log('Producto existente, nueva cantidad:', existingItem.quantity);
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity
      });
      console.log('Producto nuevo agregado al carrito');
    }
    
    // Guardar en Firestore
    const userRef = doc(db, 'usuarios', state.user.uid);
    await updateDoc(userRef, {
      cart: state.cart,
      ultima_actualizacion: new Date().toISOString()
    });
    
    console.log('Carrito guardado en Firestore:', state.cart);
    
    // Guardar también en localStorage como respaldo
    localStorage.setItem('cart', JSON.stringify(state.cart));
    
    updateCartCount();
    
  } catch (error) {
    console.error('Error agregando al carrito:', error);
    
    // Si falla Firestore, intentar guardar en localStorage
    try {
      localStorage.setItem('cart', JSON.stringify(state.cart));
      updateCartCount();
    } catch (localError) {
      console.error('Error guardando localmente:', localError);
      showNotification('Error agregando al carrito', 'error');
    }
  }
}

// Actualizar contador del carrito
function updateCartCount() {
  const total = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  console.log('Actualizando contador del carrito:', total, 'items');
  
  if (DOM.cartHeaderCount) {
    DOM.cartHeaderCount.textContent = total;
    console.log('Contador actualizado en el DOM');
    
    // Agregar animación al contador cuando cambia
    DOM.cartHeaderCount.style.transform = 'scale(1.3)';
    setTimeout(() => {
      DOM.cartHeaderCount.style.transform = 'scale(1)';
    }, 200);
  } else {
    console.error('Elemento cartHeaderCount no encontrado en el DOM');
  }
}

// Notificación simple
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