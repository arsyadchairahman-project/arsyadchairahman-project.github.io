/* Bank soal latihan psikotes (tes kemampuan: deret angka, hitungan, verbal, logika, pola gambar).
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
  function abc(i) { return String.fromCharCode(65 + i); }
  function abcWrong(c, cands) {
    var out = [];
    cands.concat([c + 1, c - 1, c + 2, c - 2, c + 3, c - 3, c + 4, c - 4]).forEach(function (x) { if (out.length < 4 && x >= 0 && x < 26 && x !== c && out.indexOf(x) < 0) out.push(x); });
    return out.map(abc);
  }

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
    } },
    { id: 'huruf', topic: 'Deret huruf', gen: function (r) {
      var k = r.pick([2, 3, 4, 5]), a = r.int(0, 25 - 6 * k), s = [];
      for (var i = 0; i < 5; i++) s.push(abc(a + i * k));
      var c = a + 5 * k;
      return { q: 'Tentukan huruf berikutnya: ' + s.join(', ') + ', …', correct: abc(c),
        wrong: abcWrong(c, [c - 1, c + 1, c + k, c - k + 1]),
        sol: 'Setiap huruf melompat ' + k + ' posisi (' + s[3] + ' → ' + s[4] + ' melewati ' + (k - 1) + ' huruf). Jadi setelah ' + s[4] + ' adalah <b>' + abc(c) + '</b>.',
        fast: 'Ubah huruf jadi angka urutan (A = 1, E = 5, J = 10, O = 15, T = 20). Deret huruf berubah jadi deret angka biasa.' };
    } },
    { id: 'hurufseling', topic: 'Deret huruf (dua deret disisipkan)', gen: function (r) {
      var p = r.int(0, 6), dp = r.pick([1, 2, 3]), q = 25 - r.int(0, 6), dq = r.pick([1, 2]), s = [];
      for (var i = 0; i < 3; i++) { s.push(abc(p + i * dp)); s.push(abc(q - i * dq)); }
      var c = p + 3 * dp;
      return { q: 'Tentukan huruf berikutnya: ' + s.join(', ') + ', …', correct: abc(c),
        wrong: abcWrong(c, [q - 3 * dq, c + 1, c - 1, c + dp]),
        sol: 'Ada dua deret bergantian. Posisi ganjil: ' + [s[0], s[2], s[4]].join(', ') + ' (maju ' + dp + '). Posisi genap: ' + [s[1], s[3], s[5]].join(', ') + ' (mundur ' + dq + ' dari Z). Huruf ketujuh ikut deret ganjil: <b>' + abc(c) + '</b>.',
        fast: 'Kalau deret huruf tampak loncat-loncat jauh, pisahkan posisi ganjil dan genap.' };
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
    } },
    { id: 'umur', topic: 'Soal umur', gen: function (r) {
      var pr = r.pick([[3, 2, 1], [4, 2, 2], [5, 3, 1], [4, 3, 0.5]]), m = pr[0], k = pr[1], a = r.int(3, 9) * 2, t = a * pr[2], dad = m * a;
      return { q: 'Umur ayah sekarang ' + m + ' kali umur anaknya. ' + t + ' tahun lagi, umur ayah menjadi ' + k + ' kali umur anaknya. Berapa umur anak sekarang?',
        correct: a + ' tahun', wrong: distract(a, [t + k, a + t, dad - a, a * 2 > dad ? a + 4 : a * 2], function (x) { return n(x) + ' tahun'; }),
        sol: 'Misalkan umur anak x, ayah ' + m + 'x. ' + t + ' tahun lagi: ' + m + 'x + ' + t + ' = ' + k + '(x + ' + t + '), sehingga ' + (m - k) + 'x = ' + ((k - 1) * t) + ' dan x = <b>' + a + '</b>. Cek: ayah ' + dad + ', ' + t + ' tahun lagi ' + (dad + t) + ' = ' + k + ' × ' + (a + t) + '.',
        fast: 'Di pilihan ganda, uji pilihan jawaban langsung ke dua kalimat soal. Biasanya lebih cepat daripada menyusun persamaan.' };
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
  var KEL = [
    [['apel', 'mangga', 'jeruk', 'pisang'], 'wortel', 'buah', 'wortel adalah sayuran'],
    [['meja', 'kursi', 'lemari', 'rak'], 'piring', 'perabot rumah', 'piring adalah alat makan'],
    [['merah', 'biru', 'kuning', 'hijau'], 'besar', 'warna', 'besar menyatakan ukuran'],
    [['gitar', 'biola', 'harpa', 'ukulele'], 'seruling', 'alat musik petik atau gesek berdawai', 'seruling ditiup dan tidak berdawai'],
    [['Senin', 'Rabu', 'Jumat', 'Minggu'], 'Maret', 'nama hari', 'Maret adalah nama bulan'],
    [['neraca', 'laba rugi', 'arus kas', 'perubahan ekuitas'], 'faktur', 'laporan keuangan', 'faktur adalah dokumen transaksi'],
    [['gram', 'ons', 'kilogram', 'ton'], 'liter', 'satuan berat', 'liter adalah satuan volume'],
    [['Merkurius', 'Venus', 'Mars', 'Jupiter'], 'Bulan', 'planet', 'Bulan adalah satelit'],
    [['elang', 'merpati', 'pipit', 'kakatua'], 'kelelawar', 'burung', 'kelelawar adalah mamalia'],
    [['segitiga', 'persegi', 'trapesium', 'segi lima'], 'lingkaran', 'bangun bersisi lurus', 'lingkaran tidak punya sisi lurus'],
    [['Medan', 'Padang', 'Palembang', 'Pekanbaru'], 'Makassar', 'kota di Pulau Sumatra', 'Makassar ada di Sulawesi'],
    [['premi', 'polis', 'klaim', 'tertanggung'], 'saham', 'istilah asuransi', 'saham adalah istilah pasar modal']
  ];
  function kelompok(half) {
    return function (r) {
      var lo = half ? KEL.length / 2 : 0, it = KEL[r.int(lo, lo + KEL.length / 2 - 1)];
      return { q: 'Kata mana yang <b>tidak termasuk kelompoknya</b>?', correct: it[1], wrong: it[0].slice(),
        sol: 'Empat kata lain adalah ' + it[2] + ', sedangkan <b>' + it[1] + '</b> berbeda: ' + it[3] + '.',
        fast: 'Cari satu kategori yang memuat empat kata sekaligus. Kata yang tidak masuk kategori itu jawabannya.' };
    };
  }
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


  // ---------- 5. Pola gambar (SVG, gaya CFIT) ----------
  var SW = 'stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"';
  function box(inner, w, h) {
    w = w || 64; h = h || 64;
    return '<svg class="fig" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false">' +
      '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="6" fill="none" stroke="currentColor" stroke-opacity=".25"/>' + inner + '</svg>';
  }
  function qbox() { return box('<text x="32" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">?</text>'); }
  function row(figs) { return '<div class="figrow">' + figs.join('') + '</div>'; }
  var CHIRAL = [
    '-12,-18 14,-18 14,-10 -4,-10 -4,-3 8,-3 8,4 -4,4 -4,18 -12,18',   // huruf F
    '-12,-18 -4,-18 16,-9 -4,0 -4,18 -12,18'                            // bendera
  ];
  function norm(a) { return ((a % 360) + 360) % 360; }
  // bentuk tak simetris; m = -1 berarti dicerminkan (setelah dicermin baru diputar)
  function chiral(k, rot, m) {
    return box('<polygon points="' + CHIRAL[k] + '" transform="translate(32 32) rotate(' + norm(rot) + ') scale(' + m + ' 1)" fill="currentColor" fill-opacity=".18" ' + SW + '/>');
  }
  function poly(cx, cy, r, sides, solid) {
    if (sides === 0) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (solid ? 'currentColor' : 'none') + '" ' + SW + '/>';
    var pts = [];
    for (var i = 0; i < sides; i++) { var t = -Math.PI / 2 + i * 2 * Math.PI / sides; pts.push((cx + r * Math.cos(t)).toFixed(1) + ',' + (cy + r * Math.sin(t)).toFixed(1)); }
    return '<polygon points="' + pts.join(' ') + '" fill="' + (solid ? 'currentColor' : 'none') + '" ' + SW + '/>';
  }
  function dots(nDot, solid) { // 1–9 titik pada grid 3×3, urutan baca
    var h = '';
    for (var i = 0; i < nDot; i++) h += '<circle cx="' + (16 + 16 * (i % 3)) + '" cy="' + (16 + 16 * Math.floor(i / 3)) + '" r="5.5" fill="' + (solid ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"/>';
    return box(h);
  }
  var SHAPES = [{ s: 0, nm: 'lingkaran' }, { s: 4, nm: 'persegi' }, { s: 3, nm: 'segitiga' }];
  function cellFig(shape, cnt) {
    var h = '', gap = 17, x0 = 32 - (cnt - 1) * gap / 2;
    for (var i = 0; i < cnt; i++) {
      var cx = x0 + i * gap;
      h += shape.s === 4 ? '<rect x="' + (cx - 6) + '" y="26" width="12" height="12" fill="none" ' + SW + '/>' : poly(cx, shape.s === 3 ? 33 : 32, shape.s === 3 ? 8 : 6.5, shape.s, false);
    }
    return h;
  }
  // posisi: 4 sudut (titik hitam) dan 4 sisi tengah (persegi kecil), urut searah jarum jam
  var CORNER = [[14, 14], [50, 14], [50, 50], [14, 50]], EDGE = [[32, 14], [50, 32], [32, 50], [14, 32]];
  function posFig(c, e) {
    return box('<circle cx="' + CORNER[c][0] + '" cy="' + CORNER[c][1] + '" r="6" fill="currentColor"/>' +
      '<rect x="' + (EDGE[e][0] - 6) + '" y="' + (EDGE[e][1] - 6) + '" width="12" height="12" fill="none" ' + SW + '/>');
  }
  function arah(d) { return d > 0 ? 'searah jarum jam' : 'berlawanan arah jarum jam'; }

  var G = [
    { id: 'rotasi', topic: 'Rotasi bertahap', gen: function (r) {
      var k = r.int(0, 1), a0 = 45 * r.int(0, 7), step = r.pick([45, 90, 135, -45, -90, -135]), f = [];
      for (var i = 0; i < 4; i++) f.push(chiral(k, a0 + i * step, 1));
      var c = a0 + 4 * step;
      return { q: 'Gambar mana yang melanjutkan deret ini?' + row(f.concat(qbox())), correct: chiral(k, c, 1),
        wrong: [chiral(k, c, -1), chiral(k, c + step, 1), chiral(k, c - step, 1), chiral(k, c + 180, 1)],
        sol: 'Bentuknya berputar ' + Math.abs(step) + '° ' + arah(step) + ' setiap langkah. Gambar berikutnya diputar ' + Math.abs(step) + '° lagi dari gambar keempat.',
        fast: 'Ikuti satu bagian yang mudah dilihat (misalnya ujung yang paling panjang). Hati-hati pilihan yang posisinya benar tapi <b>dicerminkan</b>: itu jebakan paling umum.' };
    } },
    { id: 'jumlah', topic: 'Jumlah dan arsiran', gen: function (r) {
      var d = r.pick([1, 1, 2]), a = d === 2 ? 1 : r.int(1, 4), solid0 = r() < 0.5, f = [];
      for (var i = 0; i < 4; i++) f.push(dots(a + i * d, (i % 2 === 0) === solid0));
      var c = a + 4 * d, sc = solid0; // indeks 4 genap
      return { q: 'Gambar mana yang melanjutkan deret ini?' + row(f.concat(qbox())), correct: dots(c, sc),
        wrong: [dots(c, !sc), dots(c - 1, sc), c < 9 ? dots(c + 1, sc) : dots(c - 2, sc), dots(c - d, !sc)],
        sol: 'Ada dua aturan sekaligus: jumlah lingkaran bertambah ' + d + ' (' + [a, a + d, a + 2 * d, a + 3 * d].join(', ') + ', jadi berikutnya <b>' + c + '</b>), dan isinya bergantian ' + (solid0 ? 'hitam-putih' : 'putih-hitam') + ', jadi berikutnya <b>' + (sc ? 'hitam' : 'putih') + '</b>.',
        fast: 'Di soal gambar, cek satu atribut per kali: jumlah, bentuk, arsiran, posisi, arah. Biasanya ada dua atribut yang berubah bersamaan.' };
    } },
    { id: 'matriks', topic: 'Matriks 3×3', gen: function (r) {
      var S = shuffle(SHAPES, r), C = shuffle([1, 2, 3], r), sh = r() < 0.5 ? 1 : 2, h = '';
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        var ox = j * 64, oy = i * 64;
        h += '<rect x="' + (ox + 2) + '" y="' + (oy + 2) + '" width="60" height="60" rx="5" fill="none" stroke="currentColor" stroke-opacity=".25"/>';
        if (i === 2 && j === 2) { h += '<text x="' + (ox + 32) + '" y="' + (oy + 42) + '" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">?</text>'; continue; }
        h += '<g transform="translate(' + ox + ' ' + oy + ')">' + cellFig(S[(i * sh + j) % 3], C[j]) + '</g>';
      }
      var grid = '<div class="figrow"><svg class="fig mtx" viewBox="0 0 192 192" width="192" height="192" aria-hidden="true" focusable="false">' + h + '</svg></div>';
      var ans = S[(2 * sh + 2) % 3], one = function (s, c) { return box(cellFig(s, c)); };
      var others = S.filter(function (x) { return x !== ans; });
      return { q: 'Gambar mana yang tepat untuk mengisi tanda tanya?' + grid, correct: one(ans, C[2]),
        wrong: [one(others[0], C[2]), one(others[1], C[2]), one(ans, C[0]), one(ans, C[1])],
        sol: 'Setiap baris dan setiap kolom memuat ketiga bentuk tepat satu kali, jadi kotak terakhir harus <b>' + ans.nm + '</b> (bentuk yang belum ada di baris ketiga). Jumlah bentuk ditentukan kolom: kolom ketiga selalu berisi <b>' + C[2] + '</b>.',
        fast: 'Di matriks, baca per baris lalu per kolom. Cari atribut yang tetap dalam satu kolom dan atribut yang "berputar" (masing-masing muncul sekali).' };
    } },
    { id: 'cermin', topic: 'Bayangan cermin', gen: function (r) {
      var k = r.int(0, 1), a = 45 * r.int(0, 7);
      // cermin tegak di kanan: x → −x, sehingga rotasi a menjadi −a dan bentuk terbalik
      return { q: 'Gambar mana yang merupakan <b>bayangan cermin</b> dari gambar ini jika cermin diletakkan tegak di sebelah kanannya?' + row([chiral(k, a, 1)]),
        correct: chiral(k, -a, -1),
        wrong: [chiral(k, a, 1), chiral(k, a + 90, 1), chiral(k, a + 180, 1), chiral(k, 180 - a, -1)],
        sol: 'Cermin tegak membalik kiri dan kanan saja: bagian yang menghadap kanan sekarang menghadap kiri, sedangkan atas dan bawah tetap. Pilihan yang hanya diputar bukan bayangan cermin, dan pilihan yang terbalik atas-bawah adalah cermin mendatar.',
        fast: 'Bayangkan gambar dilipat ke samping seperti membuka buku. Cek satu ciri: ke arah mana bagian terpanjang menghadap.' };
    } },
    { id: 'beda', topic: 'Gambar yang berbeda', gen: function (r) {
      var k = r.int(0, 1), angs = shuffle([0, 45, 90, 135, 180, 225, 270, 315], r);
      return { q: 'Empat gambar di pilihan jawaban sama, hanya diputar. Satu gambar berbeda. Mana yang berbeda?',
        correct: chiral(k, angs[4], -1), wrong: [0, 1, 2, 3].map(function (i) { return chiral(k, angs[i], 1); }),
        sol: 'Empat gambar adalah bentuk yang sama dengan sudut putar berbeda. Satu gambar adalah <b>bayangan cerminnya</b>, dan bayangan cermin tidak bisa didapat hanya dengan memutar.',
        fast: 'Putar gambar di kepala sampai bagian terpanjangnya tegak ke atas, lalu cek ke kiri atau ke kanan arah tonjolannya. Yang arahnya lain adalah jawabannya.' };
    } },
    { id: 'posisi', topic: 'Posisi bergerak', gen: function (r) {
      var c0 = r.int(0, 3), e0 = r.int(0, 3), dc = r.pick([1, -1]), de = r.pick([1, -1, 2]), f = [];
      var m4 = function (x) { return ((x % 4) + 4) % 4; };
      for (var i = 0; i < 4; i++) f.push(posFig(m4(c0 + i * dc), m4(e0 + i * de)));
      var c = m4(c0 + 4 * dc), e = m4(e0 + 4 * de), seen = {}, wrong = [];
      seen[c + ',' + e] = 1;
      [[c, e + 1], [c + 1, e], [c - 1, e], [c, e - 1], [c + 2, e], [c, e + 2], [c + 1, e + 1]].forEach(function (p) {
        var key = m4(p[0]) + ',' + m4(p[1]);
        if (wrong.length < 4 && !seen[key]) { seen[key] = 1; wrong.push(posFig(m4(p[0]), m4(p[1]))); }
      });
      return { q: 'Gambar mana yang melanjutkan deret ini?' + row(f.concat(qbox())), correct: posFig(c, e), wrong: wrong,
        sol: 'Titik hitam pindah 1 sudut ' + arah(dc) + ' setiap langkah. Persegi kecil pindah ' + Math.abs(de) + ' sisi ' + (de === 2 ? '(selalu ke sisi seberang)' : arah(de)) + '. Gerakkan keduanya sekali lagi dari gambar keempat.',
        fast: 'Lacak tiap benda secara terpisah. Jangan mencoba melihat seluruh gambar sekaligus.' };
    } }
  ];

  // ---------- 6. Ketelitian ----------
  function codeStr(r, kind) {
    var L = 'ABCDEFGHJKLMNPRSTUVW', d = function () { return String(r.int(0, 9)); }, l = function () { return L[r.int(0, L.length - 1)]; };
    if (kind === 0) return l() + l() + '-' + d() + d() + d() + d() + '-' + l();
    return d() + d() + d() + '.' + d() + d() + d() + '.' + d() + d();
  }
  function tweak(r, s) {
    var idx = [], i; for (i = 0; i < s.length; i++) if (/[0-9A-Z]/.test(s[i])) idx.push(i);
    var at = r.pick(idx), ch = s[at], rep;
    if (/[0-9]/.test(ch)) { var sw = { '0': '8', '1': '7', '3': '8', '5': '6', '6': '9', '8': '3', '9': '6', '7': '1', '2': '5', '4': '1' }; rep = sw[ch]; }
    else { var sl = { B: 'D', D: 'B', E: 'F', F: 'E', M: 'N', N: 'M', P: 'R', R: 'P', U: 'V', V: 'U', C: 'G', G: 'C' }; rep = sl[ch] || (ch === 'A' ? 'H' : 'A'); }
    return s.slice(0, at) + rep + s.slice(at + 1);
  }
  function pairs(r, kind, nPairs) {
    var nSame = r.int(1, nPairs - 1), flags = shuffle(Array.apply(null, Array(nPairs)).map(function (_, i) { return i < nSame; }), r), rows = '';
    flags.forEach(function (same, i) { var a = codeStr(r, kind); rows += '<tr><td>' + (i + 1) + '</td><td>' + a + '</td><td>' + (same ? a : tweak(r, a)) + '</td></tr>'; });
    return { nSame: nSame, html: '<div class="pairs"><table><thead><tr><th>No</th><th>Kolom kiri</th><th>Kolom kanan</th></tr></thead><tbody>' + rows + '</tbody></table></div>' };
  }
  function countOpts(c, max) {
    var w = []; [c + 1, c - 1, c + 2, c - 2, c + 3].forEach(function (x) { if (x >= 0 && x <= max && w.length < 4) w.push(x); });
    for (var x = 0; w.length < 4; x++) if (x !== c && w.indexOf(x) < 0) w.push(x);
    return w.map(function (x) { return x + ' pasang'; });
  }
  var K = [
    { id: 'teliti1', topic: 'Membandingkan kode', gen: function (r) {
      var p = pairs(r, 0, 6);
      return { q: 'Berapa pasang kode yang <b>sama persis</b> antara kolom kiri dan kanan?' + p.html, correct: p.nSame + ' pasang', wrong: countOpts(p.nSame, 6),
        sol: 'Ada <b>' + p.nSame + '</b> pasang yang sama. Pada pasangan lain, satu karakter diganti dengan karakter yang bentuknya mirip (misalnya 6 dan 9, B dan D, M dan N).',
        fast: 'Bandingkan per blok kecil (2 sampai 4 karakter), bukan seluruh kode sekaligus. Jari atau penggaris di bawah baris membantu di tes kertas.' };
    } },
    { id: 'teliti2', topic: 'Membandingkan angka', gen: function (r) {
      var p = pairs(r, 1, 6), diff = 6 - p.nSame;
      return { q: 'Berapa pasang angka yang <b>berbeda</b>?' + p.html, correct: diff + ' pasang', wrong: countOpts(diff, 6),
        sol: 'Ada ' + p.nSame + ' pasang yang sama, jadi yang berbeda <b>' + diff + '</b> pasang. Perhatikan kata kunci di soal: yang ditanya pasangan berbeda, bukan yang sama.',
        fast: 'Baca ulang kata kuncinya (sama atau berbeda) sebelum memilih. Ini jebakan yang paling sering.' };
    } },
    { id: 'teliti3', topic: 'Menghitung kemunculan', gen: function (r) {
      var t = r.int(2, 9), g = [], c = 0;
      for (var i = 0; i < 6; i++) { var b = ''; for (var j = 0; j < 5; j++) { var x = r() < 0.22 ? t : r.int(0, 9); if (x === t) c++; b += x; } g.push(b); }
      return { q: 'Berapa kali angka <b>' + t + '</b> muncul pada deretan berikut?<div class="digits">' + g.join(' ') + '</div>',
        correct: String(c), wrong: countOpts(c, 30).map(function (v) { return v.replace(' pasang', ''); }),
        sol: 'Per kelompok: ' + g.map(function (b) { return b.split('').filter(function (d) { return +d === t; }).length; }).join(' + ') + ' = <b>' + c + '</b>.',
        fast: 'Hitung per kelompok lima angka lalu jumlahkan. Lebih jarang salah daripada menghitung satu baris panjang.' };
    } }
  ];

  // ---------- 5b. Pola gambar yang lebih sulit ----------
  function grid3(cells) { // 9 isi sel 64×64, null = tanda tanya
    var h = '';
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var ox = j * 64, oy = i * 64, c = cells[i * 3 + j];
      h += '<rect x="' + (ox + 2) + '" y="' + (oy + 2) + '" width="60" height="60" rx="5" fill="none" stroke="currentColor" stroke-opacity=".25"/>';
      h += c === null ? '<text x="' + (ox + 32) + '" y="' + (oy + 42) + '" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">?</text>'
        : '<g transform="translate(' + ox + ' ' + oy + ')">' + c + '</g>';
    }
    return '<div class="figrow"><svg class="fig mtx" viewBox="0 0 192 192" width="192" height="192" aria-hidden="true" focusable="false">' + h + '</svg></div>';
  }
  var SEG = [[12, 32, 52, 32], [32, 12, 32, 52], [14, 14, 50, 50], [50, 14, 14, 50], [14, 14, 50, 14], [14, 50, 50, 50], [14, 14, 14, 50], [50, 14, 50, 50]];
  function segs(mask) {
    var h = '';
    for (var i = 0; i < SEG.length; i++) if (mask & (1 << i)) h += '<line x1="' + SEG[i][0] + '" y1="' + SEG[i][1] + '" x2="' + SEG[i][2] + '" y2="' + SEG[i][3] + '" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>';
    return h;
  }
  function bits(r, k) { var idx = shuffle([0, 1, 2, 3, 4, 5, 6, 7], r).slice(0, k), m = 0; idx.forEach(function (i) { m |= 1 << i; }); return m; }
  function ngon(sides, fill, rad) { // fill: 0 kosong, 1 titik di tengah, 2 penuh
    rad = rad || 20;
    var h = sides === 0 ? '<circle cx="32" cy="32" r="' + rad + '" fill="' + (fill === 2 ? 'currentColor' : 'none') + '" ' + SW + '/>' : poly(32, 33, rad, sides, fill === 2);
    if (fill === 1) h += '<circle cx="32" cy="33" r="5" fill="currentColor"/>';
    return h;
  }
  var CHIRAL2 = CHIRAL.concat(['-14,-16 6,-16 16,-6 16,16 8,16 8,-4 -14,-4']); // bentuk ketiga: siku berpotongan
  function chiralF(k, rot, m, solid) {
    return box('<polygon points="' + CHIRAL2[k] + '" transform="translate(32 32) rotate(' + norm(rot) + ') scale(' + m + ' 1)" fill="' + (solid ? 'currentColor' : 'none') + '" ' + SW + '/>');
  }
  function wedge(i, style) { // sektor ke-i dari 8, mulai dari atas, searah jarum jam
    var a0 = -Math.PI / 2 + i * Math.PI / 4, a1 = a0 + Math.PI / 4, R = 24;
    var p = 'M32 32 L' + (32 + R * Math.cos(a0)).toFixed(1) + ' ' + (32 + R * Math.sin(a0)).toFixed(1) + ' A' + R + ' ' + R + ' 0 0 1 ' + (32 + R * Math.cos(a1)).toFixed(1) + ' ' + (32 + R * Math.sin(a1)).toFixed(1) + ' Z';
    return '<path d="' + p + '" fill="currentColor" fill-opacity="' + (style ? '.3' : '1') + '"/>';
  }
  function pie(a, b) {
    var h = '<circle cx="32" cy="32" r="24" fill="none" ' + SW + '/>';
    for (var i = 0; i < 4; i++) { var t = i * Math.PI / 4 - Math.PI / 2; h += '<line x1="' + (32 - 24 * Math.cos(t)).toFixed(1) + '" y1="' + (32 - 24 * Math.sin(t)).toFixed(1) + '" x2="' + (32 + 24 * Math.cos(t)).toFixed(1) + '" y2="' + (32 + 24 * Math.sin(t)).toFixed(1) + '" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/>'; }
    return box(wedge(a, 0) + wedge(b, 1) + h);
  }
  var SIDES = [{ s: 3, nm: 'segitiga' }, { s: 4, nm: 'persegi' }, { s: 5, nm: 'segi lima' }, { s: 6, nm: 'segi enam' }];
  var FILLS = ['kosong', 'bertitik', 'hitam penuh'];
  function dotsIn(sides, k) {
    var h = poly(32, 33, 25, sides, false);
    for (var i = 0; i < k; i++) {
      var t = -Math.PI / 2 + i * 2 * Math.PI / k, rr = k === 1 ? 0 : (k > 5 ? 11 : 9);
      h += '<circle cx="' + (32 + rr * Math.cos(t)).toFixed(1) + '" cy="' + (33 + rr * Math.sin(t)).toFixed(1) + '" r="3.4" fill="currentColor"/>';
    }
    return box(h);
  }

  var G2 = [
    { id: 'tumpuk', topic: 'Matriks: gabungan garis', gen: function (r) {
      var xor = r() < 0.5, op = function (a, b) { return xor ? (a ^ b) : (a | b); }, A = [], B = [];
      for (var i = 0; i < 3; i++) {
        var a = bits(r, r.int(2, 3)), b;
        do { b = bits(r, r.int(2, 3)); } while (a === b || !(a & b) || op(a, b) === 0);
        A.push(a); B.push(b);
      }
      var cells = [];
      for (i = 0; i < 3; i++) cells.push(segs(A[i]), segs(B[i]), i < 2 ? segs(op(A[i], B[i])) : null);
      var c = op(A[2], B[2]), seen = {}, wrong = [];
      seen[c] = 1;
      [xor ? (A[2] | B[2]) : (A[2] ^ B[2]), A[2] & B[2], A[2], B[2], c ^ 1, c ^ 16, c ^ 4].forEach(function (m) { if (wrong.length < 4 && m && !seen[m]) { seen[m] = 1; wrong.push(box(segs(m))); } });
      return { q: 'Gambar mana yang tepat untuk mengisi tanda tanya?' + grid3(cells), correct: box(segs(c)), wrong: wrong,
        sol: xor ? 'Kolom ketiga = kolom pertama ditumpuk dengan kolom kedua, tetapi <b>garis yang ada di keduanya hilang</b>. Cek di baris 1 dan 2: garis yang sama di dua gambar pertama tidak muncul di gambar ketiga.'
          : 'Kolom ketiga = semua garis dari kolom pertama dan kolom kedua <b>digabung</b>. Garis yang ada di keduanya tetap muncul satu kali.',
        fast: 'Untuk matriks garis, cek dulu satu garis yang muncul di kolom 1 <i>dan</i> kolom 2. Kalau di kolom 3 garis itu hilang, aturannya "yang sama dihapus". Kalau tetap ada, aturannya "digabung".' };
    } },
    { id: 'latin2', topic: 'Matriks: bentuk dan isi', gen: function (r) {
      var S = shuffle(SIDES, r).slice(0, 3), F = shuffle([0, 1, 2], r), s1 = r.pick([1, 2]), s2 = s1 === 1 ? 2 : 1, cells = [];
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) cells.push(i === 2 && j === 2 ? null : ngon(S[(i * s1 + j) % 3].s, F[(i * s2 + j) % 3]));
      var sh = S[(2 * s1 + 2) % 3], fl = F[(2 * s2 + 2) % 3], one = function (a, b) { return box(ngon(a.s, b)); };
      var oS = S.filter(function (x) { return x !== sh; }), oF = [0, 1, 2].filter(function (x) { return x !== fl; });
      return { q: 'Gambar mana yang tepat untuk mengisi tanda tanya?' + grid3(cells), correct: one(sh, fl),
        wrong: [one(sh, oF[0]), one(sh, oF[1]), one(oS[0], fl), one(oS[1], oF[0])],
        sol: 'Ada dua aturan terpisah. <b>Bentuk</b>: setiap baris dan kolom memuat ' + S.map(function (x) { return x.nm; }).join(', ') + ' masing-masing sekali, jadi yang kurang di baris ketiga adalah <b>' + sh.nm + '</b>. <b>Isi</b>: kosong, bertitik, dan hitam juga muncul sekali per baris dan kolom, tapi bergeser dengan pola berbeda, jadi isinya <b>' + FILLS[fl] + '</b>.',
        fast: 'Selesaikan satu atribut dulu (bentuk), coret pilihan yang salah, baru cek atribut kedua (isi). Jangan mencoba melihat keduanya sekaligus.' };
    } },
    { id: 'anagam', topic: 'Analogi gambar', gen: function (r) {
      var ks = shuffle([0, 1, 2], r), a = 45 * r.int(0, 7), b = 45 * r.int(0, 7), rot = r.pick([90, -90, 180]), swap = r() < 0.6, solidA = r() < 0.5, solidC = r() < 0.5;
      var A = chiralF(ks[0], a, 1, solidA), B = chiralF(ks[0], a + rot, 1, swap ? !solidA : solidA), C = chiralF(ks[1], b, 1, solidC);
      var fin = swap ? !solidC : solidC;
      var arrow = '<span class="figop">:</span>';
      return { q: 'Gambar pertama berubah menjadi gambar kedua. Gambar ketiga berubah <b>dengan cara yang sama</b> menjadi …' +
        '<div class="figrow">' + A + arrow + B + '<span class="figop">=</span>' + C + arrow + qbox() + '</div>',
        correct: chiralF(ks[1], b + rot, 1, fin),
        wrong: [chiralF(ks[1], b + rot, -1, fin), chiralF(ks[1], b - rot + (rot === 180 ? 90 : 0), 1, fin), chiralF(ks[1], b + rot, 1, !fin), chiralF(ks[1], b, 1, fin)],
        sol: 'Dari gambar 1 ke 2: bentuk diputar ' + (rot === 180 ? '180°' : '90° ' + arah(rot)) + (swap ? ' <b>dan</b> isinya dibalik (kosong ↔ hitam)' : ', isinya tetap') + '. Terapkan dua perubahan yang sama ke gambar ketiga.',
        fast: 'Tulis perubahannya dalam kata-kata ("putar kanan, warna dibalik"), lalu cek tiap pilihan terhadap kalimat itu. Pilihan yang hanya memenuhi satu perubahan adalah jebakan.' };
    } },
    { id: 'sektor', topic: 'Dua benda bergerak', gen: function (r) {
      var a0, b0, da, db, ok = false, m8 = function (x) { return ((x % 8) + 8) % 8; };
      for (var t = 0; t < 50 && !ok; t++) {
        a0 = r.int(0, 7); b0 = r.int(0, 7); da = r.pick([1, 2, -1]); db = r.pick([-1, -2, 3, 2]);
        ok = da !== db; for (var i = 0; i < 6 && ok; i++) if (m8(a0 + i * da) === m8(b0 + i * db)) ok = false;
      }
      var f = []; for (i = 0; i < 4; i++) f.push(pie(m8(a0 + i * da), m8(b0 + i * db)));
      var A = m8(a0 + 4 * da), Bp = m8(b0 + 4 * db), seen = {}, wrong = [];
      seen[A + ',' + Bp] = 1;
      [[A, m8(Bp + db)], [m8(A + da), Bp], [Bp, A], [A, m8(Bp - db)], [m8(A - da), Bp], [m8(A + 1), m8(Bp + 1)]].forEach(function (p) {
        if (wrong.length < 4 && p[0] !== p[1] && !seen[p[0] + ',' + p[1]]) { seen[p[0] + ',' + p[1]] = 1; wrong.push(pie(p[0], p[1])); }
      });
      var mv = function (d) { return Math.abs(d) + ' sektor ' + arah(d); };
      return { q: 'Gambar mana yang melanjutkan deret ini?' + row(f.concat(qbox())), correct: pie(A, Bp), wrong: wrong,
        sol: 'Sektor hitam bergerak ' + mv(da) + ' setiap langkah. Sektor abu-abu bergerak ' + mv(db) + '. Gerakkan masing-masing sekali lagi dari gambar keempat.',
        fast: 'Lacak sektor hitam sampai selesai, coret pilihan yang salah, baru lacak sektor abu-abu.' };
    } },
    { id: 'aturan', topic: 'Gambar yang melanggar aturan', gen: function (r) {
      var o = r.pick([0, 1, 2]), sides = shuffle([3, 4, 5, 6, 7], r);
      var odd = sides[4], oddK = odd - o + r.pick([1, -1]);
      if (oddK < 1) oddK = odd - o + 1;
      var right = sides.slice(0, 4).map(function (s) { return dotsIn(s, s - o); });
      var rule = o === 0 ? 'jumlah titik sama dengan jumlah sisi' : 'jumlah titik = jumlah sisi dikurangi ' + o;
      return { q: 'Empat gambar mengikuti <b>satu aturan yang sama</b>. Gambar mana yang tidak mengikuti aturan itu?', correct: dotsIn(odd, oddK), wrong: right,
        sol: 'Aturannya: <b>' + rule + '</b>. Gambar yang salah punya ' + odd + ' sisi dan ' + oddK + ' titik, padahal seharusnya ' + (odd - o) + ' titik.',
        fast: 'Kalau tiap gambar punya dua hal yang bisa dihitung (sisi dan titik), tulis pasangannya: 3-3, 4-4, 5-6. Yang tidak cocok langsung kelihatan.' };
    } }
  ];

  // ---------- Bacaan: ide pokok, kalimat utama, isi paragraf (paragraf ditulis untuk latihan ini) ----------
  var PARA = [
    { s: ['Transportasi umum yang terintegrasi dapat mengurangi kemacetan di kota besar.', 'Ketika jadwal bus, kereta, dan angkutan pengumpan saling terhubung, warga tidak perlu membawa kendaraan pribadi untuk perjalanan sehari-hari.', 'Satu kartu pembayaran untuk semua moda juga membuat perpindahan antarmoda lebih cepat.', 'Di beberapa kota, jumlah kendaraan pribadi yang masuk ke pusat kota turun setelah tarif terintegrasi diterapkan.', 'Berkurangnya kendaraan pribadi membuat arus lalu lintas pada jam sibuk lebih lancar.'], m: 0,
      ide: 'Transportasi umum yang terintegrasi dapat mengurangi kemacetan', no: ['Kartu pembayaran untuk semua moda transportasi', 'Jadwal bus dan kereta di kota besar', 'Jumlah kendaraan pribadi di pusat kota', 'Arus lalu lintas pada jam sibuk'],
      ya: 'Tarif terintegrasi membuat kendaraan pribadi yang masuk ke pusat kota berkurang di beberapa kota.', tdk: ['Transportasi umum yang terintegrasi membuat kemacetan bertambah.', 'Satu kartu pembayaran hanya berlaku untuk kereta.', 'Warga tetap harus membawa kendaraan pribadi walaupun jadwal sudah terhubung.', 'Arus lalu lintas pada jam sibuk makin padat setelah integrasi.'] },
    { s: ['Biaya berobat, perbaikan kendaraan, atau kehilangan pekerjaan sering datang tanpa pemberitahuan.', 'Orang yang tidak punya simpanan biasanya terpaksa berutang untuk menutup kebutuhan tersebut.', 'Utang yang diambil dalam keadaan mendesak sering kali berbunga tinggi.', 'Akibatnya, satu kejadian tak terduga bisa mengganggu keuangan selama berbulan-bulan.', 'Oleh karena itu, setiap orang perlu menyiapkan dana darurat sebelum memenuhi kebutuhan lain.'], m: 4,
      ide: 'Pentingnya menyiapkan dana darurat', no: ['Biaya berobat yang mahal', 'Bunga utang dalam keadaan mendesak', 'Risiko kehilangan pekerjaan', 'Cara memperbaiki kendaraan'],
      ya: 'Utang yang diambil saat mendesak sering berbunga tinggi.', tdk: ['Kejadian tak terduga biasanya diberitahukan lebih dulu.', 'Utang dalam keadaan mendesak biasanya berbunga rendah.', 'Dana darurat sebaiknya disiapkan paling akhir.', 'Orang tanpa simpanan tidak pernah perlu berutang.'] },
    { s: ['Kurang tidur menurunkan kemampuan seseorang dalam mengambil keputusan.', 'Setelah terjaga terlalu lama, otak lebih lambat memproses informasi baru.', 'Orang yang kurang tidur juga cenderung lebih mudah terpancing emosi.', 'Pengemudi yang kurang tidur bereaksi lebih lambat terhadap bahaya di jalan.', 'Kondisi ini membuat pilihan yang diambil sering kurang tepat.'], m: 0,
      ide: 'Kurang tidur menurunkan kemampuan mengambil keputusan', no: ['Cara otak memproses informasi baru', 'Emosi orang yang kurang tidur', 'Waktu reaksi pengemudi di jalan', 'Lama waktu tidur yang ideal'],
      ya: 'Orang yang kurang tidur lebih mudah terpancing emosi.', tdk: ['Kurang tidur mempercepat otak memproses informasi baru.', 'Pengemudi yang kurang tidur bereaksi lebih cepat terhadap bahaya.', 'Kurang tidur tidak memengaruhi emosi.', 'Keputusan orang yang kurang tidur selalu tepat.'] },
    { s: ['Warga di sebuah kelurahan mulai memilah sampah plastik dari rumah masing-masing.', 'Sampah yang sudah dipilah ditimbang dan dicatat di bank sampah setiap minggu.', 'Hasil penjualannya masuk ke tabungan warga dan bisa diambil menjelang hari raya.', 'Dalam setahun, sampah dari kelurahan itu yang dibuang ke tempat pembuangan akhir berkurang.', 'Dengan demikian, bank sampah memberi manfaat ekonomi sekaligus mengurangi beban tempat pembuangan akhir.'], m: 4,
      ide: 'Manfaat bank sampah bagi ekonomi warga dan lingkungan', no: ['Cara memilah sampah plastik di rumah', 'Penimbangan sampah setiap minggu', 'Tabungan warga menjelang hari raya', 'Lokasi tempat pembuangan akhir'],
      ya: 'Hasil penjualan sampah masuk ke tabungan warga.', tdk: ['Sampah di bank sampah ditimbang setiap hari.', 'Tabungan bank sampah tidak bisa diambil.', 'Sampah yang dibuang ke tempat pembuangan akhir bertambah.', 'Warga memilah sampah di bank sampah, bukan di rumah.'] },
    { s: ['Pemasaran digital membantu usaha kecil menjangkau pembeli di luar daerahnya.', 'Melalui toko daring, perajin di desa dapat menerima pesanan dari kota lain.', 'Biaya promosi di media sosial juga dapat disesuaikan dengan anggaran usaha.', 'Pemilik usaha bisa melihat produk mana yang paling banyak dicari, lalu menambah stoknya.', 'Karena itu, banyak usaha kecil kini belajar mengelola akun penjualan daring.'], m: 0,
      ide: 'Pemasaran digital memperluas jangkauan pembeli usaha kecil', no: ['Perajin di desa', 'Biaya promosi di media sosial', 'Stok produk yang paling banyak dicari', 'Cara membuat akun penjualan daring'],
      ya: 'Biaya promosi di media sosial dapat disesuaikan dengan anggaran.', tdk: ['Perajin di desa hanya bisa menjual di daerahnya sendiri.', 'Biaya promosi di media sosial selalu mahal dan tidak bisa diatur.', 'Pemilik usaha tidak bisa melihat produk yang paling banyak dicari.', 'Usaha kecil mulai meninggalkan penjualan daring.'] },
    { s: ['Anak yang dibacakan buku sejak kecil lebih cepat mengenal kosakata baru.', 'Kebiasaan bertanya tentang isi cerita melatih anak memahami sebab dan akibat.', 'Waktu membaca bersama juga mempererat hubungan anak dengan orang tua.', 'Anak yang terbiasa membaca pun lebih betah belajar di sekolah.', 'Jadi, membacakan buku kepada anak memberi banyak manfaat bagi perkembangannya.'], m: 4,
      ide: 'Manfaat membacakan buku kepada anak', no: ['Cara memilih buku cerita anak', 'Hubungan anak dengan orang tua', 'Kosakata baru yang dikenal anak', 'Kegiatan belajar di sekolah'],
      ya: 'Bertanya tentang isi cerita melatih anak memahami sebab dan akibat.', tdk: ['Membacakan buku membuat anak lebih lambat mengenal kosakata.', 'Membaca bersama membuat hubungan anak dan orang tua renggang.', 'Anak yang terbiasa membaca tidak betah belajar di sekolah.', 'Bertanya tentang isi cerita tidak melatih kemampuan apa pun.'] },
    { s: ['Hutan mangrove melindungi wilayah pesisir dari abrasi.', 'Akar mangrove yang rapat menahan tanah agar tidak terbawa ombak.', 'Barisan pohon mangrove juga meredam gelombang sebelum mencapai permukiman.', 'Di pantai yang mangrovenya rusak, garis pantai lebih cepat mundur ke daratan.', 'Ombak yang sudah melemah tidak lagi banyak mengikis tanah di belakang hutan mangrove.'], m: 0,
      ide: 'Hutan mangrove melindungi pesisir dari abrasi', no: ['Akar mangrove yang rapat', 'Gelombang laut di permukiman', 'Garis pantai yang mundur ke daratan', 'Tempat berkembang biak ikan'],
      ya: 'Akar mangrove menahan tanah agar tidak terbawa ombak.', tdk: ['Hutan mangrove mempercepat abrasi.', 'Garis pantai lebih lambat mundur di pantai yang mangrovenya rusak.', 'Barisan mangrove memperbesar gelombang.', 'Akar mangrove tumbuh jarang sehingga tanah mudah terbawa.'] },
    { s: ['Karyawan yang bekerja dari rumah tidak perlu menghabiskan waktu berjam-jam di perjalanan.', 'Perusahaan pun dapat menghemat biaya sewa ruang kantor.', 'Di sisi lain, koordinasi tim menjadi lebih sulit karena anggotanya tidak bertemu langsung.', 'Sebagian karyawan juga kesulitan memisahkan jam kerja dan waktu pribadi.', 'Dengan kata lain, kerja jarak jauh memiliki kelebihan dan kekurangan bagi karyawan maupun perusahaan.'], m: 4,
      ide: 'Kelebihan dan kekurangan kerja jarak jauh', no: ['Waktu perjalanan karyawan ke kantor', 'Biaya sewa ruang kantor', 'Koordinasi tim yang sulit', 'Jam kerja karyawan'],
      ya: 'Kerja dari rumah dapat menghemat biaya sewa kantor.', tdk: ['Koordinasi tim lebih mudah saat bekerja dari rumah.', 'Karyawan yang bekerja dari rumah tetap lama di perjalanan.', 'Semua karyawan mudah memisahkan jam kerja dan waktu pribadi.', 'Kerja jarak jauh tidak punya kekurangan.'] },
    { s: ['Berjalan kaki 30 menit setiap hari bermanfaat bagi kesehatan jantung.', 'Aktivitas ini melatih jantung memompa darah dengan lebih efisien.', 'Jalan kaki secara rutin juga membantu menjaga tekanan darah tetap stabil.', 'Kegiatan ini tidak membutuhkan alat khusus sehingga mudah dilakukan siapa saja.', 'Agar manfaatnya terasa, jalan kaki perlu dilakukan secara konsisten.'], m: 0,
      ide: 'Manfaat jalan kaki setiap hari bagi kesehatan jantung', no: ['Alat olahraga yang dibutuhkan', 'Tekanan darah yang stabil', 'Cara jantung memompa darah', 'Waktu terbaik untuk berjalan kaki'],
      ya: 'Jalan kaki tidak membutuhkan alat khusus.', tdk: ['Jalan kaki membutuhkan alat khusus.', 'Jalan kaki membuat tekanan darah naik turun.', 'Jalan kaki cukup dilakukan sesekali agar manfaatnya terasa.', 'Jalan kaki membuat jantung memompa darah kurang efisien.'] },
    { s: ['Banyak keluarga baru menyadari pentingnya perlindungan setelah salah satu anggotanya jatuh sakit.', 'Biaya rawat inap beberapa hari dapat menghabiskan tabungan yang dikumpulkan bertahun-tahun.', 'Asuransi kesehatan membagi risiko biaya tersebut ke banyak peserta.', 'Dengan membayar premi rutin, keluarga tidak perlu menanggung seluruh biaya sendiri.', 'Maka, memiliki asuransi kesehatan sebelum sakit merupakan langkah perencanaan keuangan yang penting.'], m: 4,
      ide: 'Pentingnya memiliki asuransi kesehatan sebelum sakit', no: ['Biaya rawat inap di rumah sakit', 'Pembayaran premi secara rutin', 'Tabungan keluarga', 'Anggota keluarga yang jatuh sakit'],
      ya: 'Asuransi kesehatan membagi risiko biaya ke banyak peserta.', tdk: ['Biaya rawat inap beberapa hari selalu murah.', 'Dengan asuransi, keluarga menanggung seluruh biaya sendiri.', 'Premi asuransi hanya dibayar setelah sakit.', 'Asuransi kesehatan tidak berhubungan dengan perencanaan keuangan.'] },
    { s: ['Harga sayur di pasar sering naik ketika musim hujan panjang.', 'Hujan yang terus-menerus membuat sebagian tanaman membusuk sebelum dipanen.', 'Jalan menuju sentra pertanian juga lebih sering rusak sehingga pengiriman terlambat.', 'Pasokan yang berkurang sementara permintaan tetap membuat pedagang menaikkan harga.', 'Konsumen biasanya mengurangi pembelian atau beralih ke sayur yang lebih murah.'], m: 0,
      ide: 'Harga sayur naik saat musim hujan panjang', no: ['Tanaman yang membusuk sebelum dipanen', 'Jalan menuju sentra pertanian', 'Kebiasaan belanja konsumen', 'Jenis sayur yang murah'],
      ya: 'Pengiriman sayur bisa terlambat karena jalan rusak.', tdk: ['Harga sayur selalu turun saat musim hujan.', 'Hujan terus-menerus membuat panen lebih banyak.', 'Pedagang menurunkan harga saat pasokan berkurang.', 'Konsumen membeli lebih banyak sayur saat harganya naik.'] },
    { s: ['Seorang pegawai baru mencatat setiap tugas yang diberikan atasannya di buku kecil.', 'Setiap pagi ia menyusun urutan pekerjaan berdasarkan tenggat waktunya.', 'Pekerjaan yang belum selesai ia pindahkan ke daftar hari berikutnya.', 'Dalam tiga bulan, ia hampir tidak pernah terlambat menyerahkan laporan.', 'Kebiasaan mencatat dan menyusun prioritas terbukti membantunya bekerja lebih tertib.'], m: 4,
      ide: 'Mencatat dan menyusun prioritas membuat kerja lebih tertib', no: ['Buku kecil milik pegawai baru', 'Tenggat waktu laporan', 'Tugas dari atasan', 'Daftar pekerjaan hari berikutnya'],
      ya: 'Pekerjaan yang belum selesai dipindahkan ke daftar hari berikutnya.', tdk: ['Pegawai itu menyusun urutan pekerjaan setiap malam.', 'Pegawai itu sering terlambat menyerahkan laporan.', 'Pekerjaan yang belum selesai langsung dihapus dari daftar.', 'Pegawai itu tidak pernah mencatat tugasnya.'] }
  ];
  var KE = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'];
  function paraHtml(p) { return '<blockquote class="bacaan">' + p.s.map(function (x, i) { return '<span>' + x + '</span>'; }).join(' ') + '</blockquote>'; }
  var CUR = { para: [0, 1, 2, 3, 4] };
  function bacaan(slot, kind) {
    return function (r) {
      var p = PARA[CUR.para[slot]], jenis = p.m === 0 ? 'deduktif (kalimat utama di awal)' : 'induktif (kalimat utama di akhir)';
      if (kind === 'ide') return { q: 'Bacalah paragraf berikut.' + paraHtml(p) + 'Ide pokok paragraf tersebut adalah …', correct: p.ide, wrong: p.no.slice(),
        sol: 'Kalimat utamanya kalimat ' + KE[p.m] + ': "' + p.s[p.m] + '" Paragraf ini ' + jenis + '. Kalimat lain hanya penjelas, jadi pilihan yang membahas satu rincian saja bukan ide pokok.',
        fast: 'Cek kalimat pertama dan terakhir. Ide pokok adalah yang dijelaskan oleh semua kalimat lain, bukan hal yang hanya muncul di satu kalimat.' };
      if (kind === 'utama') return { q: 'Bacalah paragraf berikut.' + paraHtml(p) + 'Kalimat utama paragraf tersebut adalah kalimat …', correct: cap(KE[p.m]), wrong: KE.filter(function (x, i) { return i !== p.m; }).map(cap),
        sol: 'Kalimat ' + KE[p.m] + ' merangkum isi paragraf; kalimat lain memberi alasan, contoh, atau rincian. Paragraf ini ' + jenis + '.',
        fast: 'Kata seperti <i>jadi, oleh karena itu, dengan demikian, maka</i> di kalimat terakhir biasanya menandai kalimat utama di akhir (induktif).' };
      return { q: 'Bacalah paragraf berikut.' + paraHtml(p) + 'Pernyataan yang <b>sesuai</b> dengan isi paragraf adalah …', correct: p.ya, wrong: p.tdk.slice(),
        sol: 'Yang tertulis di paragraf: "' + p.ya.replace(/\.$/, '') + '". Pilihan lain membalik atau melebihkan isi paragraf.',
        fast: 'Cari kata kunci pilihan di paragraf, lalu cek apakah maknanya sama atau dibalik (naik/turun, selalu/kadang, cepat/lambat).' };
    };
  }

  // ---------- Kotak angka 3×3 ----------
  function ngrid(cells) {
    return '<div class="ngrid">' + cells.map(function (c) { return '<span' + (c === null ? ' class="q">?' : '>' + c) + '</span>'; }).join('') + '</div>';
  }
  function numWrong(c, extra) {
    var seen = {}, out = []; seen[c] = 1;
    extra.concat([c + 1, c - 1, c + 2, c - 2, c + 10, c - 10, c + 3]).forEach(function (x) { if (out.length < 4 && x > 0 && !seen[x]) { seen[x] = 1; out.push(String(x)); } });
    return out;
  }
  var KOTAK = [
    function (r) { // c = a + b
      var g = []; for (var i = 0; i < 3; i++) { var a = r.int(3, 25), b = r.int(3, 25); g.push(a, b, a + b); }
      var miss = r.pick([7, 8]), ans = g[miss], cells = g.slice(); cells[miss] = null;
      return { cells: cells, ans: ans, extra: [miss === 8 ? g[6] * g[7] : g[8] - g[6] + 2, miss === 8 ? g[6] + g[7] + 1 : g[6]],
        sol: 'Di setiap baris, <b>angka ketiga = angka pertama + angka kedua</b>. Baris ketiga: ' + (miss === 8 ? g[6] + ' + ' + g[7] + ' = ' + ans : g[8] + ' − ' + g[6] + ' = ' + ans) + '.' };
    },
    function (r) { // c = a × b − k
      var k = r.int(1, 5), g = []; for (var i = 0; i < 3; i++) { var a = r.int(2, 9), b = r.int(2, 9); g.push(a, b, a * b - k); }
      var ans = g[8], cells = g.slice(); cells[8] = null;
      return { cells: cells, ans: ans, extra: [g[6] * g[7], g[6] + g[7], g[6] * g[7] + k],
        sol: 'Di setiap baris, <b>angka ketiga = angka pertama × angka kedua − ' + k + '</b>. Baris ketiga: ' + g[6] + ' × ' + g[7] + ' − ' + k + ' = ' + ans + '.' };
    },
    function (r) { // jumlah tiap baris sama
      var S = r.int(20, 45), g = [];
      for (var i = 0; i < 3; i++) { var a = r.int(3, S - 10), b = r.int(2, S - a - 2); g.push(a, b, S - a - b); }
      var miss = r.pick([6, 7, 8]), ans = g[miss], cells = g.slice(); cells[miss] = null;
      return { cells: cells, ans: ans, extra: [ans + 5, ans - 5],
        sol: 'Jumlah setiap baris sama, yaitu <b>' + S + '</b>. Angka yang hilang = ' + S + ' − jumlah dua angka lain di baris ketiga = ' + ans + '.' };
    },
    function (r) { // baris ketiga = baris 1 + baris 2 per kolom
      var g = []; for (var i = 0; i < 6; i++) g.push(r.int(2, 30));
      for (i = 0; i < 3; i++) g.push(g[i] + g[i + 3]);
      var miss = r.pick([6, 7, 8]), ans = g[miss], cells = g.slice(); cells[miss] = null;
      return { cells: cells, ans: ans, extra: [g[miss - 6] * 2, Math.abs(g[miss - 6] - g[miss - 3]) || ans + 4],
        sol: 'Aturannya per <b>kolom</b>: angka bawah = angka atas + angka tengah. Kolom ' + (miss - 5) + ': ' + g[miss - 6] + ' + ' + g[miss - 3] + ' = ' + ans + '.',
        fast: 'Kalau aturan baris tidak ketemu dalam 20 detik, cek kolom.' };
    },
    function (r) { // c = (a + b) × 2  atau  c = a × 2 + b
      var t = r.pick([0, 1]), g = []; for (var i = 0; i < 3; i++) { var a = r.int(2, 15), b = r.int(2, 15); g.push(a, b, t ? (a + b) * 2 : a * 2 + b); }
      var ans = g[8], cells = g.slice(); cells[8] = null;
      return { cells: cells, ans: ans, extra: [t ? g[6] * 2 + g[7] : (g[6] + g[7]) * 2, g[6] + g[7], g[6] * g[7]],
        sol: 'Di setiap baris, <b>angka ketiga = ' + (t ? '(pertama + kedua) × 2' : 'pertama × 2 + kedua') + '</b>. Baris ketiga: ' + (t ? '(' + g[6] + ' + ' + g[7] + ') × 2' : g[6] + ' × 2 + ' + g[7]) + ' = ' + ans + '.' };
    }
  ];
  function kotak(r) {
    var k = r.pick(KOTAK)(r);
    return { q: 'Angka berapa yang tepat untuk mengisi tanda tanya?' + ngrid(k.cells), correct: String(k.ans), wrong: numWrong(k.ans, k.extra), sol: k.sol,
      fast: k.fast || 'Coba berurutan di baris pertama: tambah, kali, kali lalu dikurangi, jumlah baris sama. Cocokkan dengan baris kedua sebelum dipakai di baris ketiga.' };
  }

  // ---------- Jaring-jaring kubus ----------
  var ROLL = { E: ['E', 'U', 'W', 'D'], W: ['W', 'U', 'E', 'D'], N: ['N', 'U', 'S', 'D'], S: ['S', 'U', 'N', 'D'] };
  var DIRS = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] };
  // lipat jaring: kembalikan faceId per sel, atau null jika tidak membentuk kubus
  function fold(cells) {
    var key = function (c) { return c[0] + ',' + c[1]; }, idx = {}, out = [], used = {};
    cells.forEach(function (c, i) { idx[key(c)] = i; });
    var st = { D: 'D', U: 'U', N: 'N', S: 'S', E: 'E', W: 'W' }, stack = [[0, st]], seen = {}; seen[0] = 1;
    while (stack.length) {
      var it = stack.pop(), i = it[0], s = it[1];
      if (used[s.D]) return null; used[s.D] = 1; out[i] = s.D;
      for (var d in DIRS) {
        var nk = (cells[i][0] + DIRS[d][0]) + ',' + (cells[i][1] + DIRS[d][1]), j = idx[nk];
        if (j === undefined || seen[j]) continue; seen[j] = 1;
        var R = ROLL[d], ns = {}; for (var k in s) ns[k] = s[k];
        // gulir ke arah d: bawah baru = sisi arah d, sisi d = atas, atas = sisi berlawanan, sisi berlawanan = bawah
        ns.D = s[R[0]]; ns[R[0]] = s.U; ns.U = s[R[2]]; ns[R[2]] = s.D;
        stack.push([j, ns]);
      }
    }
    return out.length === 6 && Object.keys(used).length === 6 ? out : null;
  }
  // normal dunia tiap faceId (hasil guling dicerminkan agar sama dengan melipat kertas bergambar di luar)
  var NORM = { D: [0, 0, 1], U: [0, 0, -1], E: [1, 0, 0], W: [-1, 0, 0], N: [0, 1, 0], S: [0, -1, 0] };
  function grow(r) {
    var cells = [[0, 0]], has = { '0,0': 1 };
    while (cells.length < 6) {
      var c = r.pick(cells), d = DIRS[r.pick(['E', 'W', 'N', 'S'])], n = [c[0] + d[0], c[1] + d[1]];
      if (!has[n[0] + ',' + n[1]]) { has[n[0] + ',' + n[1]] = 1; cells.push(n); }
    }
    var mx = Math.min.apply(null, cells.map(function (c) { return c[0]; })), my = Math.min.apply(null, cells.map(function (c) { return c[1]; }));
    return cells.map(function (c) { return [c[0] - mx, c[1] - my]; });
  }
  function shapeKey(cells) { return cells.map(function (c) { return c[0] + ',' + c[1]; }).sort().join(';'); }
  function validNet(r) { for (var t = 0; t < 500; t++) { var c = grow(r); if (fold(c)) return c; } }
  var SYMNAME = ['kosong', 'titik', 'hitam', 'lingkaran', 'silang', 'tambah'];
  function sym(k) {
    var L = function (a, b, c, d) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke"/>'; };
    return ['', '<circle cx=".5" cy=".5" r=".15" fill="currentColor"/>', '<rect x=".2" y=".2" width=".6" height=".6" fill="currentColor"/>',
      '<circle cx=".5" cy=".5" r=".28" fill="none" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke"/>',
      L(.24, .24, .76, .76) + L(.76, .24, .24, .76), L(.5, .2, .5, .8) + L(.2, .5, .8, .5)][k];
  }
  function face(m, k) { return '<g transform="matrix(' + m.join(' ') + ')"><path d="M0 0H1V1H0Z" fill="var(--surface,#fff)" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>' + sym(k) + '</g>'; }
  function netSvg(cells, labels, sz) {
    sz = sz || 36;
    var w = Math.max.apply(null, cells.map(function (c) { return c[0]; })) + 1, h = Math.max.apply(null, cells.map(function (c) { return c[1]; })) + 1, g = '';
    cells.forEach(function (c, i) { g += labels ? face([sz, 0, 0, sz, c[0] * sz + 2, c[1] * sz + 2], labels[i]) : '<rect x="' + (c[0] * sz + 2) + '" y="' + (c[1] * sz + 2) + '" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2"/>'; });
    var W = w * sz + 4, H = h * sz + 4;
    return '<svg class="fig mtx net" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false">' + g + '</svg>';
  }
  function cubeSvg(t, rt, lf) {
    return box(face([22.5, 13, -22.5, 13, 32, 8], t) + face([22.5, 13, 0, 26, 9.5, 21], lf) + face([22.5, -13, 0, 26, 32, 34], rt)).replace('class="fig"', 'class="fig cube"');
  }
  function faceSvg(k) { return box(face([36, 0, 0, 36, 14, 14], k)); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  // semua tampilan sudut kubus yang mungkin: [atas, kanan, kiri] berupa label
  function views(byNormal) {
    var out = [];
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { [-1, 1].forEach(function (sz) {
      var n = [[sx, 0, 0], [0, sy, 0], [0, 0, sz]], v = [sx, sy, sz];
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (i !== j && dot(cross(n[i], n[j]), v) < 0) {
        var k = 3 - i - j; out.push([byNormal(n[i]), byNormal(n[j]), byNormal(n[k])]);
      }
    }); }); });
    return out;
  }
  function makeCube(r) {
    var cells = validNet(r), ids = fold(cells), labels = shuffle([0, 1, 2, 3, 4, 5], r), lab = {}, opp = {};
    ids.forEach(function (id, i) { lab[id] = labels[i]; });
    var byNormal = function (n) { for (var id in NORM) if (NORM[id][0] === n[0] && NORM[id][1] === n[1] && NORM[id][2] === n[2]) return lab[id]; };
    for (var id in NORM) opp[lab[id]] = byNormal(NORM[id].map(function (x) { return -x; }));
    var vs = views(byNormal), vk = {}; vs.forEach(function (v) { vk[v.join()] = 1; });
    return { cells: cells, labels: labels, opp: opp, views: vs, ok: function (v) { return !!vk[v.join()]; } };
  }
  function badViews(cb, r, n, first) {
    var out = [], seen = {}; if (first) { out.push(first); seen[first.join()] = 1; }
    for (var t = 0; t < 400 && out.length < n; t++) {
      var v = shuffle([0, 1, 2, 3, 4, 5], r).slice(0, 3);
      if (r() < 0.5) v[2] = cb.opp[v[0]];
      if (v[2] === v[0] || v[2] === v[1] || cb.ok(v) || seen[v.join()]) continue;
      seen[v.join()] = 1; out.push(v);
    }
    return out;
  }
  var KUBUS = [
    { id: 'kubus1', topic: 'Sisi kubus yang berhadapan', gen: function (r) {
      var cb = makeCube(r), x = r.int(0, 5), o = cb.opp[x];
      return { q: 'Jaring-jaring di bawah dirakit menjadi kubus dengan gambar di sisi luar. Sisi yang <b>berhadapan</b> dengan sisi ' + faceSvg(x).replace('class="fig"', 'class="fig inl"') + ' adalah …<div class="figrow">' + netSvg(cb.cells, cb.labels) + '</div>',
        correct: faceSvg(o), wrong: [0, 1, 2, 3, 4, 5].filter(function (k) { return k !== x && k !== o; }).map(faceSvg),
        sol: 'Sisi ' + SYMNAME[x] + ' berhadapan dengan sisi <b>' + SYMNAME[o] + '</b>. Dua kotak yang dipisahkan tepat satu kotak dalam satu garis lurus selalu berhadapan.',
        fast: 'Cari pasangan "selang satu" dalam baris atau kolom yang lurus. Untuk jaring yang berbelok, bayangkan satu lipatan saja, mulai dari kotak tengah.' };
    } },
    { id: 'kubus2', topic: 'Kubus dari jaring-jaring', gen: function (r) {
      var cb = makeCube(r), v = r.pick(cb.views), bad = badViews(cb, r, 4, [v[0], v[2], v[1]]);
      return { q: 'Kubus mana yang dapat dibentuk dari jaring-jaring ini? (gambar di sisi luar)<div class="figrow">' + netSvg(cb.cells, cb.labels) + '</div>',
        correct: cubeSvg(v[0], v[1], v[2]), wrong: bad.map(function (b) { return cubeSvg(b[0], b[1], b[2]); }),
        sol: 'Cek dua hal: (1) dua sisi yang berhadapan di jaring tidak boleh terlihat bersamaan, (2) urutan tiga sisi di sudut harus sama dengan di jaring. Pilihan dengan tiga sisi yang sama tetapi urutannya terbalik adalah bayangan cermin, jadi tidak mungkin.',
        fast: 'Coret dulu pilihan yang menampilkan pasangan sisi berhadapan. Sisanya cek arah putar: dari sisi atas, sisi mana yang ada di kanannya.' };
    } },
    { id: 'kubus3', topic: 'Jaring-jaring kubus yang benar', gen: function (r) {
      var good = validNet(r), seen = {}, bad = []; seen[shapeKey(good)] = 1;
      for (var t = 0; t < 2000 && bad.length < 4; t++) {
        var c = grow(r), k = shapeKey(c), w = Math.max.apply(null, c.map(function (x) { return x[0]; })), h = Math.max.apply(null, c.map(function (x) { return x[1]; }));
        if (seen[k] || fold(c) || w > 3 || h > 3) continue; seen[k] = 1; bad.push(c);
      }
      return { q: 'Jaring-jaring mana yang dapat dilipat menjadi <b>kubus</b>?', correct: netSvg(good, null, 13), wrong: bad.map(function (c) { return netSvg(c, null, 13); }),
        sol: 'Jaring kubus tidak boleh punya blok 2×2, tidak boleh lebih dari 4 kotak dalam satu garis, dan tidak boleh ada dua kotak yang akan menutup sisi yang sama saat dilipat.',
        fast: 'Coret jaring yang punya blok 2×2 atau 5 kotak berjajar. Untuk sisanya, lipat dari kotak paling tengah dan cek apakah ada sisi yang bertumpuk.' };
    } },
    { id: 'kubus4', topic: 'Kubus yang tidak mungkin', gen: function (r) {
      var cb = makeCube(r), vs = shuffle(cb.views, r), good = [], seen = {};
      for (var i = 0; i < vs.length && good.length < 4; i++) { var key = vs[i].slice().sort().join(); if (!seen[key]) { seen[key] = 1; good.push(vs[i]); } }
      var v = good[0], bad = badViews(cb, r, 1, r() < 0.5 ? [v[0], v[2], v[1]] : null)[0];
      return { q: 'Jaring-jaring ini dirakit menjadi kubus (gambar di sisi luar). Kubus mana yang <b>tidak mungkin</b> terbentuk?<div class="figrow">' + netSvg(cb.cells, cb.labels) + '</div>',
        correct: cubeSvg(bad[0], bad[1], bad[2]), wrong: good.map(function (g) { return cubeSvg(g[0], g[1], g[2]); }),
        sol: 'Pilihan yang benar memperlihatkan ' + (cb.opp[bad[0]] === bad[2] || cb.opp[bad[1]] === bad[2] || cb.opp[bad[0]] === bad[1] ? 'dua sisi yang <b>berhadapan</b> sekaligus, padahal sisi berhadapan tidak pernah terlihat bersamaan.' : 'tiga sisi dengan urutan <b>terbalik</b> (bayangan cermin) dibandingkan urutan di jaring.'),
        fast: 'Cari dulu pasangan sisi berhadapan di jaring dan hafalkan ketiga pasangannya sebelum melihat pilihan.' };
    } }
  ];

  var SECTIONS = [
    { no: 1, name: 'Bacaan (ide pokok)', range: '' },
    { no: 2, name: 'Deret dan kotak angka', range: '' },
    { no: 3, name: 'Hitungan dan perbandingan', range: '' },
    { no: 4, name: 'Premis (logika)', range: '' },
    { no: 5, name: 'Pola gambar', range: '' },
    { no: 6, name: 'Jaring-jaring kubus', range: '' },
    { no: 7, name: 'Verbal', range: '' },
    { no: 8, name: 'Ketelitian', range: '' }
  ];
  // urutan bagian mengikuti format psikotes Asuransi Astra yang diceritakan peserta
  var T = [];
  [['ide', 'Ide pokok'], ['utama', 'Kalimat utama'], ['sesuai', 'Isi paragraf'], ['ide', 'Ide pokok'], ['sesuai', 'Isi paragraf']].forEach(function (b, k) {
    T.push({ id: 'baca' + (k + 1), sec: 1, topic: b[1], gen: bacaan(k, b[0]) });
  });
  D.forEach(function (t) { T.push({ id: t.id, sec: 2, topic: t.topic, gen: t.gen }); });
  for (var kk = 1; kk <= 3; kk++) T.push({ id: 'kotak' + kk, sec: 2, topic: 'Kotak angka 3×3', gen: kotak });
  H.forEach(function (t) { T.push({ id: t.id, sec: 3, topic: t.topic, gen: t.gen }); });
  LG.forEach(function (t) { T.push({ id: t.id, sec: 4, topic: t.topic, gen: t.gen }); });
  var GPOOL = G.concat(G2), GSLOTS = 8;
  for (var gs = 0; gs < GSLOTS; gs++) T.push({ id: 'gbr' + (gs + 1), sec: 5, topic: 'Pola gambar', slot: gs });
  KUBUS.forEach(function (t) { T.push({ id: t.id, sec: 6, topic: t.topic, gen: t.gen }); });
  T.push({ id: 'sin1', sec: 7, topic: 'Sinonim', gen: verbal(SIN, 0, 'sin') });
  T.push({ id: 'sin2', sec: 7, topic: 'Sinonim', gen: verbal(SIN, 1, 'sin') });
  T.push({ id: 'ant1', sec: 7, topic: 'Antonim', gen: verbal(ANT, 0, 'ant') });
  T.push({ id: 'ant2', sec: 7, topic: 'Antonim', gen: verbal(ANT, 1, 'ant') });
  T.push({ id: 'ana1', sec: 7, topic: 'Analogi', gen: verbal(ANA, 0, 'ana') });
  T.push({ id: 'ana2', sec: 7, topic: 'Analogi', gen: verbal(ANA, 1, 'ana') });
  T.push({ id: 'kel1', sec: 7, topic: 'Kata yang tidak sekelompok', gen: kelompok(0) });
  T.push({ id: 'kel2', sec: 7, topic: 'Kata yang tidak sekelompok', gen: kelompok(1) });
  K.forEach(function (t) { T.push({ id: t.id, sec: 8, topic: t.topic, gen: t.gen }); });

  var LETTERS = ['a', 'b', 'c', 'd', 'e'];
  function buildPaper(seed) {
    // pola gambar: 8 jenis diambil acak (tanpa pengulangan) dari 11 jenis, berbeda per paket
    var pick = shuffle(GPOOL, makeR((seed * 4241 + 17) >>> 0));
    CUR.para = shuffle(PARA.map(function (x, i) { return i; }), makeR((seed * 6007 + 3) >>> 0)).slice(0, 5);
    return T.map(function (tp, i) {
      if (tp.slot !== undefined) tp = { id: pick[tp.slot].id, sec: 5, topic: pick[tp.slot].topic, gen: pick[tp.slot].gen };
      var r = makeR((seed * 7919 + i * 104729) >>> 0), g = tp.gen(r);
      var opts = shuffle([{ s: g.correct, ok: true }].concat(g.wrong.slice(0, 4).map(function (w) { return { s: w, ok: false }; })), r);
      return { no: i + 1, id: tp.id, model: tp.id, topic: tp.topic, conf: '', badge: '', src: '', syl: '', sec: tp.sec, q: g.q, sol: g.sol, fast: g.fast,
        options: opts.map(function (o) { return o.s; }), answer: opts.findIndex(function (o) { return o.ok; }) };
    });
  }
  var api = { buildPaper: buildPaper, templates: T, sections: SECTIONS, LETTERS: LETTERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PsikotesBank = api;
})(this);
