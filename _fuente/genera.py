#!/usr/bin/env python3
"""Genera todas las páginas del sitio en español e inglés.

Los textos viven aquí, siempre juntos: t('español', 'inglés').
Para cambiar el sitio: edita este archivo y ejecuta  python3 _fuente/genera.py
No edites los .html a mano, porque se vuelven a escribir.
"""
import os, sys
from html import escape

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMINIO = 'https://enzymaticgames.com/'
CORREO = 'enzymaticgames@gmail.com'
PLAY = 'https://play.google.com/store/apps/'

# --plano CARPETA: todas las páginas juntas, para verlas sin servidor de carpetas.
PLANO = sys.argv[sys.argv.index('--plano') + 1] if '--plano' in sys.argv else None
SALIDA = PLANO or RAIZ

RUTAS = {
    'inicio': ('', 'en/'),
    'juegos': ('juegos/', 'en/games/'),
    'wcm': ('juegos/world-cup-merge/', 'en/games/world-cup-merge/'),
    'bang': ('juegos/bang-bang-shooter/', 'en/games/bang-bang-shooter/'),
    'brotecitos': ('juegos/brotecitos/', 'en/games/brotecitos/'),
    'mila': ('juegos/mila-y-churro/', 'en/games/mila-and-churro/'),
    'farolitos': ('juegos/farolitos/', 'en/games/farolitos/'),
    'estudio': ('estudio/', 'en/studio/'),
    'contacto': ('contacto/', 'en/contact/'),
    'privacidad': ('privacidad.html', 'en/privacy.html'),
}

L = 0            # 0 español, 1 inglés
AQUI = 'inicio'  # página que se está escribiendo


def t(es, en):
    return en if L else es


def archivo(pag, lengua):
    if PLANO:
        return ('' if lengua == 0 else 'en-') + ('index' if pag == 'inicio' else pag) + '.html'
    r = RUTAS[pag][lengua]
    return r if r.endswith('.html') else r + 'index.html'


def raiz():
    return '' if PLANO else '../' * RUTAS[AQUI][L].count('/')


def ir(pag, lengua=None):
    lengua = L if lengua is None else lengua
    if PLANO:
        return archivo(pag, lengua)
    return raiz() + RUTAS[pag][lengua] or './'


def img(nombre):
    return raiz() + 'assets/' + nombre


def play(app):
    return f'{PLAY}details?id={app}' + t('', '&amp;hl=en')


# ---------- Los juegos ----------
JUEGOS = {
    'wcm': dict(nombre='World Cup Merge', app='com.encymaticgames.worldcupmerge', clase='maquina-wcm', listo=True,
                marquesina=('marquesina-wcm', 'juegos/marquesina-wcm.webp', 700, 344)),
    'bang': dict(nombre='Bang Bang Shooter', app='com.bang.bangshooter', clase='maquina-bang', listo=True,
                 marquesina=('marquesina-bang', 'juegos/logo-bang-bang.webp', 424, 140)),
    'brotecitos': dict(nombre='Brotecitos', clase='maquina-brotes', listo=False),
    'mila': dict(nombre='Mila & Churro', clase='maquina-tesoros', listo=False),
    'farolitos': dict(nombre='Farolitos', clase='maquina-faros', listo=False),
}


def lema(j):
    return {
        'wcm': t('Junta balones iguales y no dejes que se salgan de la portería.', 'Merge matching balls and keep them inside the goal.'),
        'bang': t('Salta, vuela, maneja y dispara para terminar cada nivel.', 'Jump, fly, drive and shoot your way through every level.'),
        'brotecitos': t('Un jardín para relajarte. Junta plantas iguales, hazlas florecer y regálalas a tus amigos.', 'A garden to unwind in. Merge matching plants, help them bloom and give them to your friends.'),
        'mila': t('Sigue el olfato de Churro por toda la isla y desentierra tesoros perdidos con historia.', 'Follow Churro’s nose across the island and dig up lost treasures with a story to tell.'),
        'farolitos': t('Pasea en barca de noche, junta luciérnagas y enciende las islas dormidas.', 'Sail through the night, gather fireflies and light up the sleeping islands.'),
    }[j]


def estado(j):
    return t('Ya en Google Play', 'On Google Play') if JUEGOS[j]['listo'] else t('En desarrollo', 'In development')


def marquesina(j, oculta=False):
    d = JUEGOS[j]
    if 'marquesina' in d:
        c, src, w, h = d['marquesina']
        return f'<div class="marquesina {c}"><img src="{img(src)}" alt="{"" if oculta else escape(d["nombre"])}" width="{w}" height="{h}"></div>'
    return f'<div class="marquesina" aria-hidden="true"><span>{escape(d["nombre"])}</span></div>'


