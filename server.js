const express = require('express'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const app = express();
app.use(express.json({ limit: '3mb' }));

// ---------- Дерекқор (data/db.json файлы) ----------
const DB = 'data/db.json';
let db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : { users: {}, sessions: {} };
db.notes = db.notes || [];
const save = () => { fs.mkdirSync('data', { recursive: true }); fs.writeFileSync(DB, JSON.stringify(db, null, 1)); };
const hash = (p, salt = crypto.randomBytes(16).toString('hex')) => salt + ':' + crypto.scryptSync(p, salt, 32).toString('hex');
const check = (p, h) => { const x = hash(p, h.split(':')[0]); return x.length === h.length && crypto.timingSafeEqual(Buffer.from(x), Buffer.from(h)); };

// Оқытушы аккаунты .env файлынан жасалады
if (process.env.TEACHER_LOGIN && process.env.TEACHER_PASSWORD) {
  const l = process.env.TEACHER_LOGIN.toLowerCase();
  db.users[l] = { ...(db.users[l] || {}), login: l, name: 'Оқытушы / Преподаватель', role: 'teacher', pass: hash(process.env.TEACHER_PASSWORD), progress: {}, viewed: {} };
  save();
} else console.log('⚠ .env файлына TEACHER_LOGIN және TEACHER_PASSWORD қосыңыз');

// ---------- Сессия ----------
const sidOf = req => (req.headers.cookie || '').match(/sid=([a-f0-9]+)/)?.[1];
app.use((req, res, next) => { req.user = db.users[db.sessions[sidOf(req)]]; next(); });
const need = (req, res, next) => req.user ? next() : res.status(401).json({ error: 'Кіріңіз / Войдите' });
const teacher = (req, res, next) => req.user?.role === 'teacher' ? next() : res.status(403).json({ error: 'Рұқсат жоқ / Нет доступа' });
const login = (res, u) => {
  const sid = crypto.randomBytes(24).toString('hex'); db.sessions[sid] = u.login; save();
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
};
const pub = u => ({ login: u.login, name: u.name, role: u.role, progress: u.progress, viewed: u.viewed, history: u.history || {}, submissions: (u.submissions || []).map(({ file, ...r }) => r) });

const bad = {};
app.post('/api/register', (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 60), l = String(req.body.login || '').trim().toLowerCase(), p = String(req.body.password || '');
  if (name.length < 2) return res.status(400).json({ error: 'Аты-жөнін жазыңыз / Укажите имя' });
  if (!/^[a-z0-9_.-]{3,30}$/.test(l)) return res.status(400).json({ error: 'Логин: 3-30 латын әріп/цифр / Логин: 3-30 латинских букв/цифр' });
  if (p.length < 6) return res.status(400).json({ error: 'Құпиясөз кемінде 6 таңба / Пароль минимум 6 символов' });
  if (db.users[l]) return res.status(400).json({ error: 'Бұл логин бос емес / Логин занят' });
  const u = db.users[l] = { login: l, name, role: 'student', pass: hash(p), progress: {}, viewed: {}, created: new Date().toISOString() };
  login(res, u); res.json(pub(u));
});
app.post('/api/login', (req, res) => {
  const l = String(req.body.login || '').trim().toLowerCase(), u = db.users[l], b = bad[l];
  if (b && b.n >= 8 && Date.now() - b.t < 6e5) return res.status(429).json({ error: 'Көп қате. 10 минуттан кейін / Слишком много попыток, подождите 10 минут' });
  if (!u || !check(String(req.body.password || ''), u.pass)) { bad[l] = { n: (b?.n || 0) + 1, t: Date.now() }; return res.status(401).json({ error: 'Логин немесе құпиясөз қате / Неверный логин или пароль' }); }
  delete bad[l]; login(res, u); res.json(pub(u));
});
app.post('/api/logout', (req, res) => { delete db.sessions[sidOf(req)]; save(); res.json({}); });
app.get('/api/me', need, (req, res) => res.json(pub(req.user)));

// ---------- Прогресс ----------
app.post('/api/viewed', need, (req, res) => {
  const id = parseInt(req.body.lectureId); if (!(id >= 1 && id <= 50)) return res.status(400).json({});
  req.user.viewed[id] = req.user.viewed[id] || new Date().toISOString(); save(); res.json({});
});
app.post('/api/progress', need, (req, res) => {
  const id = parseInt(req.body.lectureId), s = parseInt(req.body.score), t = parseInt(req.body.total);
  if (!(id >= 1 && id <= 50 && t >= 1 && t <= 100 && s >= 0 && s <= t)) return res.status(400).json({ error: 'bad data' });
  const p = req.user.progress[id], n = { score: s, total: t, attempts: (p?.attempts || 0) + 1, date: new Date().toISOString() };
  if (p && p.score / p.total > s / t) { n.score = p.score; n.total = p.total; }
  req.user.progress[id] = n;
  const h = req.user.history = req.user.history || {}; (h[id] = h[id] || []).push({ s, t, d: n.date });
  save(); res.json({ progress: n, history: h[id] });
});

