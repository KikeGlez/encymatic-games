// Probaditas de los juegos que siguen en desarrollo. Usa la clase Maquina de script.js.

/* El arte de esta sala se pide hasta que la visita se acerca. */
const pendientes = [];
function arte(nombre) {
  const i = new Image();
  pendientes.push(() => { i.src = `assets/juegos/${nombre}.webp`; });
  return i;
}
const pedirArte = () => { while (pendientes.length) pendientes.pop()(); };
const calma = () => quieto.matches ? 0 : 1;
const entre = (v, a, b) => Math.min(b, Math.max(a, v));

class Probadita extends Maquina {
  constructor(id) {
    super(id, 300, 400);
    this.grande = .105;
    this.artes = [];
    this.lienzo.addEventListener('click', () => { if (!this.jugando) meter(this); });
    this.lienzo.addEventListener('keydown', e => {
      if (!this.jugando) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); meter(this); } return; }
      if (this.tecla(e.key)) e.preventDefault();
    });
  }
  // Con movimiento reducido, un solo cuadro cuando ya cargó el arte.
  foto() {
    pedirArte();
    Promise.all(this.artes.map(i => i.decode().catch(() => {}))).then(() => { if (!this.jugando) this.pintar(); });
  }
  poner(c, img, x, y, an, alfa = 1, espejo = 1) {
    if (!lista(img)) return;
    const al = an * img.naturalHeight / img.naturalWidth;
    c.save();
    c.globalAlpha = alfa;
    c.translate(x, y); c.scale(espejo, 1);
    c.drawImage(img, -an / 2, -al, an, al); // x, y: donde pisa
    c.restore();
  }
  sombra(c, x, y, r) { c.fillStyle = 'rgba(40,70,50,.22)'; c.beginPath(); c.ellipse(x, y, r, r * .3, 0, 0, 7); c.fill(); }
  pastilla(c, texto, x, y, tam, fondo, tinta) {
    c.font = `700 ${tam}px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(texto).width + tam * 1.5;
    x = entre(x, w / 2 + 6, this.ancho - w / 2 - 6);
    c.fillStyle = fondo; c.beginPath(); c.roundRect(x - w / 2, y - tam, w, tam * 2, tam); c.fill();
    c.fillStyle = tinta; c.fillText(texto, x, y + 1);
  }
}

/* ---------- Brotecitos: junta plantas iguales ---------- */
const PLANTAS = [1, 2, 3, 4, 5].map(n => arte('br-planta' + n));
const JARDIN = arte('br-jardin'), CONEJO = arte('br-conejo');
const LADO = 4, CASILLA = 64, TX = 22, TY = 134;

class Brotes extends Probadita {
  constructor() {
    super('brotes');
    this.ayuda = 'Arrastra una planta sobre otra igual hasta que salga un tulipán.';
    this.artes = [JARDIN, CONEJO, ...PLANTAS];
    this.preparar();
    const l = this.lienzo;
    l.addEventListener('pointerdown', e => {
      if (!this.jugando || this.gano) return;
      const p = this.punto(e), i = this.casilla(p);
      this.cursor = -1;
      if (i < 0) return;
      l.setPointerCapture(e.pointerId);
      if (this.elegida >= 0 && this.elegida !== i && this.mover2(this.elegida, i)) { this.elegida = -1; return; }
      if (this.plantas[i]) { this.toma = { i, x: p.x, y: p.y }; this.elegida = i; }
    });
    l.addEventListener('pointermove', e => { if (this.toma) Object.assign(this.toma, this.punto(e)); });
    const suelta = e => {
      if (!this.toma) return;
      const { i } = this.toma, j = this.casilla(this.punto(e));
      this.toma = null;
      if (e.type === 'pointerup' && j >= 0 && j !== i) { this.mover2(i, j); this.elegida = -1; }
    };
    l.addEventListener('pointerup', suelta);
    l.addEventListener('pointercancel', suelta);
  }
  preparar() {
    this.plantas = Array(LADO * LADO).fill(null);
    [2, 1, 1, 1, 0, 0, 0].forEach(n => this.nace(n));
    this.toma = null; this.elegida = -1; this.cursor = -1; this.gano = 0; this.espera = 1; this.viaje = null;
  }
  nace(n) {
    const libres = this.plantas.flatMap((p, i) => p ? [] : [i]);
    if (libres.length) this.plantas[libres[Math.floor(azar(0, libres.length))]] = { n, salto: 1 };
  }
  centro(i) { return { x: TX + (i % LADO + .5) * CASILLA, y: TY + (Math.floor(i / LADO) + .5) * CASILLA }; }
  casilla({ x, y }) {
    const a = Math.floor((x - TX) / CASILLA), b = Math.floor((y - TY) / CASILLA);
    return a < 0 || b < 0 || a >= LADO || b >= LADO ? -1 : b * LADO + a;
  }
  // Mueve o une. Devuelve si pasó algo.
  mover2(i, j) {
    const P = this.plantas, a = P[i], b = P[j];
    if (!a || this.gano) return false;
    if (b && b.n !== a.n) return false;
    P[i] = null;
    if (!b) { P[j] = a; return true; }
    P[j] = { n: a.n + 1, salto: 1 };
    const c = this.centro(j);
    this.estallar(c.x, c.y, ['#F2B45E', '#7BC950', '#4CC2A5', '#FFFFFF'][a.n], 14);
    if (this.jugando) [523, 659, 784].forEach((f, k) => tono(f * (1 + a.n * .12), f * (1 + a.n * .12), .22, 'triangle', k * .06));
    if (P[j].n === 4) { this.gano = .01; if (this.jugando) this.aviso.textContent = '¡Floreció! El conejito está feliz.'; return true; }
    this.nace(Math.random() < .55 ? 1 : 0);
    if (P.filter(Boolean).length < 7) this.nace(0);
    return true;
  }
  tecla(k) {
    const paso = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -LADO, ArrowDown: LADO }[k];
    if (paso) {
      const de = this.cursor < 0 ? 5 : this.cursor, a = de + paso;
      this.cursor = a < 0 || a >= 16 || (Math.abs(paso) === 1 && Math.floor(a / LADO) !== Math.floor(de / LADO)) ? de : a;
      return true;
    }
    if (k !== ' ' && k !== 'Enter') return false;
    if (this.cursor < 0) this.cursor = 5;
    if (this.elegida >= 0 && this.elegida !== this.cursor && this.mover2(this.elegida, this.cursor)) this.elegida = -1;
    else this.elegida = this.elegida === this.cursor || !this.plantas[this.cursor] ? -1 : this.cursor;
    return true;
  }
  mover(dt) {
    for (const p of this.plantas) if (p) p.salto = Math.max(0, p.salto - dt * 3.2);
    if (this.gano) {
      this.gano += dt;
      if (this.gano > 1.9) {
        if (this.jugando) this.terminar('¡Floreció!', 'El conejito ya tiene su tulipán.');
        else if (this.fin.hidden) this.preparar();
      }
      return;
    }
    if (this.jugando || !this.fin.hidden) return;
    // Sin moneda, el jardín se cuida solo.
    if (this.viaje) {
      const v = this.viaje;
      v.t += dt / .7;
      if (v.t >= 1) { this.viaje = null; this.mover2(v.i, v.j); this.espera = .7; }
    } else if ((this.espera -= dt) < 0) {
      for (let n = 3; n >= 0; n--) {
        const [i, j] = this.plantas.flatMap((p, k) => p?.n === n ? [k] : []);
        if (j !== undefined) { this.viaje = { i, j, t: 0 }; break; }
      }
    }
  }
  dibujar(c) {
    if (lista(JARDIN)) c.drawImage(JARDIN, 0, 0, 300, 400);
    else { c.fillStyle = '#8ED968'; c.fillRect(0, 0, 300, 400); }
    const feliz = this.gano ? Math.abs(Math.sin(this.gano * 7)) * 12 * calma() : Math.sin(this.reloj * 2) * 1.5 * calma();
    this.poner(c, CONEJO, 62, 137 - feliz, 100);
    // Lo que pide el conejito
    c.fillStyle = '#FFFDF6';
    c.beginPath(); c.roundRect(112, 28, 168, 78, 24); c.moveTo(116, 72); c.lineTo(98, 84); c.lineTo(122, 90); c.fill();
    c.fillStyle = '#6B3A57'; c.font = `700 16px ${LETRA}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(this.gano ? '¡Gracias!' : '¿Me das un', 128, 57);
    c.fillText(this.gano ? 'Es hermoso.' : 'tulipán?', 128, 78);
    this.poner(c, PLANTAS[4], 250, 104, 70);
    c.fillStyle = '#E9C48E'; c.beginPath(); c.roundRect(TX - 9, TY - 5, 274, 274, 18); c.fill();
    c.fillStyle = '#FFE9C0'; c.beginPath(); c.roundRect(TX - 9, TY - 9, 274, 272, 18); c.fill();
    for (let i = 0; i < 16; i++) {
      const x = TX + i % LADO * CASILLA, y = TY + Math.floor(i / LADO) * CASILLA, par = (i + Math.floor(i / LADO)) % 2;
      c.fillStyle = par ? '#6FBF4A' : '#86CC55'; c.beginPath(); c.roundRect(x + 2.5, y + 3, 59, 60, 14); c.fill();
      c.fillStyle = par ? '#8AD95F' : '#A8E86C'; c.beginPath(); c.roundRect(x + 2.5, y + 1, 59, 58, 14); c.fill();
      if (i === this.cursor || (i === this.elegida && this.jugando)) {
        c.strokeStyle = i === this.elegida ? '#FFFFFF' : '#0D1626'; c.lineWidth = 4;
        c.beginPath(); c.roundRect(x + 4, y + 3, 56, 55, 13); c.stroke();
      }
    }
    const quien = this.toma?.i ?? this.viaje?.i;
    this.plantas.forEach((p, i) => { if (p && i !== quien) { const q = this.centro(i); this.planta(c, p, q.x, q.y); } });
    if (quien !== undefined && this.plantas[quien]) {
      let q = this.toma;
      if (!q) {
        const a = this.centro(this.viaje.i), b = this.centro(this.viaje.j), k = this.viaje.t, s = k * k * (3 - 2 * k);
        q = { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s - 8 };
      }
      this.planta(c, this.plantas[quien], q.x, q.y - 4, 1.18);
    }
  }
  planta(c, p, x, y, e = 1) {
    const s = 66 * e * (1 + Math.sin(p.salto * 3.1) * .22);
    this.poner(c, PLANTAS[p.n], x, y + s * .46, s);
  }
}

