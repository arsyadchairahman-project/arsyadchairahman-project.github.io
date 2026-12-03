/* Latihan Pauli/Kraepelin: jumlahkan dua angka, ketik angka satuannya. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var BLOCK = 15; // detik per blok untuk grafik kestabilan
  var dur = 180, running = false, endAt = 0, startAt = 0, elapsed = 0, timer = 0;
  var top = 0, bot = 0, done = 0, right = 0, blocks = [];

  function rnd() { return Math.floor(Math.random() * 10); }
  function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

  var keys = $('pKeys');
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (d) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = d; b.disabled = true;
    b.setAttribute('aria-label', 'Jawab ' + d);
    b.onclick = function () { answer(d); };
    keys.appendChild(b);
  });
  function setKeys(on) { keys.querySelectorAll('button').forEach(function (b) { b.disabled = !on; }); }

  document.querySelectorAll('[data-dur]').forEach(function (b) {
    b.onclick = function () {
      if (running) return;
      dur = +b.dataset.dur;
      document.querySelectorAll('[data-dur]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $('pLeft').textContent = fmt(dur);
    };
  });

  function show() {
    $('pTop').textContent = top; $('pBot').textContent = bot;
    $('pDone').textContent = done; $('pRight').textContent = right;
  }
  function start() {
    running = true; done = 0; right = 0; blocks = [];
    top = rnd(); bot = rnd(); $('pPrev').innerHTML = '&nbsp;';
    startAt = Date.now(); endAt = startAt + dur * 1000;
    $('pStart').textContent = 'Berhenti'; $('pResult').innerHTML = '';
    setKeys(true); show(); tick();
    timer = setInterval(tick, 250);
  }
  function stop() {
    running = false; clearInterval(timer); setKeys(false);
    elapsed = Math.min(dur, (Date.now() - startAt) / 1000);
    $('pStart').textContent = 'Mulai lagi';
    $('pTop').textContent = '–'; $('pBot').textContent = '–';
    result();
  }
  function tick() {
    var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    $('pLeft').textContent = fmt(left);
    if (left === 0 && running) stop();
  }
  function answer(d) {
    if (!running) return;
    var ok = (top + bot) % 10 === d, k = Math.floor((dur * 1000 - (endAt - Date.now())) / (BLOCK * 1000));
    blocks[k] = blocks[k] || { n: 0, r: 0 };
    blocks[k].n++; if (ok) { blocks[k].r++; right++; }
    done++;
    $('pPrev').textContent = top + ' + ' + bot + ' → ' + d + (ok ? ' ✓' : ' ✗');
    top = bot; bot = rnd();
    var card = $('pCard'); card.classList.remove('pauli-flash'); void card.offsetWidth; card.classList.add('pauli-flash');
    show();
  }
  function result() {
    if (!done) { $('pResult').innerHTML = ''; return; }
    var nb = Math.max(1, Math.ceil(elapsed / BLOCK)), counts = [];
    for (var i = 0; i < nb; i++) counts.push(blocks[i] ? blocks[i].n : 0);
    var max = Math.max.apply(null, counts) || 1, acc = Math.round(right / done * 100);
    var mean = counts.reduce(function (a, b) { return a + b; }, 0) / nb;
    var sd = Math.sqrt(counts.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / nb);
    var cv = mean ? Math.round(sd / mean * 100) : 0;
    var half = Math.floor(nb / 2), first = counts.slice(0, half).reduce(function (a, b) { return a + b; }, 0), second = counts.slice(half).reduce(function (a, b) { return a + b; }, 0);
    var trend = second >= first * 0.95 ? 'stabil atau naik di paruh kedua' : 'turun di paruh kedua';
    var h = '<section class="result"><h2>Hasil latihan Pauli</h2>' +
      '<div class="score">' + right + '/' + done + ' <small>(' + acc + '% benar)</small></div>' +
      '<p>' + (elapsed >= 15 ? Math.round(done / (elapsed / 60)) + ' jawaban per menit' + (elapsed < dur - 1 ? ' (dihentikan setelah ' + fmt(Math.round(elapsed)) + ')' : '') + '. ' : 'Dihentikan setelah ' + fmt(Math.round(elapsed)) + '. ') +
      (nb < 3 ? 'Waktunya terlalu singkat untuk menilai kestabilan. Coba sampai waktu habis.' : 'Kecepatanmu ' + trend + '. Variasi kecepatan antarblok ' + cv + '% (makin kecil makin stabil).') + '</p>' +
      '<h3>Jawaban per ' + BLOCK + ' detik</h3><div class="pauli-bars" role="img" aria-label="Grafik jumlah jawaban per ' + BLOCK + ' detik: ' + counts.join(', ') + '">' +
      counts.map(function (c) { return '<i style="height:' + (c / max * 100) + '%"><span>' + c + '</span></i>'; }).join('') + '</div>' +
      '<p class="note">' + (acc < 90 ? 'Ketelitian masih di bawah 90%. Turunkan sedikit kecepatan sampai jarang salah, baru percepat lagi.' :
        cv > 25 ? 'Ketelitian bagus, tapi kecepatannya naik-turun. Latih ritme yang sama dari awal sampai akhir.' :
        'Ketelitian dan kestabilan sudah bagus. Coba durasi yang lebih panjang.') + '</p></section>';
    $('pResult').innerHTML = h;
  }

  $('pStart').onclick = function () { if (running) stop(); else start(); };
  document.addEventListener('keydown', function (e) {
    if (!running || $('p-pauli').hidden) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); answer(+e.key); }
  });
})();
