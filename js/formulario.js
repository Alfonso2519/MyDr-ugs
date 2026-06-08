import { auth, db } from "../auth.js";  // ← ESTA RUTA ES CORRECTA
import { doc, setDoc, serverTimestamp }
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";




window.guardarPerfil = async () => {
  const user = auth.currentUser;
  if (!user) {
    alert("Sesión no válida");
    return;
  }

  const nombre = document.getElementById("nombre_completo").value;
  const telefono = document.getElementById("telefono").value;
  const fecha = document.getElementById("fecha_nacimiento").value;
  const sexo = document.getElementById("sexo").value;
  const direccion = document.getElementById("direccion").value;
  const ciudad = document.getElementById("ciudad").value;

  if (!nombre || !telefono || !fecha || !sexo || !direccion || !ciudad) {
    alert("Completa todos los campos");
    return;
  }

  await setDoc(doc(db, "usuarios", user.uid), {
    uid: user.uid,
    email: user.email,
    nombre,
    telefono,
    fecha_nacimiento: fecha,
    sexo,
    direccion,
    ciudad,
    perfil_completo: true,
    created_at: serverTimestamp()
  });

  window.location.href = "home.html";
};
