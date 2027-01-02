// Todas las páginas usan este archivo. Cada parte arranca solo si su elemento está en la página.
(() => {
const RAIZ = new URL('.', document.currentScript.src).href;
const INGLES = document.documentElement.lang === 'en';
const t = (es, en) => INGLES ? en : es;

const $ = id => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const azar = (a, b) => a + Math.random() * (b - a);
const LETRA = '"Baloo 2", system-ui, sans-serif';

function imagen(nombre) {
  const i = new Image();
  i.src = `${RAIZ}assets/juegos/${nombre}.webp`;
  return i;
}
const lista = i => i.complete && i.naturalWidth > 0;

/* ---------- Sonido ---------- */
let audio = null, conSonido = true;
$('sonido')?.addEventListener('click', e => {
  conSonido = !conSonido;
  e.currentTarget.setAttribute('aria-pressed', conSonido);
  e.currentTarget.textContent = conSonido ? t('Sonido: sí', 'Sound: on') : t('Sonido: no', 'Sound: off');
});
function tono(desde, hasta, dura, tipo = 'triangle', espera = 0) {
  if (!conSonido || !audio) return;
  const t = audio.currentTime + espera;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(desde, t);
  o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(.13, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dura);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t + dura);
}

/* ---------- Máquina: lo que comparten los dos juegos ---------- */
class Maquina {
  constructor(id, ancho, alto) {
    this.id = id;
    this.caja = $('maquina-' + id);
    this.lienzo = $(id);
    this.c = this.lienzo.getContext('2d');
    this.ancho = ancho;
    this.alto = alto;
    this.aviso = this.caja.querySelector('.aviso');
    this.fin = this.caja.querySelector('.fin');
    this.jugando = false;
    this.puntos = 0;
    this.chispas = [];
    this.textos = [];
    this.reloj = 0;
    try { this.record = +localStorage.getItem('record-' + id) || 0; } catch { this.record = 0; }
    this.fin.querySelector('[data-otra]').addEventListener('click', () => this.empezar());
    this.lienzo.addEventListener('contextmenu', e => { if (this.jugando) e.preventDefault(); });
    new IntersectionObserver(([v]) => { this.visible = v.isIntersecting; this.andar(); }).observe(this.lienzo);
  }
  andar() {
    if (this.corriendo || !this.visible) return;
    if (quieto.matches && !this.jugando) { this.foto(); return; }
    this.corriendo = true;
    let antes = performance.now();
    const cuadro = ahora => {
      if (!this.visible || (quieto.matches && !this.jugando)) { this.corriendo = false; return; }
      const dt = Math.min(.033, (ahora - antes) / 1000);
      antes = ahora;
      this.avanzar(dt);
      this.pintar();
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }
  avanzar(dt) {
    this.reloj += dt;
    this.mover(dt);
    for (const p of this.chispas) { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt; }
    for (const t of this.textos) { t.y -= 45 * dt; t.vida -= dt; }
    this.chispas = this.chispas.filter(p => p.vida > 0);
    this.textos = this.textos.filter(t => t.vida > 0);
  }
  pintar() {
    const { c } = this, e = this.lienzo.width / this.ancho;
    c.setTransform(e, 0, 0, e, 0, 0);
    this.dibujar(c);
    for (const p of this.chispas) {
      c.globalAlpha = Math.min(1, p.vida * 3);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
    }
    for (const t of this.textos) { c.globalAlpha = Math.min(1, t.vida * 3); this.letra(t.texto, t.x, t.y, t.tam, t.color); }
    c.globalAlpha = 1;
    if (!this.jugando && this.fin.hidden && (quieto.matches || this.reloj % 1.4 < .95)) this.invitar();
  }
  // Letras con borde, como en los juegos.
  letra(texto, x, y, tam, color = '#fff', al = 'center') {
    const { c } = this;
    c.font = `800 ${tam}px ${LETRA}`;
    c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = '#0D1626'; c.lineWidth = tam * .26;
    c.strokeText(texto, x, y);
    c.fillStyle = color; c.fillText(texto, x, y);
  }
  invitar() { this.letra(t('METE LA MONEDA', 'INSERT COIN'), this.ancho / 2, this.alto * .47, this.ancho * this.grande, '#FFD84D'); }
  estallar(x, y, color, cuantas) {
    if (quieto.matches) return;
    for (let i = 0; i < cuantas; i++) {
      const a = azar(0, 7), v = azar(50, 210);
      this.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, r: azar(1.5, 4) * this.ancho / 300, vida: azar(.3, .7), color });
    }
  }
  flotar(texto, x, y, tam, color) { this.textos.push({ texto, x, y, tam, color, vida: .9 }); }
  empezar() {
    this.puntos = 0;
    this.chispas = []; this.textos = [];
    this.preparar();
    this.fin.hidden = true;
    this.jugando = true;
    this.lienzo.classList.add('jugando');
    this.aviso.textContent = this.ayuda;
    this.caja.classList.remove('enciende');
    void this.caja.offsetWidth;
    this.caja.classList.add('enciende');
    this.lienzo.focus({ preventScroll: true });
    this.andar();
  }
  terminar(titulo) {
    if (!this.jugando) return;
    this.jugando = false;
    this.lienzo.classList.remove('jugando');
    const nuevo = this.puntos > this.record;
    if (nuevo) {
      this.record = this.puntos;
      try { localStorage.setItem('record-' + this.id, this.record); } catch { /* sin guardar */ }
    }
    this.fin.querySelector('.fin-titulo').textContent = titulo;
    this.fin.querySelector('.fin-puntos').textContent = nuevo
      ? t('¡Nuevo récord! ', 'New high score! ') + this.puntos + t(' puntos', ' points')
      : this.puntos + t(' puntos. Récord: ', ' points. Best: ') + this.record;
    this.fin.hidden = false;
    this.fin.querySelector('[data-otra]').focus({ preventScroll: true });
    this.aviso.textContent = t('Casi. ¿Otra reacción?', 'So close. One more reaction?');
    tono(420, 110, .6, 'sawtooth');
  }
  punto(e) {
    const r = this.lienzo.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * this.ancho, y: (e.clientY - r.top) / r.height * this.alto };
  }
}

