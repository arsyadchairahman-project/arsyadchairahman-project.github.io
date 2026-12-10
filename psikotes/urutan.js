/* Latihan urutan kata: 5 kata muncul satu per satu dengan layar berkedip di antaranya,
   lalu ditanya urutan kata. Meniru bentuk subtes hafalan yang diceritakan peserta tes Astra. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var WORDS = ['Jendela', 'Kompas', 'Payung', 'Lilin', 'Gelas', 'Kunci', 'Cermin', 'Bantal', 'Sepatu', 'Topi', 'Jam', 'Buku', 'Kursi', 'Meja', 'Lampu', 'Tangga',
    'Pintu', 'Ember', 'Sapu', 'Botol', 'Dompet', 'Koper', 'Tali', 'Kertas', 'Pensil', 'Rantai', 'Jaring', 'Perahu', 'Layang', 'Gitar', 'Kamera', 'Radio',
    'Gunung', 'Sungai', 'Danau', 'Pantai', 'Hutan', 'Sawah', 'Pasar', 'Masjid', 'Stasiun', 'Jembatan', 'Menara', 'Taman', 'Pulau', 'Gua', 'Kebun', 'Kandang',
    'Harimau', 'Kucing', 'Kuda', 'Elang', 'Kancil', 'Rusa', 'Bebek', 'Semut', 'Lebah', 'Kupu', 'Paus', 'Penyu', 'Kambing', 'Merpati', 'Gajah', 'Kerbau',
    'Mawar', 'Melati', 'Kelapa', 'Bambu', 'Jati', 'Padi', 'Jagung', 'Nanas', 'Pisang', 'Jeruk', 'Kopi', 'Teh', 'Garam', 'Gula', 'Madu', 'Roti'];
  var KE = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'], LET = ['A', 'B', 'C', 'D', 'E'];
  var show = 1500, rounds = 10, phase = 'idle', tm = 0, cur = null, log = [], ri = 0;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function view(id) { ['uIntro', 'uRun', 'uQuiz'].forEach(function (x) { $(x).hidden = x !== id; }); }

  function makeRound() {
    var w = shuffle(WORDS).slice(0, 6), seq = w.slice(0, 5), extra = w[5], t = Math.floor(Math.random() * 3), q, opts, ans;
    if (t === 0) { var n = Math.floor(Math.random() * 5); q = 'Kata <b>' + KE[n] + '</b> adalah …'; opts = shuffle(seq); ans = seq[n]; }
    else if (t === 1) { var x = Math.floor(Math.random() * 5); q = 'Kata <b>' + seq[x] + '</b> muncul di urutan ke berapa?'; opts = KE.map(function (k) { return 'Ke' + (k === 'pertama' ? '-1 (pertama)' : '-' + (KE.indexOf(k) + 1) + ' (' + k + ')'); }); ans = opts[x]; }
    else { var y = Math.floor(Math.random() * 4); q = 'Kata yang muncul <b>tepat setelah</b> kata <b>' + seq[y] + '</b> adalah …'; opts = shuffle(seq.filter(function (s, i) { return i !== y; }).concat(extra)); ans = seq[y + 1]; }
    return { seq: seq, q: q, opts: opts, ans: ans };
  }

  function play() {
    cur = makeRound(); phase = 'show'; view('uRun');
    $('uNo').textContent = (ri + 1) + '/' + rounds;
    var stage = $('uStage'), i = -1;
    stage.className = 'u-stage'; stage.textContent = 'Siap…';
    var step = function () {
      i++;
      if (i >= 5) { stage.className = 'u-stage blink'; stage.textContent = ''; tm = setTimeout(ask, 250); return; }
      stage.className = 'u-stage blink'; stage.textContent = '';
      tm = setTimeout(function () { stage.className = 'u-stage'; stage.textContent = cur.seq[i]; tm = setTimeout(step, show); }, 200);
    };
    tm = setTimeout(step, 900);
  }

  function ask() {
    phase = 'quiz'; view('uQuiz');
    $('uQNo').textContent = (ri + 1) + '/' + rounds;
    $('uQ').innerHTML = cur.q;
    var box = $('uOpts'); box.innerHTML = '';
    cur.opts.forEach(function (o, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fc-opt';
      b.innerHTML = '<span class="let" aria-hidden="true">' + LET[i] + '</span><span class="fc-t"></span>';
      b.querySelector('.fc-t').textContent = o; b.onclick = function () { pick(i); }; box.appendChild(b);
    });
  }

  function pick(i) {
    if (phase !== 'quiz') return;
    log.push({ seq: cur.seq, q: cur.q, ans: cur.ans, got: cur.opts[i] });
    ri++;
    if (ri < rounds) play(); else finish();
  }

  function finish() {
    phase = 'idle'; view('uIntro'); $('uStart').textContent = 'Mulai lagi';
    var right = log.filter(function (l) { return l.got === l.ans; }).length;
    var rows = log.map(function (l, i) {
      var ok = l.got === l.ans;
      return '<tr' + (ok ? '' : ' class="miss"') + '><td>' + (i + 1) + '</td><td>' + l.seq.join(' → ') + '</td><td>' + l.q.replace(/<[^>]+>/g, '') + '</td><td>' + (ok ? 'Benar' : 'Salah. Jawaban: ' + l.ans) + '</td></tr>';
    }).join('');
    $('uResult').innerHTML = '<section class="result"><h2>Hasil latihan urutan</h2><div class="score">' + right + '/' + log.length +
      ' <small>(' + Math.round(right / log.length * 100) + '% benar)</small></div>' +
      '<p>' + (right === log.length ? (show > 1000 ? 'Semua benar. Coba kecepatan 1 detik per kata.' : 'Semua benar di kecepatan tercepat.') : 'Yang paling sering salah biasanya kata di urutan tengah (ketiga dan keempat). Ucapkan nomor urutnya dalam hati saat kata muncul: "satu Payung, dua Kompas".') + '</p>' +
      '<h3>Rincian</h3><div class="tbl"><table><thead><tr><th>No</th><th>Urutan kata</th><th>Pertanyaan</th><th>Jawabanmu</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>';
    $('uResult').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function start() { clearTimeout(tm); log = []; ri = 0; $('uResult').innerHTML = ''; play(); }

  document.querySelectorAll('[data-ushow],[data-urounds]').forEach(function (b) {
    b.onclick = function () {
      if (phase !== 'idle') return;
      var attr = b.hasAttribute('data-ushow') ? 'data-ushow' : 'data-urounds';
      if (attr === 'data-ushow') show = +b.getAttribute(attr); else rounds = +b.getAttribute(attr);
      document.querySelectorAll('[' + attr + ']').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    };
  });
  $('uStart').onclick = start;
  ['uStop', 'uStop2'].forEach(function (id) { $(id).onclick = function () { clearTimeout(tm); phase = 'idle'; view('uIntro'); }; });
  document.addEventListener('keydown', function (e) {
    if ($('p-hafal').hidden || phase !== 'quiz') return;
    var k = e.key.toLowerCase(), i = '12345'.indexOf(k); if (i < 0) i = 'abcde'.indexOf(k);
    if (i >= 0) { e.preventDefault(); pick(i); }
  });
})();
