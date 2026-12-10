/* Latihan hafalan kata per kategori: hafalkan daftar, kerjakan tugas pengalih, lalu jawab
   "kata berawalan huruf X termasuk kategori apa". Daftar kata dibuat untuk latihan ini. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var POOL = {
    'Buah': ['Apel', 'Belimbing', 'Ceri', 'Duku', 'Gandaria', 'Jambu', 'Kedondong', 'Leci', 'Mangga', 'Nanas', 'Pepaya', 'Rambutan', 'Salak', 'Tomat', 'Lengkeng', 'Durian'],
    'Profesi': ['Arsitek', 'Bidan', 'Dokter', 'Editor', 'Guru', 'Hakim', 'Insinyur', 'Jaksa', 'Koki', 'Montir', 'Notaris', 'Pilot', 'Satpam', 'Wartawan', 'Apoteker', 'Teknisi'],
    'Kota': ['Ambon', 'Bandung', 'Cirebon', 'Denpasar', 'Garut', 'Jambi', 'Kupang', 'Madiun', 'Padang', 'Semarang', 'Tegal', 'Yogyakarta', 'Bogor', 'Kediri', 'Lumajang', 'Manado'],
    'Alat dapur': ['Baskom', 'Cobek', 'Dandang', 'Garpu', 'Irus', 'Kuali', 'Lesung', 'Mangkuk', 'Panci', 'Rantang', 'Sendok', 'Teko', 'Wajan', 'Ulekan', 'Talenan', 'Parutan'],
    'Olahraga': ['Atletik', 'Catur', 'Dayung', 'Golf', 'Hoki', 'Judo', 'Karate', 'Lari', 'Panahan', 'Renang', 'Senam', 'Tenis', 'Voli', 'Yoga', 'Bulu tangkis', 'Gulat'],
    'Hewan laut': ['Cumi', 'Gurita', 'Hiu', 'Kepiting', 'Lobster', 'Marlin', 'Paus', 'Rajungan', 'Teri', 'Udang', 'Bawal', 'Dugong', 'Kerapu', 'Tongkol', 'Napoleon', 'Sotong'],
    'Alat musik': ['Angklung', 'Bonang', 'Cello', 'Drum', 'Gitar', 'Harpa', 'Kecapi', 'Mandolin', 'Piano', 'Rebab', 'Saksofon', 'Terompet', 'Ukulele', 'Viola', 'Seruling', 'Gendang'],
    'Pakaian': ['Blus', 'Celana', 'Daster', 'Jaket', 'Kemeja', 'Mantel', 'Rok', 'Sarung', 'Toga', 'Kebaya', 'Gamis', 'Piama', 'Rompi', 'Jas', 'Overal', 'Hoodie'],
    'Kendaraan': ['Andong', 'Becak', 'Delman', 'Kereta', 'Mobil', 'Ojek', 'Pesawat', 'Sepeda', 'Truk', 'Bajaj', 'Helikopter', 'Kapal', 'Gerobak', 'Trem', 'Vespa', 'Feri'],
    'Alat kantor': ['Amplop', 'Binder', 'Cutter', 'Gunting', 'Kalkulator', 'Lakban', 'Map', 'Penggaris', 'Stapler', 'Tinta', 'Pena', 'Klip', 'Rautan', 'Isolasi', 'Notes', 'Ordner']
  };
  var NCAT = 5, NWORD = 4, LET = ['A', 'B', 'C', 'D', 'E'];
  var memorize = 180, pause = 60, phase = 'idle', timer = 0, endAt = 0;
  var list = null, qs = [], qi = 0, picks = [], pa = 0, pb = 0, pDone = 0, pRight = 0;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // 5 kategori × 4 kata, semua huruf awal berbeda, supaya tiap soal punya satu jawaban.
  function makeList() {
    for (var tries = 0; tries < 400; tries++) {
      var cats = shuffle(Object.keys(POOL)).slice(0, NCAT), used = {}, out = [], ok = true;
      for (var c = 0; c < cats.length && ok; c++) {
        var words = shuffle(POOL[cats[c]]).filter(function (w) { var k = w[0]; if (used[k]) return false; return true; });
        var take = [];
        for (var i = 0; i < words.length && take.length < NWORD; i++) if (!used[words[i][0]]) { used[words[i][0]] = 1; take.push(words[i]); }
        if (take.length < NWORD) ok = false; else out.push({ cat: cats[c], words: take });
      }
      if (ok) return out;
    }
    return null;
  }

  function show(id) { ['hIntro', 'hMem', 'hPause', 'hQuiz'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function countdown(sec, el, done) {
    clearInterval(timer); endAt = Date.now() + sec * 1000;
    var tick = function () {
      var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      el.textContent = fmt(left);
      if (left === 0) { clearInterval(timer); done(); }
    };
    tick(); timer = setInterval(tick, 250);
  }

  function start() {
    list = makeList(); if (!list) return;
    $('hResult').innerHTML = '';
    $('hList').innerHTML = list.map(function (g) {
      return '<div class="mem-cat"><h3>' + esc(g.cat) + '</h3><ul>' + g.words.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    phase = 'mem'; show('hMem');
    $('hMem').scrollIntoView({ block: 'nearest' });
    countdown(memorize, $('hMemLeft'), toPause);
  }

  // Tugas pengalih: jumlahkan dua angka, pilih angka satuannya (seperti Pauli).
  function nextSum() { pa = Math.floor(Math.random() * 10); pb = Math.floor(Math.random() * 10); $('hSum').textContent = pa + ' + ' + pb; }
  function toPause() {
    if (!pause) { toQuiz(); return; }
    phase = 'pause'; pDone = 0; pRight = 0; $('hPauseStat').textContent = '0 dijawab';
    show('hPause'); nextSum();
    countdown(pause, $('hPauseLeft'), toQuiz);
  }
  function pauseAnswer(d) {
    if (phase !== 'pause') return;
    pDone++; if ((pa + pb) % 10 === d) pRight++;
    $('hPauseStat').textContent = pDone + ' dijawab, ' + pRight + ' benar';
    nextSum();
  }

  function toQuiz() {
    clearInterval(timer); phase = 'quiz'; qi = 0; picks = [];
    var cats = list.map(function (g) { return g.cat; });
    qs = shuffle([].concat.apply([], list.map(function (g) { return g.words.map(function (w) { return { w: w, cat: g.cat }; }); })));
    $('hOpts').innerHTML = cats.map(function (c, i) {
      return '<button class="fc-opt" type="button" data-i="' + i + '"><span class="let" aria-hidden="true">' + LET[i] + '</span><span class="fc-t">' + esc(c) + '</span></button>';
    }).join('');
    $('hOpts').querySelectorAll('button').forEach(function (b) { b.onclick = function () { pick(+b.dataset.i); }; });
    show('hQuiz'); ask();
  }
  function ask() {
    var q = qs[qi];
    $('hNo').textContent = (qi + 1) + '/' + qs.length;
    $('hFill').style.width = (qi / qs.length * 100) + '%';
    $('hQ').innerHTML = 'Kata yang berawalan huruf <b>' + q.w[0] + '</b> termasuk kategori …';
  }
  function pick(i) {
    if (phase !== 'quiz') return;
    picks.push(list[i].cat); qi++;
    if (qi < qs.length) ask(); else finish();
  }

  function finish() {
    phase = 'idle'; show('hIntro'); $('hStart').textContent = 'Mulai lagi (daftar baru)';
    var right = 0, per = {};
    list.forEach(function (g) { per[g.cat] = { n: 0, r: 0 }; });
    var rows = qs.map(function (q, i) {
      var ok = picks[i] === q.cat; if (ok) right++;
      per[q.cat].n++; if (ok) per[q.cat].r++;
      return '<tr' + (ok ? '' : ' class="miss"') + '><td>' + q.w[0] + '</td><td>' + esc(q.w) + '</td><td>' + esc(q.cat) + '</td><td>' + (ok ? 'Benar' : 'Salah: ' + esc(picks[i])) + '</td></tr>';
    }).join('');
    var weak = Object.keys(per).filter(function (c) { return per[c].r < per[c].n; });
    var best = null; try { best = JSON.parse(localStorage.getItem('psikotes:hafalan')); } catch (e) {}
    var rec = { right: right, n: qs.length, mem: memorize };
    if (!best || right / qs.length > best.right / best.n) { try { localStorage.setItem('psikotes:hafalan', JSON.stringify(rec)); } catch (e) {} }
    $('hResult').innerHTML = '<section class="result"><h2>Hasil latihan hafalan</h2>' +
      '<div class="score">' + right + '/' + qs.length + ' <small>(' + Math.round(right / qs.length * 100) + '% benar)</small></div>' +
      '<p>Waktu menghafal ' + fmt(memorize) + (pause ? ', jeda ' + fmt(pause) + ' (pengalih: ' + pRight + ' dari ' + pDone + ' benar)' : ', tanpa jeda') + '.' +
      (best && best.n ? ' Skor terbaik sebelumnya di perangkat ini: ' + best.right + '/' + best.n + '.' : '') + '</p>' +
      (weak.length ? '<p>Kategori yang masih tertukar: <b>' + weak.map(esc).join(', ') + '</b>. Di putaran berikutnya, buat satu kalimat untuk huruf awal kategori itu.</p>' : '<p>Semua benar. Coba waktu menghafal 2 menit.</p>') +
      '<h3>Jawaban</h3><div class="tbl"><table><thead><tr><th>Huruf</th><th>Kata</th><th>Kategori</th><th>Jawabanmu</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>';
    $('hResult').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function seg(attr, set) {
    document.querySelectorAll('[' + attr + ']').forEach(function (b) {
      b.onclick = function () {
        if (phase !== 'idle') return;
        set(+b.getAttribute(attr));
        document.querySelectorAll('[' + attr + ']').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      };
    });
  }
  seg('data-hmem', function (v) { memorize = v; });
  seg('data-hpause', function (v) { pause = v; });

  var keys = $('hKeys');
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (d) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = d;
    b.setAttribute('aria-label', 'Jawab ' + d); b.onclick = function () { pauseAnswer(d); }; keys.appendChild(b);
  });
  $('hStart').onclick = start;
  $('hDone').onclick = function () { if (phase === 'mem') { clearInterval(timer); toPause(); } };
  $('hSkip').onclick = function () { if (phase === 'pause') toQuiz(); };
  $('hStop').onclick = function () { clearInterval(timer); phase = 'idle'; show('hIntro'); };
  document.addEventListener('keydown', function (e) {
    if ($('p-hafal').hidden) return;
    if (phase === 'pause' && /^[0-9]$/.test(e.key)) { e.preventDefault(); pauseAnswer(+e.key); }
    else if (phase === 'quiz') {
      var k = e.key.toLowerCase(), i = '12345'.indexOf(k); if (i < 0) i = 'abcde'.indexOf(k);
      if (i >= 0 && i < NCAT) { e.preventDefault(); pick(i); }
    }
  });
})();