def maquina_jugable(j):
    """La máquina con el minijuego que se juega en la página."""
    d = JUEGOS[j]
    ident, tam, clase = ('merge', (900, 1198), 'maquina-alta') if j == 'wcm' else ('bang', (930, 588), 'maquina-ancha')
    teclas = t('Versión mini de World Cup Merge. Con teclado: flechas para apuntar y espacio para soltar el balón.', 'Mini version of World Cup Merge. With a keyboard: arrows to aim and space to drop the ball.') if j == 'wcm' else \
        t('Versión mini de Bang Bang Shooter. Con teclado: flechas para apuntar y espacio para disparar.', 'Mini version of Bang Bang Shooter. With a keyboard: arrows to aim and space to shoot.')
    return f'''<div class="maquina {clase}" id="maquina-{ident}">
        {marquesina(j)}
        <div class="pantalla">
          <canvas id="{ident}" width="{tam[0]}" height="{tam[1]}" tabindex="0" role="img" aria-label="{teclas}"></canvas>
          <div class="fin" hidden>
            <p class="fin-titulo"></p>
            <p class="fin-puntos"></p>
            <button class="boton boton-claro" data-otra>{t('Otra vez', 'Play again')}</button>
            <a class="boton" href="{play(d['app'])}" target="_blank" rel="noopener">{t('Seguir en mi celular', 'Get it on my phone')}</a>
          </div>
        </div>
        <div class="tablero"><i class="palanca"></i><p class="aviso" role="status">{t('Versión mini. El juego completo está en Google Play.', 'Mini version. The full game is on Google Play.')}</p><i class="ranura"></i></div>
        <div class="base"></div>
      </div>'''


def maquina_video(j):
    """La máquina con una partida grabada que se repite."""
    d = JUEGOS[j]
    v = 'juegos/' + j + t('', '-en')
    que = {
        'brotecitos': t('Partida de Brotecitos: se juntan plantas iguales y un zorrito recibe un girasol', 'Brotecitos gameplay: matching plants merge and a little fox receives a sunflower'),
        'mila': t('Partida de Mila y Churro: escarban en la isla, sale una tetera y la limpian', 'Mila and Churro gameplay: they dig on the island, find a teapot and clean it'),
        'farolitos': t('Partida de Farolitos: la barca junta luciérnagas, la isla se enciende y despierta el búho', 'Farolitos gameplay: the boat gathers fireflies, the island lights up and the owl wakes'),
    }[j]
    n = escape(d['nombre'])
    return f'''<div class="maquina maquina-chica {d['clase']}">
            {marquesina(j)}
            <div class="pantalla">
              <video muted loop playsinline preload="none" width="488" height="812" poster="{img(v + '.webp')}" aria-label="{que}">
                <source src="{img(v + '.mp4')}" type="video/mp4">
                <source src="{img(v + '.webm')}" type="video/webm">
              </video>
            </div>
            <div class="tablero"><i class="palanca"></i><p class="aviso">{t('Partida real del juego', 'Real gameplay')}</p><button class="pausa" data-juego="{n}" aria-label="{t('Pausar la partida de ' + n, 'Pause the ' + n + ' video')}">{t('Pausar', 'Pause')}</button></div>
            <div class="base"></div>
          </div>'''


def maquina_mini(j):
    d = JUEGOS[j]
    foto = {'wcm': 'juegos/wcm-2.webp', 'bang': 'juegos/bang-mini.webp', 'mila': 'juegos/mila-2.webp', 'farolitos': 'juegos/farolitos-2.webp'}.get(j, f'juegos/{j}{t("", "-en")}.webp')
    return f'''<li><a class="mini" href="{ir(j)}">
          <div class="maquina maquina-mini {d['clase']}">
            {marquesina(j, True)}
            <div class="pantalla"><img src="{img(foto)}" alt="" width="488" height="560" loading="lazy"></div>
            <div class="tablero"><i class="palanca"></i><i class="ranura"></i></div>
            <div class="base"></div>
          </div>
          <b>{escape(d['nombre'])}</b><span>{estado(j)}</span>
        </a></li>'''


def fila(ids):
    return f'<ul class="fila fila-{len(ids)}">\n        ' + '\n        '.join(maquina_mini(j) for j in ids) + '\n      </ul>'


ALFOMBRA = '<div class="alfombra" aria-hidden="true"></div>'


