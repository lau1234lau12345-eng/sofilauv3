/* Motor del juego: portada, mapa, escenas, sonido y guardado. */
const $ = (id) => document.getElementById(id);
const CARAS = ['sonrisa', 'risa', 'sorpresa', 'sonrojo'];
const NOMBRES = { sofi: 'Sofi', lau: 'Lau' };

/* ---------- guardado ---------- */
const CLAVE = 'lau-y-sofi-2026';
const guardado = { mes: 0, vistas: [], velocidad: 28, musica: true, sonidos: true, trofeos: [],
  look: { pelo: 'rulos', ropaSofi: 'roja', bolso: '1', ropaLau: 'buzo', mochila: '1' } };
try { Object.assign(guardado, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) {} };

/* ---------- sonido (chiptune generado, sin archivos) ---------- */
let audio = null, relojMusica = null, nota = 0;
function tono(frec, dur, vol = 0.04, forma = 'square', en = 0) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + en;
  o.type = forma; o.frequency.value = frec;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
}
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const MELODIA = [72,76,79,76, 74,0,71,74, 69,72,76,72, 71,0,67,0, 65,69,72,69, 67,0,72,76, 74,72,69,71, 72,0,0,0];
const BAJO = [48,43,45,40,41,48,43,48];
function musica() {
  clearInterval(relojMusica); relojMusica = null;
  if (!guardado.musica || !audio) return;
  relojMusica = setInterval(() => {
    const n = MELODIA[nota % MELODIA.length];
    if (n) tono(hz(n), 0.45, 0.022, 'triangle');
    if (nota % 4 === 0) tono(hz(BAJO[(nota / 4) % BAJO.length]), 1.1, 0.03, 'sine');
    nota++;
  }, 300);
}
function activarAudio() {
  if (audio) { if (audio.state === 'suspended') audio.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext;
  if (C) { audio = new C(); musica(); }
}
const sfx = {
  clic: () => guardado.sonidos && tono(660, 0.08),
  letra: (q) => guardado.sonidos && tono(q === 'sofi' ? 520 : q === 'lau' ? 300 : 400, 0.03, 0.015),
  logro: () => guardado.sonidos && [72,76,79,84].forEach((n, i) => tono(hz(n), 0.18, 0.04, 'square', i * 0.09)),
};
document.addEventListener('pointerdown', activarAudio);
document.addEventListener('keydown', activarAudio);

/* ---------- utilidades ---------- */
let relojAviso;
function avisar(t) {
  $('aviso').textContent = t; $('aviso').classList.add('ver');
  clearTimeout(relojAviso); relojAviso = setTimeout(() => $('aviso').classList.remove('ver'), 1800);
}
function corazones(cuantos = 40) {
  for (let i = 0; i < cuantos; i++) {
    const c = document.createElement('i');
    c.textContent = ['❤️', '💗', '💕', '💖'][i % 4];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.fontSize = 16 + Math.random() * 26 + 'px';
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
    c.style.animationDelay = Math.random() * 1.2 + 's';
    $('corazones').appendChild(c);
    setTimeout(() => c.remove(), 6500);
  }
}
function ir(pantalla) {
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.toggle('activa', p.id === pantalla));
}
function abrirVentana(titulo, html) {
  $('v-titulo').textContent = titulo; $('v-cuerpo').innerHTML = html; $('ventana').hidden = false;
}
$('v-cerrar').onclick = () => cerrarVentana();

/* ---------- portada ---------- */
document.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', () => {
  activarAudio(); sfx.clic();
  const m = b.dataset.menu;
  if (m === 'iniciar') abrirVestidor();
  if (m === 'destinos') abrirMapa();
  if (m === 'recuerdos') recuerdos();
  if (m === 'opciones') opciones();
  if (m === 'salir') {
    corazones();
    abrirVentana('¡Hasta la próxima!', '<p>El viaje te espera cuando quieras volver. ❤️</p>');
  }
}));
document.querySelectorAll('[data-secreto]').forEach((b) => b.addEventListener('click', () => {
  sfx.logro(); avisar(b.dataset.secreto); corazones(8);
}));
document.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => { sfx.clic(); ir(b.dataset.ir); }));

