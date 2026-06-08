import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDcB1VoeWfVcv01WGyBBF9dovc58xqCiEU",
  authDomain: "loginsacbe2.firebaseapp.com",
  projectId: "loginsacbe2",
  storageBucket: "loginsacbe2.appspot.com", // Agregado para compatibilidad
  messagingSenderId: "tu-messaging-sender-id", // Opcional
  appId: "tu-app-id" // Opcional
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// 🔐 Protege páginas - Solo permite acceso si usuario tiene perfil completo
export function protegerPagina() {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = "index.html";
      return;
    }

    try {
      const snap = await getDoc(doc(db, "usuarios", user.uid));
      if (!snap.exists() || !snap.data().perfil_completo) {
        window.location.href = "formulario.html";
      }
    } catch (error) {
      console.error("Error verificando perfil:", error);
      window.location.href = "index.html";
    }
  });
}

// 🚪 Cerrar sesión
export function logout() {
  signOut(auth).then(() => {
    window.location.href = "index.html";
  }).catch((error) => {
    console.error("Error al cerrar sesión:", error);
  });
}