/* Mundo jugable visto desde arriba: se camina de mes en mes y se van abriendo los caminos.
   Todo está dibujado por código. Cada mes es una "zona" de 320x256. */
const ZW = 320, ZH = 256, MW = ZW * 4, MH = ZH * 3;
// [columna, fila] de cada mes: enero abajo a la izquierda, diciembre arriba a la derecha.
const CASILLAS = [[0,2],[1,2],[2,2],[3,2],[3,1],[2,1],[1,1],[0,1],[0,0],[1,0],[2,0],[3,0]];
const ZONAS = CASILLAS.map(([c, f]) => ({ x: c * ZW, y: f * ZH, cx: c * ZW + 160, base: f * ZH + 146 }));
const PISOS = ['#8ccf6a','#e8bd78','#8a9a92','#a8c878','#d9b98c','#c9a57c','#7fbf62','#93cc5c','#5b4385','#4a3a6b','#cfa27a','#b9d98a'];

// Caminos entre zonas consecutivas
const CAMINOS = ZONAS.slice(0, -1).map((a, i) => {
  const b = ZONAS[i + 1];
  if (a.y === b.y) return { x: Math.min(a.x, b.x) + ZW - 34, y: a.y + 170, w: 68, h: 40, vertical: false };
  const x = a.x === 0 ? a.x + 34 : a.x + ZW - 78;
  return { x, y: b.y + ZH - 34, w: 44, h: 76, vertical: true };
});
const claro = (z) => ({ x: z.x + 22, y: z.y + 34, w: ZW - 44, h: ZH - 58 });