# ---------- El marco de todas las páginas ----------
def pagina(cuerpo, titulo, desc, pared, robots=''):
    tab = 'juegos' if AQUI in JUEGOS else AQUI
    menu = ''.join(
        f'<a href="{ir(p)}"' + (' aria-current="page"' if p == AQUI else ' class="dentro"' if p == tab else '') + f'>{n}</a>'
        for p, n in [('inicio', t('Inicio', 'Home')), ('juegos', t('Juegos', 'Games')), ('estudio', t('Estudio', 'Studio')), ('contacto', t('Contacto', 'Contact'))])
    url = [DOMINIO + RUTAS[AQUI][i] for i in (0, 1)]
    con_sonido = 'canvas id=' in cuerpo
    viejos = '''<script>
// Enlaces de cuando todo vivía en una sola página.
{ const a = { '#privacidad': 'privacidad.html', '#bang-bang': 'juegos/bang-bang-shooter/', '#taller': 'juegos/#taller', '#proximo': 'juegos/#proximo', '#contacto': 'contacto/' }[location.hash]; if (a) location.replace(a); }
</script>
''' if AQUI == 'inicio' and not L and not PLANO else ''
    return f'''<!DOCTYPE html>
<html lang="{t('es', 'en')}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0D1626">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url[L]}">
<link rel="alternate" hreflang="es" href="{url[0]}">
<link rel="alternate" hreflang="en" href="{url[1]}">
<link rel="alternate" hreflang="x-default" href="{url[0]}">
<link rel="icon" href="{raiz()}favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="{img('apple-touch-icon.png')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Enzymatic Games">
<meta property="og:locale" content="{t('es_MX', 'en_US')}">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url[L]}">
<meta property="og:image" content="{DOMINIO}assets/{t('redes', 'redes-en')}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="{img('fuentes/Baloo2.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{raiz()}styles.css">
{viejos}</head>
<body style="--pared: {pared}">
<a class="saltar" href="#contenido">{t('Ir al contenido', 'Skip to content')}</a>

<header class="barra">
  <div class="ancho">
    <a href="{ir('inicio')}" class="logo"><img src="{img('logo-horizontal.webp')}" alt="Enzymatic Games{t(', inicio', ', home')}" width="520" height="126"></a>
    <nav class="pestanas" aria-label="{t('Páginas', 'Pages')}">{menu}</nav>
    <div class="ajustes">
      {f'<button id="sonido" aria-pressed="true">{t("Sonido: sí", "Sound: on")}</button>' if con_sonido else ''}
      <nav class="idiomas" aria-label="{t('Idioma', 'Language')}"><a href="{ir(AQUI, 0)}" lang="es" hreflang="es" aria-label="Español"{'' if L else ' aria-current="true"'}>ES</a><a href="{ir(AQUI, 1)}" lang="en" hreflang="en" aria-label="English"{' aria-current="true"' if L else ''}>EN</a></nav>
    </div>
  </div>
</header>

<main id="contenido" tabindex="-1">
{cuerpo.strip()}
</main>

<footer class="pie">
  <div class="ancho">
    <img src="{img('logo-horizontal.webp')}" alt="Enzymatic Games" width="520" height="126" loading="lazy">
    <a href="{ir('privacidad')}">{t('Política de privacidad', 'Privacy policy')}</a>
    <p>© 2026 Enzymatic Games</p>
  </div>
</footer>

<script src="{raiz()}script.js"></script>
</body>
</html>
'''


# ---------- Páginas ----------
EVOLUCION = [('rojo', 20), ('naranja', 25), ('rosa', 31), ('azul', 38), ('amarillo', 46), ('lima', 54), ('verde', 63), ('turquesa', 74)]


def sala_wcm(titulo, entrada):
    balones = ''.join(f'<li><img src="{img(f"juegos/balon-{c}.webp")}" alt="" width="256" height="256" style="width:{w}px"></li>' for c, w in EVOLUCION)
    return f'''
  <section class="sala sala-amarilla">
    <div class="ancho sala-rejilla">
      <div class="cartel">
        <h1>{titulo}</h1>
        <p class="entrada">{entrada}</p>
        <div class="monedero">
          <button class="moneda" data-maquina="merge" aria-label="{t('Meter la moneda y jugar World Cup Merge', 'Insert the coin and play World Cup Merge')}"><img src="{img('logo-moneda.webp')}" alt="" width="1000" height="1000" fetchpriority="high"></button>
          <p class="monedero-texto"><b>{t('Toca la moneda', 'Tap the coin')}</b><a href="{play(JUEGOS['wcm']['app'])}" target="_blank" rel="noopener">{t('O descarga el juego gratis', 'Or download the game for free')}</a></p>
        </div>
        <ol class="evolucion" aria-label="{t('Los balones crecen de rojo a turquesa cada vez que juntas dos iguales', 'Balls grow from red to teal every time you merge two alike')}">{balones}</ol>
      </div>

      {maquina_jugable('wcm')}
    </div>
    {ALFOMBRA}
  </section>'''


