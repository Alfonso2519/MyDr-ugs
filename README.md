MyDr-ugs — E-commerce Web App

Proyecto académico de comercio electrónico desarrollado con HTML, CSS y JavaScript, usando Firebase como backend (Authentication + Firestore). Simula el flujo completo de una tienda en línea: autenticación de usuarios, catálogo de productos, carrito de compras persistente y checkout con confirmación por correo.

Funcionalidades

Autenticación de usuarios con Firebase Authentication (login con Google).
Perfil de usuario: formulario de registro de datos personales (nombre, teléfono, dirección, etc.) guardado en Firestore, con validación de perfil completo antes de permitir el acceso al resto del sitio.
Catálogo de productos con vista de detalle individual por producto.
Carrito de compras sincronizado con Firestore (con respaldo en localStorage), incluyendo:


Actualización de cantidades y eliminación de productos.
Cálculo automático de subtotal, envío y total.
Envío gratuito a partir de un monto mínimo de compra.


Checkout: formulario de pago con validación de formato (tarjeta, fecha de expiración, CVV). El procesamiento de pago es simulado — no se conecta a ninguna pasarela de pago real ni procesa transacciones reales.
Confirmación por correo del pedido mediante EmailJS.
Cierre de sesión y protección de rutas: las páginas internas redirigen al login si no hay sesión activa o el perfil está incompleto.


Tecnologías
CategoríaTecnologíaFrontendHTML5, CSS3, JavaScript (ES Modules)Backend / Base de datosFirebase Authentication, Cloud FirestoreHostingFirebase HostingNotificaciones por correoEmailJS

Estructura del proyecto

├── index.html              # Login
├── home.html                # Catálogo de productos
├── producto-detalle.html    # Detalle de producto
├── carrito.html              # Carrito de compras
├── checkout.html             # Pago y confirmación de pedido
├── perfil.html                # Perfil de usuario
├── formulario.html           # Registro de datos personales
├── auth.js                    # Inicialización de Firebase y control de sesión
├── firebase-config.example.js # Plantilla de configuración (ver sección siguiente)
├── js/                          # Lógica de cada página
└── styles/                      # Hojas de estilo por página

Configuración local

Las credenciales de Firebase no se incluyen en el repositorio por seguridad. Para correr el proyecto localmente:


Crea un proyecto en Firebase Console.
Habilita Authentication (proveedor de Google) y Firestore Database.
Copia firebase-config.example.js como firebase-config.js y reemplaza los valores con los de tu proyecto (Project Settings → General → Your apps).
Sirve el proyecto con cualquier servidor estático (por ejemplo, la extensión Live Server de VS Code), ya que usa ES Modules y no funciona abriendo los archivos .html directamente con file://.


Notas

Este es un proyecto académico orientado a practicar integración frontend-Firebase, manejo de estado en una app multi-página y flujos de autenticación/persistencia de datos. El procesamiento de pagos es simulado con fines de demostración.