function todasLasImagenes() {
  return MESES.flatMap((m) => m.escenas.filter((e) => e.fondo).map((e) => e.fondo));
}
function recuerdos() {
  const html = todasLasImagenes().map((f) => guardado.vistas.includes(f)
    ? `<button data-foto="${f}"><img src="assets/escenarios/${f}.webp" alt="Recuerdo" loading="lazy"></button>`
    : '<button disabled aria-label="Recuerdo bloqueado">🔒</button>').join('');
  abrirVentana(`Recuerdos (${guardado.vistas.length}/${todasLasImagenes().length})`,
    `<p><button class="madera chico" id="ver-trofeos">🏆 Ver trofeos</button></p><div class="galeria">${html}</div>`);
  $('ver-trofeos').onclick = vitrina;
  $('v-cuerpo').querySelectorAll('[data-foto]').forEach((b) => b.onclick = () => {
    $('v-cuerpo').innerHTML = `<img class="foto-grande" src="assets/escenarios/${b.dataset.foto}.webp" alt="Recuerdo">
      <p><button class="madera chico" id="volver">◀ Todos</button></p>`;
    $('volver').onclick = recuerdos;
  });
}
function opciones() {
  const vel = { 50: 'Lento', 28: 'Normal', 10: 'Rápido' };
  abrirVentana('Opciones', `
    <div class="opcion">Texto <button class="madera" id="o-vel">${vel[guardado.velocidad]}</button></div>
    <div class="opcion">Música <button class="madera" id="o-mus">${guardado.musica ? 'Sí' : 'No'}</button></div>
    <div class="opcion">Sonidos <button class="madera" id="o-son">${guardado.sonidos ? 'Sí' : 'No'}</button></div>
    <div class="opcion">Empezar de nuevo <button class="madera" id="o-reset">Borrar avance</button></div>`);
  $('o-vel').onclick = () => { guardado.velocidad = { 50: 28, 28: 10, 10: 50 }[guardado.velocidad]; guardar(); opciones(); };
  $('o-mus').onclick = () => { guardado.musica = !guardado.musica; guardar(); musica(); opciones(); };
  $('o-son').onclick = () => { guardado.sonidos = !guardado.sonidos; guardar(); opciones(); };
  $('o-reset').onclick = () => {
    $('o-reset').textContent = '¿Segura? Tocá otra vez';
    $('o-reset').onclick = () => { guardado.mes = 0; guardado.vistas = []; guardado.trofeos = []; guardar(); opciones(); avisar('Viaje reiniciado'); };
  };
}

/* ---------- vestidor y personajes que caminan ---------- */
const hojaSofi = (pelo) => `assets/caminata/sofi-${pelo}-${guardado.look.ropaSofi}-${guardado.look.bolso}.png`;
const hojaLau = () => `assets/caminata/lau-${guardado.look.ropaLau}-${guardado.look.mochila}.png`;
const imagenes = {};
function imagen(src) {
  if (!imagenes[src]) { imagenes[src] = new Image(); imagenes[src].src = src; }
  return imagenes[src];
}
// filas de la hoja: 0 frente, 1 izquierda, 2 derecha, 3 espalda
function dibujar(lienzo, src, fila, paso) {
  const c = lienzo.getContext('2d'), img = imagen(src);
  if (!img.complete) return;
  c.clearRect(0, 0, 32, 48);
  c.drawImage(img, paso * 32, fila * 48, 32, 48, 0, 0, 32, 48);
}
let caminandoHasta = 0, filaMapa = 0, tic = 0;
setInterval(() => {
  tic++;
  if ($('vestidor').classList.contains('activa')) {
    const fila = [0, 1, 3, 2][Math.floor(tic / 12) % 4];
    dibujar($('ver-sofi'), hojaSofi(guardado.look.pelo), fila, tic % 4);
    dibujar($('ver-lau'), hojaLau(), fila, tic % 4);
  }
  if ($('mapa').classList.contains('activa') && $('van')) {
    const anda = Date.now() < caminandoHasta, fila = anda ? filaMapa : 0, paso = anda ? tic % 4 : 0;
    const [s, l] = $('van').querySelectorAll('canvas');
    dibujar(s, hojaSofi(MESES[elegido].pelo), fila, paso);
    dibujar(l, hojaLau(), fila, paso);
  }
}, 150);
function abrirVestidor() {
  ir('vestidor');
  document.querySelectorAll('.grupo button').forEach((b) =>
    b.setAttribute('aria-pressed', guardado.look[b.parentElement.dataset.clave] === b.dataset.valor));
}
document.querySelectorAll('.grupo button').forEach((b) => b.addEventListener('click', () => {
  guardado.look[b.parentElement.dataset.clave] = b.dataset.valor; guardar(); sfx.clic(); abrirVestidor();
}));
$('btn-aventura').onclick = () => { sfx.logro(); abrirMundo(); };
$('btn-ropa').onclick = () => { sfx.clic(); abrirVestidor(); };

