// Recibe los votos de la encuesta de Huerto Idle en esta Hoja de Google (pasos en README.md).
// POST: guarda o actualiza la fila de una persona (anónima: solo un id al azar de su navegador).
// GET: devuelve solo los recuentos (nunca los comentarios) para que la encuesta muestre los porcentajes.

const HOJA = 'Votos';
const OPCIONES = {
  q1: ['traje', 'personalidad', 'rareza', 'mascota'],
  q2: ['dorada', 'rapida', 'coleccion', 'magica'],
  q3: ['sorpresas', 'clima', 'clientes', 'animales'],
  q4: ['libre', 'temas', 'beneficio', 'mostrar'],
  q5: ['pase', 'packs', 'anuncio', 'unico'],
};
const PAGO = ['no', 'quiza', 'si'];
const EDAD = ['menos13', '13a17', '18a34', '35mas'];
const QS = Object.keys(OPCIONES);
const COLUMNAS = ['id', 'fecha', ...QS, ...QS.map(q => 'pago_' + q), 'edad', 'comentario'];

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA);
  if (!h) { h = libro.insertSheet(HOJA); h.appendRow(COLUMNAS); h.setFrozenRows(1); }
  return h;
}

function doPost(e) {
  let v;
  try { v = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  const id = String(v.id || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json_({ ok: false });
  // Solo opciones conocidas: lo demás se descarta (la página es pública y cualquiera puede enviar).
  const elegidas = QS.map(q => String((v.pick || {})[q] || '').split(',').filter((o, i, a) => OPCIONES[q].includes(o) && a.indexOf(o) === i).join(','));
  const pagos = QS.map(q => PAGO.includes((v.pay || {})[q]) ? v.pay[q] : '');
  const edad = EDAD.includes(v.edad) ? v.edad : '';
  // Comentario como texto: un = o + al inicio lo convertiría en fórmula.
  const comentario = String(v.comentario || '').slice(0, 600).replace(/^[=+\-@]/, "'$&");
  const fila = [id, new Date(), ...elegidas, ...pagos, edad, comentario];

  const candado = LockService.getScriptLock();
  candado.waitLock(10000);
  try {
    const h = hoja_();
    const n = h.getLastRow() - 1;
    const ids = n > 0 ? h.getRange(2, 1, n, 1).getValues().map(r => r[0]) : [];
    const i = ids.indexOf(id);
    if (i >= 0) h.getRange(i + 2, 1, 1, fila.length).setValues([fila]);   // ya había votado: se actualiza
    else h.appendRow(fila);
  } finally {
    candado.releaseLock();
  }
  return json_({ ok: true });
}

function doGet() {
  const h = hoja_();
  const n = h.getLastRow() - 1;
  const filas = n > 0 ? h.getRange(2, 1, n, COLUMNAS.length).getValues() : [];
  const res = { total: filas.length, q: {}, si: {} };
  QS.forEach((q, k) => {
    res.q[q] = {};
    OPCIONES[q].forEach(o => { res.q[q][o] = 0; });
    res.si[q] = 0;
    filas.forEach(f => {
      String(f[2 + k]).split(',').forEach(o => { if (o in res.q[q]) res.q[q][o]++; });
      if (f[2 + QS.length + k] === 'si') res.si[q]++;
    });
  });
  return json_(res);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
