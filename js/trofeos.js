/* Trofeos: uno por mes completado y el platino al juntar los 12. Los textos se cambian acá. */
const TROFEOS = [
  ['bronce', 'Feliz cumpleaños'],
  ['bronce', 'El único mes donde no pasó nada'],
  ['plata', 'Soy cinta negra en karate'],
  ['oro', 'Autista + Autista = Autopista'],
  ['plata', 'Tequeños'],
  ['oro', '¿2 barritas Bon o Bon?'],
  ['plata', 'Yerbera'],
  ['bronce', 'Estos son mis amigos'],
  ['oro', 'Estoy de novia'],
  ['plata', 'Disfraces +1'],
  ['bronce', 'River +2'],
  ['oro', 'Pequeños grandes pasos +3'],
];
const PLATINO = ['platino', 'Te ganaste un regalo de Miffy'];
const METALES = { bronce: ['#cd7f43', '#8a4b22', '#f0b07a'], plata: ['#c3ccd6', '#7d8894', '#f4f8fc'],
  oro: ['#f2bd2c', '#a8740c', '#ffe58a'], platino: ['#9fe3ea', '#4a8fa8', '#eaffff'] };

function copa(metal) {
  const [base, sombra, luz] = METALES[metal];
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    ${r(3,3,18,2,sombra)}${r(2,5,3,2,sombra)}${r(19,5,3,2,sombra)}${r(2,7,2,4,sombra)}${r(20,7,2,4,sombra)}${r(3,11,4,2,sombra)}${r(17,11,4,2,sombra)}
    ${r(5,2,14,2,luz)}${r(6,4,12,8,base)}${r(7,12,10,2,base)}${r(9,14,6,2,sombra)}${r(11,16,2,3,base)}
    ${r(8,19,8,1,base)}${r(6,20,12,3,sombra)}${r(8,5,2,7,luz)}${r(16,4,2,8,sombra)}</svg>`;
}

/* ---------- aviso de trofeo ---------- */
let colaTrofeos = [], abiertoDesde = 0;
function mostrarTrofeo() {
  const i = colaTrofeos.shift();
  const [metal, texto] = i === 12 ? PLATINO : TROFEOS[i];
  abrirVentana('¡Trofeo desbloqueado!',
    `<div class="trofeo ${metal}">${copa(metal)}<p class="trofeo-nombre">${texto}</p>
     <p>Trofeo de ${metal}${i < 12 ? ` · ${MESES[i].nombre}` : ' · ¡Los 12 completos! 🎁'}</p></div>`);
  $('v-cerrar').textContent = '¡Genial!';
  abiertoDesde = Date.now();
  sfx.logro(); corazones(i === 12 ? 80 : 14);
}
function ganarTrofeo(i) {
  if (guardado.trofeos.includes(i)) return;
  guardado.trofeos.push(i); guardar();
  colaTrofeos.push(i);
  if (guardado.trofeos.length === TROFEOS.length) colaTrofeos.push(12);
  if ($('ventana').hidden) mostrarTrofeo();
}
function cerrarVentana() {
  const esTrofeo = !!$('v-cuerpo').querySelector('.trofeo');
  if (esTrofeo && Date.now() - abiertoDesde < 700) return;   // evita cerrarlo sin querer
  sfx.clic(); $('ventana').hidden = true; $('v-cerrar').textContent = 'Cerrar';
  if (colaTrofeos.length) mostrarTrofeo();
}

/* ---------- vitrina ---------- */
function vitrina() {
  const todos = [...TROFEOS, PLATINO];
  const ganado = (i) => i < 12 ? guardado.trofeos.includes(i) : guardado.trofeos.length === 12;
  abrirVentana(`Trofeos (${todos.filter((_, i) => ganado(i)).length}/13)`,
    `<ul class="vitrina">${todos.map(([metal, texto], i) => `<li class="${ganado(i) ? '' : 'falta'}">${copa(metal)}
      <div><b>${ganado(i) ? texto : '???'}</b><small>${i < 12 ? MESES[i].nombre : 'Platino'} · ${metal}</small></div></li>`).join('')}</ul>`);
  $('v-cerrar').textContent = 'Cerrar';
}
$('m-trofeos').onclick = () => { sfx.clic(); vitrina(); };