/* ---------- mapa ---------- */
// Posiciones (%) de los 12 meses, en zigzag. En vertical se usan 3 columnas.
const RUTA_H = [[9,78],[23,68],[37,80],[52,70],[67,81],[87,70],[85,37],[70,26],[55,40],[40,27],[25,39],[11,23]];
const RUTA_V = [[18,90],[50,87],[82,82],[82,67],[50,64],[18,60],[18,44],[50,41],[82,36],[82,19],[50,16],[18,12]];
let elegido = 0, viajando = false, relojVan = null;
const desbloqueado = () => Math.min(guardado.mes, MESES.length - 1);

function abrirMapa(desde) {
  viajando = false;
  ir('mapa');
  const ruta = $('ruta'), pos = matchMedia('(orientation: portrait)').matches ? RUTA_V : RUTA_H;
  const puntos = pos.map((p) => p.join(',')).join(' ');
  ruta.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <polyline points="${puntos}" fill="none" stroke="#4a1c16" stroke-width="26" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <polyline points="${puntos}" fill="none" stroke="#c9a27a" stroke-width="19" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <polyline points="${puntos}" fill="none" stroke="#fff1d6" stroke-width="2" stroke-dasharray="8 8" vector-effect="non-scaling-stroke"/></svg>`;
  MESES.forEach((m, i) => {
    const b = document.createElement('button');
    b.className = 'parada' + (i < guardado.mes ? ' hecha' : '') + (i > desbloqueado() ? ' bloqueada' : '');
    b.style.left = pos[i][0] + '%'; b.style.top = pos[i][1] + '%';
    b.innerHTML = `<b>${i > desbloqueado() ? '🔒' : m.icono}</b><span>${m.nombre}</span>`;
    b.onclick = () => {
      if (i > desbloqueado()) return avisar('Todavía no llegaste hasta ahí 👀');
      sfx.clic();
      if (i === elegido) viajar(); else elegir(i);
    };
    ruta.appendChild(b);
  });
  const van = document.createElement('div');
  van.id = 'van';
  van.innerHTML = '<canvas width="32" height="48"></canvas><canvas width="32" height="48"></canvas>';
  ruta.appendChild(van);
  const inicio = desde ?? desbloqueado();
  van.style.left = pos[inicio][0] + '%'; van.style.top = pos[inicio][1] + '%';
  elegir(inicio);
  // al terminar un mes, la camioneta arranca sola hacia el siguiente
  if (desde !== undefined && desde !== desbloqueado()) {
    const destino = desbloqueado();
    viajando = true; clearTimeout(relojVan);
    relojVan = setTimeout(() => { viajando = false; elegir(destino); }, 600);
  }
}
function elegir(i) {
  if (viajando) return;
  elegido = i;
  const paradas = $('ruta').querySelectorAll('.parada');
  paradas.forEach((p, k) => p.classList.toggle('elegida', k === i));
  const van = $('van');
  const dx = parseFloat(paradas[i].style.left) - parseFloat(van.style.left || paradas[i].style.left);
  const dy = parseFloat(paradas[i].style.top) - parseFloat(van.style.top || paradas[i].style.top);
  if (dx || dy) {
    filaMapa = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
    caminandoHasta = Date.now() + 1100;
  }
  van.style.left = paradas[i].style.left; van.style.top = paradas[i].style.top;
  $('info-mes').textContent = `${MESES[i].nombre} — ${MESES[i].titulo}`;
}
function viajar() {
  if (viajando) return;
  viajando = true; sfx.logro();
  setTimeout(() => { if ($('mapa').classList.contains('activa')) jugarMes(elegido); }, 450);
}
$('btn-viajar').onclick = viajar;

/* ---------- motor de escenas ---------- */
let mesActual = 0, iEscena = 0, iPaso = 0, escena = null;
let estado = 'escenario';          // escenario | texto | accion | pausa | fin
let escribiendo = null, textoCompleto = '', toques = 0, relojPausa = null, relojDesierto = null;

function limpiar() {
  clearInterval(escribiendo); escribiendo = null;
  clearTimeout(relojPausa); clearInterval(relojDesierto);
  ['caja', 'cartel', 'btn-accion', 'btn-seguir'].forEach((id) => $(id).hidden = true);
}
function jugarMes(i) { mesActual = i; iEscena = 0; ir('juego'); cargarEscena(); }

// Primero se muestra el escenario solo; después entran los sprites con los diálogos.
function cargarEscena() {
  limpiar();
  const mes = MESES[mesActual];
  escena = mes.escenas[iEscena]; iPaso = -1; estado = 'escenario';
  $('escena').classList.remove('hablando');
  $('lluvia').hidden = !escena.lluvia;
  $('desierto').hidden = !escena.desierto;
  $('fondo').hidden = !!escena.desierto;
  $('lugar').textContent = [iEscena === 0 ? `${mes.nombre}: ${mes.titulo}` : '', escena.lugar].filter(Boolean).join(' · ');
  if (escena.final) $('lugar').textContent = '';
  if (escena.fondo) {
    const img = $('fondo');
    img.src = `assets/escenarios/${escena.fondo}.webp`;
    img.alt = escena.lugar;
    img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    if (!guardado.vistas.includes(escena.fondo)) { guardado.vistas.push(escena.fondo); guardar(); }
  }
  for (const q of ['sofi', 'lau']) { cara(q, 'sonrisa'); $('sp-' + q).classList.remove('visible', 'activo', 'callado'); }
  // precarga de la siguiente imagen
  const sig = mes.escenas[iEscena + 1] || MESES[mesActual + 1]?.escenas[0];
  if (sig?.fondo) new Image().src = `assets/escenarios/${sig.fondo}.webp`;
  if (escena.desierto) return desierto();
  if (escena.final) { corazones(60); sfx.logro(); }
  $('btn-seguir').textContent = escena.final ? (CARTA_FINAL ? 'Leer la carta 💌' : 'Volver a la portada ❤️') : 'Continuar ▶';
  $('btn-seguir').hidden = false;
}

function cara(quien, nombre) {
  const base = quien === 'lau' ? 'lau' : `sofi-${MESES[mesActual].pelo}`;
  $('sp-' + quien).src = `assets/sprites/${base}-${nombre}.png`;
}
function enfocar(quien) {
  for (const q of ['sofi', 'lau']) {
    $('sp-' + q).classList.toggle('activo', quien === q);
    $('sp-' + q).classList.toggle('callado', !!quien && quien !== 'ambos' && quien !== q);
  }
}
function escribir(texto, voz) {
  clearInterval(escribiendo);
  textoCompleto = texto; if (!escena.desierto) estado = 'texto';
  const letras = Array.from(texto); let n = 0;
  $('texto').textContent = ''; $('caja').classList.remove('listo'); $('caja').hidden = false;
  escribiendo = setInterval(() => {
    $('texto').textContent += letras[n++];
    if (n % 3 === 0) sfx.letra(voz);
    if (n >= letras.length) completar();
  }, guardado.velocidad);
}
function completar() {
  clearInterval(escribiendo); escribiendo = null;
  $('texto').textContent = textoCompleto; $('caja').classList.add('listo');
}

function siguiente() {
  clearTimeout(relojPausa);
  const paso = escena.pasos[++iPaso];
  if (!paso) return terminarEscena();
  $('cartel').hidden = true; $('btn-accion').hidden = true;
  $('escena').classList.add('hablando');
  ['sofi', 'lau'].forEach((q) => $('sp-' + q).classList.add('visible'));
  const caja = $('caja');
  caja.className = '';

  if (paso.tipo === 'dice') {
    cara(paso.quien, paso.cara); enfocar(paso.quien);
    caja.className = `de-${paso.quien} ${paso.modo || ''}`;
    $('nombre').textContent = NOMBRES[paso.quien] + (paso.modo === 'piensa' ? ' (pensando)' : paso.modo === 'dm' ? ' (mensaje)' : '');
    if (/[A-ZÁÉÍÓÚ]{6}|¡SÍ|¿¡/.test(paso.texto)) temblar();
    escribir(paso.modo === 'piensa' ? `(${paso.texto})` : paso.texto, paso.quien);
  } else if (paso.tipo === 'ambos') {
    cara('sofi', 'risa'); cara('lau', 'risa'); enfocar('ambos');
    $('nombre').textContent = 'Sofi y Lau'; escribir(paso.texto);
  } else if (paso.tipo === 'narra') {
    if (paso.caraSofi) cara('sofi', paso.caraSofi);
    if (paso.caraLau) cara('lau', paso.caraLau);
    enfocar(null); caja.className = 'narra'; $('nombre').textContent = ''; escribir(paso.texto);
  } else if (paso.tipo === 'cartel') {
    enfocar(null); caja.hidden = true; estado = 'texto';
    ['sofi', 'lau'].forEach((q) => $('sp-' + q).classList.remove('visible'));
    $('cartel').textContent = paso.texto; $('cartel').hidden = false;
  } else if (paso.tipo === 'accion') {
    estado = 'accion'; toques = 0; caja.hidden = true; enfocar(null);
    etiquetaAccion(paso); $('btn-accion').hidden = false;
  } else if (paso.tipo === 'pausa') {
    estado = 'pausa'; caja.hidden = true; cara(paso.quien, paso.cara); enfocar(paso.quien);
    relojPausa = setTimeout(siguiente, 800);
  } else if (paso.tipo === 'corazones') {
    corazones(70); sfx.logro(); siguiente();
  }
}
function temblar() {
  const e = $('escena');
  e.classList.remove('temblor'); void e.offsetWidth; e.classList.add('temblor');
}
function etiquetaAccion(p) {
  $('btn-accion').textContent = p.veces > 1 ? `${p.boton} (${toques}/${p.veces})` : p.boton;
}
$('btn-accion').onclick = (ev) => {
  ev.stopPropagation();
  if (estado !== 'accion') return;
  const p = escena.pasos[iPaso];
  toques++; sfx.logro(); corazones(6);
  if (toques < p.veces) { etiquetaAccion(p); temblar(); } else siguiente();
};

function terminarEscena() {
  const mes = MESES[mesActual];
  if (iEscena < mes.escenas.length - 1) { iEscena++; return cargarEscena(); }
  // fin del mes: se abre el camino al siguiente
  const nuevo = guardado.mes <= mesActual;
  guardado.mes = Math.max(guardado.mes, mesActual + 1); guardar();
  limpiar(); estado = 'fin';
  if (mesActual < MESES.length - 1) {
    abrirMundo(mesActual);
    avisar(nuevo ? `¡Se abrió el camino a ${MESES[mesActual + 1].nombre}!` : `¡${mes.nombre} completado! ${mes.icono}`);
  } else {
    ir('portada'); corazones(60);
  }
  ganarTrofeo(mesActual);
}

// Tocar la pantalla: completa el texto o avanza.
function avanzar() {
  if (!$('ventana').hidden) return;
  if (estado === 'escenario') {
    if (escena.final) {
      if (CARTA_FINAL) {
        abrirVentana('Para Sofi 💌', '<p class="carta"></p>');
        $('v-cuerpo').firstChild.textContent = CARTA_FINAL;
        $('v-cerrar').addEventListener('click', terminarEscena, { once: true });
        return;
      }
      return terminarEscena();
    }
    sfx.clic(); $('btn-seguir').hidden = true;
    if (escena.pasos.length) siguiente(); else terminarEscena();
  } else if (estado === 'texto') {
    if (escribiendo) completar(); else { sfx.clic(); siguiente(); }
  }
}
$('escena').addEventListener('click', avanzar);
$('btn-mapa').onclick = () => { sfx.clic(); limpiar(); estado = 'fin'; abrirMundo(mesActual); };

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('ventana').hidden) cerrarVentana(); return; }
  if (!$('ventana').hidden) return;
  if ($('juego').classList.contains('activa')) {
    if (![' ', 'Enter', 'ArrowRight'].includes(e.key) || e.repeat) return;
    e.preventDefault();
    if (estado === 'accion') $('btn-accion').click(); else avanzar();
  } else if ($('mapa').classList.contains('activa')) {
    if (e.key === 'ArrowRight') { e.preventDefault(); elegir(Math.min(elegido + 1, desbloqueado())); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); elegir(Math.max(elegido - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); viajar(); }
  }
});

/* ---------- febrero: la bola del desierto ---------- */
function desierto() {
  const c = $('desierto').getContext('2d');
  let x = -20, t = 0;
  const bola = Array.from({ length: 70 }, () => [Math.random() * 6.28, Math.random() * 6.28]);
  relojDesierto = setInterval(() => {
    c.fillStyle = '#f2b36b'; c.fillRect(0, 0, 320, 180);
    c.fillStyle = '#ffe3a0'; c.fillRect(238, 24, 28, 28);
    c.fillStyle = '#b9645a'; c.fillRect(0, 88, 70, 30); c.fillRect(14, 72, 36, 20); c.fillRect(230, 92, 90, 26);
    c.fillStyle = '#d99a55'; c.fillRect(0, 116, 320, 64);
    c.fillStyle = '#c4833f'; for (let i = 0; i < 40; i++) c.fillRect((i * 53) % 320, 120 + (i * 29) % 58, 4, 2);
    c.fillStyle = '#4f7a3a'; c.fillRect(48, 82, 8, 46); c.fillRect(36, 94, 8, 18); c.fillRect(36, 106, 16, 6); c.fillRect(60, 88, 8, 16); c.fillRect(52, 100, 16, 6);
    x += 2.4; t += 0.16;
    const y = 136 - Math.abs(Math.sin(t * 0.8)) * 22;
    c.strokeStyle = '#6b4423'; c.lineWidth = 1.5; c.beginPath();
    bola.forEach(([a, b]) => {
      c.moveTo(x + Math.cos(a + t) * 14, y + Math.sin(a + t) * 14);
      c.lineTo(x + Math.cos(a + b + t) * 14, y + Math.sin(a + b + t) * 14);
    });
    c.stroke();
    if (x > 340) {
      clearInterval(relojDesierto);
      estado = 'escenario';
      $('btn-seguir').hidden = false;
    }
  }, 30);
  $('btn-seguir').textContent = 'Continuar ▶';
  estado = 'pausa';
  // el botón aparece cuando la bola termina de cruzar
  relojPausa = setTimeout(() => {
    $('caja').className = 'narra'; $('nombre').textContent = '';
    escribir('[Rueda de vaquero pasando con viento… no pasó nada en todo el mes.]');
  }, 1500);
}