/* ---------- pinceles ---------- */
const lienzoMundo = $('mundo-lienzo');
let g = lienzoMundo.getContext('2d');
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const O = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const T = (t, x, y, tam = 9, c = '#4a1c16') => {
  g.font = `700 ${tam}px 'Pixelify Sans', monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = c; g.fillText(t, x, y);
};
const P = (puntos, c) => { g.fillStyle = c; g.beginPath(); puntos.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
const azar = (n) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };

function cartelito(x, y, texto, tam = 9, fondo = '#fff1d6', color = '#4a1c16') {
  g.font = `700 ${tam}px 'Pixelify Sans', monospace`;
  const w = g.measureText(texto).width + 10;
  R(x - w / 2 - 2, y - tam / 2 - 5, w + 4, tam + 10, '#4a1c16');
  R(x - w / 2, y - tam / 2 - 3, w, tam + 6, fondo);
  T(texto, x, y + 1, tam, color);
}
function numerote(x, y, n) {
  g.font = "700 46px 'Pixelify Sans', monospace"; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = '#4a1c16'; g.strokeText(n, x, y);
  g.fillStyle = '#ffd34d'; g.fillText(n, x, y);
}
function regalo(x, y, w, c, cinta = '#fff1d6') {
  R(x - 1, y - w - 1, w + 2, w + 2, '#4a1c16'); R(x, y - w, w, w, c);
  R(x + w / 2 - 1, y - w, 3, w, cinta); R(x, y - w / 2 - 1, w, 3, cinta);
  O(x + w / 2 - 3, y - w - 2, 3, 2, cinta); O(x + w / 2 + 4, y - w - 2, 3, 2, cinta);
}
function corazon(x, y, s, c) {
  O(x - s / 2, y, s / 1.7, s / 1.7, c); O(x + s / 2, y, s / 1.7, s / 1.7, c);
  P([[x - s * 1.05, y + s * 0.2], [x + s * 1.05, y + s * 0.2], [x, y + s * 1.4]], c);
}
function arbol(x, y, s = 1) {
  O(x, y, 12 * s, 4 * s, '#00000030'); R(x - 3 * s, y - 14 * s, 6 * s, 15 * s, '#6b4226');
  O(x, y - 22 * s, 15 * s, 13 * s, '#2f6b3a'); O(x - 6 * s, y - 18 * s, 10 * s, 9 * s, '#3b7d44');
  O(x + 5 * s, y - 27 * s, 9 * s, 8 * s, '#4f9a50');
}

/* ---------- los 12 lugares. (x, y) es el centro de la base ---------- */
const LUGARES = [
  { nombre: 'Globo de cumpleaños', ancho: 44, dibujar(x, y, t) {
    const v = Math.sin(t / 600) * 3;
    O(x, y, 26, 6, '#00000030');
    regalo(x - 13, y, 26, '#8e5bd0');
    g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x - 8, y - 42, x, y - 52 + v); g.stroke();
    O(x, y - 84 + v, 36, 38, '#4a1c16'); O(x, y - 84 + v, 34, 36, '#ef5f8c'); O(x - 14, y - 100 + v, 7, 10, '#ffb3c6');
    P([[x - 5, y - 46 + v], [x + 5, y - 46 + v], [x, y - 53 + v]], '#ef5f8c');
    T('¡FELIZ', x, y - 91 + v, 13, '#fff'); T('CUMPLE!', x, y - 77 + v, 13, '#fff');
    [['#4a8fd4', -62, -62], ['#ffd34d', 60, -70], ['#57c78a', -52, -28], ['#ff8a4d', 54, -30]].forEach(([c, dx, dy], i) => {
      const w = Math.sin(t / 500 + i * 2) * 3;
      R(x + dx, y + dy + w, 1, 26, '#ffffffaa'); O(x + dx, y + dy + w, 10, 12, c); O(x + dx - 3, y + dy + w - 4, 2, 3, '#ffffffaa');
    });
  } },
  { nombre: 'En la nada', ancho: 24, dibujar(x, y, t) {
    R(x - 6, y - 50, 12, 50, '#4f7a3a'); R(x - 22, y - 34, 9, 18, '#4f7a3a'); R(x - 22, y - 20, 18, 8, '#4f7a3a');
    R(x + 13, y - 44, 9, 16, '#4f7a3a'); R(x + 5, y - 32, 16, 8, '#4f7a3a'); R(x - 3, y - 48, 2, 44, '#6b9a4e');
    const px = x - 130 + (t / 14) % 260, py = y + 16 - Math.abs(Math.sin(t / 220)) * 16;
    g.strokeStyle = '#7a5230'; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = azar(i) * 6.28 + t / 180, b = a + 1.5 + azar(i + 40) * 3;
      g.moveTo(px + Math.cos(a) * 11, py + Math.sin(a) * 11); g.lineTo(px + Math.cos(b) * 11, py + Math.sin(b) * 11);
    }
    g.stroke();
  } },
  { nombre: 'Parada del colectivo', ancho: 130, dibujar(x, y) {
    // colectivo
    R(x - 76, y - 58, 66, 46, '#4a1c16'); R(x - 74, y - 56, 62, 42, '#3f7fc4'); R(x - 74, y - 30, 62, 6, '#fff1d6');
    for (let i = 0; i < 4; i++) R(x - 70 + i * 15, y - 50, 11, 15, '#bfe6f5');
    O(x - 62, y - 11, 8, 8, '#2a1638'); O(x - 24, y - 11, 8, 8, '#2a1638'); T('LÍNEA 19', x - 43, y - 19, 7, '#fff');
    // refugio
    R(x + 2, y - 60, 66, 8, '#5d6b78'); R(x + 5, y - 52, 3, 52, '#3c4650'); R(x + 62, y - 52, 3, 52, '#3c4650');
    R(x + 8, y - 50, 54, 34, '#bfe6f566'); R(x + 14, y - 14, 42, 5, '#8a5a34'); R(x + 17, y - 9, 3, 9, '#5a3a22'); R(x + 50, y - 9, 3, 9, '#5a3a22');
    R(x + 72, y - 56, 2, 56, '#3c4650'); cartelito(x + 73, y - 64, 'PARADA', 7, '#4a8fd4', '#fff');
  } },
  { nombre: 'La universidad', ancho: 150, dibujar(x, y) {
    R(x - 76, y - 70, 152, 70, '#4a1c16'); R(x - 74, y - 68, 148, 68, '#e9d3ad');
    P([[x - 84, y - 68], [x + 84, y - 68], [x, y - 108]], '#4a1c16'); P([[x - 76, y - 70], [x + 76, y - 70], [x, y - 104]], '#b85a46');
    O(x, y - 82, 8, 8, '#fff1d6'); R(x - 1, y - 88, 2, 7, '#4a1c16'); R(x, y - 82, 5, 2, '#4a1c16');
    cartelito(x, y - 58, 'UNIVERSIDAD', 11);
    for (const dx of [-66, -44, -26, 18, 36, 58]) { R(x + dx, y - 46, 8, 46, '#fff7e6'); R(x + dx - 1, y - 48, 10, 4, '#c9ac82'); }
    R(x - 13, y - 36, 26, 36, '#6b4226'); R(x - 1, y - 36, 2, 36, '#4a1c16');
    R(x - 30, y - 3, 60, 3, '#b9a58f');
  } },
  { nombre: 'Puesto de tequeños', ancho: 92, dibujar(x, y) {
    R(x - 44, y - 62, 3, 62, '#6b4226'); R(x + 41, y - 62, 3, 62, '#6b4226');
    for (let i = 0; i < 8; i++) { const c = i % 2 ? '#fff1d6' : '#e2483d'; R(x - 48 + i * 12, y - 74, 12, 16, c); O(x - 42 + i * 12, y - 58, 6, 4, c); }
    cartelito(x, y - 84, 'TEQUEÑOS', 11);
    R(x - 46, y - 28, 92, 28, '#4a1c16'); R(x - 44, y - 26, 88, 26, '#c98a4b'); R(x - 44, y - 26, 88, 4, '#e8b06a');
    O(x - 16, y - 31, 20, 5, '#fff7e6');
    for (let i = 0; i < 5; i++) { R(x - 30 + i * 6, y - 40 + (i % 2) * 2, 5, 11, '#4a1c16'); R(x - 29 + i * 6, y - 39 + (i % 2) * 2, 3, 9, '#f0b13c'); }
    R(x + 20, y - 40, 9, 14, '#d8402f'); R(x + 31, y - 38, 8, 12, '#fff'); R(x + 31, y - 34, 8, 8, '#f59f2e');
  } },
  { nombre: 'Casa Chinchín', ancho: 144, dibujar(x, y) {
    R(x - 66, y - 82, 132, 82, '#4a1c16'); R(x - 64, y - 80, 128, 80, '#b5624a');
    for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) R(x - 63 + i * 16 + (j % 2) * 8, y - 78 + j * 9, 1, 8, '#8f4634');
    cartelito(x, y - 68, 'CASA CHINCHÍN', 12, '#3b2a22', '#ffe3a0');
    for (const dx of [-54, 22]) { R(x + dx, y - 46, 32, 28, '#4a1c16'); R(x + dx + 2, y - 44, 28, 24, '#ffd98a'); R(x + dx + 15, y - 44, 2, 24, '#4a1c16'); }
    R(x - 13, y - 42, 26, 42, '#4a1c16'); R(x - 11, y - 40, 22, 40, '#6b8f5a'); O(x + 6, y - 20, 2, 2, '#ffd34d');
    for (const dx of [-62, 62]) { O(x + dx, y - 6, 12, 5, '#8a5a34'); R(x + dx - 2, y - 6, 4, 9, '#5a3a22'); R(x + dx - 6, y - 14, 5, 7, '#fff'); R(x + dx + 2, y - 13, 5, 6, '#6b3a22'); }
  } },
  { nombre: 'El mirador', ancho: 34, dibujar(x, y) {
    // tarima, baranda y el árbol grande en el medio
    O(x, y - 8, 98, 30, '#7a4d2c'); O(x, y - 11, 92, 27, '#c4925c');
    for (let i = -4; i <= 4; i++) R(x + i * 18, y - 33, 1, 44, '#a3744a');
    for (let i = -5; i <= 5; i++) { const dx = i * 17; R(x + dx, y - 50 + (i * i) * 0.5, 3, 18, '#5a3a22'); }
    g.strokeStyle = '#5a3a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 86, y - 37); g.quadraticCurveTo(x, y - 63, x + 86, y - 37); g.stroke();
    R(x - 11, y - 62, 22, 62, '#4a1c16'); R(x - 9, y - 62, 18, 61, '#7a4d2c'); R(x - 4, y - 56, 3, 48, '#8f603a');
    O(x, y - 92, 56, 36, '#24532f'); O(x - 30, y - 80, 30, 24, '#2f6b3a'); O(x + 28, y - 82, 32, 24, '#2f6b3a');
    O(x - 4, y - 104, 36, 24, '#3b7d44'); O(x + 16, y - 98, 20, 14, '#57a356'); O(x - 24, y - 92, 16, 10, '#57a356');
    cartelito(x + 66, y - 4, 'MIRADOR', 8);
  } },
  { nombre: 'El campo', ancho: 170, dibujar(x, y, t) {
    // casa
    R(x - 90, y - 56, 74, 56, '#4a1c16'); R(x - 88, y - 54, 70, 54, '#f2e2c4');
    P([[x - 100, y - 54], [x - 6, y - 54], [x - 53, y - 94]], '#4a1c16'); P([[x - 92, y - 56], [x - 14, y - 56], [x - 53, y - 90]], '#a8483a');
    R(x - 62, y - 32, 18, 32, '#6b4226'); R(x - 82, y - 40, 14, 14, '#8fd0e8'); R(x - 38, y - 40, 14, 14, '#8fd0e8');
    // pileta
    R(x + 4, y - 48, 84, 48, '#e8e2d8'); R(x + 10, y - 42, 72, 36, '#2f9fd0');
    for (let i = 0; i < 7; i++) R(x + 14 + azar(i) * 56, y - 38 + i * 4.5 + Math.sin(t / 300 + i) * 1.5, 10, 1.5, '#bfeaff');
    R(x + 70, y - 52, 2, 18, '#9aa'); R(x + 78, y - 52, 2, 18, '#9aa'); R(x + 70, y - 46, 10, 2, '#9aa');
    O(x + 30, y - 24, 8, 6, '#ff8a4d'); O(x + 30, y - 24, 3, 2, '#2f9fd0');
  } },
  { nombre: 'La propuesta', ancho: 110, dibujar(x, y, t) {
    O(x, y + 4, 80, 20, '#ffd6ff30');
    g.lineWidth = 7; g.strokeStyle = '#4d7a45'; g.beginPath(); g.moveTo(x - 52, y); g.lineTo(x - 52, y - 58); g.arc(x, y - 58, 52, Math.PI, 0); g.lineTo(x + 52, y); g.stroke();
    for (let i = 0; i <= 14; i++) { const a = Math.PI + (i / 14) * Math.PI; O(x + Math.cos(a) * 52, y - 58 + Math.sin(a) * 52, 5, 5, ['#ff8fb1', '#fff', '#ef5f8c'][i % 3]); }
    for (let i = 0; i < 5; i++) { O(x - 52, y - 8 - i * 11, 4, 4, '#ff8fb1'); O(x + 52, y - 8 - i * 11, 4, 4, '#fff'); }
    corazon(x, y - 92 + Math.sin(t / 400) * 3, 11, '#ef5f8c');
    cartelito(x, y - 52, '¿Querés ser mi novia?', 8, '#fff', '#a8285a');
    for (const dx of [-30, -14, 14, 30]) { R(x + dx - 2, y - 8, 4, 8, '#fff1d6'); O(x + dx, y - 11 + Math.sin(t / 90 + dx), 2, 3, '#ffd34d'); }
    for (let i = 0; i < 24; i++) {
      const a = (Math.sin(t / 350 + i * 1.7) + 1) / 2;
      R(x - 120 + azar(i) * 240, y - 110 + azar(i + 9) * 130, 2 * a + 1, 2 * a + 1, '#fff6a0');
    }
  } },
  { nombre: 'Fiesta de disfraces · 1 mes', ancho: 120, dibujar(x, y, t) {
    const k = Math.floor(t / 400);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) R(x - 70 + i * 14, y - 30 + j * 14, 13, 13, ['#ef5f8c', '#4a8fd4', '#ffd34d', '#57c78a', '#8e5bd0'][(i + j * 2 + k) % 5] + 'b0');
    R(x - 76, y - 92, 3, 92, '#6b4226'); R(x + 73, y - 92, 3, 92, '#6b4226');
    for (let i = 0; i < 12; i++) P([[x - 74 + i * 12.5, y - 90], [x - 63 + i * 12.5, y - 90], [x - 68 + i * 12.5, y - 77]], ['#ef5f8c', '#ffd34d', '#4a8fd4'][i % 3]);
    cartelito(x, y - 100, 'FIESTA DE DISFRACES', 9);
    numerote(x, y - 50, '1');
    for (const dx of [-58, 58]) { O(x + dx, y - 8, 13, 10, '#f08a24'); R(x + dx - 1, y - 21, 3, 5, '#4d7a45'); R(x + dx - 6, y - 11, 3, 3, '#4a1c16'); R(x + dx + 3, y - 11, 3, 3, '#4a1c16'); R(x + dx - 4, y - 5, 9, 2, '#4a1c16'); }
  } },
  { nombre: 'Cafetería · 2 meses', ancho: 144, dibujar(x, y) {
    R(x - 72, y - 80, 144, 80, '#4a1c16'); R(x - 70, y - 78, 140, 78, '#8a5a3c');
    for (let i = 0; i < 10; i++) R(x - 70 + i * 14, y - 60, 14, 10, i % 2 ? '#fff1d6' : '#3f7a5a');
    cartelito(x, y - 70, 'CAFETERÍA', 11);
    // camiseta de River
    const cx = x - 42;
    R(cx - 18, y - 45, 36, 42, '#3b2418');
    R(cx - 10, y - 41, 20, 32, '#fff'); R(cx - 16, y - 41, 7, 11, '#fff'); R(cx + 9, y - 41, 7, 11, '#fff');
    P([[cx - 10, y - 41], [cx - 3, y - 41], [cx + 10, y - 16], [cx + 10, y - 9], [cx + 5, y - 9], [cx - 10, y - 36]], '#d4202e');
    R(x - 11, y - 38, 22, 38, '#5a3a22'); R(x - 7, y - 34, 14, 14, '#ffd98a');
    R(x + 20, y - 45, 44, 30, '#ffd98a'); numerote(x + 42, y - 30, '2');
    O(x + 42, y - 8, 14, 4, '#8a5a34'); R(x + 37, y - 15, 9, 7, '#fff'); R(x + 40, y - 21, 1, 4, '#fff'); R(x + 43, y - 22, 1, 5, '#fff');
  } },
  { nombre: 'Puesto de cookies · 3 meses', ancho: 116, dibujar(x, y) {
    R(x - 58, y - 78, 3, 78, '#6b4226'); R(x + 55, y - 78, 3, 78, '#6b4226');
    for (let i = 0; i < 10; i++) { const c = i % 2 ? '#fff1d6' : '#4a8fd4'; R(x - 60 + i * 12, y - 84, 12, 14, c); O(x - 54 + i * 12, y - 70, 6, 4, c); }
    cartelito(x, y - 94, 'COOKIES NY', 11);
    numerote(x, y - 48, '3');
    // título universitario y contrato de trabajo pegados en las esquinas
    R(x - 66, y - 68, 38, 28, '#4a1c16'); R(x - 64, y - 66, 34, 24, '#fbe9b8'); T('TÍTULO', x - 47, y - 59, 7); R(x - 59, y - 53, 24, 1, '#8a6a3a'); O(x - 38, y - 47, 4, 4, '#d4202e');
    R(x + 28, y - 68, 38, 28, '#4a1c16'); R(x + 30, y - 66, 34, 24, '#fff'); T('CONTRATO', x + 47, y - 59, 6); R(x + 34, y - 53, 26, 1, '#888'); R(x + 34, y - 50, 26, 1, '#888'); R(x + 46, y - 46, 14, 1, '#234');
    R(x - 56, y - 26, 112, 26, '#4a1c16'); R(x - 54, y - 24, 108, 24, '#c98a4b'); R(x - 54, y - 24, 108, 4, '#e8b06a');
    for (let i = 0; i < 5; i++) { const cx = x - 36 + i * 18; O(cx, y - 29, 8, 6, '#b97836'); R(cx - 4, y - 31, 2, 2, '#4a2414'); R(cx + 2, y - 29, 2, 2, '#4a2414'); R(cx - 1, y - 27, 2, 2, '#4a2414'); }
    regalo(x - 80, y + 6, 18, '#e2483d'); regalo(x + 62, y + 8, 22, '#3f9a5a'); regalo(x + 86, y + 2, 13, '#8e5bd0', '#ffd34d');
  } },
];

/* ---------- suelo ---------- */
const suelo = document.createElement('canvas');
suelo.width = MW; suelo.height = MH;
function pintarSuelo() {
  const antes = g; g = suelo.getContext('2d');
  R(0, 0, MW, MH, '#4e8a46');
  for (let i = 0; i < 1600; i++) R(azar(i) * MW, azar(i + 5000) * MH, 2, 3, '#5f9d52');
  // bosque alrededor de los lugares
  for (let y = 16; y < MH + 24; y += 22) for (let x = 8; x < MW; x += 26) {
    const px = x + (Math.floor(y / 22) % 2) * 13;
    const libre = ZONAS.some((z) => { const c = claro(z); return px > c.x - 14 && px < c.x + c.w + 14 && y > c.y - 4 && y < c.y + c.h + 34; })
      || CAMINOS.some((c) => px > c.x - 16 && px < c.x + c.w + 16 && y > c.y - 6 && y < c.y + c.h + 34);
    if (!libre) arbol(px, y, 0.8);
  }
  ZONAS.forEach((z, i) => {
    const c = claro(z);
    R(c.x - 4, c.y - 4, c.w + 8, c.h + 8, '#00000040'); R(c.x, c.y, c.w, c.h, PISOS[i]);
    for (let n = 0; n < 130; n++) R(c.x + azar(n * 13.7 + i * 300) * (c.w - 3), c.y + azar(n * 7.3 + i * 700 + 0.5) * (c.h - 3), 3, 2, n % 2 ? '#ffffff22' : '#00000018');
  });
  CAMINOS.forEach((c) => {
    R(c.x, c.y, c.w, c.h, '#d8b98a');
    for (let n = 0; n < 24; n++) R(c.x + azar(n + c.x) * (c.w - 3), c.y + azar(n + c.y) * (c.h - 3), 3, 3, '#b8946a');
  });
  // detalles del piso de algunos meses
  [0, 6, 7, 11].forEach((i) => {
    const c = claro(ZONAS[i]);
    for (let n = 0; n < 28; n++) { const x = c.x + 8 + azar(n * 13.1 + i * 31) * (c.w - 16), y = c.y + 8 + azar(n * 5.9 + i * 77 + 0.5) * (c.h - 16); O(x, y, 3, 3, ['#fff', '#ff8fb1', '#ffd34d'][n % 3]); O(x, y, 1, 1, '#c96'); }
  });
  const mar = claro(ZONAS[6]);                        // vista desde el mirador
  R(mar.x, mar.y, mar.w, 40, '#7db7e8'); R(mar.x, mar.y + 26, mar.w, 14, '#4a8fc4');
  P([[mar.x, mar.y + 28], [mar.x + 60, mar.y + 8], [mar.x + 130, mar.y + 28]], '#5d8a78');
  P([[mar.x + 150, mar.y + 28], [mar.x + 220, mar.y + 6], [mar.x + mar.w, mar.y + 28]], '#6a9a86');
  const bus = claro(ZONAS[2]);                        // calle de marzo
  R(bus.x, bus.y + 114, bus.w, 26, '#55606a'); for (let x = bus.x + 8; x < bus.x + bus.w - 14; x += 28) R(x, bus.y + 126, 14, 2, '#e8e8e8');
  const campo = claro(ZONAS[7]);                      // alambrado del campo
  for (let x = campo.x + 4; x < campo.x + campo.w; x += 24) { R(x, campo.y + 4, 4, 16, '#8a5a34'); if (x + 24 < campo.x + campo.w) R(x, campo.y + 9, 24, 2, '#a3744a'); }
  g = antes;
}

/* ---------- jugadora, compañero y choques ---------- */
const sofiM = { x: 80, y: 190, fila: 0, anda: false };
let rastro = [], ruta = [], teclas = {}, cerca = -1, andando = false, ultimo = 0, apretado = false;
const abierto = (i) => guardado.mes > i;            // camino i: mes i -> mes i+1
const solidos = () => ZONAS.map((z, i) => ({ x: z.cx - LUGARES[i].ancho / 2, y: z.base - 24, w: LUGARES[i].ancho, h: 26 }));
let SOLIDOS = solidos();
const dentro = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function pisable(x, y) {
  return [[x - 7, y], [x + 7, y], [x, y - 5]].every(([px, py]) =>
    (ZONAS.some((z) => dentro(claro(z), px, py)) || CAMINOS.some((c, i) => abierto(i) && dentro(c, px, py)))
    && !SOLIDOS.some((s) => dentro(s, px, py)));
}
const zonaDe = (x, y) => ZONAS.findIndex((z) => x >= z.x && x < z.x + ZW && y >= z.y && y < z.y + ZH);
const entrada = (i) => ({ x: ZONAS[i].cx, y: ZONAS[i].base + 18 });

// Camino más corto en una grilla de 8 px (para moverse tocando la pantalla)
function buscarRuta(dx, dy) {
  const P8 = 8, W = MW / P8, H = MH / P8;
  const ini = Math.floor(sofiM.y / P8) * W + Math.floor(sofiM.x / P8);
  const previo = new Int32Array(W * H).fill(-1); previo[ini] = ini;
  const cola = [ini]; let mejor = ini, dist = Infinity;
  for (let k = 0; k < cola.length; k++) {
    const n = cola[k], cx = n % W, cy = (n - cx) / W;
    const d = Math.hypot(cx * P8 + 4 - dx, cy * P8 + 4 - dy);
    if (d < dist) { dist = d; mejor = n; if (d < 6) break; }
    for (const [ox, oy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cx + ox, y = cy + oy, m = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= H || previo[m] !== -1 || !pisable(x * P8 + 4, y * P8 + 4)) continue;
      previo[m] = n; cola.push(m);
    }
  }
  const camino = [];
  for (let n = mejor; n !== ini; n = previo[n]) camino.push({ x: (n % W) * P8 + 4, y: Math.floor(n / W) * P8 + 4 });
  return camino.reverse();
}

function mover(dt) {
  const vel = 92 * dt;
  let vx = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0), vy = (teclas.abajo ? 1 : 0) - (teclas.arriba ? 1 : 0);
  if (vx || vy) ruta = [];
  else if (ruta.length) {
    const p = ruta[0], d = Math.hypot(p.x - sofiM.x, p.y - sofiM.y);
    if (d <= vel) { sofiM.x = p.x; sofiM.y = p.y; ruta.shift(); if (!ruta.length) { sofiM.anda = false; return; } return mover(Math.max(0, dt - d / 92)); }
    vx = (p.x - sofiM.x) / d; vy = (p.y - sofiM.y) / d;
  }
  sofiM.anda = !!(vx || vy);
  if (!sofiM.anda) return;
  const n = Math.hypot(vx, vy) > 1 ? Math.SQRT1_2 : 1;
  if (pisable(sofiM.x + vx * n * vel, sofiM.y)) sofiM.x += vx * n * vel;
  if (pisable(sofiM.x, sofiM.y + vy * n * vel)) sofiM.y += vy * n * vel;
  sofiM.fila = Math.abs(vx) >= Math.abs(vy) ? (vx < 0 ? 1 : 2) : (vy < 0 ? 3 : 0);
  const u = rastro[rastro.length - 1];
  if (!u || Math.hypot(u.x - sofiM.x, u.y - sofiM.y) > 3) { rastro.push({ x: sofiM.x, y: sofiM.y, fila: sofiM.fila }); if (rastro.length > 10) rastro.shift(); }
}

/* ---------- dibujo ---------- */
function persona(src, x, y, fila, anda, t) {
  O(x, y, 10, 3.5, '#00000040');
  const img = imagen(src);
  if (img.complete) g.drawImage(img, (anda ? Math.floor(t / 140) % 4 : 0) * 32, fila * 48, 32, 48, Math.round(x - 16), Math.round(y - 45), 32, 48);
}
function tranquera(c, i) {
  if (c.vertical) { const y = c.y + c.h / 2; R(c.x, y - 10, c.w, 4, '#8a5a34'); R(c.x, y - 2, c.w, 4, '#8a5a34'); for (let x = 0; x <= c.w - 5; x += 13) R(c.x + x, y - 14, 5, 22, '#6b4226'); cartelito(c.x + c.w / 2, y - 22, '🔒', 10); }
  else { const x = c.x + c.w / 2; for (let y = 0; y <= c.h; y += 13) R(x - 3, c.y + y - 12, 6, 18, '#6b4226'); R(x - 2, c.y - 8, 4, c.h, '#8a5a34'); cartelito(x, c.y - 20, '🔒', 10); }
}
function cuadroMundo(t) {
  const caja = lienzoMundo.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(caja.width * dpr), h = Math.round(caja.height * dpr);
  if (lienzoMundo.width !== w || lienzoMundo.height !== h) { lienzoMundo.width = w; lienzoMundo.height = h; }
  const zoom = Math.max(1.6, Math.min(4, Math.min(caja.width, caja.height) / 270));
  const vw = caja.width / zoom, vh = caja.height / zoom;
  const camX = Math.max(0, Math.min(MW - vw, sofiM.x - vw / 2)), camY = Math.max(0, Math.min(MH - vh, sofiM.y - vh / 2 - 30));
  vista = { camX, camY, zoom };
  g.setTransform(zoom * dpr, 0, 0, zoom * dpr, -camX * zoom * dpr, -camY * zoom * dpr);
  g.imageSmoothingEnabled = false;
  g.drawImage(suelo, 0, 0);
  CAMINOS.forEach((c, i) => { if (!abierto(i)) tranquera(c, i); });

  const cosas = [];
  ZONAS.forEach((z, i) => {
    if (z.x > camX + vw + 40 || z.x + ZW < camX - 40 || z.y > camY + vh + 40 || z.y + ZH < camY - 40) return;
    cosas.push({ y: z.base - (i === 6 ? 2 : 0), f: () => LUGARES[i].dibujar(z.cx, z.base, t) });
    const mes = MESES[i], hecho = guardado.mes > i;
    cosas.push({ y: z.y + 228, f: () => cartelito(z.x + (i === 7 || i === 8 ? 240 : 80), z.y + 224, `${mes.nombre}${hecho ? ' ✔' : ''}`, 10, hecho ? '#ffd1dd' : '#fff1d6') });
  });
  // Lau espera en la parada en marzo; después la acompaña a todos lados
  const hair = MESES[Math.max(0, zonaDe(sofiM.x, sofiM.y))]?.pelo || 'rulos';
  if (guardado.mes > 2) {
    const l = rastro[0] || { x: sofiM.x - 22, y: sofiM.y, fila: 0 };
    cosas.push({ y: l.y - 0.5, f: () => persona(hojaLau(), l.x, l.y, l.fila, sofiM.anda, t) });
  } else cosas.push({ y: ZONAS[2].base + 14, f: () => persona(hojaLau(), ZONAS[2].cx + 34, ZONAS[2].base + 14, 0, false, t) });
  cosas.push({ y: sofiM.y, f: () => persona(hojaSofi(hair), sofiM.x, sofiM.y, sofiM.fila, sofiM.anda, t) });
  cosas.sort((a, b) => a.y - b.y).forEach((c) => c.f());

  // lluvia de marzo
  const m = claro(ZONAS[2]);
  for (let i = 0; i < 70; i++) R(m.x + azar(i) * m.w, m.y + (azar(i + 3) * m.h + t / 4) % m.h, 1, 6, '#dcefff99');
  // flecha hacia el próximo mes
  const sig = Math.min(guardado.mes, 11), e = entrada(sig);
  if (guardado.mes < 12 && zonaDe(sofiM.x, sofiM.y) !== sig) {
    const paso = zonaDe(sofiM.x, sofiM.y);
    let meta = e;
    if (paso >= 0 && paso !== sig) { const k = paso < sig ? paso : paso - 1; const c = CAMINOS[k]; meta = { x: c.x + c.w / 2, y: c.y + c.h / 2 }; }
    const a = Math.atan2(meta.y - sofiM.y, meta.x - sofiM.x), r = 34 + Math.sin(t / 150) * 3;
    g.save(); g.translate(sofiM.x + Math.cos(a) * r, sofiM.y - 20 + Math.sin(a) * r); g.rotate(a);
    P([[8, 0], [-5, -7], [-5, 7]], '#4a1c16'); P([[5, 0], [-3, -4], [-3, 4]], '#ffd34d'); g.restore();
  }
}
let vista = { camX: 0, camY: 0, zoom: 1 };

function bucle(t) {
  if (!$('mundo').classList.contains('activa')) { andando = false; return; }
  const dt = Math.min(0.05, (t - ultimo) / 1000 || 0); ultimo = t;
  if ($('ventana').hidden) mover(dt);
  cuadroMundo(t);
  actualizarBoton();
  requestAnimationFrame(bucle);
}
function actualizarBoton() {
  const i = ZONAS.findIndex((z, k) => Math.abs(sofiM.x - z.cx) < 75 && sofiM.y > z.base - 40 && sofiM.y < z.base + 55 && k <= guardado.mes);
  if (i !== cerca) {
    cerca = i; $('btn-entrar').hidden = i < 0;
    if (i >= 0) { $('btn-entrar').textContent = `Entrar a ${MESES[i].nombre} ${MESES[i].icono}`; sfx.clic(); }
  }
  const sig = guardado.mes;
  const texto = sig < 12 ? `Andá a: ${MESES[sig].nombre} · ${LUGARES[sig].nombre}` : '¡Viaje completo! Volvé a donde quieras ❤️';
  if ($('mision').textContent !== texto) $('mision').textContent = texto;
}

/* ---------- entrar y salir ---------- */
let ultimoMes = null;
function abrirMundo(desde) {
  SOLIDOS = solidos();
  const i = desde ?? ultimoMes ?? Math.min(guardado.mes, 11);
  const e = entrada(i);
  if (desde !== undefined || zonaDe(sofiM.x, sofiM.y) !== i || !pisable(sofiM.x, sofiM.y)) {
    sofiM.x = e.x - (i === 2 ? 30 : 0); sofiM.y = e.y; sofiM.fila = 0; rastro = [];
  }
  ultimoMes = i; ruta = []; teclas = {}; cerca = -1; $('btn-entrar').hidden = true;
  ir('mundo'); pintarSuelo();
  if (!andando) { andando = true; ultimo = performance.now(); requestAnimationFrame(bucle); }
}
function entrar() {
  if (cerca < 0) return;
  ultimoMes = cerca; sfx.logro(); ruta = []; teclas = {}; jugarMes(cerca);
}
$('btn-entrar').onclick = entrar;
$('m-portada').onclick = () => { sfx.clic(); ir('portada'); };
$('m-ropa').onclick = () => { sfx.clic(); abrirVestidor(); };
$('m-destinos').onclick = () => { sfx.clic(); abrirMapa(); };

/* ---------- controles ---------- */
function irHacia(ev) {
  const r = lienzoMundo.getBoundingClientRect();
  let x = (ev.clientX - r.left) / vista.zoom + vista.camX, y = (ev.clientY - r.top) / vista.zoom + vista.camY;
  // tocar un lugar lleva a su entrada
  const i = ZONAS.findIndex((z) => Math.abs(x - z.cx) < 70 && y > z.base - 100 && y < z.base);
  if (i >= 0) ({ x, y } = entrada(i));
  if (zonaDe(x, y) > guardado.mes) avisar('Ese camino todavía está cerrado 🔒');
  ruta = buscarRuta(x, y);
}
lienzoMundo.addEventListener('pointerdown', (e) => { apretado = true; irHacia(e); });
let ultimoArrastre = 0;
lienzoMundo.addEventListener('pointermove', (e) => { if (apretado && e.timeStamp - ultimoArrastre > 180) { ultimoArrastre = e.timeStamp; irHacia(e); } });
['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => lienzoMundo.addEventListener(n, () => { apretado = false; }));
const TECLAS = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izq', ArrowRight: 'der', w: 'arriba', s: 'abajo', a: 'izq', d: 'der' };
const tecla = (e) => TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || !$('mundo').classList.contains('activa') || !$('ventana').hidden) return;
  if (tecla(e)) { e.preventDefault(); teclas[tecla(e)] = true; }
  else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); entrar(); }
});
document.addEventListener('keyup', (e) => { if (tecla(e)) teclas[tecla(e)] = false; });
window.addEventListener('blur', () => { teclas = {}; });
