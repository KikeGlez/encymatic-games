// La política de privacidad vivía en #privacidad. Los enlaces viejos siguen llegando.
if (location.hash === '#privacidad') location.replace('privacidad.html');

// Menú en celular
const menuBoton = document.getElementById('menuBoton');
const menu = document.getElementById('menu');
function abrirMenu(abrir) {
  menu.classList.toggle('abierto', abrir);
  menuBoton.setAttribute('aria-expanded', abrir);
}
menuBoton.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrirMenu(false); menuBoton.focus(); }
});

// Tráiler: YouTube se carga solo cuando la persona lo pide.
document.querySelectorAll('[data-video-id]').forEach(tapa => {
  tapa.addEventListener('click', () => {
    const video = document.createElement('iframe');
    video.src = `https://www.youtube-nocookie.com/embed/${tapa.dataset.videoId}?autoplay=1&rel=0&playsinline=1`;
    video.title = tapa.dataset.title;
    video.allow = 'autoplay; encrypted-media; picture-in-picture';
    video.referrerPolicy = 'strict-origin-when-cross-origin';
    video.allowFullscreen = true;
    tapa.replaceWith(video);
    video.focus();
  });
});

// Si una captura no carga, queda el nombre del juego en su lugar.
document.querySelectorAll('img[data-respaldo]').forEach(img => {
  const respaldo = () => {
    const nombre = document.createElement('b');
    nombre.textContent = img.dataset.respaldo;
    img.replaceWith(nombre);
  };
  if (img.complete && img.currentSrc && !img.naturalWidth) respaldo();
  else img.addEventListener('error', respaldo);
});

// Copiar correo
const copiar = document.getElementById('copiar');
copiar.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copiar.dataset.correo);
    copiar.textContent = 'Correo copiado';
  } catch {
    copiar.textContent = 'Selecciona el correo para copiarlo';
  }
  setTimeout(() => { copiar.textContent = 'Copiar correo'; }, 2500);
});

// Minijuego: dos burbujas iguales se vuelven la siguiente. La última pareja hace girar la moneda.
const campo = document.getElementById('campo');
const moneda = document.getElementById('moneda');
const pista = document.getElementById('pista');
const otraVez = document.getElementById('otraVez');
const NIVELES = [
  { color: 'turquesa', ancho: 13 },
  { color: 'azul', ancho: 16 },
  { color: 'verde', ancho: 20 },
  { color: 'naranja', ancho: 24 },
];
const INICIO = [[0, 91, 13], [0, 93, 47], [1, 10, 86], [2, 11, 15], [3, 87, 85]]; // nivel, x %, y %
let elegida = null;

function crear(nivel, x, y, nace) {
  const b = document.createElement('button');
  const { color, ancho } = NIVELES[nivel];
  b.type = 'button';
  b.className = 'burbuja' + (nace ? ' nace' : '');
  b.setAttribute('aria-label', `Burbuja ${color}`);
  b.style.width = ancho + '%';
  b.innerHTML = `<img src="assets/burbuja-${color}.webp" alt="" draggable="false">`;
  b.nivel = nivel;
  mover(b, x, y);
  campo.append(b);
  return b;
}
function mover(b, x, y) {
  b.x = Math.min(96, Math.max(4, x));
  b.y = Math.min(96, Math.max(4, y));
  b.style.left = b.x + '%';
  b.style.top = b.y + '%';
}
function elegir(b) {
  elegida?.classList.remove('elegida');
  elegida?.removeAttribute('aria-pressed');
  elegida = b;
  b?.classList.add('elegida');
  b?.setAttribute('aria-pressed', 'true');
}
function juntar(a, b) {
  elegir(null);
  if (a.nivel !== b.nivel) { pista.textContent = 'Esas dos no reaccionan. Busca dos iguales.'; return; }
  const { nivel, x, y } = b;
  a.remove(); b.remove();
  if (nivel + 1 < NIVELES.length) {
    crear(nivel + 1, x, y, true).focus({ preventScroll: true });
    pista.textContent = `¡Reacción! Ahora junta las de color ${NIVELES[nivel + 1].color}.`;
  } else {
    pista.textContent = '¡Reacción completa! Así se juega World Cup Merge.';
    moneda.classList.add('gira');
    otraVez.hidden = false;
    otraVez.focus({ preventScroll: true });
  }
}
function tocando(a) {
  const r = a.getBoundingClientRect();
  return [...campo.querySelectorAll('.burbuja')].find(b => {
    if (b === a) return false;
    const s = b.getBoundingClientRect();
    const d = Math.hypot(r.x + r.width / 2 - s.x - s.width / 2, r.y + r.height / 2 - s.y - s.height / 2);
    return d < (r.width + s.width) * 0.45;
  });
}
function empezar() {
  campo.querySelectorAll('.burbuja').forEach(b => b.remove());
  moneda.classList.remove('gira');
  otraVez.hidden = true;
  elegida = null;
  INICIO.forEach(p => crear(...p));
}

let arrastre = null;
campo.addEventListener('pointerdown', e => {
  const b = e.target.closest('.burbuja');
  if (!b || arrastre) return;
  arrastre = { b, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: b.x, y: b.y, movida: false };
  b.setPointerCapture(e.pointerId);
  b.classList.add('activa');
});
campo.addEventListener('pointermove', e => {
  if (e.pointerId !== arrastre?.id) return;
  const caja = campo.getBoundingClientRect();
  const dx = e.clientX - arrastre.x0, dy = e.clientY - arrastre.y0;
  if (Math.hypot(dx, dy) > 6) arrastre.movida = true;
  if (arrastre.movida) mover(arrastre.b, arrastre.x + dx / caja.width * 100, arrastre.y + dy / caja.height * 100);
});
let ignorarClic = false;
function soltar(e) {
  if (e.pointerId !== arrastre?.id) return;
  const { b, movida } = arrastre;
  arrastre = null;
  b.classList.remove('activa');
  ignorarClic = movida;
  setTimeout(() => { ignorarClic = false; });
  if (!movida || e.type === 'pointercancel') return;
  const otra = tocando(b);
  if (otra) juntar(b, otra); else elegir(null);
}
campo.addEventListener('pointerup', soltar);
campo.addEventListener('pointercancel', soltar);
// También con toques o teclado: elige una y luego la otra.
campo.addEventListener('click', e => {
  const b = e.target.closest('.burbuja');
  if (!b || ignorarClic) return;
  if (b === elegida) elegir(null);
  else if (elegida) juntar(elegida, b);
  else { elegir(b); pista.textContent = 'Ahora elige otra del mismo color.'; }
});
otraVez.addEventListener('click', () => {
  empezar();
  pista.textContent = 'Arrastra una burbuja hasta otra del mismo color.';
  campo.querySelector('.burbuja').focus({ preventScroll: true });
});
empezar();