app.post('/api/answers', need, (req, res) => {
  const id = parseInt(req.body.lectureId), a = req.body.answers;
  if (!(id >= 1 && id <= 50) || !Array.isArray(a) || a.length > 30) return res.status(400).json({ error: 'bad data' });
  req.user.answers = req.user.answers || {};
  req.user.answers[id] = { list: a.map(x => String(x).slice(0, 3000)), date: new Date().toISOString() };
  const p = req.user.progress[id] = { open: true, attempts: (req.user.progress[id]?.attempts || 0) + 1, date: new Date().toISOString() };
  save(); res.json({ progress: p });
});

// ---------- Оқытушы кабинеті ----------
app.get('/api/students', need, teacher, (req, res) =>
  res.json({ students: Object.values(db.users).filter(u => u.role === 'student').map(u => ({ ...pub(u), answers: u.answers || {} })) }));
app.delete('/api/students/:l', need, teacher, (req, res) => {
  if (db.users[req.params.l]?.role === 'student') { delete db.users[req.params.l]; save(); } res.json({});
});
app.post('/api/students/:l/password', need, teacher, (req, res) => {
  const u = db.users[req.params.l], p = String(req.body.password || '');
  if (!u || u.role !== 'student' || p.length < 6) return res.status(400).json({ error: 'Құпиясөз кемінде 6 таңба / Минимум 6 символов' });
  u.pass = hash(p); save(); res.json({});
});

// ---------- Курс мазмұны (оқытушы сайттан өңдейді) ----------
const CF = 'data/course.json';
const seed = () => { const c = {}; require('vm').runInNewContext(fs.readFileSync('seed/course.js', 'utf8') + ';this.C=COURSE', c); return JSON.parse(JSON.stringify(c.C)); };
const course = fs.existsSync(CF) ? JSON.parse(fs.readFileSync(CF, 'utf8')) : seed();
const saveCourse = () => { fs.mkdirSync('data', { recursive: true }); fs.writeFileSync(CF, JSON.stringify(course)); };
if (!fs.existsSync(CF)) saveCourse();
const sd = seed();
if (course.ver !== sd.ver) { // жаңа нұсқа: бос немесе үлгі мазмұнды ғана жаңартады, оқытушы өзгерткендерін сақтайды
  course.lectures.forEach((l, i) => {
    const n = sd.lectures[i]; if (!n) return;
    if (!(l.test || []).length || l.test[0].q === 'Бағдарлама (program) дегеніміз не?') l.test = n.test;
    ['practice', 'lab'].forEach(k => { if (!l[k]) l[k] = n[k]; });
    if (!(l.questions || []).length) l.questions = n.questions;
  });
  course.ver = sd.ver; saveCourse();
}
if (!course.srsp) { course.srsp = sd.srsp; saveCourse(); } // ОБӨЖ (СРСП) тапсырмалары бұрынғы course.json-ға бір рет қосылады
app.get('/api/course', need, (req, res) => res.json(course));
app.put('/api/lecture/:id', need, teacher, (req, res) => {
  const l = course.lectures.find(x => x.id == req.params.id), b = req.body; if (!l) return res.status(404).json({});
  const S = (v, n) => String(v ?? '').slice(0, n);
  l.title = S(b.title, 200).trim() || l.title; l.content = S(b.content, 300000); l.practice = S(b.practice, 300000); l.lab = S(b.lab, 300000); l.video = S(b.video, 2000);
  if (Array.isArray(b.questions)) l.questions = b.questions.slice(0, 50).map(x => S(x, 500)).filter(Boolean);
  l.test = (Array.isArray(b.test) ? b.test : []).slice(0, 60).map(q => ({ q: S(q.q, 500), o: (Array.isArray(q.o) ? q.o : []).slice(0, 4).map(x => S(x, 300)), a: parseInt(q.a) })).filter(q => q.q && q.o.length >= 2 && q.a >= 0 && q.a < q.o.length);
  saveCourse(); res.json(l);
});

