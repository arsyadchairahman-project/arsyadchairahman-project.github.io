/* Bank soal latihan psikotes (tes kemampuan: deret angka, hitungan, verbal, logika).
   Setiap template membangkitkan soal dari RNG ber-seed, jadi tiap paket berbeda.
   Antarmuka sama dengan bank CF1/CF2 sehingga dipakai oleh ../quiz/app.js. */
(function (root) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeR(seed) {
    var r = mulberry32(seed);
    r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
    r.int = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
    return r;
  }
  function shuffle(arr, r) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // angka gaya Indonesia: titik ribuan, koma desimal
  function n(x) {
    var neg = x < 0; x = Math.abs(x);
    var s = (Math.round(x * 100) / 100).toString().split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + s.join(',');
  }
  function rp(x) { return 'Rp' + n(x); }
  // 4 pengecoh berbeda dari jawaban, diambil berurutan dari kandidat lalu cadangan ±k
  function distract(correct, cands, fmt) {
    fmt = fmt || n;
    var out = [], seen = {}; seen[correct] = 1;
    cands.concat([correct + 1, correct - 1, correct + 2, correct - 2, correct + 3, correct - 3, correct + 5, correct - 5])
      .forEach(function (c) { if (out.length < 4 && isFinite(c) && !seen[c]) { seen[c] = 1; out.push(c); } });
    return out.map(fmt);
  }
  function seq(a) { return a.map(n).join(', ') + ', …'; }

  // ---------- 1. Deret angka ----------
  var D = [
    { id: 'arit', topic: 'Deret aritmetika', gen: function (r) {
      var a = r.int(2, 40), d = r.pick([-9, -7, -6, -4, 3, 4, 6, 7, 8, 9, 11, 12]), s = [];
      for (var i = 0; i < 5; i++) s.push(a + i * d);
      var c = a + 5 * d;
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [c + d, c - d, a + 4 * d + 2 * d - 1]),
        sol: 'Selisih tetap ' + (d > 0 ? '+' : '') + d + '. Jadi ' + n(s[4]) + ' ' + (d > 0 ? '+ ' : '− ') + Math.abs(d) + ' = <b>' + n(c) + '</b>.' };
    } },
    { id: 'geo', topic: 'Deret geometri', gen: function (r) {
      var a = r.int(1, 6), m = r.pick([2, 3]), s = [];
      for (var i = 0; i < 5; i++) s.push(a * Math.pow(m, i));
      var c = a * Math.pow(m, 5), last = s[4];
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [last + (last - s[3]), last * (m + 1), c + m, c - a]),
        sol: 'Setiap suku dikali ' + m + '. Jadi ' + n(last) + ' × ' + m + ' = <b>' + n(c) + '</b>.' };
    } },
    { id: 'beda2', topic: 'Selisih yang bertambah', gen: function (r) {
      var a = r.int(1, 20), d0 = r.int(1, 5), inc = r.int(1, 4), s = [a], d = d0;
      for (var i = 1; i < 6; i++) { s.push(s[i - 1] + d); d += inc; }
      var c = s[5] + d, diffs = [];
      for (var k = 1; k < 6; k++) diffs.push(s[k] - s[k - 1]);
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [s[5] + d - inc, s[5] + d + inc, c + 1]),
        sol: 'Selisihnya ' + diffs.join(', ') + ' (naik ' + inc + ' setiap langkah). Selisih berikutnya ' + d + ', jadi ' + n(s[5]) + ' + ' + d + ' = <b>' + n(c) + '</b>.',
        fast: 'Kalau selisih tidak tetap, tulis selisihnya di bawah deret. Biasanya selisih itu membentuk pola sendiri.' };
    } },
    { id: 'seling', topic: 'Dua operasi berselang-seling', gen: function (r) {
      var kind = r.int(0, 2), a = r.int(2, 12), s = [a], ops;
      if (kind === 0) { var p = r.int(2, 6); ops = [function (x) { return x + p; }, function (x) { return x * 2; }]; ops.txt = '+' + p + ', lalu ×2'; }
      else if (kind === 1) { var q = r.int(1, 5); ops = [function (x) { return x * 2; }, function (x) { return x - q; }]; ops.txt = '×2, lalu −' + q; }
      else { var u = r.int(3, 9), v = r.int(1, 4); ops = [function (x) { return x + u; }, function (x) { return x - v; }]; ops.txt = '+' + u + ', lalu −' + v; }
      for (var i = 0; i < 6; i++) s.push(ops[i % 2](s[i]));
      var c = ops[6 % 2](s[6]);
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [ops[1](s[6]), c + (s[6] - s[5]), c * 2]),
        sol: 'Polanya bergantian: ' + ops.txt + '. Langkah berikutnya adalah operasi pertama, jadi dari ' + n(s[6]) + ' hasilnya <b>' + n(c) + '</b>.',
        fast: 'Kalau deret naik-turun tidak teratur, coba cari dua operasi yang bergantian.' };
    } },
    { id: 'fib', topic: 'Jumlah dua suku sebelumnya', gen: function (r) {
      var a = r.int(1, 6), b = r.int(a, a + 5), s = [a, b];
      for (var i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]);
      var c = s[6] + s[5];
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [s[6] * 2, s[6] + (s[6] - s[5]), c - 1]),
        sol: 'Setiap suku = jumlah dua suku sebelumnya. Jadi ' + n(s[5]) + ' + ' + n(s[6]) + ' = <b>' + n(c) + '</b>.' };
    } },
    { id: 'kuadrat', topic: 'Bilangan kuadrat atau kubik', gen: function (r) {
      var pw = r.pick([2, 2, 3]), st = r.int(1, pw === 2 ? 6 : 2), k = r.pick([0, 1, -1, 2, 3]), s = [];
      for (var i = 0; i < 5; i++) s.push(Math.pow(st + i, pw) + k);
      var c = Math.pow(st + 5, pw) + k;
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [c - k + (k ? 0 : 1), s[4] + (s[4] - s[3]), Math.pow(st + 6, pw) + k]),
        sol: 'Polanya n' + (pw === 2 ? '²' : '³') + (k ? (k > 0 ? ' + ' + k : ' − ' + (-k)) : '') + ' untuk n = ' + st + ', ' + (st + 1) + ', … . Suku berikutnya n = ' + (st + 5) + ': ' + (st + 5) + (pw === 2 ? '²' : '³') + (k ? (k > 0 ? ' + ' + k : ' − ' + (-k)) : '') + ' = <b>' + n(c) + '</b>.',
        fast: 'Hafalkan kuadrat 1–20 dan kubik 1–10. Banyak deret memakai bilangan ini ditambah atau dikurang sedikit.' };
    } },
    { id: 'kalinaik', topic: 'Pengali yang bertambah', gen: function (r) {
      var a = r.int(1, 3), m0 = r.pick([1, 2]), s = [a], m = m0;
      for (var i = 1; i < 5; i++) { s.push(s[i - 1] * m); m++; }
      var c = s[4] * m;
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [s[4] * (m - 1), s[4] + s[3], s[4] * (m + 1)]),
        sol: 'Setiap suku dikali bilangan yang naik satu-satu (×' + m0 + ', ×' + (m0 + 1) + ', …). Pengali berikutnya ×' + m + ', jadi ' + n(s[4]) + ' × ' + m + ' = <b>' + n(c) + '</b>.' };
    } },
    { id: 'dua', topic: 'Dua deret yang disisipkan', gen: function (r) {
      var a = r.int(1, 15), d1 = r.int(2, 6), b = r.int(20, 50), d2 = -r.int(1, 4), s = [];
      for (var i = 0; i < 7; i++) s.push(i % 2 === 0 ? a + (i / 2) * d1 : b + ((i - 1) / 2) * d2);
      var c = b + 3 * d2;
      return { q: 'Tentukan angka berikutnya: ' + seq(s), correct: n(c), wrong: distract(c, [a + 4 * d1, c - d2 * 2, s[6] + d1]),
        sol: 'Ada dua deret yang disisipkan. Suku ganjil: ' + [s[0], s[2], s[4], s[6]].map(n).join(', ') + ' (+' + d1 + '). Suku genap: ' + [s[1], s[3], s[5]].map(n).join(', ') + ' (' + d2 + '). Suku ke-8 termasuk deret genap: ' + n(s[5]) + ' ' + d2 + ' = <b>' + n(c) + '</b>.',
        fast: 'Kalau angkanya melompat naik-turun, pisahkan suku ganjil dan genap.' };
    } }
  ];

  // ---------- 2. Hitungan ----------
  var H = [
    { id: 'persen', topic: 'Persentase', gen: function (r) {
      var p = r.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45]), base = r.int(4, 40) * 20, c = p * base / 100;
      return { q: p + '% dari ' + n(base) + ' adalah …', correct: n(c), wrong: distract(c, [base * p / 10, c * 2, base - c, c + p]),
        sol: p + '/100 × ' + n(base) + ' = <b>' + n(c) + '</b>.', fast: 'Hitung 10% dulu (geser koma satu angka), lalu kalikan atau bagi seperlunya.' };
    } },
    { id: 'diskon', topic: 'Diskon bertingkat', gen: function (r) {
      var price = r.int(10, 50) * 10000, d1 = r.pick([10, 20, 25, 30, 40]), d2 = r.pick([10, 20]);
      var c = price * (100 - d1) * (100 - d2) / 10000;
      return { q: 'Sebuah barang seharga ' + rp(price) + ' didiskon ' + d1 + '%, lalu didiskon lagi ' + d2 + '% dari harga setelah diskon pertama. Berapa harga akhirnya?',
        correct: rp(c), wrong: distract(c, [price * (100 - d1 - d2) / 100, price * (100 - d1) / 100, price * (100 - d2) / 100, c - 10000], rp),
        sol: rp(price) + ' × ' + (100 - d1) + '% = ' + rp(price * (100 - d1) / 100) + '. Lalu × ' + (100 - d2) + '% = <b>' + rp(c) + '</b>. Diskon bertingkat <i>tidak</i> sama dengan diskon ' + (d1 + d2) + '% sekaligus.' };
    } },
    { id: 'kerja', topic: 'Kerja sama', gen: function (r) {
      var pr = r.pick([[6, 3], [12, 6], [10, 15], [4, 12], [20, 30], [6, 12], [8, 24], [9, 18], [12, 4], [15, 10]]), a = pr[0], b = pr[1], c = a * b / (a + b);
      return { q: 'A dapat menyelesaikan sebuah pekerjaan dalam ' + a + ' jam, sedangkan B dalam ' + b + ' jam. Jika mereka bekerja bersama, berapa jam pekerjaan itu selesai?',
        correct: n(c) + ' jam', wrong: distract(c, [(a + b) / 2, Math.abs(a - b), Math.min(a, b) - 1, a + b], function (x) { return n(x) + ' jam'; }),
        sol: 'Per jam, A menyelesaikan 1/' + a + ' dan B 1/' + b + ' pekerjaan. Bersama: 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + (a * b) + '. Waktu = ' + (a * b) + '/' + (a + b) + ' = <b>' + n(c) + ' jam</b>.',
        fast: 'Waktu bersama = (a × b) / (a + b).' };
    } },
    { id: 'rata', topic: 'Rata-rata', gen: function (r) {
      var k = r.pick([5, 6, 8]), m = r.int(12, 30), m2 = m - r.int(1, 4), c = k * m - (k - 1) * m2;
      return { q: 'Rata-rata ' + k + ' bilangan adalah ' + m + '. Setelah satu bilangan dikeluarkan, rata-rata ' + (k - 1) + ' bilangan sisanya menjadi ' + m2 + '. Berapa bilangan yang dikeluarkan?',
        correct: n(c), wrong: distract(c, [m - m2, m + m2, k * (m - m2), c + k]),
        sol: 'Jumlah awal ' + k + ' × ' + m + ' = ' + (k * m) + '. Jumlah sisa ' + (k - 1) + ' × ' + m2 + ' = ' + ((k - 1) * m2) + '. Selisihnya <b>' + n(c) + '</b>.' };
    } },
    { id: 'jarak', topic: 'Jarak, kecepatan, waktu', gen: function (r) {
      var v = r.pick([40, 50, 60, 80]), mins = r.pick([90, 150, 210, 75, 45, 135]), d = v * mins / 60;
      function hm(t) { var h = Math.floor(t / 60), mm = t % 60; return (h ? h + ' jam' : '') + (h && mm ? ' ' : '') + (mm ? mm + ' menit' : ''); }
      return { q: 'Sebuah mobil melaju dengan kecepatan tetap ' + v + ' km/jam. Berapa lama waktu yang dibutuhkan untuk menempuh ' + n(d) + ' km?',
        correct: hm(mins), wrong: [mins + 30, mins - 15, mins + 15, Math.round(d / v * 100), mins + 45, mins + 60].filter(function (x, i, a) { return x > 0 && x !== mins && a.indexOf(x) === i; }).slice(0, 4).map(hm),
        sol: 'Waktu = jarak ÷ kecepatan = ' + n(d) + ' ÷ ' + v + ' = ' + n(mins / 60) + ' jam = <b>' + hm(mins) + '</b>.' };
    } },
    { id: 'pecahan', topic: 'Pecahan dari pecahan', gen: function (r) {
      var f1 = r.pick([[1, 2], [3, 4], [2, 3], [2, 5], [3, 5]]), f2 = r.pick([[1, 4], [1, 2], [3, 4], [1, 5], [2, 3]]);
      var X = f1[1] * f2[1] * r.int(2, 9) * 2, c = X * f1[0] * f2[0] / (f1[1] * f2[1]);
      return { q: f1[0] + '/' + f1[1] + ' dari ' + f2[0] + '/' + f2[1] + ' dari ' + n(X) + ' adalah …', correct: n(c),
        wrong: distract(c, [X * f1[0] / f1[1], X * f2[0] / f2[1], c * 2, X * (f1[0] + f2[0]) / (f1[1] + f2[1])]),
        sol: n(X) + ' × ' + f2[0] + '/' + f2[1] + ' = ' + n(X * f2[0] / f2[1]) + ', lalu × ' + f1[0] + '/' + f1[1] + ' = <b>' + n(c) + '</b>.' };
    } },
    { id: 'rasio', topic: 'Perbandingan', gen: function (r) {
      var a = r.int(1, 5), b = r.int(1, 5), cc = r.int(1, 5), unit = r.int(2, 12) * 50000, total = (a + b + cc) * unit, who = r.int(0, 2), part = [a, b, cc][who] * unit;
      var names = ['Andi', 'Budi', 'Citra'];
      return { q: 'Uang ' + rp(total) + ' dibagi kepada Andi, Budi, dan Citra dengan perbandingan ' + a + ' : ' + b + ' : ' + cc + '. Berapa bagian ' + names[who] + '?',
        correct: rp(part), wrong: distract(part, [total / 3, [a, b, cc][(who + 1) % 3] * unit, total - part, part + unit], rp),
        sol: 'Jumlah perbandingan ' + a + ' + ' + b + ' + ' + cc + ' = ' + (a + b + cc) + '. Satu bagian = ' + rp(total) + ' ÷ ' + (a + b + cc) + ' = ' + rp(unit) + '. ' + names[who] + ' mendapat ' + [a, b, cc][who] + ' × ' + rp(unit) + ' = <b>' + rp(part) + '</b>.' };
    } }
  ];

  // ---------- 3. Verbal ----------
  var SIN = [
    ['EFISIEN', 'tepat guna', ['boros', 'lambat', 'mahal', 'rumit']],
    ['AKURAT', 'tepat', ['kira-kira', 'cepat', 'kasar', 'samar']],
    ['KONKRET', 'nyata', ['abstrak', 'semu', 'khayal', 'samar']],
    ['AMBIGU', 'bermakna ganda', ['jelas', 'tegas', 'pasti', 'lugas']],
    ['KOMPETEN', 'cakap', ['lemah', 'ragu', 'malas', 'lalai']],
    ['ESENSIAL', 'pokok', ['tambahan', 'sampingan', 'remeh', 'opsional']],
    ['KONSISTEN', 'tetap', ['berubah-ubah', 'ragu', 'labil', 'acak']],
    ['KRUSIAL', 'genting', ['sepele', 'ringan', 'biasa', 'lambat']],
    ['ABSURD', 'mustahil', ['masuk akal', 'wajar', 'logis', 'pasti']],
    ['FRIKSI', 'perpecahan', ['persatuan', 'kesepakatan', 'perdamaian', 'kerja sama']],
    ['ELEGAN', 'anggun', ['kasar', 'kusam', 'norak', 'kaku']],
    ['PROSPEK', 'harapan', ['kenangan', 'hambatan', 'kerugian', 'masa lalu']]
  ];
  var ANT = [
    ['FIKTIF', 'nyata', ['khayal', 'rekaan', 'semu', 'dongeng']],
    ['MAYOR', 'minor', ['utama', 'besar', 'pokok', 'penting']],
    ['STATIS', 'dinamis', ['tetap', 'diam', 'beku', 'kaku']],
    ['DEFISIT', 'surplus', ['rugi', 'kurang', 'utang', 'minus']],
    ['EKSPOR', 'impor', ['jual', 'kirim', 'dagang', 'angkut']],
    ['APATIS', 'peduli', ['acuh', 'cuek', 'malas', 'pasif']],
    ['OPTIMIS', 'pesimis', ['yakin', 'percaya', 'berani', 'semangat']],
    ['EKSPLISIT', 'implisit', ['jelas', 'tegas', 'terang', 'gamblang']],
    ['SEMENTARA', 'permanen', ['sejenak', 'sebentar', 'singkat', 'darurat']],
    ['HETEROGEN', 'homogen', ['beragam', 'campur', 'majemuk', 'aneka']],
    ['ABSTRAK', 'konkret', ['samar', 'semu', 'maya', 'kabur']],
    ['PROGRESIF', 'konservatif', ['maju', 'modern', 'cepat', 'agresif']]
  ];
  var ANA = [
    ['DOKTER', 'RUMAH SAKIT', 'GURU', 'sekolah', ['murid', 'buku', 'kapur', 'pelajaran'], 'tempat bekerja'],
    ['PANAS', 'API', 'DINGIN', 'es', ['air', 'angin', 'hujan', 'awan'], 'sifat dan benda yang paling identik dengan sifat itu'],
    ['PENA', 'MENULIS', 'GUNTING', 'memotong', ['kertas', 'tajam', 'menjahit', 'menggambar'], 'alat dan fungsinya'],
    ['PADI', 'PETANI', 'IKAN', 'nelayan', ['laut', 'jala', 'perahu', 'pasar'], 'hasil dan orang yang menghasilkannya'],
    ['MATA', 'MELIHAT', 'TELINGA', 'mendengar', ['suara', 'bunyi', 'kepala', 'berbicara'], 'indra dan fungsinya'],
    ['LAPAR', 'MAKAN', 'HAUS', 'minum', ['air', 'gelas', 'dahaga', 'kering'], 'keadaan dan cara mengatasinya'],
    ['BUKU', 'PERPUSTAKAAN', 'LUKISAN', 'galeri', ['pelukis', 'kanvas', 'warna', 'bingkai'], 'benda dan tempat menyimpan atau memamerkannya'],
    ['SEPATU', 'KAKI', 'TOPI', 'kepala', ['rambut', 'matahari', 'kain', 'wajah'], 'benda dan bagian tubuh tempat memakainya'],
    ['KAMBING', 'RUMPUT', 'HARIMAU', 'daging', ['hutan', 'belang', 'taring', 'buas'], 'hewan dan makanannya'],
    ['KEMARAU', 'KERING', 'HUJAN', 'basah', ['awan', 'musim', 'air', 'payung'], 'musim dan akibatnya'],
    ['JAM', 'WAKTU', 'TERMOMETER', 'suhu', ['panas', 'raksa', 'dokter', 'demam'], 'alat ukur dan besaran yang diukur'],
    ['RODA', 'MOBIL', 'SAYAP', 'pesawat', ['bandara', 'pilot', 'langit', 'mesin'], 'bagian dan keseluruhannya']
  ];
  function verbal(pool, half, kind) {
    return function (r) {
      var lo = half ? Math.ceil(pool.length / 2) : 0, hi = half ? pool.length - 1 : Math.ceil(pool.length / 2) - 1, it = pool[r.int(lo, hi)];
      if (kind === 'ana') return { q: '<b>' + it[0] + ' : ' + it[1] + '</b> = <b>' + it[2] + ' : …</b>', correct: it[3], wrong: it[4],
        sol: 'Hubungannya: ' + it[5] + '. ' + it[0] + ' → ' + it[1] + ', maka ' + it[2] + ' → <b>' + it[3] + '</b>.',
        fast: 'Buat satu kalimat yang menghubungkan pasangan pertama, lalu uji kalimat yang sama ke setiap pilihan.' };
      return { q: (kind === 'sin' ? 'Sinonim (persamaan kata) dari' : 'Antonim (lawan kata) dari') + ' <b>' + it[0] + '</b> adalah …', correct: it[1], wrong: it[2],
        sol: (kind === 'sin' ? 'Sinonim' : 'Antonim') + ' ' + it[0] + ' adalah <b>' + it[1] + '</b>.' + (kind === 'ant' ? ' Pilihan lain justru bermakna mirip dengan ' + it[0] + ', jadi itu jebakan.' : '') };
    };
  }

  // ---------- 4. Logika ----------
  var NAMES = ['Rina', 'Sinta', 'Tari', 'Dewi', 'Bayu', 'Fajar', 'Galih', 'Hana'];
  var SYL = [
    ['analis risiko', 'karyawan divisi keuangan', 'peserta pelatihan Excel'],
    ['mahasiswa aktuaria', 'mahasiswa yang mempelajari statistika', 'pengguna kalkulator scientific'],
    ['manajer cabang', 'pegawai tetap', 'pemegang kartu akses kantor'],
    ['buah mangga', 'buah tropis', 'buah yang dijual di pasar ini']
  ];
  var IMP = [
    ['hari hujan', 'tidak hujan', 'jalan basah', 'jalan tidak basah'],
    ['laporan selesai tepat waktu', 'laporan tidak selesai tepat waktu', 'tim mendapat bonus', 'tim tidak mendapat bonus'],
    ['mesin dirawat rutin', 'mesin tidak dirawat rutin', 'mesin jarang rusak', 'mesin sering rusak'],
    ['Andi lulus ujian', 'Andi tidak lulus ujian', 'Andi mendapat sertifikat', 'Andi tidak mendapat sertifikat']
  ];
  var CANT = 'Tidak dapat disimpulkan';
  var LG = [
    { id: 'semua', topic: 'Silogisme', gen: function (r) {
      var s = r.pick(SYL);
      return { q: 'Semua ' + s[0] + ' adalah ' + s[1] + '. Semua ' + s[1] + ' adalah ' + s[2] + '. Kesimpulan yang tepat adalah …',
        correct: 'Semua ' + s[0] + ' adalah ' + s[2], wrong: ['Semua ' + s[2] + ' adalah ' + s[0], 'Sebagian ' + s[0] + ' bukan ' + s[2], 'Tidak ada ' + s[2] + ' yang merupakan ' + s[0], CANT],
        sol: 'A ⊂ B dan B ⊂ C, maka A ⊂ C: <b>semua ' + s[0] + ' adalah ' + s[2] + '</b>. Kebalikannya (semua C adalah A) tidak berlaku.' };
    } },
    { id: 'sebagian', topic: 'Silogisme (jebakan "sebagian")', gen: function (r) {
      var s = r.pick(SYL);
      return { q: 'Semua ' + s[0] + ' adalah ' + s[1] + '. Sebagian ' + s[1] + ' adalah ' + s[2] + '. Kesimpulan yang tepat adalah …',
        correct: CANT, wrong: ['Sebagian ' + s[0] + ' adalah ' + s[2], 'Semua ' + s[0] + ' adalah ' + s[2], 'Tidak ada ' + s[0] + ' yang merupakan ' + s[2], 'Semua ' + s[2] + ' adalah ' + s[0]],
        sol: 'Yang termasuk ' + s[2] + ' bisa saja hanya ' + s[1] + ' yang <i>bukan</i> ' + s[0] + '. Jadi tidak ada kesimpulan pasti: <b>tidak dapat disimpulkan</b>.',
        fast: 'Kata "sebagian" di premis tengah hampir selalu berarti tidak ada kesimpulan pasti tentang hubungan A dan C.' };
    } },
    { id: 'tollens', topic: 'Implikasi (modus tollens)', gen: function (r) {
      var s = r.pick(IMP);
      return { q: 'Jika ' + s[0] + ', maka ' + s[2] + '. Ternyata ' + s[3] + '. Kesimpulannya …',
        correct: cap(s[1]), wrong: [cap(s[0]), cap(s[2]), cap(s[3]) + ' dan ' + s[0], CANT],
        sol: 'Pola: jika P maka Q; bukan Q; maka bukan P (modus tollens). Kesimpulannya: <b>' + s[1] + '</b>.' };
    } },
    { id: 'ponens', topic: 'Implikasi (jebakan)', gen: function (r) {
      var s = r.pick(IMP);
      return { q: 'Jika ' + s[0] + ', maka ' + s[2] + '. Ternyata ' + s[2] + '. Kesimpulannya …',
        correct: CANT, wrong: [cap(s[0]), cap(s[1]), cap(s[3]), cap(s[2]) + ' karena ' + s[1]],
        sol: 'Q bisa terjadi karena sebab lain, jadi dari "jika P maka Q" dan "Q" kita <b>tidak dapat menyimpulkan</b> P. Ini kesalahan logika yang sering dijadikan jebakan.' };
    } },
    { id: 'urutan', topic: 'Urutan', gen: function (r) {
      var nm = shuffle(NAMES, r).slice(0, 4), tall = r.int(0, 1) === 0;
      // nm[0] paling tinggi ... nm[3] paling pendek
      var facts = shuffle([nm[0] + ' lebih tinggi daripada ' + nm[1] + '.', nm[2] + ' lebih pendek daripada ' + nm[1] + '.', nm[3] + ' lebih pendek daripada ' + nm[2] + '.'], r);
      var ans = tall ? nm[0] : nm[3];
      return { q: facts.join(' ') + ' Siapa yang paling ' + (tall ? 'tinggi' : 'pendek') + '?', correct: ans,
        wrong: nm.filter(function (x) { return x !== ans; }).concat([CANT]),
        sol: 'Urutan dari paling tinggi: ' + nm.join(' > ') + '. Jadi yang paling ' + (tall ? 'tinggi' : 'pendek') + ' adalah <b>' + ans + '</b>.',
        fast: 'Gambar garis dan letakkan nama satu per satu sesuai pernyataan.' };
    } }
  ];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var SECTIONS = [
    { no: 1, name: 'Deret angka', range: '' },
    { no: 2, name: 'Hitungan', range: '' },
    { no: 3, name: 'Verbal', range: '' },
    { no: 4, name: 'Logika', range: '' }
  ];
  var T = [];
  D.forEach(function (t) { T.push({ id: t.id, sec: 1, topic: t.topic, gen: t.gen }); });
  H.forEach(function (t) { T.push({ id: t.id, sec: 2, topic: t.topic, gen: t.gen }); });
  T.push({ id: 'sin1', sec: 3, topic: 'Sinonim', gen: verbal(SIN, 0, 'sin') });
  T.push({ id: 'sin2', sec: 3, topic: 'Sinonim', gen: verbal(SIN, 1, 'sin') });
  T.push({ id: 'ant1', sec: 3, topic: 'Antonim', gen: verbal(ANT, 0, 'ant') });
  T.push({ id: 'ant2', sec: 3, topic: 'Antonim', gen: verbal(ANT, 1, 'ant') });
  T.push({ id: 'ana1', sec: 3, topic: 'Analogi', gen: verbal(ANA, 0, 'ana') });
  T.push({ id: 'ana2', sec: 3, topic: 'Analogi', gen: verbal(ANA, 1, 'ana') });
  LG.forEach(function (t) { T.push({ id: t.id, sec: 4, topic: t.topic, gen: t.gen }); });

  var LETTERS = ['a', 'b', 'c', 'd', 'e'];
  function buildPaper(seed) {
    return T.map(function (tp, i) {
      var r = makeR((seed * 7919 + i * 104729) >>> 0), g = tp.gen(r);
      var opts = shuffle([{ s: g.correct, ok: true }].concat(g.wrong.slice(0, 4).map(function (w) { return { s: w, ok: false }; })), r);
      return { no: i + 1, id: tp.id, model: tp.id, topic: tp.topic, conf: '', badge: '', src: '', syl: '', sec: tp.sec, q: g.q, sol: g.sol, fast: g.fast,
        options: opts.map(function (o) { return o.s; }), answer: opts.findIndex(function (o) { return o.ok; }) };
    });
  }
  var api = { buildPaper: buildPaper, templates: T, sections: SECTIONS, LETTERS: LETTERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PsikotesBank = api;
})(this);
