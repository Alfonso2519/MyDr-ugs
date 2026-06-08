// perfil.js - Versión simplificada
import { auth, db, logout } from "../auth.js";
import { 
  doc, 
  getDoc, 
  updateDoc,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";




// Estado
let userData = null;

// Elementos DOM
const DOM = {
  // Barra superior
  cartHeaderCount: document.getElementById('cartHeaderCount'),
  logoutBtn: document.getElementById('logoutBtn'),
  
  // Información del usuario
  profileUsername: document.getElementById('profileUsername'),
  profileEmail: document.getElementById('profileEmail'),
  memberSince: document.getElementById('memberSince'),
  lastLogin: document.getElementById('lastLogin'),
  totalOrders: document.getElementById('totalOrders'),
  
  // Datos del formulario (ARREGLADO - coinciden con el HTML)
  userFullName: document.getElementById('userFullName'),
  userPhone: document.getElementById('userPhone'),
  userAddress: document.getElementById('userAddress'),
  userCity: document.getElementById('userCity'),

  
  // Botones
  editProfileBtn: document.getElementById('editProfileBtn'),
  
  // Modal
  editModal: document.getElementById('editModal'),
  editFormSimple: document.getElementById('editFormSimple'),
  
  // Inputs del modal
  editFullName: document.getElementById('editFullName'),
  editPhone: document.getElementById('editPhone'),
  editAddress: document.getElementById('editAddress'),
  editCity: document.getElementById('editCity')
};

// Inicialización
document.addEventListener('DOMContentLoaded', async () => {
  console.log('👤 Cargando perfil simplificado...');
  
  try {
    // Verificar autenticación
    auth.onAuthStateChanged(async (user) => {
      if (!user) {
        window.location.href = 'index.html';
        return;
      }
      
      await loadProfileData(user);
      setupEventListeners();
    });
    
  } catch (error) {
    console.error('Error cargando perfil:', error);
    showNotification('Error al cargar el perfil', 'error');
  }
});

// Cargar datos del perfil
async function loadProfileData(user) {
  try {
    console.log('Cargando datos del usuario:', user.uid);
    
    // Cargar datos de Firestore
    const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
    
    if (userDoc.exists()) {
      userData = userDoc.data();
      console.log('Datos cargados desde Firebase:', userData);
      
      updateUserInfo(user, userData);
      
      // Cargar carrito desde Firebase o localStorage
      let cart = userData.cart || [];
      
      // Si el carrito está vacío en Firebase, intentar desde localStorage
      if (cart.length === 0) {
        const localCart = localStorage.getItem('cart');
        if (localCart) {
          try {
            cart = JSON.parse(localCart);
            console.log('Carrito recuperado de localStorage:', cart);
          } catch (e) {
            console.error('Error parseando localStorage:', e);
          }
        }
      }
      
      updateCartCount(cart);
    } else {
      console.warn('No se encontró documento del usuario en Firestore');
      
      // Datos por defecto si no existe el documento
      userData = {
        email: user.email,
        nombre: user.displayName || user.email.split('@')[0],
        telefono: '',
        fecha_nacimiento: '',
        sexo: '',
        perfil_completo: false,
        createdAt: user.metadata.creationTime,
        orders: 0,
        cart: []
      };
      
      updateUserInfo(user, userData);
      updateCartCount([]);
    }
    
  } catch (error) {
    console.error('Error cargando datos del perfil:', error);
    showNotification('Error al cargar los datos del perfil', 'error');
  }
}

// Actualizar información del usuario
function updateUserInfo(user, data) {
  console.log('Actualizando UI con datos:', data);
  
  // Nombre de usuario (usar 'nombre' de Firebase)
  const username = data.nombre || user.displayName || user.email.split('@')[0];
  DOM.profileUsername.textContent = username;
  
  // Email
  DOM.profileEmail.textContent = user.email;
  
  // Fecha de creación (usando metadata de Firebase Auth)
  const creationDate = user.metadata?.creationTime ? 
    new Date(user.metadata.creationTime).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }) : 
    'Fecha desconocida';
  
  DOM.memberSince.textContent = creationDate;
  
  // Último acceso
  DOM.lastLogin.textContent = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Pedidos totales (por ahora en 0, puedes agregarlo después)
  DOM.totalOrders.textContent = data.orders || 0;
  
  // Datos del formulario (usando las variables correctas de Firebase)
  DOM.userFullName.textContent = data.nombre || 'No especificado';
  DOM.userPhone.textContent = data.telefono || 'No especificado';
  DOM.userAddress.textContent = data.direccion || 'No especificado';
  DOM.userCity.textContent = data.ciudad || 'No especificado';
  
  console.log('Nombre:', data.nombre);
  console.log('Teléfono:', data.telefono);
  console.log('Dirección:', data.direccion);
  console.log('Ciudad:', data.ciudad);
}