/* ---------- World Cup Merge en miniatura ---------- */
const BALONES = [
  ['rojo', 11, '#E8202A'], ['naranja', 15, '#FB8A1E'], ['rosa', 20, '#E58ADB'], ['azul', 26, '#1E74E0'],
  ['amarillo', 32, '#F2D21B'], ['lima', 39, '#A9DD16'], ['verde', 48, '#17A32B'], ['turquesa', 60, '#15C3CE'],
].map(([color, r, tinte]) => ({ img: imagen('balon-' + color), r, tinte }));
const CANCHA = imagen('cancha');

class Merge extends Maquina {
  constructor() {
    super('merge', 300, 399.3);
    this.grande = .105;
    this.ayuda = t('Apunta y suelta. Junta dos balones iguales.', 'Aim and drop. Merge two matching balls.');
    this.izq = 27; this.der = 273; this.piso = 385; this.linea = 136;
    this.preparar();
    const l = this.lienzo;
    l.addEventListener('pointermove', e => { if (this.jugando) this.mira = this.punto(e).x; });
    l.addEventListener('click', e => {
      if (!this.jugando) { meter(this); return; }
      if (e.detail) this.mira = this.punto(e).x;
      this.soltar();
    });
    l.addEventListener('keydown', e => {
      if (!this.jugando) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); meter(this); } return; }
      if (e.key === 'ArrowLeft') this.mira -= 12;
      else if (e.key === 'ArrowRight') this.mira += 12;
      else if (e.key === ' ' || e.key === 'Enter') this.soltar();
      else return;
      e.preventDefault();
    });
  }
  preparar() {
    this.balones = [];
    this.mira = 150; this.x = 150;
    this.actual = 0; this.sigue = 1;
    this.espera = 0; this.combo = 0; this.ultimo = -9;
  }
  foto() {
    if (!this.balones.length) for (let i = 0; i < 700; i++) this.mover(1 / 60);
    const listo = () => this.pintar();
    Promise.all([CANCHA, ...BALONES.map(b => b.img)].map(i => i.decode().catch(() => {}))).then(listo);
  }
  poner(n, x, y) {
    const b = { n, x, y, ax: x, ay: y, r: BALONES[n].r, giro: azar(-.4, .4), edad: 0, alto: 0, salto: 0 };
    this.balones.push(b);
    return b;
  }
  soltar() {
    if (this.espera > 0) return;
    this.poner(this.actual, this.limite(this.mira, this.actual), 92);
    this.actual = this.sigue;
    this.sigue = Math.floor(azar(0, 4));
    this.espera = .5;
    if (this.jugando) tono(300, 210, .09);
  }
  limite(x, n) { const r = BALONES[n].r; return Math.min(this.der - r, Math.max(this.izq + r, x)); }
  mover(dt) {
    this.espera -= dt;
    if (!this.jugando && this.fin.hidden) this.solo();
    const destino = this.limite(this.mira, this.actual);
    this.x += (destino - this.x) * Math.min(1, dt * 22);
    const pasos = 4, h = dt / pasos;
    for (let p = 0; p < pasos; p++) this.fisica(h);
    for (const b of this.balones) {
      b.edad += dt;
      b.salto = Math.max(0, b.salto - dt * 4);
      b.alto = b.edad > 1 && b.y - b.r < this.linea ? b.alto + dt : 0;
      if (b.alto > 1.3) {
        if (this.jugando) this.terminar(t('¡Se llenó la portería!', 'The goal is full!'));
        else this.preparar();
        return;
      }
    }
  }
  // Sin moneda, la máquina juega sola para invitar.
  solo() {
    if (this.espera > -.35) return;
    if (this.balones.length > 26) { this.preparar(); return; }
    const igual = this.balones.filter(b => b.n === this.actual).sort((a, b) => a.y - b.y)[0];
    this.mira = igual ? igual.x : azar(40, 260);
    this.soltar();
  }
  fisica(h) {
    const B = this.balones;
    for (const b of B) {
      const vx = (b.x - b.ax) * .9985, vy = (b.y - b.ay) * .9985;
      b.ax = b.x; b.ay = b.y;
      b.x += vx; b.y += vy + 1150 * h * h;
      b.giro += vx / b.r;
    }
    for (let vuelta = 0; vuelta < 3; vuelta++) {
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j];
        if (a.ido || b.ido) continue;
        const dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= s * s) continue;
        if (a.n === b.n) { this.juntar(a, b); continue; }
        const d = Math.sqrt(d2) || .01, f = (s - d) / d, ma = a.r * a.r, mb = b.r * b.r, k = mb / (ma + mb);
        a.x -= dx * f * k; a.y -= dy * f * k;
        b.x += dx * f * (1 - k); b.y += dy * f * (1 - k);
      }
      for (const b of B) {
        if (b.x < this.izq + b.r) b.x = this.izq + b.r;
        if (b.x > this.der - b.r) b.x = this.der - b.r;
        if (b.y > this.piso - b.r) { b.y = this.piso - b.r; b.ax += (b.x - b.ax) * .06; }
      }
    }
    if (B.some(b => b.ido)) this.balones = B.filter(b => !b.ido);
  }
  juntar(a, b) {
    a.ido = b.ido = true;
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, n = a.n + 1;
    this.combo = this.reloj - this.ultimo < 1.1 ? this.combo + 1 : 1;
    this.ultimo = this.reloj;
    const gana = n * 10 * this.combo;
    this.estallar(x, y, BALONES[a.n].tinte, 9 + n * 2);
    if (n < BALONES.length) {
      const c = this.poner(n, x, y);
      c.salto = 1;
      c.x = Math.min(this.der - c.r, Math.max(this.izq + c.r, x)); c.ax = c.x;
    }
    if (!this.jugando) return;
    this.puntos += n === BALONES.length ? 500 : gana;
    tono(260 + n * 70, 520 + n * 110, .16);
    if (n === BALONES.length) { this.flotar(t('¡GOOOL! +500', 'GOOOAL! +500'), 150, 210, 32, '#FFD84D'); [523, 659, 784, 1047].forEach((f, i) => tono(f, f, .18, 'square', i * .11)); }
    else this.flotar(this.combo > 1 ? `Combo x${this.combo}` : '+' + gana, x, y - 8, this.combo > 1 ? 22 : 17, this.combo > 1 ? '#FFD84D' : '#fff');
  }
  balon(c, n, x, y, giro, escala = 1) {
    const { img, r, tinte } = BALONES[n], R = r * escala;
    c.save();
    c.translate(x, y); c.rotate(giro);
    if (lista(img)) c.drawImage(img, -R, -R, R * 2, R * 2);
    else { c.fillStyle = tinte; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); }
    c.restore();
  }
  dibujar(c) {
    if (lista(CANCHA)) c.drawImage(CANCHA, 0, 0, this.ancho, this.alto);
    else { c.fillStyle = '#C6DCFB'; c.fillRect(0, 0, this.ancho, this.alto); }
    if (this.fin.hidden) {
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.setLineDash([5, 6]);
      c.beginPath(); c.moveTo(this.x, 92); c.lineTo(this.x, this.piso); c.stroke(); c.setLineDash([]);
      if (this.espera <= .25) this.balon(c, this.actual, this.x, 92 - BALONES[this.actual].r * .4, 0);
    }
    for (const b of this.balones) this.balon(c, b.n, b.x, b.y, b.giro, 1 + Math.sin(b.salto * 3.1) * .16);
    if (this.jugando) {
      this.letra(String(this.puntos), 14, 24, 26, '#fff', 'left');
      this.letra(t('Sigue', 'Next'), 238, 22, 14, '#fff', 'right');
      this.balon(c, this.sigue, 266, 24, 0, Math.min(1, 18 / BALONES[this.sigue].r));
    }
  }
}