def inicio():
    return pagina(sala_wcm(
        t('Mete la moneda y juega.', 'Insert coin and play.'),
        t('Junta dos balones iguales, hazlos crecer y no dejes que se salgan de la portería. Prueba World Cup Merge aquí, sin instalar nada.',
          'Merge two matching balls, watch them grow and keep them inside the goal. Try World Cup Merge right here, nothing to install.')) + f'''

  <section class="sala sala-turquesa">
    <div class="ancho vestibulo">
      <h2>{t('Elige tu máquina.', 'Pick your machine.')}</h2>
      <p class="entrada">{t('Dos juegos ya están en Google Play. A los otros tres todavía los estamos haciendo.', 'Two games are already on Google Play. We’re still making the other three.')}</p>
      {fila(list(JUEGOS))}
    </div>
    {ALFOMBRA}
  </section>

  <section class="cierre">
    <div class="ancho cierre-rejilla">
      <div>
        <h2>{t('Pequeñas reacciones. Grandes juegos.', 'Small reactions. Big games.')}</h2>
        <p class="entrada">{t('Somos un estudio independiente. Diseñamos, programamos, dibujamos y ponemos el sonido.', 'We’re an independent studio. We design, code, draw and make the sound.')}</p>
        <div class="acciones">
          <a class="boton boton-linea" href="{ir('estudio')}">{t('Conoce el estudio', 'Meet the studio')}</a>
          <a class="boton boton-linea" href="{ir('contacto')}">{t('Escríbenos', 'Write to us')}</a>
        </div>
      </div>
      {mascota()}
    </div>
  </section>''',
        'Enzymatic Games',
        t('Estudio independiente de videojuegos para Android. Prueba World Cup Merge aquí mismo, sin instalar nada, y mira los juegos que vienen.',
          'Independent Android game studio. Try World Cup Merge right here, nothing to install, and see the games on the way.'), '#FFD84D')


def mascota():
    return f'<img src="{img("mascota-feliz.webp")}" alt="{t("La mascota de Enzymatic Games: una enzima turquesa con gorra verde", "The Enzymatic Games mascot: a teal enzyme with a green cap")}" width="560" height="602" loading="lazy">'


def juegos():
    def listo(j):
        d = JUEGOS[j]
        foto, w, h = ('wcm-2', 540, 890) if j == 'wcm' else ('bang-4', 960, 540)
        return f'''<article class="estreno estreno-{j}">
          <a class="maquina {d['clase']}" href="{ir(j)}" tabindex="-1" aria-hidden="true">
            {marquesina(j, True)}
            <div class="pantalla"><img src="{img(f'juegos/{foto}.webp')}" alt="" width="{w}" height="{h}"></div>
            <div class="tablero"><i class="palanca"></i><p class="aviso">{t('Juega aquí mismo', 'Play it right here')}</p><i class="ranura"></i></div>
            <div class="base"></div>
          </a>
          <div class="ficha">
            <p class="etiqueta">{estado(j)}</p>
            <h2>{d['nombre']}</h2>
            <p>{lema(j)}</p>
            <div class="acciones"><a class="boton" href="{ir(j)}">{t('Ver y jugar', 'See and play')}</a><a class="boton boton-linea" href="{play(d['app'])}" target="_blank" rel="noopener">{t('Descargar', 'Download')}</a></div>
          </div>
        </article>'''

    def taller(j):
        d = JUEGOS[j]
        n = escape(d['nombre'])
        return f'''<article class="proyecto">
          <div class="ficha">
            <p class="etiqueta">{estado(j)}</p>
            <h3><a href="{ir(j)}">{n}</a></h3>
            <p>{lema(j)}</p>
          </div>
          {maquina_video(j)}
        </article>'''
    return pagina(f'''
  <section class="sala sala-turquesa">
    <div class="ancho estrenos">
      <h1>{t('Nuestros juegos', 'Our games')}</h1>
      {listo('wcm')}
      {listo('bang')}
    </div>
    {ALFOMBRA}
  </section>

  <section id="taller" class="sala sala-naranja">
    <div class="ancho taller">
      <h2>{t('Estos tres siguen en el taller.', 'These three are still in the workshop.')}</h2>
      <p class="entrada">{t('Todavía los estamos haciendo. Lo que ves en cada pantalla es el juego de verdad.', 'We’re still making them. What you see on each screen is the real game.')}</p>
      <div class="proyectos">
        {(chr(10) + '        ').join(taller(j) for j in ('brotecitos', 'mila', 'farolitos'))}
      </div>
    </div>
    {ALFOMBRA}
  </section>

  <section id="proximo" class="oscuro">
    <div class="escena" aria-hidden="true">
      <div class="maquina maquina-alta maquina-tapada">
        <div class="marquesina">?</div><div class="pantalla"><b>?</b></div><div class="tablero"></div><div class="base"></div>
      </div>
      <img class="escondida" src="{img('mascota-sorpresa.webp')}" alt="" loading="lazy">
      <img class="burb bu1" src="{img('burbuja-turquesa.webp')}" alt="" loading="lazy">
      <img class="burb bu2" src="{img('burbuja-naranja.webp')}" alt="" loading="lazy">
      <img class="burb bu3" src="{img('burbuja-verde.webp')}" alt="" loading="lazy">
      <img class="burb bu4" src="{img('burbuja-azul.webp')}" alt="" loading="lazy">
      <div class="alfombra"></div>
    </div>
    <div class="sombra" aria-hidden="true"></div>
    <div class="ancho oscuro-texto">
      <h2>{t('¿Y esta máquina?', 'And this machine?')}</h2>
      <p class="entrada" id="linterna-texto" role="status">{t('Guarda el lugar del juego que sigue. Alguien se quedó escondido ahí atrás: búscalo con la linterna.', 'It’s saving a spot for our next game. Someone is hiding back there: find them with the flashlight.')}</p>
      <button class="boton boton-linea" id="luz" aria-pressed="false">{t('Encender la luz', 'Turn on the light')}</button>
    </div>
  </section>''',
        t('Juegos | Enzymatic Games', 'Games | Enzymatic Games'),
        t('Todos los juegos de Enzymatic Games: World Cup Merge, Bang Bang Shooter y los tres que estamos haciendo.', 'Every Enzymatic Games title: World Cup Merge, Bang Bang Shooter and the three we’re making.'), '#35C9AE')


