/* ============================================================
   SABORES SV — Gastronomía Salvadoreña
   main.js — Interacciones DOM, validación y lógica principal
   ============================================================ */

/* ====================================
   1. NAVBAR — scroll + hamburguesa
   ==================================== */
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('nav-links');

// Agregar clase "scrolled" al hacer scroll
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// Abrir / cerrar menú hamburguesa
hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Cerrar menú al hacer clic en un enlace (móvil)
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Cerrar menú al hacer clic fuera (móvil)
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});


/* ====================================
   2. FILTRO DE PLATILLOS (DOM)
   ==================================== */
const filtroBtns = document.querySelectorAll('.filtro-btn');
const cards      = document.querySelectorAll('.card');

filtroBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Actualizar botón activo
    filtroBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filtro = btn.dataset.filtro;

    cards.forEach(card => {
      const categoria = card.dataset.categoria;
      const mostrar   = filtro === 'todos' || categoria === filtro;

      // Animación suave
      if (mostrar) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeUp .35s ease both';
      } else {
        card.classList.add('hidden');
        card.style.animation = '';
      }
    });
  });
});


/* ====================================
   3. CARRITO DE PEDIDO (DOM)
   ==================================== */
const carritoBar   = document.getElementById('carrito-bar');
const carritoCount = document.getElementById('carrito-count');
const carritoTotal = document.getElementById('carrito-total');

let pedido = []; // { nombre, precio }

/**
 * Agrega un platillo al pedido y actualiza el carrito en el DOM.
 * @param {string} nombre  - Nombre del platillo
 * @param {number} precio  - Precio del platillo
 */
function agregarAlPedido(nombre, precio) {
  pedido.push({ nombre, precio });
  actualizarCarrito();
  mostrarToast(`🌽 "${nombre}" agregado al pedido`);
}

function actualizarCarrito() {
  const total = pedido.reduce((sum, item) => sum + item.precio, 0);
  carritoCount.textContent = pedido.length;
  carritoTotal.textContent = total.toFixed(2);

  if (pedido.length > 0) {
    carritoBar.classList.add('visible');
  } else {
    carritoBar.classList.remove('visible');
  }
}

function limpiarCarrito() {
  pedido = [];
  actualizarCarrito();
  mostrarToast('🗑️ Pedido vaciado');
}

// Exponer globalmente (usadas desde onclick en el HTML)
window.agregarAlPedido = agregarAlPedido;
window.limpiarCarrito  = limpiarCarrito;


/* ====================================
   4. GALERÍA — Lightbox (DOM)
   ==================================== */
const lightbox        = document.getElementById('lightbox');
const lightboxImg     = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');

/**
 * Abre el lightbox con la imagen del elemento clickeado.
 * @param {HTMLElement} item - El div .galeria-item clickeado
 */
function abrirLightbox(item) {
  const img     = item.querySelector('img');
  const caption = item.querySelector('.galeria-overlay span');

  lightboxImg.src          = img.src;
  lightboxImg.alt          = img.alt;
  lightboxCaption.textContent = caption ? caption.textContent : '';

  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function cerrarLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  // Pequeño delay para limpiar src tras la transición
  setTimeout(() => { lightboxImg.src = ''; }, 300);
}

// Cerrar con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) {
    cerrarLightbox();
  }
});

// Evitar que el clic en la imagen propague y cierre el lightbox
lightboxImg.addEventListener('click', (e) => e.stopPropagation());

// Exponer globalmente
window.abrirLightbox  = abrirLightbox;
window.cerrarLightbox = cerrarLightbox;


/* ====================================
   5. FORMULARIO — Validación JS
   ==================================== */
const form        = document.getElementById('reservaForm');
const formSuccess = document.getElementById('form-success');

/* ── Helpers de validación ── */

/**
 * Muestra un error en el campo indicado.
 * @param {string} fieldId  - id del input/select/textarea
 * @param {string} errorId  - id del span de error
 * @param {string} mensaje  - Mensaje de error a mostrar
 */
function mostrarError(fieldId, errorId, mensaje) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  field.classList.add('error');
  field.classList.remove('valido');
  error.textContent = mensaje;
}

/**
 * Limpia el error de un campo.
 * @param {string} fieldId
 * @param {string} errorId
 */
function limpiarError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  field.classList.remove('error');
  field.classList.add('valido');
  error.textContent = '';
}

/**
 * Valida que el valor no esté vacío.
 */
function esRequerido(valor) {
  return valor.trim() !== '';
}

/**
 * Valida formato de correo electrónico.
 */
function esEmailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Valida formato de teléfono salvadoreño:
 * acepta: 7000-0000, 70000000, +503 7000-0000, etc.
 */
function esTelefonoValido(tel) {
  return /^(\+503\s?)?[267]\d{3}[-\s]?\d{4}$/.test(tel.trim());
}

/**
 * Valida que la fecha no sea en el pasado.
 */
function esFechaValida(fechaStr) {
  if (!fechaStr) return false;
  const hoy   = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(fechaStr + 'T00:00:00');
  return fecha >= hoy;
}

/* ── Validación en tiempo real (blur) ── */
document.getElementById('nombre').addEventListener('blur', () => {
  const val = document.getElementById('nombre').value;
  if (!esRequerido(val)) {
    mostrarError('nombre', 'error-nombre', 'Por favor ingresa tu nombre completo.');
  } else if (val.trim().length < 3) {
    mostrarError('nombre', 'error-nombre', 'El nombre debe tener al menos 3 caracteres.');
  } else {
    limpiarError('nombre', 'error-nombre');
  }
});

document.getElementById('email').addEventListener('blur', () => {
  const val = document.getElementById('email').value;
  if (!esRequerido(val)) {
    mostrarError('email', 'error-email', 'Por favor ingresa tu correo electrónico.');
  } else if (!esEmailValido(val)) {
    mostrarError('email', 'error-email', 'El correo no tiene un formato válido.');
  } else {
    limpiarError('email', 'error-email');
  }
});

document.getElementById('telefono').addEventListener('blur', () => {
  const val = document.getElementById('telefono').value;
  if (!esRequerido(val)) {
    mostrarError('telefono', 'error-telefono', 'Por favor ingresa tu número de teléfono.');
  } else if (!esTelefonoValido(val)) {
    mostrarError('telefono', 'error-telefono', 'Ingresa un teléfono salvadoreño válido (ej. 7000-0000).');
  } else {
    limpiarError('telefono', 'error-telefono');
  }
});

document.getElementById('fecha').addEventListener('change', () => {
  const val = document.getElementById('fecha').value;
  if (!esRequerido(val)) {
    mostrarError('fecha', 'error-fecha', 'Selecciona una fecha para tu reserva.');
  } else if (!esFechaValida(val)) {
    mostrarError('fecha', 'error-fecha', 'La fecha no puede ser en el pasado.');
  } else {
    limpiarError('fecha', 'error-fecha');
  }
});

document.getElementById('personas').addEventListener('change', () => {
  const val = document.getElementById('personas').value;
  if (!esRequerido(val)) {
    mostrarError('personas', 'error-personas', 'Selecciona el número de personas.');
  } else {
    limpiarError('personas', 'error-personas');
  }
});

/* ── Envío del formulario ── */
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nombre   = document.getElementById('nombre').value;
  const email    = document.getElementById('email').value;
  const telefono = document.getElementById('telefono').value;
  const fecha    = document.getElementById('fecha').value;
  const personas = document.getElementById('personas').value;

  let hayErrores = false;

  // Validar nombre
  if (!esRequerido(nombre)) {
    mostrarError('nombre', 'error-nombre', 'Por favor ingresa tu nombre completo.');
    hayErrores = true;
  } else if (nombre.trim().length < 3) {
    mostrarError('nombre', 'error-nombre', 'El nombre debe tener al menos 3 caracteres.');
    hayErrores = true;
  } else {
    limpiarError('nombre', 'error-nombre');
  }

  // Validar email
  if (!esRequerido(email)) {
    mostrarError('email', 'error-email', 'Por favor ingresa tu correo electrónico.');
    hayErrores = true;
  } else if (!esEmailValido(email)) {
    mostrarError('email', 'error-email', 'El correo no tiene un formato válido.');
    hayErrores = true;
  } else {
    limpiarError('email', 'error-email');
  }

  // Validar teléfono
  if (!esRequerido(telefono)) {
    mostrarError('telefono', 'error-telefono', 'Por favor ingresa tu número de teléfono.');
    hayErrores = true;
  } else if (!esTelefonoValido(telefono)) {
    mostrarError('telefono', 'error-telefono', 'Ingresa un teléfono salvadoreño válido (ej. 7000-0000).');
    hayErrores = true;
  } else {
    limpiarError('telefono', 'error-telefono');
  }

  // Validar fecha
  if (!esRequerido(fecha)) {
    mostrarError('fecha', 'error-fecha', 'Selecciona una fecha para tu reserva.');
    hayErrores = true;
  } else if (!esFechaValida(fecha)) {
    mostrarError('fecha', 'error-fecha', 'La fecha no puede ser en el pasado.');
    hayErrores = true;
  } else {
    limpiarError('fecha', 'error-fecha');
  }

  // Validar personas
  if (!esRequerido(personas)) {
    mostrarError('personas', 'error-personas', 'Selecciona el número de personas.');
    hayErrores = true;
  } else {
    limpiarError('personas', 'error-personas');
  }

  // Si hay errores, hacer scroll al primer campo con error
  if (hayErrores) {
    const primerError = form.querySelector('.error');
    if (primerError) {
      primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      primerError.focus();
    }
    return;
  }

  // Sin errores → simular envío
  const btnSubmit = document.getElementById('btn-submit');
  btnSubmit.textContent = 'Enviando…';
  btnSubmit.disabled = true;

  setTimeout(() => {
    form.classList.add('hidden');
    formSuccess.classList.add('show');
    mostrarToast('✅ ¡Reserva confirmada!');
  }, 1200);
});