/* ---------- Bang Bang Shooter en miniatura ---------- */
const PRADERA = imagen('pradera'), HEROE = imagen('bb-heroe'), ORO = imagen('bb-moneda');
const MONSTRUOS = [
  { img: imagen('bb-verde'), vuela: false, tinte: '#6CBB3C', an: 128 },
  { img: imagen('bb-rojo'), vuela: false, tinte: '#D5232B', an: 128 },
  { img: imagen('bb-murcielago'), vuela: true, tinte: '#7B2D9B', an: 146 },
];

class Bang extends Maquina {
  constructor() {
    super('bang', 930, 588);
    this.grande = .085;
    this.ayuda = t('Toca a los monstruos para disparar. Tienes 3 vidas.', 'Tap the monsters to shoot. You have 3 lives.');
    this.suelo = 440; this.arma = { x: 214, y: 372 };
    this.preparar();
    const l = this.lienzo;
    l.addEventListener('pointermove', e => { if (this.jugando) this.mira = this.punto(e); });
    l.addEventListener('pointerdown', e => {
      if (!this.jugando) return;
      this.mira = this.punto(e);
      this.disparar();
    });
    l.addEventListener('click', () => { if (!this.jugando) meter(this); });
    l.addEventListener('keydown', e => {
      if (!this.jugando) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); meter(this); } return; }
      if (e.key === 'ArrowUp') this.mira = { x: 760, y: Math.max(40, this.mira.y - 40) };
      else if (e.key === 'ArrowDown') this.mira = { x: 760, y: Math.min(430, this.mira.y + 40) };
      else if (e.key === ' ' || e.key === 'Enter') this.disparar();
      else return;
      e.preventDefault();
    });
  }
  preparar() {
    this.monstruos = []; this.balas = []; this.monedas = [];
    this.vidas = 3; this.toca = .4; this.recarga = 0; this.golpe = 0; this.tiempo = 0;
    this.mira = { x: 700, y: 372 };
  }
  foto() {
    this.monstruos = [{ t: 2, x: 480, y: 170, base: 170 }, { t: 1, x: 650 }, { t: 0, x: 820 }].map(m => ({ fase: 0, v: 0, y: this.suelo, ...m }));
    Promise.all([PRADERA, HEROE, ...MONSTRUOS.map(m => m.img)].map(i => i.decode().catch(() => {}))).then(() => this.pintar());
  }
  disparar() {
    if (this.recarga > 0) return;
    const { x, y } = this.arma;
    // Si tocaste a un monstruo, la bala sale hacia donde va a estar.
    const m = this.jugando && this.monstruos.find(q => Math.hypot(q.x - this.mira.x, this.centro(q) - this.mira.y) < 85);
    if (m) this.mira = { x: m.x - m.v * Math.hypot(m.x - x, this.centro(m) - y) / 1250, y: this.centro(m) };
    const a = Math.atan2(this.mira.y - y, Math.max(30, this.mira.x - x));
    this.balas.push({ x, y, vx: Math.cos(a) * 1250, vy: Math.sin(a) * 1250 });
    this.recarga = .17;
    if (this.jugando) tono(880, 190, .1, 'square');
  }
  mover(dt) {
    this.tiempo += dt; this.recarga -= dt; this.toca -= dt; this.golpe = Math.max(0, this.golpe - dt);
    if (!this.fin.hidden) return;
    if (this.toca <= 0) {
      const t = Math.floor(azar(0, 3)), base = azar(90, 290);
      const prisa = this.jugando ? Math.min(2.4, 1 + this.tiempo / 40) : 1;
      this.monstruos.push({ t, x: 1010, y: MONSTRUOS[t].vuela ? base : this.suelo, base, fase: azar(0, 6), v: azar(120, 175) * prisa });
      this.toca = azar(.8, 1.35) / prisa;
    }
    if (!this.jugando) {
      const m = this.monstruos.filter(q => q.x < 760).sort((a, b) => a.x - b.x)[0];
      if (m && this.recarga < -.35) { this.mira = { x: m.x - m.v * .3, y: this.centro(m) }; this.disparar(); }
    }
    for (const m of this.monstruos) {
      m.x -= m.v * dt;
      if (MONSTRUOS[m.t].vuela) {
        // El murciélago baja hacia el héroe conforme se acerca.
        const cerca = Math.min(1, Math.max(0, (620 - m.x) / 420));
        m.y = m.base + (372 - m.base) * cerca + Math.sin(this.tiempo * 4 + m.fase) * 22;
      }
      if (m.x < 175) {
        m.ido = true;
        this.estallar(m.x, this.centro(m), '#fff', 10);
        if (this.jugando) { this.vidas--; this.golpe = .4; tono(200, 70, .3, 'sawtooth'); }
      }
    }
    for (const b of this.balas) {
      for (let i = 0; i < 3; i++) {
        b.x += b.vx * dt / 3; b.y += b.vy * dt / 3;
        const m = this.monstruos.find(q => !q.ido && Math.hypot(q.x - b.x, this.centro(q) - b.y) < 66);
        if (!m) continue;
        m.ido = b.ido = true;
        const y = this.centro(m);
        this.estallar(m.x, y, MONSTRUOS[m.t].tinte, 18);
        this.monedas.push({ x: m.x, y, vida: .7 });
        if (this.jugando) { this.puntos += 10; this.flotar('+10', m.x, y - 50, 40, '#FFD84D'); tono(660, 1320, .12); }
        break;
      }
      if (b.x > 960 || b.y < -20 || b.y > this.suelo) b.ido = true;
    }
    for (const o of this.monedas) { o.vida -= dt; o.y -= 160 * dt; }
    this.monstruos = this.monstruos.filter(m => !m.ido);
    this.balas = this.balas.filter(b => !b.ido);
    this.monedas = this.monedas.filter(o => o.vida > 0);
    if (this.jugando && this.vidas <= 0) this.terminar(t('¡Te alcanzaron!', 'They got you!'));
  }
  centro(m) { return MONSTRUOS[m.t].vuela ? m.y : this.suelo - 60; }
  dibujar(c) {
    if (lista(PRADERA)) c.drawImage(PRADERA, 0, 0, this.ancho, this.alto);
    else { c.fillStyle = '#9FECB0'; c.fillRect(0, 0, this.ancho, this.alto); }
    const brinco = quieto.matches ? 0 : Math.abs(Math.sin(this.reloj * 5)) * 5;
    if (lista(HEROE) && !(this.golpe > 0 && Math.floor(this.golpe * 14) % 2)) c.drawImage(HEROE, 48, this.suelo - 186 - brinco, 172, 182);
    for (const m of this.monstruos) {
      const { img, vuela, an } = MONSTRUOS[m.t];
      if (!lista(img)) continue;
      const al = an * img.naturalHeight / img.naturalWidth;
      c.save();
      c.translate(m.x, vuela ? m.y : this.suelo);
      if (!vuela) c.rotate(Math.sin(this.tiempo * 9 + m.fase) * .07);
      c.drawImage(img, -an / 2, vuela ? -al / 2 : -al, an, al);
      c.restore();
    }
    for (const b of this.balas) {
      c.strokeStyle = '#0D1626'; c.lineCap = 'round'; c.lineWidth = 17;
      const x2 = b.x - b.vx * .022, y2 = b.y - b.vy * .022;
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(x2, y2); c.stroke();
      c.strokeStyle = '#FFD84D'; c.lineWidth = 9; c.stroke();
    }
    if (lista(ORO)) for (const o of this.monedas) { c.globalAlpha = Math.min(1, o.vida * 3); c.drawImage(ORO, o.x - 26, o.y - 26, 52, 52); c.globalAlpha = 1; }
    if (!this.jugando) return;
    if (lista(ORO)) c.drawImage(ORO, 22, 18, 56, 56);
    this.letra(String(this.puntos), 92, 48, 46, '#fff', 'left');
    this.letra(t('Vidas ', 'Lives ') + this.vidas, 905, 48, 38, '#fff', 'right');
    c.strokeStyle = '#0D1626'; c.lineWidth = 5;
    c.beginPath(); c.arc(this.mira.x, this.mira.y, 20, 0, 7); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
}

