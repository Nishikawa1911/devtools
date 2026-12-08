const AI = false; // true: AI-учитель (сервердегі /api/chat)
let COURSE, ME = null, L = localStorage.lang || 'kk', cur = 0, tab = 'content', part = 'lec', view = 'course', mode = 'login', started = 0, editing = false, seen = {}, hist = [], NT = [];
const S = {
 kk: { sub: 'Цифрлық білім беру ресурсы', wk: n => n + '-апта', labs: 'Зертханалық жұмыстар', toP: 'Практикаға өту →', toW: 'Келесі апта →', toL: 'Келесі зертхана →', pr: 'Практикалық жұмыс', lb: 'Зертханалық жұмыс', sr: 'ОБӨЖ', srs: 'ОБӨЖ тапсырмалары', toS: 'Келесі ОБӨЖ →', md: 'Модуль', fS: 'Тапсырма мәтіні', vup: 'Компьютерден бейне жүктеу (MP4, WEBM, MOV)', vok: 'Бейне жүктелді ✓ Енді «Сақтау» батырмасын басыңыз', vbig: 'Файл 1 ГБ-тан аспауы керек', vbad: 'Бейне ашылмады: файл табылмады немесе форматы қолдау таппайды. Оны MP4 (H.264) форматына түрлендіріңіз немесе YouTube-қа салыңыз.', vloc: 'Бұл — компьютердегі файл жолы, сайт оны аша алмайды. «Өңдеу» → «Компьютерден бейне жүктеу» арқылы қосыңыз.', vnew: 'Бейне көрінбесе, жаңа терезеде ашыңыз ↗', pnote: 'Студент осында файлды жүктеп, оқытушыға жібереді (сіз үшін — көрсетілім).', side: 'Лекциялар', lec: 'Лекция', c: 'Лекция', v: 'Бейнесабақ', p: 'Практика', l: 'Зертхана', t: 'Тест', e: 'Материал жақында қосылады.', prog: 'Тест тапсырылды', dl: '⬇ PDF жүктеу / жаңа терезеде ашу', prev: '← Алдыңғы', next: 'Келесі →', r: 'Нәтиже', ai: '🤖 AI мұғалім', ask: 'Сұрағыңды жаз...', send: 'Жіберу', login: 'Кіру', reg: 'Тіркелу', name: 'Аты-жөні', lg: 'Логин', pw: 'Құпиясөз (кемінде 6 таңба)', noacc: 'Аккаунт жоқ па? Тіркелу', hasacc: 'Аккаунт бар ма? Кіру', out: 'Шығу', tp: 'Оқытушы кабинеті', stud: 'Студенттер', exp: 'CSV жүктеу', np: 'Жаңа құпиясөз (кемінде 6 таңба):', del: 'Студентті өшіру?', avg: 'Орташа', ttest: 'Тестке өту →', tstart: 'Тестті бастау', tq: 'сұрақ', retry: 'Қайта тапсыру', tr: 'Талпыныстар', qs: 'Бақылау сұрақтары', ed: '✏ Өңдеу', sv: 'Сақтау', cn: 'Бас тарту', up: 'Орындалған жұмысты оқытушыға жіберу', pick: 'Файл қосу (PDF, DOC, DOCX)', sendf: 'Жіберу', sentok: 'Жіберілді ✓', mysub: 'Менің жіберген жұмыстарым', big: 'Файл 10 МБ-тан аспауы керек', eq: 'Сұрақ', eo: 'Жауап', addq: '+ Сұрақ қосу', fT: 'Тақырып', fC: 'Лекция мәтіні', fP: 'Практикалық жұмыс', fL: 'Зертханалық жұмыс', fV: 'Бейне (YouTube / Google Drive сілтемесі немесе төменнен файл жүктеңіз)', fQ: 'Бақылау сұрақтары (әр жолға біреу)', fTe: 'Тест: дұрыс жауапты ● белгімен таңдаңыз', hint: 'HTML немесе жай мәтін (абзацты бос жолмен бөліңіз).', subs: 'Тапсырылған жұмыстар', none: 'Хабарлама жоқ', file: 'Файл', dt: 'Күні' },
 ru: { sub: 'Цифровой образовательный ресурс', wk: n => 'Неделя ' + n, labs: 'Лабораторные работы', toP: 'К практике →', toW: 'Следующая неделя →', toL: 'Следующая лабораторная →', pr: 'Практическая работа', lb: 'Лабораторная работа', sr: 'СРСП', srs: 'Задания СРСП', toS: 'Следующая СРСП →', md: 'Модуль', fS: 'Текст задания', vup: 'Загрузить видео с компьютера (MP4, WEBM, MOV)', vok: 'Видео загружено ✓ Теперь нажмите «Сохранить»', vbig: 'Файл не должен превышать 1 ГБ', vbad: 'Видео не открылось: файл не найден или формат не поддерживается. Переведите его в MP4 (H.264) или загрузите на YouTube.', vloc: 'Это путь к файлу на компьютере, сайт не может его открыть. Добавьте видео через «Редактировать» → «Загрузить видео с компьютера».', vnew: 'Если видео не видно, откройте в новой вкладке ↗', pnote: 'Здесь студент загружает файл и отправляет преподавателю (для вас — просмотр).', side: 'Лекции', lec: 'Лекция', c: 'Лекция', v: 'Видеоурок', p: 'Практика', l: 'Лабораторная', t: 'Тест', e: 'Материал скоро будет добавлен.', prog: 'Тестов сдано', dl: '⬇ Скачать PDF / открыть в новой вкладке', prev: '← Предыдущая', next: 'Следующая →', r: 'Результат', ai: '🤖 AI-учитель', ask: 'Напишите вопрос...', send: 'Отправить', login: 'Войти', reg: 'Регистрация', name: 'ФИО', lg: 'Логин', pw: 'Пароль (минимум 6 символов)', noacc: 'Нет аккаунта? Регистрация', hasacc: 'Есть аккаунт? Войти', out: 'Выйти', tp: 'Кабинет преподавателя', stud: 'Студенты', exp: 'Скачать CSV', np: 'Новый пароль (минимум 6 символов):', del: 'Удалить студента?', avg: 'Средний', ttest: 'Перейти к тесту →', tstart: 'Начать тест', tq: 'вопросов', retry: 'Пересдать', tr: 'Попытки', qs: 'Контрольные вопросы', ed: '✏ Редактировать', sv: 'Сохранить', cn: 'Отмена', up: 'Отправить выполненную работу преподавателю', pick: 'Добавить файл (PDF, DOC, DOCX)', sendf: 'Отправить', sentok: 'Отправлено ✓', mysub: 'Мои отправленные работы', big: 'Файл не должен превышать 10 МБ', eq: 'Вопрос', eo: 'Ответ', addq: '+ Добавить вопрос', fT: 'Название', fC: 'Текст лекции', fP: 'Практическая работа', fL: 'Лабораторная работа', fV: 'Видео (ссылка YouTube / Google Drive или загрузите файл ниже)', fQ: 'Контрольные вопросы (по одному в строке)', fTe: 'Тест: отметьте правильный ответ ●', hint: 'HTML или простой текст (абзацы разделяйте пустой строкой).', subs: 'Сданные работы', none: 'Уведомлений нет', file: 'Файл', dt: 'Дата' }
};
const t = x => (x && typeof x === 'object' && !Array.isArray(x)) ? x[L] : x;
const $ = id => document.getElementById(id);
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = d => new Date(d).toLocaleString(L === 'kk' ? 'kk-KZ' : 'ru-RU', { dateStyle: 'short', timeStyle: 'short' });
const sc = () => (ME && ME.progress) || {};
const isT = () => ME && ME.role === 'teacher';
const has = (l, k) => k === 'content' ? !!(t(l.pdf) || t(l.content)) : k === 'video' ? !!t(l.video) : k === 'test' ? l.test.length > 0 : !!t(l[k]);
const kn = k => S[L][{ lab: 'l', srsp: 'sr' }[k] || 'p']; // жұмыс түрінің атауы
const embed = u => {
  const m = /youtu/i.test(u) && u.match(/(?:[?&]v=|youtu\.be\/|\/(?:shorts|embed|live)\/)([\w-]{11})/); if (m) return 'https://www.youtube.com/embed/' + m[1];
  const g = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]+)/); return g ? 'https://drive.google.com/file/d/' + g[1] + '/preview' : u;
};
const isLocal = u => /^(["']?[a-z]:[\\/]|file:|\\\\)/i.test(u);
function videoView(box, src) {
  const s = S[L], u = ((src.match(/<iframe[^>]+src=["']([^"']+)/i) || [])[1] || src).trim().replace(/\\/g, m => isLocal(src) ? m : '/').replace(/^\/?public\//, '/');
  if (isLocal(u)) { box.innerHTML = '<p class="empty">⚠ ' + s.vloc + '</p>'; return; }
  if (/\.(mp4|webm|mov|m4v)([?#]|$)/i.test(u)) {
    box.innerHTML = '<video class="vid" controls playsinline preload="metadata"></video><div class="msg"></div>';
    const v = box.firstChild, bad = () => { box.querySelector('.msg').textContent = '⚠ ' + s.vbad; };
    v.onerror = bad; v.onloadedmetadata = () => { if (!v.videoWidth) bad(); }; v.src = u; return;
  }
  const w = /^https?:\/\//i.test(u) ? u : 'https://' + u.replace(/^[a-z]+:/i, '').replace(/^\/+/, '');
  box.innerHTML = '<iframe class="vid" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="' + esc(embed(w)) + '"></iframe><a class="dl" target="_blank" rel="noopener" href="' + esc(w) + '">' + s.vnew + '</a>';
}
// Жүктемес бұрын браузер бейнені көрсете ала ма, тексереді
const canPlay = f => new Promise(r => { const v = document.createElement('video'), u = URL.createObjectURL(f), end = x => { clearTimeout(tm); URL.revokeObjectURL(u); r(x); }, tm = setTimeout(() => end(true), 15000); v.preload = 'metadata'; v.onloadedmetadata = () => end(v.videoWidth > 0); v.onerror = () => end(false); v.src = u; });
function videoUpload() {
  const s = S[L], d = document.createElement('div'); d.innerHTML = '<label class="clip" style="margin-top:10px">🎬 <span>' + s.vup + '</span><input type="file" accept="video/*,.mp4,.webm,.mov,.m4v" hidden></label><div class="msg"></div>';
  const inp = d.querySelector('input'), msg = d.querySelector('.msg'), sv = $('es');
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; inp.value = '';
    if (f.size > 1024 ** 3) { msg.textContent = '⚠ ' + s.vbig; return; }
    sv.disabled = inp.disabled = true; msg.textContent = '…';
    const done = x => { msg.textContent = x; sv.disabled = inp.disabled = false; };
    if (!await canPlay(f)) return done('⚠ ' + s.vbad);
    const x = new XMLHttpRequest(); x.open('POST', '/api/video?name=' + encodeURIComponent(f.name)); x.setRequestHeader('content-type', 'application/octet-stream');
    x.upload.onprogress = e => { if (e.lengthComputable) msg.textContent = Math.round(e.loaded / e.total * 100) + '%'; };
    x.onerror = () => done('⚠ network error');
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch (e) {} if (x.status === 200 && j.url) { $('e5').value = j.url; done(s.vok); } else done('⚠ ' + (j.error || x.status)); };
    x.send(f);
  };
  $('e5').after(d);
}
async function api(u, m = 'GET', b) {
  const r = await fetch(u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.status); return j;
}

function head() {
  const s = S[L], n = COURSE ? COURSE.lectures.length : 15, d = Object.keys(sc()).length;
  $('ttl').textContent = COURSE ? t(COURSE.title) : ''; $('sub').textContent = s.sub;
  $('prog').hidden = !ME || isT(); $('prog').innerHTML = s.prog + ': ' + d + ' / ' + n + '<div class="bar"><i style="width:' + (d / n * 100) + '%"></i></div>';
  $('who').textContent = ME ? ME.name : ''; $('out').textContent = s.out; $('out').hidden = !ME; $('bell').hidden = !isT();
  document.querySelectorAll('.lg button').forEach(b => b.className = b.dataset.l === L ? 'on' : '');
  $('sh').textContent = s.side; $('nav').innerHTML = '';
  if (!COURSE || !ME) return;
  const nav = $('nav'), subs = (l, k) => (ME.submissions || []).some(x => x.lecture === l.id && x.kind === k);
  const go = (i, p) => { cur = i; part = p; tab = 'content'; started = 0; view = 'course'; editing = false; render(); window.scrollTo(0, 0); };
  const item = (ic, txt, on, done, off, fn) => { const b = document.createElement('button'); b.className = (on ? 'on ' : '') + (done ? 'done ' : '') + (off ? 'off' : ''); b.innerHTML = '<span class="n">' + (done ? '✓' : ic) + '</span><span></span>'; b.lastChild.textContent = txt; b.onclick = fn; nav.appendChild(b); };
  const hd = txt => { const h = document.createElement('div'); h.className = 'wkh'; h.textContent = txt; nav.appendChild(h); };
  if (isT()) item('👨‍🏫', s.tp, view === 'teacher', false, false, () => { view = 'teacher'; render(); });
  COURSE.lectures.forEach((l, i) => {
    hd(s.wk(l.id)); const on = view === 'course' && i === cur;
    item('📖', t(l.title).replace(/^\d+\.\s*/, ''), on && part === 'lec', l.test.length && sc()[l.id], false, () => go(i, 'lec'));
    item('✍', s.p + ' ' + l.id, on && part === 'prac', subs(l, 'practice'), !t(l.practice), () => go(i, 'prac'));
  });
  const labs = COURSE.lectures.filter(l => t(l.lab));
  if (labs.length) { hd('🧪 ' + s.labs); labs.forEach(l => item('🧪', s.l + ' ' + l.id, view === 'course' && cur === l.id - 1 && part === 'lab', subs(l, 'lab'), false, () => go(l.id - 1, 'lab'))); }
  const srsp = COURSE.srsp || [];
  if (srsp.length) { hd('📝 ' + s.srs); srsp.forEach((x, i) => item('📝', s.sr + ' ' + x.id, view === 'course' && cur === i && part === 'srsp', subs(x, 'srsp'), false, () => go(i, 'srsp'))); }
}
function render() {
  if (!ME) { authUI(); return; }
  head(); if (!COURSE) return;
  $('open').hidden = !AI || !$('chat').hidden; $('open').textContent = S[L].ai; $('ct').textContent = S[L].ai; $('inp').placeholder = S[L].ask; $('snd').textContent = S[L].send;
  if (view === 'teacher') return teacherView();
  const sr = part === 'srsp', l = (sr ? COURSE.srsp : COURSE.lectures)[cur], s = S[L], kinds = { lec: s.c, prac: s.pr, lab: s.lb, srsp: s.sr };
  if (!sr && ME.role === 'student' && !seen[l.id] && !ME.viewed[l.id]) { seen[l.id] = 1; ME.viewed[l.id] = 1; api('/api/viewed', 'POST', { lectureId: l.id }).catch(() => {}); }
  if (editing) return sr ? srspEditor(l) : editor(l);
  const m = $('main');
  m.innerHTML = '<div class="kick"></div><h2></h2>' + (part === 'lec' ? '<div class="tabs"></div>' : '') + '<div class="box"></div><div class="pn"></div>';
  m.querySelector('.kick').textContent = sr ? s.srs : s.wk(l.id) + ' · ' + kinds[part];
  m.querySelector('h2').textContent = part === 'lec' ? t(l.title) : kinds[part] + ' №' + l.id;
  if (isT()) { const eb = document.createElement('button'); eb.className = 'dlb'; eb.textContent = s.ed; eb.onclick = () => { editing = true; render(); }; m.querySelector('.kick').appendChild(eb); }
  const box = m.querySelector('.box');
  if (part === 'lec') {
    const tabs = m.querySelector('.tabs');
    [['content', s.c], ['video', s.v], ['test', s.t]].forEach(([k, n]) => {
      const b = document.createElement('button'); b.textContent = n; b.className = (k === tab ? 'on ' : '') + (has(l, k) ? '' : 'no');
      b.onclick = () => { tab = k; started = 0; render(); }; tabs.appendChild(b);
    });
    if (!has(l, tab)) box.innerHTML = '<p class="empty">' + s.e + '</p>';
    else if (tab === 'test') testView(box, l);
    else if (tab === 'video') videoView(box, t(l.video));
    else {
      let h = ''; if (t(l.pdf)) h += '<a class="dl" target="_blank" href="' + esc(t(l.pdf)) + '">' + s.dl + '</a><iframe class="pdf" src="' + esc(t(l.pdf)) + '"></iframe>';
      box.innerHTML = h + (t(l.content) || '');
      if (l.test.length) { const gb = document.createElement('button'); gb.className = 'dlb big'; gb.textContent = s.ttest; gb.onclick = () => { tab = 'test'; started = 0; render(); window.scrollTo(0, 0); }; box.appendChild(gb); }
    }
  } else if (sr) {
    box.innerHTML = '<p><b>' + s.md + ':</b> ' + esc(l.title) + '</p>' + (l.text || '<p class="empty">' + s.e + '</p>');
    subBlock(box, l, 'srsp');
  } else {
    const k = part === 'prac' ? 'practice' : 'lab';
    box.innerHTML = t(l[k]) || '<p class="empty">' + s.e + '</p>';
    subBlock(box, l, k);
  }
  const lab = part === 'lab', seq = [];
  if (sr) COURSE.srsp.forEach((x, i) => seq.push([i, 'srsp']));
  else COURSE.lectures.forEach((x, i) => { if (lab) { if (t(x.lab)) seq.push([i, 'lab']); } else seq.push([i, 'lec'], [i, 'prac']); });
  const k = seq.findIndex(q => q[0] === cur && q[1] === part), pn = m.querySelector('.pn'), nx = seq[k + 1];
  [[seq[k - 1], s.prev, ''], [nx, sr ? s.toS : lab ? s.toL : (nx && nx[1] === 'prac' ? s.toP : s.toW), 'nx']].forEach(([q, n, c]) => {
    const b = document.createElement('button'); b.textContent = n; b.className = c;
    if (q) b.onclick = () => { cur = q[0]; part = q[1]; tab = 'content'; started = 0; render(); window.scrollTo(0, 0); }; else b.style.visibility = 'hidden';
    pn.appendChild(b);
  });
}

function testView(box, l) {
  const s = S[L], h = (ME.history || {})[l.id] || [];
  if (started !== l.id) {
    box.innerHTML = '<p><b>' + l.test.length + ' ' + s.tq + '</b></p>' + (h.length ? '<h3>' + s.tr + '</h3><ul>' + h.map((x, i) => '<li>' + (i + 1) + '. <b>' + x.s + ' / ' + x.t + '</b> · ' + fmt(x.d) + '</li>').join('') + '</ul>' : '');
    const b = document.createElement('button'); b.className = 'dlb big'; b.textContent = s.tstart; b.onclick = () => { started = l.id; render(); }; box.appendChild(b); return;
  }
  let ok = 0, n = 0; const res = document.createElement('div'); res.className = 'res'; res.hidden = true;
  l.test.forEach((q, i) => {
    const d = document.createElement('div'); d.className = 'qq'; d.innerHTML = '<b></b>'; d.firstChild.textContent = (i + 1) + '. ' + q.q;
    const bs = [];
    q.o.forEach((o, j) => {
      const b = document.createElement('button'); b.className = 'opt'; b.textContent = o; bs.push(b);
      b.onclick = () => {
        bs.forEach(x => x.disabled = true);
        if (j === q.a) { b.classList.add('ok'); ok++; } else { b.classList.add('bad'); bs[q.a].classList.add('ok'); }
        if (++n < l.test.length) return;
        res.hidden = false; res.textContent = s.r + ': ' + ok + ' / ' + n + ' (' + Math.round(ok / n * 100) + '%)';
        api('/api/progress', 'POST', { lectureId: l.id, score: ok, total: n }).then(r => { ME.progress[l.id] = r.progress; (ME.history = ME.history || {})[l.id] = r.history; head(); }).catch(() => {});
        const rb = document.createElement('button'); rb.className = 'dlb'; rb.textContent = s.retry; rb.onclick = render; res.appendChild(document.createElement('br')); res.appendChild(rb);
      };
      d.appendChild(b);
    });
    box.appendChild(d);
  });
  box.appendChild(res);
}

function subBlock(box, l, kind) {
  const s = S[L], d = document.createElement('div'); d.className = 'sub';
  d.innerHTML = '<h3>' + s.up + '</h3><div class="subrow"><label class="clip">📎 <span>' + s.pick + '</span><input type="file" accept=".pdf,.doc,.docx" hidden></label><button class="dlb big" disabled>' + s.sendf + '</button></div><div class="msg"></div><div class="mine"></div>';
  const inp = d.querySelector('input'), btn = d.querySelector('.dlb'), msg = d.querySelector('.msg'), mine = d.querySelector('.mine'), sp = d.querySelector('span');
  const list = () => { const a = (ME.submissions || []).filter(x => x.lecture === l.id && x.kind === kind); mine.innerHTML = a.length ? '<h4>' + s.mysub + '</h4><ul>' + a.map(x => '<li>✓ ' + esc(x.name) + ' · ' + fmt(x.date) + '</li>').join('') + '</ul>' : ''; };
  inp.onchange = () => { const f = inp.files[0]; sp.textContent = f ? f.name : s.pick; btn.disabled = !f; msg.textContent = f && f.size > 1e7 ? '⚠ ' + s.big : ''; if (f && f.size > 1e7) btn.disabled = true; };
  btn.onclick = async () => {
    const f = inp.files[0]; if (!f) return; btn.disabled = true; msg.textContent = '…';
    try {
      const r = await fetch('/api/submit?lecture=' + l.id + '&kind=' + kind + '&name=' + encodeURIComponent(f.name), { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: f });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status);
      (ME.submissions = ME.submissions || []).push(j.submission); msg.textContent = s.sentok; inp.value = ''; sp.textContent = s.pick; list();
    } catch (e) { msg.textContent = '⚠ ' + e.message; btn.disabled = false; }
  };
  if (isT()) { inp.disabled = true; btn.disabled = true; d.querySelector('.clip').style.opacity = .6; msg.textContent = s.pnote; }
  list(); box.appendChild(d);
}

const ph = v => /</.test(v) ? v : v.split(/\n\s*\n/).filter(x => x.trim()).map(x => '<p>' + esc(x.trim()) + '</p>').join('');
function srspEditor(x) {
  const s = S[L];
  $('main').innerHTML = '<div class="kick">' + s.ed + ' · ' + s.sr + ' ' + x.id + '</div><p class="empty" style="text-align:left">' + s.hint + '</p><label class="fl">' + s.md + '</label><input class="ti" id="e1"><label class="fl">' + s.fS + '</label><textarea class="ta" id="e2" rows="12"></textarea><div class="pn"><button id="ec">' + s.cn + '</button><button class="dlb big" id="es">' + s.sv + '</button></div><div class="msg" id="em"></div>';
  $('e1').value = x.title; $('e2').value = x.text || '';
  $('ec').onclick = () => { editing = false; render(); };
  $('es').onclick = async () => {
    try { Object.assign(x, await api('/api/srsp/' + x.id, 'PUT', { title: $('e1').value, text: ph($('e2').value) })); editing = false; render(); }
    catch (e) { $('em').textContent = '⚠ ' + e.message; }
  };
}

function editor(l) {
  const s = S[L], m = $('main'); let tq = JSON.parse(JSON.stringify(l.test || []));
  const f = (lab, id, rows) => '<label class="fl">' + lab + '</label>' + (rows ? '<textarea class="ta" id="' + id + '" rows="' + rows + '"></textarea>' : '<input class="ti" id="' + id + '">');
  m.innerHTML = '<div class="kick">' + s.ed + ' · ' + s.lec + ' ' + l.id + '</div><p class="empty" style="text-align:left">' + s.hint + '</p>' + f(s.fT, 'e1') + f(s.fC, 'e2', 14) + f(s.fP, 'e3', 8) + f(s.fL, 'e4', 8) + f(s.fV, 'e5') +
    '<label class="fl">' + s.fTe + '</label><div id="tq"></div><button class="dlb" id="aq">' + s.addq + '</button><div class="pn"><button id="ec">' + s.cn + '</button><button class="dlb big" id="es">' + s.sv + '</button></div><div class="msg" id="em"></div>';
  $('e1').value = l.title; $('e2').value = l.content || ''; $('e3').value = l.practice || ''; $('e4').value = l.lab || ''; $('e5').value = l.video || ''; videoUpload();
  const T = $('tq');
  const read = () => { tq = [...T.children].map(d => ({ q: d.querySelector('.q').value.trim(), o: [...d.querySelectorAll('.o')].map(x => x.value.trim()), a: +(d.querySelector('input[type=radio]:checked') || { value: 0 }).value })); };
  const draw = () => {
    T.innerHTML = '';
    tq.forEach((q, i) => {
      const d = document.createElement('div'); d.className = 'box tqe';
      d.innerHTML = '<input class="ti q" placeholder="' + s.eq + '">' + [0, 1, 2, 3].map(j => '<label class="op"><input type="radio" name="r' + i + '" value="' + j + '"><input class="ti o" placeholder="' + s.eo + ' ' + (j + 1) + '"></label>').join('') + '<button class="x">🗑</button>';
      d.querySelector('.q').value = q.q; d.querySelectorAll('.o').forEach((x, j) => x.value = q.o[j] || ''); d.querySelectorAll('input[type=radio]')[q.a || 0].checked = true;
      d.querySelector('.x').onclick = () => { read(); tq.splice(i, 1); draw(); }; T.appendChild(d);
    });
  };
  $('aq').onclick = () => { read(); tq.push({ q: '', o: ['', '', '', ''], a: 0 }); draw(); };
  $('ec').onclick = () => { editing = false; render(); };
  $('es').onclick = async () => {
    read();
    const test = tq.map(q => { const o = q.o.map((x, j) => [x, j]).filter(p => p[0]); return { q: q.q, o: o.map(p => p[0]), a: o.findIndex(p => p[1] === q.a) }; }).filter(q => q.q && q.o.length >= 2 && q.a >= 0);
    try {
      Object.assign(l, await api('/api/lecture/' + l.id, 'PUT', { title: $('e1').value, content: ph($('e2').value), practice: ph($('e3').value), lab: ph($('e4').value), video: $('e5').value.trim(), test }));
      editing = false; render();
    } catch (e) { $('em').textContent = '⚠ ' + e.message; }
  };
  draw();
}

async function teacherView() {
  const s = S[L], m = $('main'), ls = COURSE.lectures;
  m.innerHTML = '<div class="kick">' + s.tp + '</div><h2>' + s.stud + '</h2><div class="box" style="overflow-x:auto"></div><h2>' + s.subs + '</h2><div class="box" style="overflow-x:auto"></div>';
  const [b1, b2] = m.querySelectorAll('.box'); let st, sb;
  try { st = (await api('/api/students')).students; sb = (await api('/api/submissions')).list; } catch (e) { b1.textContent = e.message; return; }
  const rows = st.map(u => {
    const dn = ls.filter(l => u.progress[l.id] && u.progress[l.id].total);
    const avg = dn.length ? Math.round(dn.reduce((a, l) => a + u.progress[l.id].score / u.progress[l.id].total, 0) / dn.length * 100) + '%' : '–';
    return { u, avg, cells: ls.map(l => { const p = u.progress[l.id]; return p && p.total ? p.score + '/' + p.total : (u.viewed[l.id] ? '•' : '–'); }) };
  });
  b1.innerHTML = st.length ? '<table class="tbl"><tr><th>' + s.name + '</th><th>' + s.lg + '</th>' + ls.map(l => '<th>' + l.id + '</th>').join('') + '<th>' + s.avg + '</th><th></th></tr>' +
    rows.map(r => '<tr><td>' + esc(r.u.name) + '</td><td>' + esc(r.u.login) + '</td>' + r.cells.map((c, i) => '<td title="' + esc(((r.u.history || {})[ls[i].id] || []).map(h => h.s + '/' + h.t).join(', ')) + '">' + c + '</td>').join('') + '<td>' + r.avg + '</td><td><button data-a="pw" data-u="' + esc(r.u.login) + '">🔑</button> <button data-a="del" data-u="' + esc(r.u.login) + '">🗑</button></td></tr>').join('') +
    '</table><button class="dlb" id="csv">' + s.exp + '</button>' : '<p class="empty">—</p>';
  b2.innerHTML = sb.length ? '<table class="tbl"><tr><th>' + s.name + '</th><th>№</th><th>' + s.file + '</th><th>' + s.dt + '</th></tr>' + sb.map(x => '<tr><td>' + esc(x.student) + '</td><td>' + kn(x.kind) + ' ' + x.lecture + '</td><td><a href="/api/file/' + encodeURIComponent(x.login) + '/' + x.id + '">' + esc(x.name) + '</a></td><td>' + fmt(x.date) + '</td></tr>').join('') + '</table>' : '<p class="empty">—</p>';
  b1.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'csv') {
      const csv = [[s.name, s.lg].concat(ls.map(l => l.id), [s.avg])].concat(rows.map(r => [r.u.name, r.u.login].concat(r.cells, [r.avg]))).map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'students.csv'; a.click(); return;
    }
    try {
      if (b.dataset.a === 'pw') { const p = prompt(s.np); if (p) await api('/api/students/' + b.dataset.u + '/password', 'POST', { password: p }); }
      if (b.dataset.a === 'del' && confirm(s.del + ' ' + b.dataset.u)) { await api('/api/students/' + b.dataset.u, 'DELETE'); teacherView(); }
    } catch (er) { alert(er.message); }
  };
}

async function notes() {
  if (!isT()) return;
  try { const r = await api('/api/notes'); NT = r.notes; $('bn').textContent = r.unread; $('bn').hidden = !r.unread; } catch (e) {}
}
$('bell').onclick = async () => {
  const p = $('np'), s = S[L]; p.hidden = !p.hidden; if (p.hidden) return;
  await notes();
  p.innerHTML = NT.length ? NT.map(n => '<a class="nt ' + (n.read ? '' : 'new') + '" href="/api/file/' + encodeURIComponent(n.login) + '/' + n.id + '"><b>' + esc(n.student) + '</b>: ' + kn(n.kind) + ' №' + n.lecture + '<small>' + esc(n.fname) + ' · ' + fmt(n.date) + '</small></a>').join('') : '<div class="nt">' + s.none + '</div>';
  api('/api/notes/read', 'POST').catch(() => {}); $('bn').hidden = true;
};
document.addEventListener('click', e => { if (!e.target.closest('#np') && !e.target.closest('#bell')) $('np').hidden = true; });
setInterval(notes, 20000);

function authUI() {
  const s = S[L]; $('auth').hidden = !!ME; head();
  $('at').textContent = mode === 'login' ? s.login : s.reg; $('an').hidden = mode === 'login';
  $('an').placeholder = s.name; $('al').placeholder = s.lg; $('ap').placeholder = s.pw; $('ab').textContent = mode === 'login' ? s.login : s.reg;
  $('as').textContent = mode === 'login' ? s.noacc : s.hasacc; $('ae').textContent = '';
}
async function submitAuth() {
  try {
    ME = await api('/api/' + (mode === 'login' ? 'login' : 'register'), 'POST', { name: $('an').value, login: $('al').value, password: $('ap').value });
    COURSE = await api('/api/course'); $('ap').value = ''; $('auth').hidden = true; render(); notes();
  } catch (e) { ME = null; $('ae').textContent = e.message; }
}
function say(x, who) { const d = document.createElement('div'); d.className = 'm ' + who; d.textContent = x; $('log').appendChild(d); $('log').scrollTop = 1e9; }
async function send() {
  const v = $('inp').value.trim(); if (!v) return; $('inp').value = ''; say(v, 'u'); hist.push({ role: 'user', content: v });
  const l = (part === 'srsp' ? COURSE.srsp : COURSE.lectures)[cur], lecture = t(l.title) + '\n' + String(t(l.content) || l.text || '').replace(/<[^>]+>/g, ' ');
  try {
    const j = await api('/api/chat', 'POST', { messages: hist, lecture, lang: L });
    say(j.reply, 'a'); hist.push({ role: 'assistant', content: j.reply });
  } catch (e) { say('⚠ ' + e.message, 'a'); hist.pop(); }
}
$('open').onclick = () => { $('chat').hidden = false; $('open').hidden = true; };
$('cx').onclick = () => { $('chat').hidden = true; $('open').hidden = !AI; };
$('snd').onclick = send; $('inp').onkeydown = e => { if (e.key === 'Enter') send(); };
$('ab').onclick = submitAuth; $('ap').onkeydown = e => { if (e.key === 'Enter') submitAuth(); };
$('as').onclick = e => { e.preventDefault(); mode = mode === 'login' ? 'register' : 'login'; authUI(); };
$('out').onclick = () => api('/api/logout', 'POST').then(() => { ME = null; COURSE = null; view = 'course'; mode = 'login'; authUI(); });
document.querySelectorAll('.lg button').forEach(b => b.onclick = () => { L = b.dataset.l; localStorage.lang = L; render(); });
(async () => { try { ME = await api('/api/me'); COURSE = await api('/api/course'); render(); notes(); } catch (e) { ME = null; authUI(); } })();

// Телефондағы мәзір: ☰ ашады/жабады, бөлім таңдалғанда өзі жабылады
const menu = on => { document.body.classList.toggle('menu', on); $('mb').setAttribute('aria-expanded', String(on)); if (on) scrollTo(0, 0); };
$('mb').onclick = () => menu(!document.body.classList.contains('menu'));
$('nav').addEventListener('click', e => { if (e.target.closest('button') && document.body.classList.contains('menu')) { menu(false); scrollTo(0, 0); } }, true);