def detalles(titulo, entrada, fotos, clase=''):
    """Capturas con su texto, sobre fondo oscuro."""
    f = '\n        '.join(f'''<figure><img src="{img('juegos/' + src + '.webp')}" alt="{alt}" width="{w}" height="{h}" loading="lazy"><figcaption><b>{b}</b>{p}</figcaption></figure>''' for src, w, h, alt, b, p in fotos)
    return f'''
  <section class="detalles">
    <div class="ancho">
      <h2>{titulo}</h2>
      <p class="entrada">{entrada}</p>
      <div class="capturas {clase}">
        {f}
      </div>
    </div>
  </section>'''


def otros(j):
    return f'''
  <section class="sala sala-mas">
    <div class="ancho vestibulo">
      <h2>{t('Hay más máquinas.', 'There are more machines.')}</h2>
      {fila([k for k in JUEGOS if k != j])}
    </div>
    {ALFOMBRA}
  </section>'''


def wcm():
    return pagina(sala_wcm('World Cup Merge', t('El fútbol en versión rompecabezas. Junta dos balones iguales, hazlos crecer y no dejes que se salgan de la portería.',
                                                'Football turned into a puzzle. Merge two matching balls, watch them grow and keep them inside the goal.')) + detalles(
        t('Así es el juego completo.', 'This is the full game.'),
        t('Aquí pruebas una versión mini. En tu celular hay niveles, rangos y un oso entrenador que te da consejos.', 'What you play here is a mini version. On your phone there are levels, ranks and a coach bear with advice.'),
        [(t('wcm-1', 'wcm-1-en'), 540, 890, t('Pantalla de inicio de World Cup Merge', 'World Cup Merge title screen'), t('Fácil de empezar', 'Easy to start'), t('Apunta, suelta y junta. Lo difícil es que no se llene.', 'Aim, drop and merge. The hard part is keeping space.')),
         ('wcm-2', 540, 890, t('Partida con la portería llena de balones', 'A match with the goal full of balls'), t('Planea cada tiro', 'Plan every shot'), t('Los balones ruedan y se empujan. Una buena caída puede provocar varias uniones.', 'Balls roll and push each other. One good drop can set off several merges.')),
         ('wcm-3', 540, 890, t('Un balón turquesa enorme dentro de la portería', 'A huge teal ball inside the goal'), t('Haz combos', 'Chain combos'), t('Si juntas varios seguidos, ganas más puntos.', 'Merge several in a row to score more.')),
         (t('wcm-4', 'wcm-4-en'), 540, 890, t('Tabla de rangos con trofeos', 'Ranking table with trophies'), t('Sube de rango', 'Climb the ranks'), t('Empiezas en Bronce. La meta es llegar a Maestro.', 'You start in Bronze. The goal is to reach Master.'))], 'capturas-4') + otros('wcm'),
        'World Cup Merge | Enzymatic Games', t('Junta balones iguales y no dejes que se salgan de la portería. Juega la versión mini aquí o descarga World Cup Merge gratis en Google Play.', 'Merge matching balls and keep them inside the goal. Play the mini version here or download World Cup Merge for free on Google Play.'), '#FFD84D')