/* ---------- Meter la moneda ---------- */
const maquinas = {};
if ($('merge')) maquinas.merge = new Merge();
if ($('bang')) maquinas.bang = new Bang();
let volando = false;
function meter(maquina, desde) {
  if (volando) return;
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; }
  desde ??= document.querySelector(`[data-maquina="${maquina.id}"] img`);
  const a = desde.getBoundingClientRect();
  // En pantallas chicas, la máquina puede estar fuera de vista.
  const p = maquina.lienzo.getBoundingClientRect(), barra = document.querySelector('.barra').offsetHeight;
  if (p.top < barra || p.bottom > innerHeight) {
    const top = scrollY + (p.height > innerHeight - barra ? p.top - barra : p.top - barra - (innerHeight - barra - p.height) / 2);
    scrollTo({ top, behavior: quieto.matches ? 'auto' : 'smooth' });
  }
  if (quieto.matches || !desde.animate) { maquina.empezar(); return; }
  volando = true;
  const m = desde.cloneNode();
  m.className = 'vuela'; m.alt = '';
  Object.assign(m.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(m);
  const inicio = performance.now(), dura = 750, ranura = maquina.caja.querySelector('.ranura');
  const paso = t => {
    const k = Math.min(1, (t - inicio) / dura), s = k * k * (3 - 2 * k), r = ranura.getBoundingClientRect();
    const dx = (r.left + r.width / 2 - a.left - a.width / 2) * s, dy = (r.top + r.height / 2 - a.top - a.height / 2) * s - Math.sin(k * Math.PI) * 150;
    const e = 1 + (34 / a.width - 1) * s;
    m.style.transform = `translate(${dx}px, ${dy}px) scale(${e * Math.max(.06, Math.abs(Math.cos(k * Math.PI * 3)))}, ${e})`;
    if (k < 1) { requestAnimationFrame(paso); return; }
    m.remove();
    volando = false;
    tono(988, 988, .09, 'square'); tono(1319, 1319, .3, 'square', .09);
    maquina.empezar();
  };
  requestAnimationFrame(paso);
}
document.querySelectorAll('[data-maquina]').forEach(b => {
  b.addEventListener('click', () => meter(maquinas[b.dataset.maquina], b.querySelector('img')));
});