// Actualizar contador del carrito
function updateCartCount(cart) {
  const total = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  DOM.cartHeaderCount.textContent = total;
}

// Configurar event listeners
function setupEventListeners() {
  // Botón de logout
  DOM.logoutBtn?.addEventListener('click', handleLogout);
  
  // Botón de editar perfil
  DOM.editProfileBtn?.addEventListener('click', () => {
    DOM.editModal.classList.add('active');
    populateEditForm();
  });
  
  // Cerrar modal
  document.querySelectorAll('.modal-close-simple, .btn-cancel-simple').forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.editModal.classList.remove('active');
    });
  });
  
  // Formulario de edición
  DOM.editFormSimple?.addEventListener('submit', handleProfileUpdate);
  
  // Cerrar modal al hacer clic fuera
  DOM.editModal?.addEventListener('click', (e) => {
    if (e.target === DOM.editModal) {
      DOM.editModal.classList.remove('active');
    }
  });
}

// Rellenar formulario de edición
function populateEditForm() {
  if (!userData) return;
  
  console.log('Rellenando formulario con:', userData);
  
  // Usar las variables correctas de Firebase
  DOM.editFullName.value = userData.nombre || '';
  DOM.editPhone.value = userData.telefono || '';
  // Los campos de dirección y ciudad no existen en tu base de datos,
  // pero los dejamos por si quieres agregarlos después
  DOM.editAddress.value = userData.direccion || '';
  DOM.editCity.value = userData.ciudad || '';
}

// Manejar actualización del perfil
async function handleProfileUpdate(e) {
  e.preventDefault();
  
  const user = auth.currentUser;
  if (!user) {
    showNotification('No hay sesión activa', 'error');
    return;
  }
  
  // Obtener valores del formulario
  const nombre = DOM.editFullName?.value?.trim() || '';
  const telefono = DOM.editPhone?.value?.trim() || '';
  const direccion = DOM.editAddress?.value?.trim() || '';
  const ciudad = DOM.editCity?.value?.trim() || '';
  
  console.log('Datos del formulario:', { nombre, telefono, direccion, ciudad });
  
  // Validación básica - solo nombre y teléfono son obligatorios
  if (!nombre) {
    showNotification('El nombre es requerido', 'error');
    DOM.editFullName?.focus();
    return;
  }
  
  if (!telefono) {
    showNotification('El teléfono es requerido', 'error');
    DOM.editPhone?.focus();
    return;
  }
  
  // Dirección y ciudad son opcionales ahora
  
  try {
    console.log('Actualizando perfil en Firebase...');
    
    // Preparar datos para actualizar
    const updateData = {
      nombre: nombre,
      telefono: telefono,
      updatedAt: new Date().toISOString()
    };
    
    // Solo agregar dirección y ciudad si tienen valor
    if (direccion) {
      updateData.direccion = direccion;
    }
    
    if (ciudad) {
      updateData.ciudad = ciudad;
    }
    
    console.log('Datos a actualizar:', updateData);
    
    // Actualizar en Firestore
    const userRef = doc(db, 'usuarios', user.uid);
    await updateDoc(userRef, updateData);
    
    console.log('✅ Perfil actualizado exitosamente en Firebase');
    
    // Actualizar datos locales
    if (userData) {
      userData.nombre = nombre;
      userData.telefono = telefono;
      userData.direccion = direccion;
      userData.ciudad = ciudad;
    }
    
    // Actualizar UI
    if (DOM.userFullName) DOM.userFullName.textContent = nombre;
    if (DOM.userPhone) DOM.userPhone.textContent = telefono;
    if (DOM.userAddress) DOM.userAddress.textContent = direccion || 'No especificado';
    if (DOM.userCity) DOM.userCity.textContent = ciudad || 'No especificado';
    if (DOM.profileUsername) DOM.profileUsername.textContent = nombre;
    
    // Cerrar modal
    DOM.editModal?.classList.remove('active');
    
    showNotification('✅ Información actualizada correctamente', 'success');
    
  } catch (error) {
    console.error('❌ Error actualizando perfil:', error);
    console.error('Detalles del error:', error.message, error.code);
    showNotification('Error al actualizar: ' + error.message, 'error');
  }
}

// Manejar logout
async function handleLogout() {
  try {
    await logout();
    showNotification('Sesión cerrada correctamente', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    showNotification('Error al cerrar sesión', 'error');
  }
}

// Mostrar notificación
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  
  let bgColor = 'rgba(0, 255, 255, 0.9)';
  if (type === 'success') bgColor = 'rgba(0, 255, 136, 0.9)';
  if (type === 'error') bgColor = 'rgba(255, 51, 102, 0.9)';
  
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-family: 'Roboto Mono', monospace;
    font-size: 0.9rem;
    z-index: 9999;
    animation: slideIn 0.3s ease;
    box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    max-width: 300px;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}