def bang():
    return pagina(f'''
  <section class="sala sala-turquesa">
    <div class="ancho sala-rejilla invertida">
      <div class="cartel">
        <h1>Bang Bang Shooter</h1>
        <p class="entrada">{t('Ahí vienen. ¡Apunta! Toca a los monstruos antes de que lleguen a ti.', 'Here they come. Take aim! Tap the monsters before they reach you.')}</p>
        <div class="acciones">
          <button class="boton con-moneda" data-maquina="bang"><img src="{img('logo-moneda.webp')}" alt="" width="1000" height="1000">{t('Jugar aquí', 'Play here')}</button>
          <a class="boton boton-linea" href="{play(JUEGOS['bang']['app'])}" target="_blank" rel="noopener">{t('Descargar en Google Play', 'Get it on Google Play')}</a>
        </div>
      </div>

      {maquina_jugable('bang')}
    </div>
    {ALFOMBRA}
  </section>''' + detalles(
        t('Así es el juego completo.', 'This is the full game.'),
        t('Es un juego de plataformas: corre, salta los huecos y termina cada nivel.', 'It’s a platformer: run, jump the gaps and finish every level.'),
        [('bang-1', 960, 540, t('El héroe frente a tres monstruos y un puente', 'The hero facing three monsters and a bridge'), t('Dispara y junta monedas', 'Shoot and grab coins'), t('Cada nivel tiene sus monstruos y sus trampas.', 'Every level has its own monsters and traps.')),
         ('bang-3', 960, 540, t('El héroe vuela sobre el agua', 'The hero flying over the water'), t('Vuela', 'Fly'), t('Con la mochila propulsora cruzas el agua.', 'Cross the water with the jetpack.')),
         ('bang-4', 960, 540, t('El héroe maneja un auto rojo y persigue monstruos', 'The hero driving a red car after monsters'), t('Maneja', 'Drive'), t('Hay varios vehículos para avanzar más rápido.', 'There are several vehicles to move faster.'))]) + otros('bang'),
        'Bang Bang Shooter | Enzymatic Games', t('Juego de plataformas para Android. Salta, vuela, maneja y dispara. Prueba una versión mini aquí mismo.', 'Android platformer. Jump, fly, drive and shoot. Try a mini version right here.'), '#35C9AE')


def en_taller(j, sala, pared, desc, titulo, entrada, fotos):
    n = escape(JUEGOS[j]['nombre'])
    return pagina(f'''
  <section class="sala {sala}">
    <div class="ancho sala-rejilla">
      <div class="cartel">
        <p class="etiqueta">{estado(j)}</p>
        <h1>{n}</h1>
        <p class="entrada">{lema(j)}</p>
        <p class="entrada">{t('Todavía no tiene fecha de salida.', 'There’s no release date yet.')}</p>
        <div class="acciones"><a class="boton" href="{ir('juegos')}">{t('Ver todos los juegos', 'See all games')}</a></div>
      </div>

      {maquina_video(j)}
    </div>
    {ALFOMBRA}
  </section>''' + detalles(titulo, entrada, [(f'{j}-{i + 1}{t("", "-en")}', 488, 812, *f) for i, f in enumerate(fotos)]) + otros(j),
        f'{n} | Enzymatic Games', desc, pared)


CAMBIA = ('Son capturas reales. Como seguimos trabajando en él, algo puede cambiar.', 'These are real screenshots. We’re still working on it, so things may change.')


def brotecitos():
    return en_taller('brotecitos', 'sala-rosa', '#FF9DBA', lema('brotecitos'), t('Un jardín con visitas.', 'A garden with visitors.'), t(*CAMBIA), [
        (t('Tablero con plantas de varios niveles', 'Board with plants of several levels'), t('Junta plantas iguales', 'Merge matching plants'), t('De una semillita sale un brotecito. Sigue juntando y llegas al Árbol de luna.', 'A seed becomes a sprout. Keep merging and you’ll reach the Moon tree.')),
        (t('Un tulipán recién unido en el tablero', 'A tulip that has just been merged'), t('Cada amigo pide algo', 'Every friend wants something'), t('Los animalitos quieren flores. Si se las regalas, te cuentan su historia.', 'The animals want flowers. Give them some and they’ll tell you their story.')),
        (t('El jardín con molino, puente y casita', 'The garden with a windmill, bridge and cottage'), t('Adorna a tu gusto', 'Decorate it your way'), t('Pon un cerezo, un estanque o un molino. Con cada adorno aparece una carta de la abuela Lila.', 'Add a cherry tree, a pond or a windmill. Every decoration brings a letter from Grandma Lila.'))])


