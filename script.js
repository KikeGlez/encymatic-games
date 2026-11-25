// Año automático en el footer
document.getElementById('year').textContent = new Date().getFullYear();

// Menú móvil
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');

navToggle.addEventListener('click', () => {
  const isOpen = primaryNav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', isOpen);
});

primaryNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Tráiler: el video de YouTube solo se carga cuando la persona le da clic.
// Así la página carga más rápido y no se cargan cookies de YouTube de entrada.
document.querySelectorAll('[data-video-id]').forEach(btn => {
  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.videoId +
                 '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    iframe.title = btn.dataset.title || 'Video';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    btn.replaceWith(iframe);
  });
});

// Animación de aparición al hacer scroll.
// Solo se activa si el JS está corriendo, así nunca se queda contenido invisible.
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  document.body.classList.add('js-anim');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
}