/* ---------- El taller: partidas grabadas que se repiten mientras se ven ---------- */
document.querySelectorAll('.maquina-chica').forEach(m => {
  const video = m.querySelector('video'), boton = m.querySelector('.pausa');
  let parado = quieto.matches, visible = false;
  const pon = () => {
    if (visible && !parado) video.play().catch(() => { parado = true; pon(); }); else video.pause();
    boton.textContent = parado ? t('Ver', 'Play') : t('Pausar', 'Pause');
    boton.setAttribute('aria-label', t(`${boton.textContent} la partida de ${boton.dataset.juego}`, `${boton.textContent} the ${boton.dataset.juego} video`));
  };
  const cambia = () => { parado = !parado; pon(); };
  boton.addEventListener('click', cambia);
  video.addEventListener('click', cambia);
  new IntersectionObserver(([v]) => { visible = v.isIntersecting; pon(); }, { rootMargin: '150px' }).observe(video);
});

/* ---------- Linterna ---------- */
const oscuro = $('proximo');
if (oscuro) {
  const escondida = oscuro.querySelector('.escondida'), textoLinterna = $('linterna-texto');
  function encontrada() { textoLinterna.textContent = t('¡Me encontraste! Vuelve pronto: aquí se va a encender otro juego.', 'You found me! Come back soon: another game will light up here.'); }
  oscuro.addEventListener('pointermove', alumbrar);
  oscuro.addEventListener('pointerdown', alumbrar);
  function alumbrar(e) {
    const s = oscuro.getBoundingClientRect(), m = escondida.getBoundingClientRect();
    oscuro.style.setProperty('--x', e.clientX - s.left + 'px');
    oscuro.style.setProperty('--y', e.clientY - s.top + 'px');
    if (Math.hypot(e.clientX - m.left - m.width / 2, e.clientY - m.top - m.height / 2) < m.width * .55) encontrada();
  }
  $('luz').addEventListener('click', e => {
    const luz = oscuro.classList.toggle('con-luz');
    e.currentTarget.setAttribute('aria-pressed', luz);
    e.currentTarget.textContent = luz ? t('Apagar la luz', 'Turn off the light') : t('Encender la luz', 'Turn on the light');
    if (luz) encontrada();
  });
}

/* ---------- Copiar correo ---------- */
const copiar = $('copiar');
copiar?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copiar.dataset.correo);
    copiar.textContent = t('Correo copiado', 'Email copied');
  } catch {
    copiar.textContent = t('Selecciona el correo para copiarlo', 'Select the email to copy it');
  }
  setTimeout(() => { copiar.textContent = t('Copiar correo', 'Copy email'); }, 2500);
});
})();