def mila():
    return en_taller('mila', 'sala-cielo', '#8FE0E6', lema('mila'), t('Cada tesoro era de alguien.', 'Every treasure belonged to someone.'), t(*CAMBIA), [
        (t('Mila y Churro escarban un hoyo', 'Mila and Churro digging a hole'), t('Sigue a Churro', 'Follow Churro'), t('Cuando huela algo, desliza el dedo para escarbar.', 'When he smells something, swipe to dig.')),
        (t('Mila y Churro con una tetera cubierta de tierra', 'Mila and Churro with a teapot covered in dirt'), t('Límpialo con cuidado', 'Clean it gently'), t('Frota la tierra hasta descubrir qué es.', 'Rub off the dirt to find out what it is.')),
        (t('Carta de La tetera tímida con tres opciones', 'The shy teapot card with three choices'), t('Tú decides qué pasa', 'You decide what happens'), t('Véndelo, guárdalo en tu museo o devuélvelo a quien lo perdió.', 'Sell it, keep it in your museum or return it to whoever lost it.'))])


def farolitos():
    return en_taller('farolitos', 'sala-noche', '#A99DF2', lema('farolitos'), t('La noche se enciende contigo.', 'The night lights up with you.'), t(*CAMBIA), [
        (t('Un zorrito navega en barca bajo la luna', 'A little fox sailing under the moon'), t('Navega sin prisa', 'Sail at your own pace'), t('Toca el agua para llevar la barca. Las luciérnagas se van contigo.', 'Tap the water to steer the boat. Fireflies will join you.')),
        (t('La isla iluminada con su casa y su árbol', 'The island lit up, with its house and tree'), t('Despierta las islas', 'Wake the islands'), t('Da luz a cada cosa dormida: la casa, el árbol, la farola.', 'Give light to everything asleep: the house, the tree, the lamp.')),
        (t('El búho Lino despierta', 'Lino the owl wakes up'), t('Haz amigos', 'Make friends'), t('Al despertar, cada amigo te regala adornos para decorar.', 'When they wake up, each friend gives you decorations.'))])


def estudio():
    pasos = [
        ('burbuja-naranja', t('Diseñamos', 'We design'), t('Buscamos una idea que se entienda con solo tocar la pantalla.', 'We look for an idea you get by just touching the screen.')),
        ('burbuja-verde', t('Programamos', 'We code'), t('La volvemos un juego que responde bien a tus dedos.', 'We turn it into a game that feels good under your fingers.')),
        ('burbuja-azul', t('Dibujamos', 'We draw'), t('Le damos personajes, lugares y color.', 'We give it characters, places and color.')),
        ('burbuja-turquesa', t('Ponemos el sonido', 'We make the sound'), t('Cada unión, salto y moneda suena a algo.', 'Every merge, jump and coin has its own sound.')),
    ]
    lista = '\n        '.join(f'<li><img src="{img(b + ".webp")}" alt="" loading="lazy" width="96" height="96"><h3>{a}</h3><p>{c}</p></li>' for b, a, c in pasos)
    return pagina(f'''
  <section class="cierre">
    <div class="ancho cierre-rejilla">
      <div>
        <h1>{t('Probamos cada juego hasta que no lo podemos soltar.', 'We test every game until we can’t put it down.')}</h1>
        <p class="entrada">{t('Somos Enzymatic Games, un estudio independiente de juegos para celular. Una enzima es chiquita y hace que todo reaccione. Eso buscamos: juegos pequeños que te atrapan.', 'We’re Enzymatic Games, an independent mobile game studio. An enzyme is tiny, and it makes everything react. That’s what we’re after: small games that hook you.')}</p>
      </div>
      {mascota()}
    </div>
  </section>

  <section class="detalles">
    <div class="ancho">
      <h2>{t('Todo se hace aquí.', 'Everything is made here.')}</h2>
      <ul class="pasos">
        {lista}
      </ul>
    </div>
  </section>

  <section class="sala sala-turquesa">
    <div class="ancho vestibulo">
      <h2>{t('Estas son nuestras máquinas.', 'These are our machines.')}</h2>
      {fila(list(JUEGOS))}
    </div>
    {ALFOMBRA}
  </section>''',
        t('Estudio | Enzymatic Games', 'Studio | Enzymatic Games'), t('Enzymatic Games es un estudio independiente de juegos para celular. Diseñamos, programamos, dibujamos y ponemos el sonido.', 'Enzymatic Games is an independent mobile game studio. We design, code, draw and make the sound.'), '#FFD84D')