// Бейнесабақ файлын жүктеу: data/videos папкасына ағынмен жазылады (1 ГБ дейін)
const VD = 'data/videos', VMAX = 1024 ** 3;
app.post('/api/video', need, teacher, (req, res) => {
  const ext = (String(req.query.name || '').match(/\.(mp4|webm|mov|m4v)$/i) || [''])[0].toLowerCase();
  if (!ext) return res.status(400).json({ error: 'Тек MP4/WEBM/MOV / Только MP4/WEBM/MOV' });
  if (+req.headers['content-length'] > VMAX) return res.status(413).json({ error: 'Файл 1 ГБ-тан үлкен / Файл больше 1 ГБ' });
  fs.mkdirSync(VD, { recursive: true });
  const name = crypto.randomBytes(8).toString('hex') + ext, file = path.join(VD, name), out = fs.createWriteStream(file);
  let size = 0; req.on('data', c => { size += c.length; if (size > VMAX) req.destroy(); });
  require('stream').pipeline(req, out, e => {
    if (e || !size) { fs.rm(file, { force: true }, () => {}); if (!res.headersSent && !res.destroyed) res.status(400).json({ error: 'Жүктелмеді / Не загрузилось' }); return; }
    res.json({ url: '/videos/' + name });
  });
});
app.use('/videos', need, express.static(VD, { setHeaders: (r, p) => { if (/\.(mov|m4v)$/.test(p)) r.setHeader('Content-Type', 'video/mp4'); } }));
app.put('/api/srsp/:id', need, teacher, (req, res) => {
  const x = course.srsp.find(q => q.id == req.params.id); if (!x) return res.status(404).json({});
  x.title = String(req.body.title ?? '').slice(0, 200).trim() || x.title; x.text = String(req.body.text ?? '').slice(0, 300000);
  saveCourse(); res.json(x);
});

// ---------- Студент жұмыстарын жіберу (файл) + хабарламалар ----------
const MAGIC = { '.pdf': '%PDF', '.docx': 'PK', '.doc': '\xD0\xCF' };
app.post('/api/submit', need, express.raw({ type: () => true, limit: '12mb' }), (req, res) => {
  const id = parseInt(req.query.lecture), kind = req.query.kind, name = String(req.query.name || 'file').slice(0, 120), b = req.body;
  const ext = (name.match(/\.[a-z0-9]+$/i) || [''])[0].toLowerCase();
  if (req.user.role !== 'student' || !(id >= 1 && id <= 50) || !['practice', 'lab', 'srsp'].includes(kind) || (kind === 'srsp' && !course.srsp.some(x => x.id === id))) return res.status(400).json({ error: 'bad request' });
  if (!Buffer.isBuffer(b) || !b.length || !MAGIC[ext] || b.slice(0, MAGIC[ext].length).toString('latin1') !== MAGIC[ext]) return res.status(400).json({ error: 'Тек PDF/DOC/DOCX / Только PDF/DOC/DOCX' });
  const fid = crypto.randomBytes(8).toString('hex'), dir = path.join('data/uploads', req.user.login);
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, fid + ext), b);
  const rec = { id: fid, file: fid + ext, lecture: id, kind, name, size: b.length, date: new Date().toISOString() };
  (req.user.submissions = req.user.submissions || []).push(rec);
  db.notes.push({ id: fid, login: req.user.login, student: req.user.name, lecture: id, kind, fname: name, date: rec.date, read: false });
  db.notes = db.notes.slice(-500); save();
  const { file, ...pr } = rec; res.json({ submission: pr });
});
app.get('/api/file/:l/:id', need, (req, res) => {
  const u = db.users[req.params.l], r = u && (u.submissions || []).find(x => x.id === req.params.id);
  if (!r || !(req.user.role === 'teacher' || req.user.login === u.login)) return res.status(404).end();
  res.download(path.resolve('data/uploads', u.login, r.file), r.name);
});
app.get('/api/submissions', need, teacher, (req, res) => res.json({ list: Object.values(db.users).flatMap(u => (u.submissions || []).map(({ file, ...r }) => ({ ...r, login: u.login, student: u.name }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 200) }));
app.get('/api/notes', need, teacher, (req, res) => res.json({ notes: db.notes.slice(-30).reverse(), unread: db.notes.filter(n => !n.read).length }));
app.post('/api/notes/read', need, teacher, (req, res) => { db.notes.forEach(n => n.read = true); save(); res.json({}); });

// ---------- AI мұғалім (Gemini), қазір өшірулі, бірақ жұмыс істейді ----------
app.post('/api/chat', need, async (req, res) => {
  const { messages = [], lecture = '', lang = 'kk' } = req.body;
  const system = `Сен «Бағдарламаларды өңдеудің құрал-жабдықтары» пәнінің AI мұғалімісің. Қысқа түсіндір, дайын жауапты бірден берме.
Жауап тілі: ${lang === 'ru' ? 'орыс' : 'қазақ'}.\nЛекция:\n${String(lecture).slice(0, 6000)}`;
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY || '' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: messages.slice(-12).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })) })
    });
    const j = await r.json();
    if (!r.ok) return res.status(500).json({ error: j.error?.message || 'API error' });
    res.json({ reply: (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('') });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.use(express.static('public'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('http://localhost:' + PORT);
  // Телефоннан ашу үшін: сол Wi-Fi желісіндегі мекенжай
  for (const [n, list] of Object.entries(require('os').networkInterfaces())) for (const a of list)
    if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) console.log('Телефон (' + n + '): http://' + a.address + ':' + PORT);
});
