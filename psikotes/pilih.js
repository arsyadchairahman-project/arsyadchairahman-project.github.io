/* Latihan pilih cepat: pasangan pernyataan gaya kerja, 5 detik per soal.
   Tidak ada jawaban benar. Yang diukur: waktu memutuskan dan konsistensi.
   Pernyataan ditulis sendiri, bukan butir tes PAPI/EPPS/DISC asli. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var LIMIT = 5, N_UNIQUE = 24, N_REPEAT = 6;
  var PAIRS = [
    ['Saya menyelesaikan pekerjaan sampai tuntas sebelum pindah ke yang lain.', 'Saya bisa mengerjakan beberapa hal sekaligus.'],
    ['Saya suka bekerja sendiri dengan tenang.', 'Saya suka bekerja bersama tim.'],
    ['Saya mengikuti prosedur yang sudah ada.', 'Saya mencari cara baru yang lebih cepat.'],
    ['Saya senang memimpin diskusi.', 'Saya senang mendengarkan lalu memberi masukan.'],
    ['Saya memeriksa ulang pekerjaan sebelum menyerahkannya.', 'Saya menyerahkan pekerjaan tepat waktu walau belum sempurna.'],
    ['Saya membuat rencana sebelum mulai bekerja.', 'Saya langsung mulai lalu menyesuaikan di jalan.'],
    ['Saya nyaman dengan tugas yang jelas dan rutin.', 'Saya nyaman dengan tugas yang berubah-ubah.'],
    ['Saya menyampaikan pendapat walau berbeda dengan atasan.', 'Saya menjaga suasana tetap harmonis.'],
    ['Saya suka pekerjaan yang berhubungan dengan angka.', 'Saya suka pekerjaan yang berhubungan dengan orang.'],
    ['Saya bekerja lebih baik dengan tenggat waktu yang ketat.', 'Saya bekerja lebih baik dengan waktu yang longgar.'],
    ['Saya bertanya ketika ragu.', 'Saya mencari tahu sendiri dulu ketika ragu.'],
    ['Saya senang mendapat tanggung jawab baru.', 'Saya senang menguasai tanggung jawab yang sudah ada.'],
    ['Saya mengambil keputusan berdasarkan data.', 'Saya mengambil keputusan berdasarkan pengalaman.'],
    ['Saya menyelesaikan konflik dengan bicara langsung.', 'Saya menunggu suasana tenang sebelum membahas konflik.'],
    ['Saya suka tugas yang menuntut ketelitian.', 'Saya suka tugas yang menuntut kreativitas.'],
    ['Saya termotivasi oleh target yang tinggi.', 'Saya termotivasi oleh pekerjaan yang bermakna.'],
    ['Saya merapikan meja dan berkas secara teratur.', 'Saya fokus pada isi pekerjaan, kerapian belakangan.'],
    ['Saya mudah akrab dengan orang baru.', 'Saya butuh waktu untuk akrab dengan orang baru.'],
    ['Saya senang diberi arahan yang rinci.', 'Saya senang diberi kebebasan menentukan cara.'],
    ['Saya tetap tenang saat pekerjaan menumpuk.', 'Saya bekerja lebih cepat saat pekerjaan menumpuk.'],
    ['Saya menerima kritik lalu langsung memperbaiki.', 'Saya memikirkan kritik dulu sebelum menanggapinya.'],
    ['Saya senang mempelajari hal yang benar-benar baru.', 'Saya senang memperdalam hal yang sudah saya kuasai.'],
    ['Saya lebih suka bekerja di belakang layar.', 'Saya lebih suka tampil dan mempresentasikan hasil.'],
    ['Saya menepati janji walau harus lembur.', 'Saya menjaga batas waktu kerja dan istirahat.'],
    ['Saya membantu rekan yang kesulitan.', 'Saya fokus menyelesaikan bagian saya dulu.'],
    ['Saya menyukai aturan yang tegas.', 'Saya menyukai aturan yang fleksibel.'],
    ['Saya lebih suka bekerja cepat.', 'Saya lebih suka bekerja hati-hati.'],
    ['Saya senang bersaing dengan orang lain.', 'Saya senang bersaing dengan diri sendiri.'],
    ['Saya suka merencanakan jangka panjang.', 'Saya suka fokus pada hal yang ada di depan mata.'],
    ['Saya mengikuti keputusan kelompok walau kurang setuju.', 'Saya mempertahankan pendapat jika saya yakin benar.']
  ];

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var items = [], idx = 0, shownAt = 0, timer = 0, log = [], running = false;

  function build() {
    var base = shuffle(PAIRS.map(function (p, i) { return i; })).slice(0, N_UNIQUE).map(function (i) {
      var swap = Math.random() < 0.5;
      return { id: i, a: swap ? 1 : 0 }; // a: indeks pernyataan yang tampil sebagai A
    });
    // pasangan ulangan dengan urutan dibalik, ditaruh di paruh kedua
    var rep = shuffle(base.slice(0, 12)).slice(0, N_REPEAT).map(function (x) { return { id: x.id, a: 1 - x.a, rep: true }; });
    var first = base.slice(0, 12), second = shuffle(base.slice(12).concat(rep));
    return first.concat(second);
  }

  function show() {
    var it = items[idx], p = PAIRS[it.id];
    $('fcNo').textContent = (idx + 1) + '/' + items.length;
    $('fcA').querySelector('.fc-t').textContent = p[it.a];
    $('fcB').querySelector('.fc-t').textContent = p[1 - it.a];
    shownAt = performance.now();
    $('fcFill').style.transition = 'none'; $('fcFill').style.width = '100%';
    void $('fcFill').offsetWidth;
    $('fcFill').style.transition = 'width ' + LIMIT + 's linear'; $('fcFill').style.width = '0%';
    clearTimeout(timer); timer = setTimeout(function () { pick(null); }, LIMIT * 1000);
  }

  function pick(side) { // side: 'A' | 'B' | null (waktu habis)
    if (!running) return;
    clearTimeout(timer);
    var it = items[idx], t = (performance.now() - shownAt) / 1000;
    var stmt = side === null ? null : (side === 'A' ? it.a : 1 - it.a); // indeks pernyataan asli yang dipilih
    log.push({ id: it.id, rep: !!it.rep, t: side === null ? LIMIT : t, miss: side === null, stmt: stmt });
    idx++;
    if (idx >= items.length) finish(); else show();
  }

  function start() {
    items = build(); idx = 0; log = []; running = true;
    $('fcIntro').hidden = true; $('fcRun').hidden = false; $('fcResult').innerHTML = '';
    show();
    $('fcRun').scrollIntoView({ block: 'start', behavior: 'smooth' });
    $('fcA').focus({ preventScroll: true });
  }

  function finish() {
    running = false; clearTimeout(timer);
    $('fcRun').hidden = true; $('fcIntro').hidden = false; $('fcStart').textContent = 'Ulangi';
    var answered = log.filter(function (x) { return !x.miss; });
    var avg = answered.length ? answered.reduce(function (s, x) { return s + x.t; }, 0) / answered.length : 0;
    var slow = answered.filter(function (x) { return x.t > 3; }).length, miss = log.length - answered.length;
    var cons = 0, pairs = 0;
    log.filter(function (x) { return x.rep; }).forEach(function (r) {
      var orig = log.filter(function (x) { return !x.rep && x.id === r.id; })[0];
      if (orig && !orig.miss && !r.miss) { pairs++; if (orig.stmt === r.stmt) cons++; }
    });
    var verdict = miss > 3 || avg > 3.2
      ? 'Kamu masih terlalu lama menimbang. Ingat, pertanyaannya bukan "mana yang bagus", tapi "mana yang lebih sering aku lakukan". Ulangi sampai rata-rata di bawah 3 detik.'
      : pairs && cons < pairs - 1
        ? 'Kecepatanmu sudah baik, tapi beberapa jawaban berubah saat pasangan yang sama muncul lagi. Itu tanda kamu menjawab berdasarkan yang terdengar bagus, bukan dari kebiasaanmu. Pakai satu sudut pandang tetap: aku saat bekerja, dalam kondisi normal.'
        : 'Cepat dan konsisten. Ini ritme yang tepat untuk tes kepribadian sungguhan. Cukup ulangi sekali lagi menjelang hari tes.';
    $('fcResult').innerHTML = '<section class="result"><h2>Hasil latihan pilih cepat</h2>' +
      '<div class="score">' + avg.toFixed(1).replace('.', ',') + ' detik <small>rata-rata per soal</small></div>' +
      '<div class="tbl"><table><tbody>' +
      '<tr><td>Dijawab</td><td>' + answered.length + ' dari ' + log.length + '</td></tr>' +
      '<tr><td>Lebih dari 3 detik</td><td>' + slow + ' soal</td></tr>' +
      '<tr><td>Terlewat (waktu habis)</td><td>' + miss + ' soal</td></tr>' +
      '<tr><td>Konsisten pada pasangan yang diulang</td><td>' + (pairs ? cons + ' dari ' + pairs : '–') + '</td></tr>' +
      '</tbody></table></div><p>' + verdict + '</p>' +
      '<p class="note">Tidak ada jawaban benar atau salah di latihan ini, dan hasilnya tidak menggambarkan kepribadianmu. Yang dilatih hanya kebiasaan memutuskan dengan cepat dan konsisten.</p></section>';
  }

  $('fcStart').onclick = start;
  $('fcA').onclick = function () { pick('A'); };
  $('fcB').onclick = function () { pick('B'); };
  document.addEventListener('keydown', function (e) {
    if (!running || $('p-pilih').hidden) return;
    var k = e.key.toLowerCase();
    if (k === 'a' || k === '1' || k === 'arrowleft') { e.preventDefault(); pick('A'); }
    else if (k === 'b' || k === '2' || k === 'arrowright') { e.preventDefault(); pick('B'); }
  });
})();