def contacto():
    from urllib.parse import quote
    temas = [
        (t('Encontré un error', 'I found a bug'), t('Dinos qué juego es, qué celular tienes y qué estabas haciendo.', 'Tell us which game, which phone you have and what you were doing.')),
        (t('Tengo una idea', 'I have an idea'), t('Para un juego nuevo o para mejorar uno que ya juegas.', 'For a new game, or to improve one you already play.')),
        (t('Quiero escribir de ustedes', 'I want to write about you'), t('Cuéntanos en qué medio o canal. Te mandamos imágenes y el logo.', 'Tell us your outlet or channel. We’ll send you images and the logo.')),
    ]
    lista = '\n        '.join(f'<li><a href="mailto:{CORREO}?subject={quote(a)}">{a}</a><p>{b}</p></li>' for a, b in temas)
    return pagina(f'''
  <section class="cierre cierre-naranja">
    <div class="ancho cierre-rejilla">
      <div>
        <h1>{t('Escríbenos.', 'Write to us.')}</h1>
        <p class="correo"><a href="mailto:{CORREO}">{CORREO}</a></p>
        <div class="acciones">
          <button class="boton boton-linea" id="copiar" data-correo="{CORREO}">{t('Copiar correo', 'Copy email')}</button>
          <a class="boton boton-linea" href="{PLAY}dev?id=8690664211180598855{t('', '&amp;hl=en')}" target="_blank" rel="noopener">{t('Estamos en Google Play', 'Find us on Google Play')}</a>
        </div>
      </div>
      {mascota()}
    </div>
  </section>

  <section class="detalles">
    <div class="ancho">
      <h2>{t('¿De qué quieres hablar?', 'What’s it about?')}</h2>
      <ul class="temas">
        {lista}
      </ul>
    </div>
  </section>''',
        t('Contacto | Enzymatic Games', 'Contact | Enzymatic Games'), t('Escríbele a Enzymatic Games: errores, ideas y prensa.', 'Get in touch with Enzymatic Games: bugs, ideas and press.'), '#FB9A2B')


def privacidad():
    with open(os.path.join(RAIZ, '_fuente', t('privacidad', 'privacy') + '.html'), encoding='utf-8') as f:
        cuerpo = f.read()
    return pagina(f'<div class="legal">\n{cuerpo}</div>', t('Política de privacidad | Enzymatic Games', 'Privacy policy | Enzymatic Games'),
                  t('Política de privacidad de todos los juegos y de la página web de Enzymatic Games.', 'Privacy policy for all Enzymatic Games titles and this website.'), '#0D1626')


def error():
    """Página 404. GitHub la sirve desde cualquier dirección, así que sus rutas empiezan en /."""
    return '''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0D1626">
<meta name="robots" content="noindex">
<title>Enzymatic Games</title>
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<main class="legal error">
  <img src="/assets/mascota-sorpresa.webp" alt="" width="220">
  <h1>Esta máquina no existe.</h1>
  <p>La página que buscas cambió de lugar o nunca estuvo aquí.</p>
  <p><a class="boton" href="/">Ir al inicio</a></p>
  <p lang="en">This page doesn’t exist. <a href="/en/">Go to the home page</a></p>
</main>
</body>
</html>
'''


PAGINAS = dict(inicio=inicio, juegos=juegos, wcm=wcm, bang=bang, brotecitos=brotecitos, mila=mila, farolitos=farolitos,
               estudio=estudio, contacto=contacto, privacidad=privacidad)


def escribe(ruta, texto):
    ruta = os.path.join(SALIDA, ruta)
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, 'w', encoding='utf-8', newline='\n') as f:
        f.write(texto)


if __name__ == '__main__':
    for L in (0, 1):
        for AQUI, hacer in PAGINAS.items():
            escribe(archivo(AQUI, L), hacer())
    if not PLANO:
        escribe('404.html', error())
        escribe('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                ''.join(f'  <url><loc>{DOMINIO}{r}</loc></url>\n' for par in RUTAS.values() for r in par) + '</urlset>\n')
    print('Listo:', len(PAGINAS) * 2, 'páginas')