/* ---------- Mila & Churro: busca tesoros con el olfato ---------- */
const ISLA = arte('mi-isla'), MILA = arte('mi-mila'), CHURRO = arte('mi-churro'), CHURRO_F = arte('mi-churroFeliz');
const TESOROS = [
  ['tetera', 'La tetera tímida'], ['osito', 'Capitán Botones'], ['corona', 'La corona del rey distraído'],
  ['llave', 'La llave de la luna'], ['musica', 'La caja que recuerda'], ['botella', 'Carta en una botella'],
].map(([id, nombre]) => ({ img: arte('mi-' + id), nombre }));

class Tesoros extends Probadita {
  constructor() {
    super('tesoros');
    this.ayuda = 'Toca el pasto. Churro huele y te dice si está frío o caliente.';
    this.artes = [ISLA, MILA, CHURRO, CHURRO_F, ...TESOROS.map(t => t.img)];
    this.preparar();
    this.lienzo.addEventListener('pointerdown', e => {
      if (!this.jugando) return;
      this.cursor = null;
      this.ir(this.punto(e));
    });
  }
  preparar() {
    this.perro = { x: 186, y: 250, lado: 1, meta: null };
    this.hallados = 0; this.hoyos = []; this.pistas = []; this.premio = null; this.espera = 1; this.cursor = null;
    this.bolsa = [...TESOROS].sort(() => Math.random() - .5);
    this.esconder();
  }
  esconder() {
    let q, n = 0;
    do q = { x: azar(40, 262), y: azar(205, 375) };
    while (++n < 40 && (Math.hypot(q.x - this.perro.x, q.y - this.perro.y) < 105 || (q.x < 115 && q.y < 275) || this.hoyos.some(h => Math.hypot(h.x - q.x, h.y - q.y) < 60)));
    this.tesoro = q;
    this.pistas = [];
  }
  ir(p) {
    if (this.premio || this.hallados === 3) return;
    this.perro.meta = { x: entre(p.x, 30, 272), y: entre(p.y, 195, 385) };
  }
  tecla(k) {
    const d = { ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, -22], ArrowDown: [0, 22] }[k];
    this.cursor ??= { x: this.perro.x, y: this.perro.y };
    if (d) { this.cursor = { x: entre(this.cursor.x + d[0], 30, 272), y: entre(this.cursor.y + d[1], 195, 385) }; return true; }
    if (k !== ' ' && k !== 'Enter') return false;
    this.ir(this.cursor);
    return true;
  }
  mover(dt) {
    const p = this.perro;
    for (const h of this.pistas) h.vida -= dt;
    if (this.premio) {
      this.premio.t += dt;
      if (this.premio.t > 2.1) {
        this.premio = null;
        if (this.hallados === 3) {
          if (this.jugando) this.terminar('¡Buen olfato, Churro!', 'Encontraron 3 tesoros perdidos.');
          else this.preparar();
        } else this.esconder();
      }
      return;
    }
    if (!this.jugando) {
      if (!this.fin.hidden) return;
      this.espera -= dt;
      if (this.espera < 0 && !p.meta) {
        const cerca = this.pistas.length > 1;
        this.ir(cerca ? this.tesoro : { x: azar(40, 262), y: azar(205, 375) });
        this.espera = 1.6;
      }
    }
    if (!p.meta) return;
    const dx = p.meta.x - p.x, dy = p.meta.y - p.y, d = Math.hypot(dx, dy), paso = 210 * dt;
    if (Math.abs(dx) > 4) p.lado = dx < 0 ? 1 : -1;
    if (d > paso) { p.x += dx / d * paso; p.y += dy / d * paso; return; }
    p.x = p.meta.x; p.y = p.meta.y; p.meta = null;
    this.oler();
  }
  oler() {
    const { x, y } = this.perro, d = Math.hypot(this.tesoro.x - x, this.tesoro.y - y);
    if (d < 34) {
      const t = this.bolsa[this.hallados++];
      this.hoyos.push({ x, y });
      this.premio = { ...t, x, y, t: 0 };
      this.estallar(x, y, '#B97B4E', 20); this.estallar(x, y - 30, '#FFD84D', 12);
      if (this.jugando) {
        this.aviso.textContent = `${this.hallados} de 3 tesoros`;
        [659, 784, 988, 1319].forEach((f, i) => tono(f, f, .25, 'triangle', i * .09));
      }
      return;
    }
    const [texto, color] = d < 72 ? ['¡Caliente!', '#D9453B'] : d < 125 ? ['Tibio', '#B45F06'] : ['Frío', '#1F5FD6'];
    this.pistas.push({ x, y, texto, color, vida: 9 });
    if (this.pistas.length > 5) this.pistas.shift();
    if (this.jugando) d < 72 ? tono(520, 700, .12) : tono(300, 220, .12);
  }
  dibujar(c) {
    if (lista(ISLA)) c.drawImage(ISLA, 0, 0, 300, 400);
    else { c.fillStyle = '#B4F09A'; c.fillRect(0, 0, 300, 400); }
    for (const h of this.hoyos) {
      c.fillStyle = '#D9A06B'; c.beginPath(); c.ellipse(h.x, h.y + 4, 30, 12, 0, 0, 7); c.fill();
      c.fillStyle = '#8A5A38'; c.beginPath(); c.ellipse(h.x, h.y + 5, 21, 8, 0, 0, 7); c.fill();
    }
    for (const h of this.pistas) {
      c.globalAlpha = entre(h.vida, 0, 1);
      c.strokeStyle = h.color; c.lineWidth = 4; c.beginPath(); c.ellipse(h.x, h.y + 3, 17, 7, 0, 0, 7); c.stroke();
      c.globalAlpha = 1;
    }
    this.sombra(c, 58, 236, 26);
    this.poner(c, MILA, 58, 240 - (this.premio ? Math.abs(Math.sin(this.premio.t * 8)) * 8 * calma() : 0), 74);
    if (this.cursor && this.jugando) { c.strokeStyle = '#0D1626'; c.lineWidth = 3; c.beginPath(); c.ellipse(this.cursor.x, this.cursor.y, 20, 9, 0, 0, 7); c.stroke(); }
    const p = this.perro, brinco = p.meta ? Math.abs(Math.sin(this.reloj * 13)) * 7 * calma() : 0;
    const px = this.premio ? entre(p.x + 46 * (p.x > 150 ? -1 : 1), 40, 260) : p.x;
    this.sombra(c, px, p.y + 2, 28);
    this.poner(c, this.premio ? CHURRO_F : CHURRO, px, p.y + 8 - brinco, 76, 1, p.lado);
    const ultima = this.pistas.at(-1);
    if (ultima && !p.meta && ultima.vida > 6.5) this.pastilla(c, ultima.texto, p.x, p.y - 84, 17, '#FFFDF6', ultima.color);
    if (this.premio) {
      const q = this.premio, k = Math.min(1, q.t * 3), s = 96 * (k < 1 ? k * (1 + .4 * Math.sin(k * 3.1)) : 1);
      this.poner(c, q.img, entre(q.x, 60, 240), q.y + 8 - 34 * k, s);
      if (k === 1) this.pastilla(c, q.nombre, q.x, Math.max(24, q.y - 142), 16, '#FFFDF6', '#8F3548');
    }
  }
}

