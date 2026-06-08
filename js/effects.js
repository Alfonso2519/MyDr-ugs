// Efectos cyberpunk para la página
document.addEventListener('DOMContentLoaded', function() {
    // Crear líneas de escaneo
    createScanLine();
    
    // Crear partículas flotantes
    createParticles();
    
    // Efecto de tecleo en el título
    typeWriterEffect();
    
    // Efecto de glitch aleatorio
    setInterval(randomGlitch, 3000);
});

// Crear línea de escaneo
function createScanLine() {
    const scanLine = document.createElement('div');
    scanLine.className = 'scan-line';
    document.body.appendChild(scanLine);
}

// Crear partículas flotantes
function createParticles() {
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Posición aleatoria
        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.top = `${Math.random() * 100}vh`;
        
        // Tamaño aleatorio
        const size = Math.random() * 3 + 1;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        
        // Color aleatorio
        const colors = ['#ff00ff', '#00ffff', '#9d00ff', '#00ff9d'];
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Animación
        particle.style.animation = `float ${Math.random() * 10 + 10}s linear infinite`;
        
        // Crear keyframes dinámicamente
        const style = document.createElement('style');
        style.textContent = `
            @keyframes float {
                0% {
                    transform: translate(0, 0) rotate(0deg);
                    opacity: ${Math.random() * 0.5 + 0.3};
                }
                100% {
                    transform: translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px) rotate(360deg);
                    opacity: ${Math.random() * 0.5 + 0.3};
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(particle);
    }
}

// Efecto de escritura para el título (CORREGIDO)
function typeWriterEffect() {
    const title = document.querySelector('.welcome-text');
    
    // Si no existe el elemento, salir de la función
    if (!title) {
        return;
    }
    
    const originalText = title.textContent;
    title.textContent = '';
    
    let i = 0;
    function typeWriter() {
        if (i < originalText.length) {
            title.textContent += originalText.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    }
    
    // Iniciar después de un pequeño delay
    setTimeout(typeWriter, 500);
}

// Efecto glitch aleatorio
function randomGlitch() {
    const elements = document.querySelectorAll('.logo, .welcome-text, .feature');
    
    elements.forEach(element => {
        if (Math.random() > 0.7) { // 30% de probabilidad
            element.style.textShadow = '0 0 10px #ff00ff, 0 0 20px #ff00ff';
            element.style.transform = 'translateX(2px)';
            
            setTimeout(() => {
                element.style.textShadow = '';
                element.style.transform = '';
            }, 100);
        }
    });
}

// Efecto para el botón de login
document.querySelector('.google-btn')?.addEventListener('mouseenter', function() {
    const btn = this;
    btn.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.5)';
    
    // Efecto de chispas
    createSparkles(btn);
});

function createSparkles(element) {
    const rect = element.getBoundingClientRect();
    
    for (let i = 0; i < 5; i++) {
        const spark = document.createElement('div');
        spark.style.position = 'absolute';
        spark.style.width = '4px';
        spark.style.height = '4px';
        spark.style.background = '#00ffff';
        spark.style.borderRadius = '50%';
        spark.style.left = `${Math.random() * rect.width}px`;
        spark.style.top = `${Math.random() * rect.height}px`;
        spark.style.pointerEvents = 'none';
        spark.style.zIndex = '1000';
        
        element.appendChild(spark);
        
        // Animación
        spark.animate([
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0) translateY(-20px)' }
        ], {
            duration: 500,
            easing: 'ease-out'
        });
        
        // Remover después de la animación
        setTimeout(() => spark.remove(), 500);
    }
}

// Efecto de grid overlay
function createGridOverlay() {
    const grid = document.createElement('div');
    grid.className = 'grid-overlay';
    document.body.appendChild(grid);
}

// Efecto de escritura para la terminal
function terminalEffect() {
    const terminalText = document.querySelector('.terminal-text');
    if (!terminalText) return;
    
    const messages = [
        "Sistema de autenticación activo...",
        "Verificando credenciales...",
        "Conexión segura establecida...",
        "Esperando autorización de usuario...",
        "Protocolo de seguridad: ACTIVADO"
    ];
    
    let messageIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function type() {
        const currentMessage = messages[messageIndex];
        
        if (!isDeleting && charIndex <= currentMessage.length) {
            terminalText.textContent = currentMessage.substring(0, charIndex);
            charIndex++;
            setTimeout(type, 50);
        } else if (isDeleting && charIndex >= 0) {
            terminalText.textContent = currentMessage.substring(0, charIndex);
            charIndex--;
            setTimeout(type, 30);
        } else {
            isDeleting = !isDeleting;
            if (!isDeleting) {
                messageIndex = (messageIndex + 1) % messages.length;
            }
            setTimeout(type, 1000);
        }
    }
    
    // Iniciar después de un delay
    setTimeout(type, 1000);
}

// Efecto de latido en los iconos
function pulseIcons() {
    const icons = document.querySelectorAll('.feature-icon i');
    
    icons.forEach((icon, index) => {
        // Cada icono tiene un delay diferente
        icon.style.animation = `pulse ${2 + index * 0.5}s infinite alternate`;
    });
}

// Actualiza la función DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    createScanLine();
    createGridOverlay();
    createParticles();
    terminalEffect();
    pulseIcons();
    
    // Efecto de glitch aleatorio
    setInterval(randomGlitch, 4000);
});