/**
 * Reinicia el formulario a su estado inicial.
 */
function resetForm() {
  form.reset();
  form.classList.remove('hidden');
  formSuccess.classList.remove('show');

  // Limpiar clases de validación
  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.classList.remove('error', 'valido');
  });
  form.querySelectorAll('.error-msg').forEach(el => {
    el.textContent = '';
  });

  const btnSubmit = document.getElementById('btn-submit');
  btnSubmit.textContent = 'Confirmar Reservación';
  btnSubmit.disabled = false;
}

window.resetForm = resetForm;


/* ====================================
   6. TOAST NOTIFICATIONS (DOM)
   ==================================== */
let toastTimer = null;

/**
 * Muestra una notificación tipo "toast" en pantalla.
 * @param {string} mensaje - Texto del toast
 * @param {number} duracion - Milisegundos que permanece visible (default 3000)
 */
function mostrarToast(mensaje, duracion = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, duracion);
}

window.mostrarToast = mostrarToast;


/* ====================================
   7. AÑO ACTUAL EN FOOTER (DOM)
   ==================================== */
const footerYear = document.getElementById('footer-year');
if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}


/* ====================================
   8. ANIMACIÓN DE ENTRADA AL SCROLL
      (Intersection Observer — DOM)
   ==================================== */
const observerOptions = {
  root: null,
  rootMargin: '0px',
  threshold: 0.12
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target); // Solo animar una vez
    }
  });
}, observerOptions);

// Elementos que se animarán al entrar al viewport
const animElements = document.querySelectorAll(
  '.card, .galeria-item, .nosotros-grid, .contacto-grid, .nosotros-valores li'
);

animElements.forEach((el, i) => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(28px)';
  el.style.transition = `opacity .55s ease ${i * 0.07}s, transform .55s ease ${i * 0.07}s`;
  observer.observe(el);
});

// Clase que activa la animación
document.head.insertAdjacentHTML('beforeend', `
  <style>
    .visible {
      opacity: 1 !important;
      transform: none !important;
    }
  </style>
`);


/* ====================================
   9. SMOOTH SCROLL para anclas internas
   ==================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight + 12;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ====================================
   10. HIGHLIGHT enlace activo en navbar
       según sección visible (DOM)
   ==================================== */
const secciones   = document.querySelectorAll('section[id]');
const navAnchors  = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.classList.toggle(
          'active-link',
          a.getAttribute('href') === `#${id}`
        );
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

secciones.forEach(s => sectionObserver.observe(s));

// Estilo para el link activo en navbar
document.head.insertAdjacentHTML('beforeend', `
  <style>
    .nav-link.active-link { color: var(--clr-gold) !important; }
  </style>
`);


/* ====================================
   12. BACK TO TOP BUTTON
   ==================================== */
const backToTopBtn = document.getElementById('back-to-top');

// Mostrar/ocultar botón al hacer scroll
window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
});

// Regresar al inicio al hacer clic
backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});



/* ====================================
   11. DARK/LIGHT MODE TOGGLE
   ==================================== */
const themeToggle = document.getElementById('theme-toggle');
const sunIcon = themeToggle.querySelector('.sun-icon');
const moonIcon = themeToggle.querySelector('.moon-icon');

// Cargar preferencia guardada
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
  document.body.classList.add('light-mode');
  sunIcon.style.display = 'none';
  moonIcon.style.display = 'block';
}

// Toggle tema
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
  const isLight = document.body.classList.contains('light-mode');

  // Guardar preferencia
  localStorage.setItem('theme', isLight ? 'light' : 'dark');

  // Cambiar icono
  sunIcon.style.display = isLight ? 'none' : 'block';
  moonIcon.style.display = isLight ? 'block' : 'none';
});