/* ---------- Farolitos: junta luciérnagas y enciende la isla ---------- */
const MAR = arte('fa-mar'), NOCHE = arte('fa-islaNoche'), LUZ = arte('fa-islaLuz');
const BARCA = arte('fa-barca'), BARCA_F = arte('fa-barcaFeliz'), BUHO = arte('fa-buho'), BUHO_Z = arte('fa-buhoZ');
const META = 12;

class Faros extends Probadita {
  constructor() {
    super('faros');
    this.ayuda = 'Toca el agua y pasa junto a las luciérnagas.';
    this.artes = [MAR, NOCHE, LUZ, BARCA, BARCA_F, BUHO, BUHO_Z];
    this.preparar();
    const l = this.lienzo;
    l.addEventListener('pointerdown', e => { if (this.jugando) this.meta = this.punto(e).x; });
    l.addEventListener('pointermove', e => { if (this.jugando && (e.buttons || e.pointerType === 'mouse')) this.meta = this.punto(e).x; });
  }
  preparar() {
    this.x = 90; this.v = 0; this.meta = 90;
    this.juntas = 0; this.luz = 0; this.listo = 0; this.bichos = [];
    for (let i = 0; i < 5; i++) this.nace();
  }
  nace() {
    let x, n = 0;
    do x = azar(46, 262); while (Math.abs(x - this.x) < 85 && ++n < 20);
    this.bichos.push({ x, y: azar(240, 306), f: azar(0, 7), edad: 0, va: 0 });
  }
  tecla(k) {
    if (k !== 'ArrowLeft' && k !== 'ArrowRight') return false;
    this.meta = this.x + (k === 'ArrowLeft' ? -60 : 60);
    return true;
  }
  mover(dt) {
    if (!this.jugando && this.fin.hidden && !this.listo) {
      const b = this.bichos.filter(q => !q.va).sort((a, z) => Math.abs(a.x - this.x) - Math.abs(z.x - this.x))[0];
      if (b) this.meta = b.x;
    }
    this.meta = entre(this.meta, 62, 238);
    this.v += (entre((this.meta - this.x) * 2.4, -150, 150) - this.v) * Math.min(1, dt * 4);
    this.x += this.v * dt;
    this.luz += (this.juntas / META - this.luz) * Math.min(1, dt * 2.5);
    const farol = { x: this.x + 30, y: 268 };
    for (const b of this.bichos) {
      b.edad += dt;
      // Cuenta todo el ancho de la barca, no solo el farol.
      if (!b.va && Math.abs(b.x - this.x - 8) < 52) b.va = .01;
      if (!b.va) continue;
      // Primero al farol, luego a la isla.
      b.va += dt / .9;
      const k = b.va < .4 ? farol : { x: 150, y: 140 }, f = Math.min(1, dt * 7);
      b.x += (k.x - b.x) * f; b.y += (k.y - b.y) * f;
      if (b.va < 1) continue;
      b.ido = true;
      this.juntas++;
      this.estallar(b.x, b.y, '#FFE6A0', 7);
      if (this.jugando) {
        const nota = [523, 587, 659, 784, 880][this.juntas % 5];
        tono(nota, nota, .4, 'sine');
        this.aviso.textContent = this.juntas < META ? `${this.juntas} de ${META} luciérnagas` : '¡Lino despertó!';
      }
    }
    if (this.bichos.some(b => b.ido)) this.bichos = this.bichos.filter(b => !b.ido);
    while (this.bichos.length < Math.min(5, META - this.juntas)) this.nace();
    if (this.juntas < META) return;
    if (!this.listo && this.jugando) [523, 659, 784, 1047].forEach((f, i) => tono(f, f, .7, 'sine', i * .12));
    this.listo += dt;
    if (this.listo > 2.6) {
      if (this.jugando) this.terminar('¡Lino despertó!', 'Encendiste la Isla del Cerezo.');
      else if (this.fin.hidden) this.preparar();
    }
  }
  brillo(c, x, y, r, alfa) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,226,150,${alfa})`); g.addColorStop(.35, `rgba(255,200,110,${alfa * .4})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  dibujar(c) {
    const t = this.reloj, s = calma(), llena = this.listo > 0;
    if (lista(MAR)) c.drawImage(MAR, 0, 0, 300, 400);
    else { c.fillStyle = '#3A3A94'; c.fillRect(0, 0, 300, 400); }
    const y = 296 + Math.sin(t * .45) * 2 * s;
    if (this.luz > .02) this.brillo(c, 150, 120, 190, .5 * this.luz);
    this.poner(c, NOCHE, 150, y, 315);
    this.poner(c, LUZ, 150, y, 315, entre(this.luz, 0, 1));
    this.poner(c, llena ? BUHO : BUHO_Z, 146, 180 + Math.sin(t * 1.2) * s - (llena ? Math.abs(Math.sin(this.listo * 5)) * 12 * s : 0), 92);
    if (!llena) for (let i = 0; i < 3; i++) {
      const p = (t / 2.6 * s + i / 3) % 1;
      c.globalAlpha = Math.sin(p * 3.14) * .8; c.fillStyle = '#DFE4FF'; c.textAlign = 'left';
      c.font = `700 ${7 + p * 6}px ${LETRA}`; c.fillText('z', 170 + p * 10, 104 - p * 22);
    }
    c.globalAlpha = 1;
    const by = 330 + Math.sin(t * 1.1) * 1.6 * s;
    c.save(); c.globalAlpha = .28; c.translate(this.x, by + 4); c.scale(1, -.55);
    if (lista(BARCA)) c.drawImage(BARCA, -81, -136, 173, 167);
    c.restore();
    this.brillo(c, this.x + 28, by - 58, 74, .4);
    c.save(); c.translate(this.x, by); c.rotate(Math.sin(t * .8) * .014 * s + this.v * .0004);
    const b = llena || t % 4.6 < .15 ? BARCA_F : BARCA;
    if (lista(b)) c.drawImage(b, -81, -136, 173, 167);
    c.restore();
    for (const q of this.bichos) {
      const x = q.x + (q.va ? 0 : Math.sin(t * 1.1 + q.f) * 7 * s), yy = q.y + (q.va ? 0 : Math.sin(t * 1.5 + q.f * 2) * 5 * s), a = quieto.matches ? 1 : Math.min(1, q.edad * 1.5);
      this.brillo(c, x, yy, 19, a * (.8 + .2 * Math.sin(t * 2.5 + q.f)));
      c.fillStyle = `rgba(255,252,225,${a})`; c.beginPath(); c.arc(x, yy, 2.6, 0, 7); c.fill();
    }
  }
}

maquinas.brotes = new Brotes();
maquinas.tesoros = new Tesoros();
maquinas.faros = new Faros();
new IntersectionObserver(([v], o) => { if (v.isIntersecting) { pedirArte(); o.disconnect(); } }, { rootMargin: '900px' }).observe($('taller'));
