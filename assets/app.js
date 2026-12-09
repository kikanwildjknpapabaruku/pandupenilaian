{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip = h => h.replace(/<[^>]+>/g, ' ');
const rp = n => isFinite(n) ? (n < 0 ? '−Rp' : 'Rp') + Math.abs(Math.round(n)).toLocaleString('id-ID') : '–';
const pct = n => (n > 0 ? '+' : '') + (Math.round(n * 100) / 100).toLocaleString('id-ID') + '%';
const bulat = n => Math.abs(n) > 10000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100;
const parseNum = v => { if (typeof v === 'number') return v; v = String(v || '').trim().replace(/\s|Rp/gi, ''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/[.,](?=\d{3}(\D|$))/g, ''); const n = parseFloat(v); return isFinite(n) ? n : 0; };
const val = id => parseNum(($('#' + id) || {}).value);

/* penyimpanan lokal */
const KEY = 'pandu-penilaian-v1';
let store = {prog:{}, ujian:null, tool:{}};
try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

/* ikon garis */
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
 home: ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
 book: ic('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/><path d="M8 7h7"/>'),
 tool: ic('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h8"/>'),
 search: ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
 route: ic('<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h8a3 3 0 010 6H9a3 3 0 000 6h8"/>'),
 cap: ic('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'),
 pin: ic('<path d="M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
 abc: ic('<path d="M4 18l4-12 4 12M5.5 14h5"/><path d="M15 6h3a2.5 2.5 0 010 5h-3zm0 5h3.5a2.5 2.5 0 010 5H15z"/>'),
 law: ic('<path d="M12 3v18M5 21h14"/><path d="M5 7h14"/><path d="M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>'),
 hash: ic('<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>'),
 scale: ic('<path d="M3 17h18"/><path d="M6 17V9M10 17V5M14 17v-6M18 17V8"/>'),
 hammer: ic('<path d="M14 6l4 4M4 20l8-8"/><path d="M11 3l7 7-3 3-7-7z"/>'),
 coin: ic('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'),
 merge: ic('<path d="M6 3v6a6 6 0 006 6h6"/><path d="M6 21v-6"/><path d="M15 12l3 3-3 3"/>'),
 cal: ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
 check: ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>'),
 eye: ic('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 office: ic('<path d="M4 21V5l8-3 8 3v16"/><path d="M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2"/>'),
 land: ic('<path d="M3 20l5-9 4 5 3-4 6 8z"/><circle cx="16" cy="6" r="2"/>'),
 quiz: ic('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4M12 17h0"/>'),
 tag: ic('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),
 copy: ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>'),
 next: ic('<path d="M5 12h14M13 6l6 6-6 6"/>')
};

/* daftar alat */
const ALAT = [
 {id:'jenis-nilai', ico:'tag', c:'m', judul:'Penentu Jenis Nilai', ket:'Pilih objek dan tujuan, lihat jenis nilai dan pasalnya.'},
 {id:'kalkulator-pasar', ico:'scale', c:'b', judul:'Pendekatan Pasar', ket:'Penyesuaian dua tahap atas tiga pembanding, pembobotan, bea lelang.'},
 {id:'kalkulator-biaya', ico:'hammer', c:'b', judul:'Pendekatan Biaya', ket:'Biaya baru, penyusutan fisik, keusangan fungsional dan ekonomis.'},
 {id:'kalkulator-pendapatan', ico:'coin', c:'b', judul:'Pendekatan Pendapatan', ket:'Pendapatan bersih, kapitalisasi langsung, atau arus kas terdiskonto.'},
 {id:'simpulan', ico:'merge', c:'m', judul:'Rekonsiliasi dan Pembulatan', ket:'Bobot beberapa indikasi nilai, kurs tengah BI, pembulatan Pasal 31.'},
 {id:'masa-berlaku', ico:'cal', c:'m', judul:'Masa Berlaku Laporan', ket:'Tanggal berakhir, batas pengajuan perpanjangan, dan batas maksimalnya.'},
 {id:'dokumen', ico:'check', c:'', judul:'Cek Kelengkapan Berkas', ket:'Daftar periksa permohonan menurut jenis dan asal objek.'},
 {id:'survei', ico:'eye', c:'', judul:'Pemilih Teknik Survei', ket:'Langsung, tidak langsung, oleh pihak lain, atau tidak dapat disurvei.'},
 {id:'kewenangan', ico:'office', c:'', judul:'Kantor yang Berwenang', ket:'Direktur, Kantor Wilayah, atau KPKNL menurut objek dan sebarannya.'},
 {id:'hbu', ico:'land', c:'', judul:'Analisis HBU Sederhana', ket:'Uji alternatif penggunaan tanah dengan empat aspek.'}
];
const PAHAMI = [
 {id:'alur', ico:'route', c:'m', judul:'Alur Penilaian', ket:'Satu permohonan dari surat masuk sampai laporan berakhir masa berlakunya.'},
 {id:'kelas', ico:'cap', c:'m', judul:'Kelas Penilaian', ket:'11 modul dalam 4 jalur, dengan studi kasus dan kuis berpembahasan.'},
 {id:'situasi', ico:'pin', c:'b', judul:'Situasi Lapangan', ket:'14 kasus umum: jenis nilai, berkas, survei, dan masa berlaku.'},
 {id:'kamus', ico:'abc', c:'', judul:'Kamus Istilah', ket:'Istilah penting beserta pasalnya.'},
 {id:'pasal', ico:'law', c:'', judul:'Peta Pasal', ket:'Ringkasan 106 pasal per bab.'},
 {id:'angka', ico:'hash', c:'', judul:'Angka Penting', ket:'Tenggat, masa berlaku, batas pembulatan, dan jumlah minimal.'},
 {id:'ujian', ico:'quiz', c:'b', judul:'Ujian Campuran', ket:'15 soal acak dari seluruh modul.'}
];
const card = (x, extra = '') => `<a class="card" href="#${x.id}"><div class="ico ${x.c}">${I[x.ico]}</div><h3>${x.judul}</h3><p>${x.ket}</p>${extra}</a>`;
const head = (crumb, title, lead) => `<section class="pagehead"><div class="wrap band"><div class="crumb"><a href="#beranda">Beranda</a> / ${crumb}</div><h1>${title}</h1>${lead ? `<p>${lead}</p>` : ''}</div></section>`;

/* ---------- peta bidang (gambar beranda) ---------- */
function drawMap(svg) {
 const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
 const small = W < 520;
 const ry = Math.round(H * .56), rh = small ? 18 : 24, vx = Math.round(W * .64), vw = small ? 16 : 22;
 const pw = Math.max(54, Math.min(118, W / 8)), ph = Math.max(48, H * .17), gap = 7;
 const rows = [ry - ph - 10, ry - 2 * ph - 10 - gap, ry + rh + 10, ry + rh + 10 + ph + gap];
 const parcels = [];
 rows.forEach((y, ri) => { if (y < 6 || y + ph > H - 6) return; let x = 10; while (x + pw < W - 6) { if (!(x < vx + vw + 6 && x + pw > vx - 6)) parcels.push({x, y, ri}); x += pw + gap; } });
 const near = (tx, ty, used) => parcels.filter(p => !used.includes(p)).sort((a, b) => Math.hypot(a.x + pw / 2 - tx, a.y + ph / 2 - ty) - Math.hypot(b.x + pw / 2 - tx, b.y + ph / 2 - ty))[0];
 const used = [];
 const subj = near(W * .42, ry - ph / 2 - 10, used); used.push(subj);
 const comps = [[W * .14, ry + rh + 10 + ph / 2], [W * .86, ry - 1.5 * ph - 10], [W * .84, ry + rh + 10 + ph / 2]].map(([x, y]) => { const p = near(x, y, used); used.push(p); return p; });
 const vals = ['4,41', '4,60', '4,23'];
 const c = p => [p.x + pw / 2, p.y + ph / 2];
 let s = '';
 for (let i = 0; i < 7; i++) { const y0 = H * (.08 + i * .14), a = 10 + (i % 3) * 8; s += `<path d="M-10 ${y0} Q ${W * .25} ${y0 - a} ${W * .5} ${y0 + a / 2} T ${W + 10} ${y0 - a / 3}" fill="none" stroke="var(--brown)" stroke-opacity=".16" stroke-width="1.2"/>`; }
 s += `<rect x="0" y="${ry}" width="${W}" height="${rh}" fill="var(--card)" stroke="var(--line)"/><rect x="${vx}" y="0" width="${vw}" height="${H}" fill="var(--card)" stroke="var(--line)"/>`;
 s += `<line x1="0" x2="${W}" y1="${ry + rh / 2}" y2="${ry + rh / 2}" stroke="var(--line)" stroke-dasharray="10 8"/>`;
 parcels.forEach(p => { if (p === subj || comps.includes(p)) return; s += `<rect x="${p.x}" y="${p.y}" width="${pw}" height="${ph}" rx="3" fill="var(--bg)" stroke="var(--line)"/>`; });
 comps.forEach(p => { if (!p) return; const [x, y] = c(p), [sx, sy] = c(subj); s += `<line class="flow" x1="${x}" y1="${y}" x2="${sx}" y2="${sy}" stroke="var(--brown)" stroke-width="2"/>`; });
 comps.forEach(p => { if (p) s += `<rect x="${p.x}" y="${p.y}" width="${pw}" height="${ph}" rx="3" fill="var(--brsoft)" stroke="var(--brown)" stroke-width="2"/>`; });
 s += `<rect x="${subj.x}" y="${subj.y}" width="${pw}" height="${ph}" rx="3" fill="var(--magsoft)" stroke="var(--mag)" stroke-width="3"/>`;
 s += `<path d="M${subj.x + pw * .3} ${subj.y + ph * .72} v-${ph * .3} l${pw * .2} -${ph * .16} l${pw * .2} ${ph * .16} v${ph * .3} z" fill="var(--mag)" opacity=".55"/>`;
 const label = (p, t1, t2, col, big) => {
  const fs = big ? (small ? 14 : 16) : (small ? 12 : 13), w = Math.max(t1.length, t2.length) * fs * .58 + 18, h = fs * 2.6 + 6;
  let x = p.x + pw / 2 - w / 2; x = Math.max(6, Math.min(W - w - 6, x));
  let y = p.y - h - 6; if (y < 6) y = p.y + ph + 6; if (y + h > H - 4) y = p.y + ph / 2 - h / 2;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--card)" stroke="${col}" stroke-width="${big ? 2 : 1.5}"/><text x="${x + 9}" y="${y + fs + 4}" font-size="${fs}" font-weight="700" fill="var(--ink)">${t1}</text><text x="${x + 9}" y="${y + fs * 2.2 + 5}" font-size="${fs}" font-weight="800" fill="${col}">${t2}</text></g>`;
 };
 comps.forEach((p, i) => { if (p) s += label(p, small ? `P${i + 1}` : `Pembanding ${i + 1}`, `Rp${vals[i]} jt/m²`, 'var(--brown)', false); });
 s += label(subj, 'Objek Penilaian', 'Rp4,46 jt/m²', 'var(--mag)', true);
 const nx = W - 34, ny = H - 52;
 s += `<g><path d="M${nx} ${ny} l8 22 l-8 -6 l-8 6 z" fill="var(--ink)"/><text x="${nx}" y="${ny + 40}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">U</text></g>`;
 s += `<g><rect x="12" y="${H - 22}" width="40" height="6" fill="var(--ink)"/><rect x="52" y="${H - 22}" width="40" height="6" fill="var(--bg)" stroke="var(--ink)"/><text x="12" y="${H - 28}" font-size="12" fill="var(--ink)">0</text><text x="92" y="${H - 28}" text-anchor="end" font-size="12" fill="var(--ink)">50 m</text></g>`;
 svg.innerHTML = s;
}
let mapRO = null;

/* ---------- indeks pencarian ---------- */
const IDX = [
 ...MODUL.map(m => ({k:'Modul ' + m.id, t:m.judul, d:m.ringkas, x:strip(m.materi), h:'modul-' + m.id})),
 ...ISTILAH.map(i => ({k:'Istilah', t:i.t, d:i.d, x:i.s, h:'kamus'})),
 ...SITUASI.map(s => ({k:'Situasi', t:s.judul, d:s.nilai + ' · ' + s.objek, x:s.langkah.join(' '), h:'situasi-' + s.id})),
 ...ALAT.map(a => ({k:'Alat', t:a.judul, d:a.ket, x:'', h:a.id})),
 ...PAHAMI.map(a => ({k:'Materi', t:a.judul, d:a.ket, x:'', h:a.id})),
 ...PETA.flatMap(b => b.items.map(([n, r]) => ({k:'Pasal ' + n, t:r, d:b.bab, x:'', h:'pasal'}))),
 ...NILAI.map(n => ({k:'Jenis nilai', t:n.t, d:n.n + ' · ' + n.p, x:n.g, h:'jenis-nilai'}))
];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function cari(q) {
 const w = norm(q).split(/\s+/).filter(x => x.length > 1); if (!w.length) return [];
 return IDX.map(it => { const T = norm(it.t), D = norm(it.d + ' ' + it.k), X = norm(it.x); let sc = 0; for (const t of w) { if (T.includes(t)) sc += 5; else if (D.includes(t)) sc += 2; else if (X.includes(t)) sc += 1; else return null; } return {it, sc}; }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 10).map(r => r.it);
}
function hasilCari(q, box) {
 const r = cari(q);
 if (!q.trim()) { box.innerHTML = ''; box.hidden = true; return; }
 box.hidden = false;
 box.innerHTML = r.length ? `<div class="sres">${r.map(it => `<a href="#${it.h}"><div class="k">${esc(it.k)}</div><div><b>${esc(it.t)}</b></div><div class="small muted">${esc(it.d.slice(0, 140))}</div></a>`).join('')}</div>` : `<p class="small muted" style="padding:12px 14px;margin:0">Belum ada yang cocok dengan “${esc(q)}”. Coba kata lain, misalnya sewa, lelang, survei, atau masa berlaku.</p>`;
}

/* ---------- tampilan ---------- */
const V = {};

V.beranda = () => {
 const done = Object.values(store.prog).filter(p => p.done).length;
 return `<section class="hero"><div class="wrap">
 <div class="legend">
  <h1>Belajar penilaian properti menurut PMK 99/2024</h1>
  <p>Materi bertahap, kuis berpembahasan, kalkulator tiga pendekatan, dan pemandu jenis nilai. Setiap jawaban menunjuk pasalnya.</p>
  <div class="bigsearch">${I.search}<label class="sr" for="q-home">Cari</label><input id="q-home" type="search" autocomplete="off" placeholder="Cari istilah, pasal, atau keadaan"><div class="dropdown" id="r-home" hidden></div></div>
  <div class="chips">${['sewa-bmn', 'mobil-lelang', 'pengadaan-penlok', 'sitaan-lelang'].map(id => { const s = SITUASI.find(x => x.id === id); return `<a class="chip" href="#situasi-${id}" style="text-decoration:none">${esc(s.judul)}</a>`; }).join('')}</div>
 </div>
 <figure class="mapbox" style="margin:0" aria-label="Peta bidang: tiga pembanding membentuk indikasi nilai objek Penilaian"><svg id="map" role="img"></svg></figure>
 </div></section>
 <section class="band"><div class="wrap">
  <div class="sec-h"><div><h2>Pahami</h2><p>Mulai dari alur besar, lalu ikuti kelas berurutan. Kemajuan tersimpan di peramban ini.</p></div><a class="btn ghost" href="#pahami">Semua materi ${I.next}</a></div>
  <div class="grid g3">${card(PAHAMI[0])}${card(PAHAMI[1], `<div class="meta"><span>${done} dari ${MODUL.length} modul selesai</span></div><div class="meter" style="margin-top:8px"><i style="width:${done / MODUL.length * 100}%"></i></div>`)}${card(PAHAMI[2])}</div>
 </div></section>
 <section class="band" style="background:var(--sea2)"><div class="wrap">
  <div class="sec-h"><div><h2>Kerjakan</h2><p>Alat hitung dan pemandu untuk latihan atau memeriksa pekerjaan. Angka contoh sudah terisi.</p></div><a class="btn ghost" href="#kerjakan">Semua alat ${I.next}</a></div>
  <div class="grid g3">${ALAT.slice(0, 6).map(a => card(a)).join('')}</div>
 </div></section>
 <section class="band"><div class="wrap"><div class="sec-h"><div><h2>Rujukan cepat</h2></div></div><div class="grid g3">${PAHAMI.slice(3, 6).map(a => card(a)).join('')}</div></div></section>`;
};

V.pahami = () => head('Pahami', 'Pahami', 'Dari gambaran besar sampai bunyi pasal. Bila baru mengenal Penilaian, mulai dari Alur Penilaian lalu Kelas Penilaian modul 1.') + `<section class="band"><div class="wrap"><div class="grid g3">${PAHAMI.map(a => card(a)).join('')}</div></div></section>`;
V.kerjakan = () => head('Kerjakan', 'Kerjakan', 'Alat hitung dan pemandu. Semuanya berjalan di peramban; tidak ada data yang dikirim ke mana pun.') + `<section class="band"><div class="wrap"><div class="grid g3">${ALAT.map(a => card(a)).join('')}</div></div></section>`;

/* alur */
const ALUR = [
 {n:1, t:'Prapenilaian', s:[
  ['Permohonan atau penugasan', 'Penilaian berawal dari permohonan Pemohon yang berwenang, atau penugasan terjadwal (rencana kerja satu tahun) maupun insidental.', 'Pasal 7 sampai 11', 'modul-1'],
  ['Surat dan berkas', 'Surat permohonan memuat identitas Pemohon, tujuan, dan data awal objek, disertai dokumen persyaratan. Untuk BMN kewenangan Kanwil/KPKNL, permohonan persetujuan pengelolaan BMN sekaligus menjadi dokumen permohonan.', 'Pasal 8, 44, 45', 'dokumen'],
  ['Verifikasi', 'Verifikator memeriksa kewenangan Pemohon, kewenangan kantor, kelayakan data awal, dan kelengkapan dokumen. Berkas kurang dilengkapi dalam 15 hari kerja.', 'Pasal 13, 14', 'modul-3'],
  ['Penugasan Penilai', 'Bila Penilai tersedia, Penilai ditugaskan perorangan (Properti sederhana, surat tugas) atau tim (ganjil, minimal 3, surat keputusan). Bila tidak, minta bantuan tenaga Penilai.', 'Pasal 15, 17 sampai 19', 'kewenangan']]},
 {n:2, t:'Pelaksanaan', s:[
  ['Jenis nilai', 'Ditentukan dari tujuan Penilaian dan/atau peraturan: Nilai Pasar, Wajar, Likuidasi, atau Penggantian Wajar.', 'Pasal 21, 22, 43', 'jenis-nilai'],
  ['Data dan survei', 'Data dari basis data dan media daring, lalu survei langsung, tidak langsung, atau oleh pihak lain. Semua dituangkan dalam berita acara.', 'Pasal 23 sampai 27', 'survei'],
  ['Analisis', 'Analisis pasar (penawaran, permintaan, interaksi) dan HBU untuk tanah (legal, fisik, keuangan, produktivitas maksimal).', 'Pasal 28, 48 sampai 50', 'hbu'],
  ['Pendekatan', 'Pasar, biaya, dan/atau pendapatan. Bila lebih dari satu, rekonsiliasi berbobot atau pilih yang paling mencerminkan nilai.', 'Pasal 29, 30, 51 sampai 62', 'kalkulator-pasar'],
  ['Simpulan nilai', 'Dalam Rupiah, dibulatkan ke ribuan (di atas Rp10.000) atau ratusan terdekat.', 'Pasal 31', 'simpulan'],
  ['Laporan dan kendali mutu', 'Laporan formulir, ringkas, atau terperinci. Kendali mutu oleh Penilai lain sebelum tanda tangan.', 'Pasal 32 sampai 34', 'modul-10']]},
 {n:3, t:'Pascapenilaian', s:[
  ['Penyampaian dan ekspose', 'Laporan disampaikan fisik dan/atau elektronik. Ekspose atas permohonan setelah laporan disampaikan.', 'Pasal 36, 37', 'modul-10'],
  ['Masa berlaku', 'Tanah/bangunan 1 tahun, barang lain 6 bulan, sejak tanggal Penilaian. Perpanjangan sekali, paling lama 6 bulan.', 'Pasal 38 sampai 40', 'masa-berlaku'],
  ['Kaji ulang', 'Pembinaan Penilai dan mutu laporan; tidak untuk laporan keuangan dan revaluasi.', 'Pasal 41', 'modul-11'],
  ['Revisi', 'Selama masa berlaku dan belum dipakai; nomor baru; masa berlaku tetap.', 'Pasal 42', 'modul-11']]}
];
V.alur = () => head('<a href="#pahami">Pahami</a> / Alur', 'Alur Penilaian', 'Satu permohonan melewati tiga tahap. Pilih langkah untuk melihat penjelasan, pasal, dan materi atau alat terkait.') +
 `<section class="band"><div class="wrap"><div class="alur">${ALUR.map(st => `<div class="stage"><h3><span class="n">${st.n}</span>${st.t}</h3><ol>${st.s.map((x, i) => `<li><button type="button" data-step="${st.n}-${i}">${x[0]}</button></li>`).join('')}</ol></div>`).join('')}</div><div class="detail" id="step-detail" aria-live="polite"></div></div></section>`;
function showStep(key) {
 const [a, b] = key.split('-').map(Number), x = ALUR[a - 1].s[b], box = $('#step-detail'); if (!box) return;
 $$('[data-step]').forEach(el => el.classList.toggle('on', el.dataset.step === key));
 const link = x[3].startsWith('modul') ? `Pelajari di modul ${x[3].split('-')[1]}` : 'Buka alatnya';
 box.innerHTML = `<div class="small muted">Tahap ${a}: ${ALUR[a - 1].t}</div><h3 style="margin-top:4px">${x[0]}</h3><p>${x[1]}</p><div class="row"><span class="pasal">${x[2]}</span><a class="btn ghost" href="#${x[3]}">${link} ${I.next}</a></div>`;
}

/* kelas */
V.kelas = () => {
 const done = Object.values(store.prog).filter(p => p.done).length, next = MODUL.find(m => !(store.prog[m.id] || {}).done) || MODUL[0];
 return head('<a href="#pahami">Pahami</a> / Kelas', 'Kelas Penilaian Properti', `${MODUL.length} modul dalam 4 jalur, sekitar ${Math.round(MODUL.reduce((a, m) => a + m.menit, 0) / 6) / 10} jam. Setiap modul berisi materi bertahap, anggapan keliru yang perlu diluruskan, studi kasus, dan kuis dengan pembahasan.`) +
 `<section class="band"><div class="wrap">
 <div class="panel" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center;margin-bottom:28px"><div><b>${done} dari ${MODUL.length} modul selesai</b> <span class="muted small">di peramban ini</span><div class="meter" style="margin-top:8px"><i style="width:${done / MODUL.length * 100}%"></i></div></div><a class="btn mag" href="#modul-${next.id}">${done ? 'Lanjutkan' : 'Mulai'}: modul ${next.id} ${I.next}</a></div>
 ${JALUR.map(j => `<section class="jalur"><header><span class="jn">Jalur ${j.n}</span><div><h2 style="margin:0">${j.judul}</h2><p>${j.ket}</p></div></header><div class="grid g3">${j.modul.map(id => { const m = MODUL[id - 1], pr = store.prog[id] || {}; return `<a class="card modcard" href="#modul-${id}">${pr.done ? `<span class="done">Selesai${pr.total ? ` · ${pr.score}/${pr.total}` : ''}</span>` : ''}<div class="small muted">Modul ${id}</div><h3>${m.judul}</h3><p>${m.ringkas}</p><div class="meta"><span>${m.menit} menit</span><span>${m.kuis.length} soal</span></div></a>`; }).join('')}</div></section>`).join('')}
 </div></section>`;
};
const quizHTML = (qs, pre) => qs.map((q, i) => `<div class="q" data-q="${pre}-${i}"><div class="qt">${i + 1}. ${q.q}</div>${q.o.map((o, j) => `<button type="button" class="opt" data-o="${j}"><b>${'ABCD'[j]}</b><span>${o}</span></button>`).join('')}<div class="expl" hidden></div></div>`).join('');
V.modul = id => {
 const m = MODUL[id - 1]; if (!m) return V.notfound();
 const j = JALUR.find(x => x.modul.includes(id)), prev = MODUL[id - 2], next = MODUL[id];
 return head(`<a href="#pahami">Pahami</a> / <a href="#kelas">Kelas</a> / Modul ${id}`, m.judul, `${m.ringkas} Sekitar ${m.menit} menit.`) +
 `<section class="band"><div class="wrap mod-layout"><article class="prose">
 <p class="small"><span class="pasal">Dasar: ${m.pasal}</span></p>
 ${m.materi}
 <h3>Anggapan yang perlu diluruskan</h3>
 ${m.keliru.map(k => `<div class="box keliru"><p><span class="sal">Anggapan:</span> ${k.a}</p><p style="margin:0"><span class="ben">Sebenarnya:</span> ${k.b}</p></div>`).join('')}
 <h3>Studi kasus</h3>
 <div class="box kasus"><p>${m.kasus.soal}</p><details style="margin:0"><summary>Lihat pembahasan</summary><div>${m.kasus.jawab}</div></details></div>
 <h3>Kuis</h3><p class="muted">Pilih jawaban; pembahasan muncul setelah memilih.</p>
 <div id="kuis" data-mod="${id}">${quizHTML(m.kuis, 'm' + id)}</div>
 <div class="score" id="skor" hidden></div>
 <div class="row" style="margin-top:20px;justify-content:space-between">${prev ? `<a class="btn ghost" href="#modul-${prev.id}">Modul ${prev.id}</a>` : '<span></span>'}${next ? `<a class="btn" href="#modul-${next.id}">Modul ${next.id}: ${next.judul.split(':')[0]} ${I.next}</a>` : `<a class="btn" href="#ujian">Ujian campuran ${I.next}</a>`}</div>
 </article>
 <aside class="mod-side panel"><div class="small muted">Jalur ${j.n}: ${j.judul}</div><ol style="padding-left:20px;margin:8px 0 0">${j.modul.map(x => `<li style="margin:6px 0">${x === id ? `<b>${MODUL[x - 1].judul}</b>` : `<a href="#modul-${x}">${MODUL[x - 1].judul}</a>`}${(store.prog[x] || {}).done ? ' <span style="color:var(--ok)">✓</span>' : ''}</li>`).join('')}</ol><hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><a href="#kelas" class="small">Semua modul</a></aside>
 </div></section>`;
};
function jawab(btn) {
 const q = btn.closest('.q'); if (!q || q.dataset.done) return;
 const [pre, i] = q.dataset.q.split('-'), j = +btn.dataset.o;
 const bank = pre === 'u' ? ujianSet : MODUL[+pre.slice(1) - 1].kuis, it = bank[+i];
 q.dataset.done = 1; q.dataset.ok = j === it.a ? 1 : 0;
 $$('.opt', q).forEach(o => { o.disabled = true; if (+o.dataset.o === it.a) o.classList.add('ok'); else if (o === btn) o.classList.add('no'); });
 const ex = $('.expl', q); ex.hidden = false; ex.innerHTML = `<b>${j === it.a ? 'Tepat.' : 'Belum tepat. Jawaban: ' + 'ABCD'[it.a] + '.'}</b> ${it.e} <span class="pasal">${it.p}</span>`;
 const wrap = q.parentElement, all = $$('.q', wrap), dn = all.filter(x => x.dataset.done);
 if (dn.length === all.length) {
  const sc = dn.filter(x => x.dataset.ok === '1').length, box = $('#skor');
  box.hidden = false; box.innerHTML = `<b>${sc}/${all.length}</b><div>${sc === all.length ? 'Sempurna.' : sc >= all.length * .7 ? 'Bagus. Baca lagi pembahasan soal yang keliru.' : 'Ulangi materi lalu coba lagi.'}</div><button class="btn ghost" style="border-color:var(--bg);color:var(--bg)" type="button" id="ulang">Ulangi kuis</button>`;
  if (wrap.dataset.mod) { store.prog[wrap.dataset.mod] = {done:true, score:sc, total:all.length}; save(); }
  else { if (!store.ujian || sc > store.ujian) store.ujian = sc; save(); }
 }
}

/* ujian campuran */
let ujianSet = [];
const acak = () => { const all = MODUL.flatMap(m => m.kuis.map(q => Object.assign({}, q, {mod:m.id}))); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } ujianSet = all.slice(0, 15); };
V.ujian = () => { acak(); return head('<a href="#pahami">Pahami</a> / Ujian', 'Ujian campuran', `15 soal acak dari ${MODUL.reduce((a, m) => a + m.kuis.length, 0)} soal di seluruh modul.${store.ujian != null ? ` Skor terbaik Anda: ${store.ujian}/15.` : ''}`) + `<section class="band"><div class="wrap prose"><div id="kuis">${quizHTML(ujianSet, 'u')}</div><div class="score" id="skor" hidden></div><div class="row" style="margin-top:16px"><button class="btn" type="button" id="ujian-baru">Acak soal baru</button></div></div></section>`; };

/* situasi */
V.situasi = () => head('<a href="#pahami">Pahami</a> / Situasi', 'Situasi lapangan', 'Kasus yang sering ditemui, masing-masing dengan jenis nilai, berkas, survei, pendekatan, dan masa berlaku beserta pasalnya.') +
 `<section class="band"><div class="wrap"><div class="grid g3">${SITUASI.map(s => `<a class="card" href="#situasi-${s.id}"><h3>${s.judul}</h3><p>${s.objek}</p><span class="tag m">${s.nilai}</span></a>`).join('')}</div></div></section>`;
V.situasiDetail = id => {
 const s = SITUASI.find(x => x.id === id); if (!s) return V.notfound();
 return head('<a href="#pahami">Pahami</a> / <a href="#situasi">Situasi</a>', s.judul, s.objek) +
 `<section class="band"><div class="wrap tool"><div class="panel"><h2 style="font-size:22px">Langkah dan rujukan</h2><ol class="prose" style="padding-left:22px">${s.langkah.map(l => `<li style="margin:8px 0">${l.replace(/\((Pasal[^)]*(?:\([^)]*\)[^)]*)*)\)/g, '<span class="pasal">$1</span>')}</li>`).join('')}</ol></div>
 <div class="result"><div class="lbl">Jenis nilai</div><div class="big">${s.nilai}</div><div class="lbl" style="margin-top:6px">${s.np}</div><hr><a class="btn ghost" style="border-color:var(--bg);color:var(--bg)" href="#dokumen">Cek berkas</a> <a class="btn ghost" style="border-color:var(--bg);color:var(--bg);margin-top:8px" href="#masa-berlaku">Hitung masa berlaku</a></div></div></section>`;
};

/* kamus */
V.kamus = () => {
 const L = [...new Set(ISTILAH.map(i => i.t[0].toUpperCase()))].sort();
 return head('<a href="#pahami">Pahami</a> / Kamus', 'Kamus istilah', `${ISTILAH.length} istilah dari PMK 99/2024 beserta pasalnya. Definisi Pasal 1 dikutip ringkas; istilah lain dirangkum dari batang tubuh.`) +
 `<section class="band"><div class="wrap"><div class="field" style="max-width:480px"><label for="q-kamus">Saring istilah</label><input id="q-kamus" type="search" placeholder="misalnya: nilai, survei, laporan"></div><nav class="az" aria-label="Huruf">${L.map(l => `<a href="#kamus" data-az="${l}">${l}</a>`).join('')}</nav><dl class="terms" id="terms"></dl></div></section>`;
};
function isiKamus(q = '') {
 const el = $('#terms'); if (!el) return; const n = norm(q);
 const list = ISTILAH.slice().sort((a, b) => a.t.localeCompare(b.t, 'id')).filter(i => !n || norm(i.t + ' ' + i.d).includes(n));
 el.innerHTML = list.length ? list.map(i => `<div id="az-${i.t[0].toUpperCase()}"><dt>${esc(i.t)}</dt><dd>${esc(i.d)}</dd><dd><span class="pasal">${esc(i.s)}</span></dd></div>`).join('') : '<p class="muted">Tidak ada istilah yang cocok.</p>';
}

/* peta pasal */
V.pasal = () => head('<a href="#pahami">Pahami</a> / Peta Pasal', 'Peta pasal PMK 99/2024', 'Ringkasan isi setiap pasal, dikelompokkan per bab. Bab III (Penilaian Properti) dirinci per pasal; Bab IV dan V diringkas per kelompok.') +
 `<section class="band"><div class="wrap">${PETA.map((b, i) => `<details class="bab" ${i === 4 ? 'open' : ''}><summary>${b.bab} <span class="muted small">(${b.items.length})</span></summary><div>${b.items.map(([n, r]) => `<div class="pl"><b>Pasal ${n}</b><span>${r}</span></div>`).join('')}</div></details>`).join('')}</div></section>`;

V.angka = () => head('<a href="#pahami">Pahami</a> / Angka Penting', 'Angka penting', 'Tenggat, masa berlaku, dan batas yang sering ditanyakan.') +
 `<section class="band"><div class="wrap angka">${ANGKA.map(a => `<div class="card"><div class="v">${a.v} <span style="font-size:18px;color:var(--ink)">${a.u}</span></div><p style="color:var(--ink)">${a.d}</p><span class="pasal">${a.p}</span></div>`).join('')}</div></section>`;

/* ---------- alat: jenis nilai ---------- */
V['jenis-nilai'] = () => {
 const G = [...new Set(NILAI.map(n => n.g))];
 return head('<a href="#kerjakan">Kerjakan</a> / Jenis Nilai', 'Penentu jenis nilai', 'Pilih kelompok objek lalu tujuan Penilaian. Jenis nilai mengikuti Pasal 43 untuk Penilaian Properti.') +
 `<section class="band"><div class="wrap tool"><div class="panel"><div class="field"><span style="font-weight:700;font-size:14px">Kelompok objek</span><div class="chips" id="jn-g">${G.map((g, i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div></div><div class="field"><span style="font-weight:700;font-size:14px">Tujuan Penilaian</span><div id="jn-t"></div></div></div><div class="result" id="jn-r"></div></div></section>`;
};
let jnG = null, jnI = null;
function jnRender() {
 const g = jnG || NILAI[0].g, list = NILAI.map((n, i) => ({n, i})).filter(x => x.n.g === g);
 if (jnI == null || NILAI[jnI].g !== g) jnI = list[0].i;
 $('#jn-t').innerHTML = list.map(({n, i}) => `<label class="check"><input type="radio" name="jn" value="${i}" ${i === jnI ? 'checked' : ''}><span>${n.t}</span></label>`).join('');
 const n = NILAI[jnI], def = ISTILAH.find(x => n.n.startsWith(x.t));
 $('#jn-r').innerHTML = `<div class="lbl">${esc(n.g)} · ${esc(n.t)}</div><div class="big" style="margin:8px 0">${n.n}</div><div class="lbl">${n.p}</div>${def ? `<hr><div class="small">${def.d}</div>` : ''}<hr><div class="small">Jenis nilai ditentukan dari tujuan Penilaian dan/atau peraturan (Pasal 22). Bila objek sama tetapi tujuan berbeda, jenis nilai dapat berbeda.</div>`;
}

/* ---------- alat: pendekatan pasar ---------- */
const FAK = {tr:['Jenis dokumen', 'Pembiayaan', 'Kondisi penjualan', 'Biaya setelah pembelian', 'Kondisi pasar'], nt:['Lokasi dan lingkungan', 'Karakteristik fisik', 'Peruntukan (zoning)', 'Aksesibilitas', 'Fasilitas']};
const PS = {luas:350, lelang:true, bea:2, k:[
 {n:'Pembanding 1', h:5000000, a:[0, 0, -10, 0, 0, -5, 3, 0, 0, 0], w:25},
 {n:'Pembanding 2', h:4700000, a:[0, 0, 0, 0, 2, 0, -2, 0, 0, -2], w:50},
 {n:'Pembanding 3', h:4800000, a:[-5, 0, -5, 0, 0, 0, 0, 0, -2, 0], w:25}]};
V['kalkulator-pasar'] = () => {
 const s = store.tool.pasar || JSON.parse(JSON.stringify(PS));
 const row = (lbl, f) => `<tr><td>${lbl}</td>${s.k.map((k, c) => `<td>${f(k, c)}</td>`).join('')}</tr>`;
 return head('<a href="#kerjakan">Kerjakan</a> / Pendekatan Pasar', 'Kalkulator pendekatan pasar', 'Metode perbandingan data pasar: penyesuaian transaksional lalu nontransaksional dalam persen, indikasi nilai per pembanding, lalu pembobotan (Pasal 52 dan 53). Angka contoh adalah ilustrasi.') +
 `<section class="band"><div class="wrap tool w"><div class="panel">
 <div class="f2"><div class="field"><label for="p-luas">Luas tanah objek (m²)</label><input id="p-luas" type="number" min="0" step="any" value="${s.luas}"></div>
 <div class="field"><label for="p-bea">Bea lelang (%)</label><input id="p-bea" type="number" min="0" step="any" value="${s.bea}"><small>Isi sesuai tarif yang berlaku</small></div></div>
 <label class="check" style="border:0;padding-top:0"><input type="checkbox" id="p-lelang" ${s.lelang ? 'checked' : ''}><span>Penilaian untuk penjualan lelang non eksekusi (dikurangi bea lelang, Pasal 55)</span></label>
 <div class="adj"><table><thead><tr><th>Faktor</th>${s.k.map(k => `<th class="num">${k.n}</th>`).join('')}</tr></thead><tbody>
 ${row('Harga per m² (Rp)', (k, c) => `<input type="text" inputmode="numeric" data-h="${c}" value="${k.h.toLocaleString('id-ID')}" aria-label="Harga ${k.n}">`)}
 <tr><th colspan="${s.k.length + 1}">Tahap 1: transaksional (%)</th></tr>
 ${FAK.tr.map((f, i) => row(f, (k, c) => `<input type="number" step="any" data-a="${c}-${i}" value="${k.a[i]}" aria-label="${f} ${k.n}">`)).join('')}
 <tr><th colspan="${s.k.length + 1}">Tahap 2: nontransaksional (%)</th></tr>
 ${FAK.nt.map((f, i) => row(f, (k, c) => `<input type="number" step="any" data-a="${c}-${i + 5}" value="${k.a[i + 5]}" aria-label="${f} ${k.n}">`)).join('')}
 ${row('<b>Bobot (%)</b>', (k, c) => `<input type="number" min="0" step="any" data-w="${c}" value="${k.w}" aria-label="Bobot ${k.n}">`)}
 </tbody></table></div>
 <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" id="p-auto">Bobot dari penyesuaian bruto</button><button class="btn ghost" type="button" id="p-reset">Kembalikan contoh</button></div>
 <p class="small muted" style="margin-top:12px">Positif bila pembanding lebih buruk dari objek, negatif bila lebih baik. Bobot otomatis memberi bobot lebih besar pada pembanding dengan penyesuaian bruto terkecil; keputusan akhir tetap pertimbangan profesional Penilai.</p>
 </div><div class="result" id="p-res"></div></div></section>`;
};
function hitungPasar() {
 const s = store.tool.pasar || JSON.parse(JSON.stringify(PS));
 s.luas = val('p-luas'); s.bea = val('p-bea'); s.lelang = $('#p-lelang').checked;
 s.k.forEach((k, c) => { k.h = parseNum($(`[data-h="${c}"]`).value); k.a = k.a.map((_, i) => parseNum($(`[data-a="${c}-${i}"]`).value)); k.w = parseNum($(`[data-w="${c}"]`).value); });
 store.tool.pasar = s; save();
 const r = s.k.map(k => { const t1 = k.a.slice(0, 5).reduce((a, b) => a + b, 0), t2 = k.a.slice(5).reduce((a, b) => a + b, 0), s1 = k.h * (1 + t1 / 100), ind = s1 * (1 + t2 / 100), gross = k.a.reduce((a, b) => a + Math.abs(b), 0); return {k, t1, t2, s1, ind, gross}; });
 const W = r.reduce((a, x) => a + x.k.w, 0) || 1, per = r.reduce((a, x) => a + x.ind * x.k.w, 0) / W, total = per * s.luas, bea = s.lelang ? total * s.bea / 100 : 0, akhir = total - bea;
 const mx = Math.max(...r.map(x => x.ind));
 $('#p-res').innerHTML = `<div class="lbl">Simpulan nilai (dibulatkan, Pasal 31)</div><div class="big">${rp(bulat(akhir))}</div><div class="lbl" style="margin-top:4px">${rp(per)}/m² × ${s.luas.toLocaleString('id-ID')} m²</div><hr>
 ${r.map(x => `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>${x.k.n} · bobot ${x.k.w}%</span><b class="nowrap">${rp(x.ind)}</b></div><div class="meter" style="background:color-mix(in srgb,var(--bg) 20%,transparent);margin-top:4px"><i style="width:${x.ind / mx * 100}%;background:var(--brown)"></i></div><div class="small" style="opacity:.8">${rp(x.k.h)} → tahap 1 ${pct(x.t1)} → tahap 2 ${pct(x.t2)} · bruto ${x.gross}%</div></div>`).join('')}
 <hr><table><tbody><tr><td>Nilai sebelum pengurang</td><td class="num">${rp(total)}</td></tr>${s.lelang ? `<tr><td>Bea lelang ${s.bea}%</td><td class="num">−${rp(bea)}</td></tr>` : ''}<tr><td><b>Nilai</b></td><td class="num"><b>${rp(akhir)}</b></td></tr></tbody></table>
 ${Math.abs(W - 100) > .01 ? `<p class="small" style="margin-top:10px">Jumlah bobot ${W}%; hasil dinormalkan ke 100%.</p>` : ''}`;
}

/* ---------- alat: pendekatan biaya ---------- */
const BS = {luas:600, satuan:4200000, tl:12, mode:'umur', fis:30, umur:20, ekon:40, kond:'sesuai', fung:10, eko:0, tanah:2500000000, lelang:false, bea:2, jenis:'baru'};
V['kalkulator-biaya'] = () => {
 const s = Object.assign({}, BS, store.tool.biaya);
 return head('<a href="#kerjakan">Kerjakan</a> / Pendekatan Biaya', 'Kalkulator pendekatan biaya', 'Biaya baru (langsung dan tidak langsung) dikurangi penyusutan fisik, lalu keusangan fungsional dan ekonomis atas sisanya (Pasal 56 sampai 60). Angka contoh adalah ilustrasi.') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="field"><label for="b-jenis">Dasar biaya</label><select id="b-jenis"><option value="baru" ${s.jenis === 'baru' ? 'selected' : ''}>Biaya pembuatan baru: material dan teknologi masih relevan</option><option value="ganti" ${s.jenis === 'ganti' ? 'selected' : ''}>Biaya penggantian baru: material atau teknologi tidak relevan</option></select><small>Pasal 57 ayat (1) dan (2)</small></div>
 <div class="f2"><div class="field"><label for="b-luas">Luas bangunan (m²)</label><input id="b-luas" type="number" min="0" step="any" value="${s.luas}"></div>
 <div class="field"><label for="b-sat">Biaya langsung per m² (Rp)</label><input id="b-sat" type="text" inputmode="numeric" value="${s.satuan.toLocaleString('id-ID')}"><small>Material, upah, peralatan</small></div>
 <div class="field"><label for="b-tl">Biaya tidak langsung (% dari langsung)</label><input id="b-tl" type="number" min="0" step="any" value="${s.tl}"><small>Jasa ahli, pajak, asuransi, overhead</small></div></div>
 <div class="field"><label for="b-mode">Penyusutan fisik</label><select id="b-mode"><option value="umur" ${s.mode === 'umur' ? 'selected' : ''}>Hitung garis lurus dari umur (ilustrasi)</option><option value="persen" ${s.mode === 'persen' ? 'selected' : ''}>Isi persentase langsung (dari tabel Dirjen atau kondisi lapangan)</option></select><small>Pasal 59 ayat (2)</small></div>
 <div class="f2" id="b-umur-box"><div class="field"><label for="b-umur">Umur efektif (tahun)</label><input id="b-umur" type="number" min="0" step="any" value="${s.umur}"></div><div class="field"><label for="b-ekon">Umur ekonomis (tahun)</label><input id="b-ekon" type="number" min="1" step="any" value="${s.ekon}"></div></div>
 <div class="field" id="b-fis-box"><label for="b-fis">Penyusutan fisik (%)</label><input id="b-fis" type="number" min="0" max="100" step="any" value="${s.fis}"></div>
 <div class="f2"><div class="field"><label for="b-fung">Keusangan fungsional (%)</label><input id="b-fung" type="number" min="0" max="100" step="any" value="${s.fung}"><small>Ukuran, model, teknologi tidak standar</small></div>
 <div class="field"><label for="b-eko">Keusangan ekonomis (%)</label><input id="b-eko" type="number" min="0" max="100" step="any" value="${s.eko}"><small>Kondisi eksternal membatasi</small></div></div>
 <div class="field"><label for="b-tanah">Nilai tanah, bila dijumlahkan (Rp)</label><input id="b-tanah" type="text" inputmode="numeric" value="${s.tanah.toLocaleString('id-ID')}"><small>Umumnya diestimasi terpisah dengan pendekatan pasar. Isi 0 bila hanya menilai bangunan.</small></div>
 <label class="check" style="border:0"><input type="checkbox" id="b-lelang" ${s.lelang ? 'checked' : ''}><span>Untuk lelang non eksekusi, kurangi bea lelang <input id="b-bea" type="number" min="0" step="any" value="${s.bea}" style="width:90px;display:inline-block;min-height:36px" aria-label="Bea lelang persen">%</span></label>
 </div><div class="result" id="b-res"></div></div></section>`;
};
function hitungBiaya() {
 const s = {jenis:$('#b-jenis').value, luas:val('b-luas'), satuan:val('b-sat'), tl:val('b-tl'), mode:$('#b-mode').value, umur:val('b-umur'), ekon:val('b-ekon') || 1, fis:val('b-fis'), fung:val('b-fung'), eko:val('b-eko'), tanah:val('b-tanah'), lelang:$('#b-lelang').checked, bea:val('b-bea')};
 store.tool.biaya = s; save();
 $('#b-umur-box').hidden = s.mode !== 'umur'; $('#b-fis-box').hidden = s.mode === 'umur';
 const lang = s.luas * s.satuan, tak = lang * s.tl / 100, baru = lang + tak;
 const fp = s.mode === 'umur' ? Math.min(100, s.umur / s.ekon * 100) : Math.min(100, s.fis);
 const fis = baru * fp / 100, sis1 = baru - fis, fung = sis1 * s.fung / 100, eko = sis1 * s.eko / 100, bang = sis1 - fung - eko, tot = bang + s.tanah, bea = s.lelang ? tot * s.bea / 100 : 0, akhir = tot - bea;
 const bar = (l, v, col, neg) => `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>${l}</span><b class="nowrap">${neg ? '−' : ''}${rp(v)}</b></div><div class="meter" style="background:color-mix(in srgb,var(--bg) 20%,transparent);margin-top:4px"><i style="width:${baru ? Math.max(0, v / baru * 100) : 0}%;background:${col}"></i></div></div>`;
 $('#b-res').innerHTML = `<div class="lbl">Simpulan nilai (dibulatkan, Pasal 31)</div><div class="big">${rp(bulat(akhir))}</div><hr>
 ${bar(s.jenis === 'baru' ? 'Biaya pembuatan baru' : 'Biaya penggantian baru', baru, 'var(--bg)')}
 <div class="small" style="opacity:.8;margin-top:-4px">Langsung ${rp(lang)} + tidak langsung ${rp(tak)}</div>
 ${bar(`Penyusutan fisik ${Math.round(fp * 10) / 10}%`, fis, 'var(--brown)', true)}
 ${bar(`Keusangan fungsional ${s.fung}% dari sisa`, fung, 'var(--brown)', true)}
 ${bar(`Keusangan ekonomis ${s.eko}% dari sisa`, eko, 'var(--brown)', true)}
 ${bar('Nilai bangunan', bang, 'var(--mag)')}
 <hr><table><tbody><tr><td>Nilai bangunan</td><td class="num">${rp(bang)}</td></tr><tr><td>Nilai tanah</td><td class="num">${rp(s.tanah)}</td></tr>${s.lelang ? `<tr><td>Bea lelang ${s.bea}%</td><td class="num">−${rp(bea)}</td></tr>` : ''}<tr><td><b>Jumlah</b></td><td class="num"><b>${rp(akhir)}</b></td></tr></tbody></table>
 <p class="small" style="margin-top:10px;opacity:.85">Keusangan dihitung dari biaya baru setelah dikurangi penyusutan fisik (Pasal 60 ayat (1)).${s.mode === 'umur' ? ' Garis lurus hanya ilustrasi; Penilai mengacu tabel atau formula yang ditetapkan Direktur Jenderal.' : ''}</p>`;
}

/* ---------- alat: pendekatan pendapatan ---------- */
const DS = {mode:'kl', pgi:120000000, kos:10, tt:2, lain:6000000, op:20000000, cap:8, n:5, g:3, dr:11, tc:8.5};
V['kalkulator-pendapatan'] = () => {
 const s = Object.assign({}, DS, store.tool.pend);
 return head('<a href="#kerjakan">Kerjakan</a> / Pendekatan Pendapatan', 'Kalkulator pendekatan pendapatan', 'Pendapatan kotor potensial menjadi pendapatan bersih, lalu dikapitalisasi langsung atau didiskontokan (Pasal 61 dan 62). Angka contoh adalah ilustrasi.') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="field"><span style="font-weight:700;font-size:14px">Metode</span><div class="chips"><button type="button" class="chip ${s.mode === 'kl' ? 'on' : ''}" data-m="kl">Kapitalisasi langsung</button><button type="button" class="chip ${s.mode === 'dcf' ? 'on' : ''}" data-m="dcf">Arus kas didiskontokan</button></div></div>
 <div class="f2"><div class="field"><label for="d-pgi">Pendapatan kotor potensial per tahun (Rp)</label><input id="d-pgi" type="text" inputmode="numeric" value="${s.pgi.toLocaleString('id-ID')}"></div>
 <div class="field"><label for="d-kos">Kerugian kekosongan (%)</label><input id="d-kos" type="number" min="0" step="any" value="${s.kos}"></div>
 <div class="field"><label for="d-tt">Kerugian tak tertagih (%)</label><input id="d-tt" type="number" min="0" step="any" value="${s.tt}"></div>
 <div class="field"><label for="d-lain">Pendapatan lain-lain per tahun (Rp)</label><input id="d-lain" type="text" inputmode="numeric" value="${s.lain.toLocaleString('id-ID')}"></div>
 <div class="field"><label for="d-op">Biaya operasional per tahun (Rp)</label><input id="d-op" type="text" inputmode="numeric" value="${s.op.toLocaleString('id-ID')}"></div>
 <div class="field" data-for="kl"><label for="d-cap">Tingkat kapitalisasi (%)</label><input id="d-cap" type="number" min="0.01" step="any" value="${s.cap}"></div></div>
 <div class="f2" data-for="dcf"><div class="field"><label for="d-n">Periode proyeksi (tahun)</label><input id="d-n" type="number" min="1" max="30" step="1" value="${s.n}"></div>
 <div class="field"><label for="d-g">Pertumbuhan pendapatan bersih (%/tahun)</label><input id="d-g" type="number" step="any" value="${s.g}"></div>
 <div class="field"><label for="d-dr">Tingkat diskonto (%)</label><input id="d-dr" type="number" min="0.01" step="any" value="${s.dr}"></div>
 <div class="field"><label for="d-tc">Tingkat kapitalisasi akhir (%)</label><input id="d-tc" type="number" min="0.01" step="any" value="${s.tc}"><small>Untuk nilai reversi di akhir periode</small></div></div>
 <p class="small muted">Untuk lelang non eksekusi, kurangi bea lelang dari hasilnya (Pasal 61 ayat (2)); gunakan alat Rekonsiliasi dan Pembulatan bila perlu.</p>
 </div><div class="result" id="d-res"></div></div></section>`;
};
let dMode = null;
function hitungPend() {
 const s = {mode:dMode || (store.tool.pend || DS).mode, pgi:val('d-pgi'), kos:val('d-kos'), tt:val('d-tt'), lain:val('d-lain'), op:val('d-op'), cap:val('d-cap') || .01, n:Math.max(1, Math.min(30, Math.round(val('d-n')) || 1)), g:val('d-g'), dr:val('d-dr') || .01, tc:val('d-tc') || .01};
 store.tool.pend = s; save();
 $$('[data-for]').forEach(el => el.hidden = el.dataset.for !== s.mode);
 $$('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === s.mode));
 const rugi = s.pgi * (s.kos + s.tt) / 100, egi = s.pgi - rugi + s.lain, noi = egi - s.op;
 let html = `<table><tbody><tr><td>Pendapatan kotor potensial</td><td class="num">${rp(s.pgi)}</td></tr><tr><td>Kekosongan dan tak tertagih ${s.kos + s.tt}%</td><td class="num">−${rp(rugi)}</td></tr><tr><td>Pendapatan lain-lain</td><td class="num">${rp(s.lain)}</td></tr><tr><td><b>Pendapatan kotor efektif</b></td><td class="num"><b>${rp(egi)}</b></td></tr><tr><td>Biaya operasional</td><td class="num">−${rp(s.op)}</td></tr><tr><td><b>Pendapatan bersih</b></td><td class="num"><b>${rp(noi)}</b></td></tr></tbody></table>`;
 let nilai;
 if (s.mode === 'kl') { nilai = noi / (s.cap / 100); html += `<p class="small" style="margin-top:10px">${rp(noi)} ÷ ${s.cap}% = ${rp(nilai)}</p>`; }
 else {
  let pv = 0, rows = '';
  for (let t = 1; t <= s.n; t++) { const cf = noi * (1 + s.g / 100) ** (t - 1), f = 1 / (1 + s.dr / 100) ** t; pv += cf * f; rows += `<tr><td>${t}</td><td class="num">${rp(cf)}</td><td class="num">${f.toFixed(4)}</td><td class="num">${rp(cf * f)}</td></tr>`; }
  const rev = noi * (1 + s.g / 100) ** s.n / (s.tc / 100), frev = 1 / (1 + s.dr / 100) ** s.n; pv += rev * frev; nilai = pv;
  html += `<div class="scroll" style="margin-top:10px"><table><thead><tr><th>Th</th><th class="num">Pend. bersih</th><th class="num">Faktor</th><th class="num">Nilai kini</th></tr></thead><tbody>${rows}<tr><td>Rev.</td><td class="num">${rp(rev)}</td><td class="num">${frev.toFixed(4)}</td><td class="num">${rp(rev * frev)}</td></tr></tbody></table></div>`;
 }
 $('#d-res').innerHTML = `<div class="lbl">Simpulan nilai (dibulatkan, Pasal 31)</div><div class="big">${rp(bulat(nilai))}</div><div class="lbl" style="margin-top:4px">${s.mode === 'kl' ? 'Kapitalisasi langsung' : 'Arus kas yang didiskontokan'}</div><hr>${html}`;
}

/* ---------- alat: rekonsiliasi dan pembulatan ---------- */
const SS = {r:[['Pendekatan pasar', 1531495000, 70], ['Pendekatan biaya', 1498000000, 30], ['Pendekatan pendapatan', 0, 0]], va:false, fx:0, kurs:16250, uji:8760};
V.simpulan = () => {
 const s = Object.assign({}, SS, store.tool.simp);
 return head('<a href="#kerjakan">Kerjakan</a> / Rekonsiliasi', 'Rekonsiliasi dan pembulatan', 'Padukan indikasi nilai dari beberapa pendekatan dengan bobot (Pasal 30), konversi mata uang asing dengan kurs tengah BI, lalu bulatkan menurut Pasal 31.') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="scroll"><table><thead><tr><th>Pendekatan</th><th class="num">Indikasi nilai (Rp)</th><th class="num">Bobot %</th></tr></thead><tbody>${s.r.map((x, i) => `<tr><td>${x[0]}</td><td><input type="text" inputmode="numeric" data-ri="${i}" value="${x[1].toLocaleString('id-ID')}" aria-label="Indikasi ${x[0]}" style="text-align:right"></td><td><input type="number" min="0" step="any" data-rw="${i}" value="${x[2]}" aria-label="Bobot ${x[0]}" style="text-align:right;max-width:110px"></td></tr>`).join('')}</tbody></table></div>
 <p class="small muted">Isi bobot 0 untuk pendekatan yang tidak dipakai. Memilih satu pendekatan saja sama dengan memberinya bobot 100% (Pasal 30 ayat (2) huruf b).</p>
 <h3 style="margin-top:18px">Mata uang asing</h3>
 <div class="f2"><div class="field"><label for="s-fx">Nilai dalam mata uang asing</label><input id="s-fx" type="text" inputmode="decimal" value="${s.fx ? s.fx.toLocaleString('id-ID') : ''}" placeholder="opsional"></div><div class="field"><label for="s-kurs">Kurs tengah BI pada tanggal Penilaian (Rp)</label><input id="s-kurs" type="text" inputmode="decimal" value="${s.kurs.toLocaleString('id-ID')}"><small>Contoh kurs, bukan data resmi</small></div></div>
 <h3 style="margin-top:6px">Uji pembulatan</h3>
 <div class="field"><label for="s-uji">Angka hasil hitung (Rp)</label><input id="s-uji" type="text" inputmode="decimal" value="${s.uji.toLocaleString('id-ID')}"></div><div id="s-uji-r" class="verdict"></div>
 </div><div class="result" id="s-res"></div></div></section>`;
};
function hitungSimp() {
 const s = {r:SS.r.map((x, i) => [x[0], parseNum($(`[data-ri="${i}"]`).value), parseNum($(`[data-rw="${i}"]`).value)]), fx:val('s-fx'), kurs:val('s-kurs'), uji:val('s-uji')};
 store.tool.simp = s; save();
 const used = s.r.filter(x => x[2] > 0), W = used.reduce((a, x) => a + x[2], 0), rek = W ? used.reduce((a, x) => a + x[1] * x[2], 0) / W : 0;
 const fxRp = s.fx * s.kurs;
 $('#s-res').innerHTML = `<div class="lbl">Simpulan nilai hasil rekonsiliasi</div><div class="big">${rp(bulat(rek))}</div><div class="lbl" style="margin-top:4px">sebelum dibulatkan ${rp(rek)}</div><hr>
 ${used.map(x => `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>${x[0]} · ${x[2]}%</span><b class="nowrap">${rp(x[1] * x[2] / (W || 1))}</b></div><div class="meter" style="background:color-mix(in srgb,var(--bg) 20%,transparent);margin-top:4px"><i style="width:${x[2] / (W || 1) * 100}%;background:var(--mag)"></i></div></div>`).join('') || '<p class="small">Belum ada bobot.</p>'}
 ${Math.abs(W - 100) > .01 && W ? `<p class="small">Jumlah bobot ${W}%; dinormalkan ke 100%.</p>` : ''}
 ${s.fx ? `<hr><div class="lbl">Konversi mata uang asing</div><div style="font-size:20px;font-weight:800">${rp(bulat(fxRp))}</div><div class="small" style="opacity:.85">${s.fx.toLocaleString('id-ID')} × ${rp(s.kurs)} = ${rp(fxRp)}. Bila permohonan meminta mata uang asing, simpulan dicantumkan dalam mata uang itu dan tidak dibulatkan (Pasal 31 ayat (4) dan (6)).</div>` : ''}`;
 const u = s.uji;
 $('#s-uji-r').innerHTML = `<b>${rp(bulat(u))}</b> <span class="small muted">· ${Math.abs(u) > 10000 ? 'di atas Rp10.000, dibulatkan ke ribuan terdekat' : 'sampai Rp10.000, dibulatkan ke ratusan terdekat'} (Pasal 31 ayat (5)). Pengecualian: nilai dalam mata uang asing atau nilai Ekuitas per lembar tidak dibulatkan.</span>`;
}

/* ---------- alat: masa berlaku ---------- */
const JL = {tb:['Properti tanah dan/atau bangunan', 12], lain:['Properti selain tanah dan/atau bangunan', 6], bisnis:['Penilaian Bisnis', 6], sda:['Penilaian SDA', 36]};
const pd = s => { const [y, m, d] = (s || '').split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
const addM = (dt, m) => { const d = new Date(dt.getFullYear(), dt.getMonth() + m, 1), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(dt.getDate(), last)); return d; };
const tgl = d => d.toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
V['masa-berlaku'] = () => {
 const s = Object.assign({j:'tb', t:'2025-03-14', dasar:'survei'}, store.tool.mb);
 return head('<a href="#kerjakan">Kerjakan</a> / Masa Berlaku', 'Kalkulator masa berlaku laporan', 'Masa berlaku dihitung sejak tanggal Penilaian (Pasal 38); perpanjangan sekali, paling lama 6 bulan, diajukan paling lambat 1 bulan sebelum berakhir (Pasal 39).') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="field"><label for="mb-j">Jenis laporan</label><select id="mb-j">${Object.entries(JL).map(([k, v]) => `<option value="${k}" ${s.j === k ? 'selected' : ''}>${v[0]} (${v[1] >= 12 ? v[1] / 12 + ' tahun' : v[1] + ' bulan'})</option>`).join('')}</select></div>
 <div class="field"><label for="mb-d">Bagaimana data dikumpulkan?</label><select id="mb-d">
 <option value="survei" ${s.dasar === 'survei' ? 'selected' : ''}>Survei lapangan oleh Penilai</option>
 <option value="sk" ${s.dasar === 'sk' ? 'selected' : ''}>Survei oleh pihak lain (Properti atau Bisnis)</option>
 <option value="ba" ${s.dasar === 'ba' ? 'selected' : ''}>Survei oleh pihak lain (SDA)</option>
 <option value="asumsi" ${s.dasar === 'asumsi' ? 'selected' : ''}>Tanggal transaksi yang diasumsikan, atas permohonan</option></select></div>
 <div class="field"><label for="mb-t" id="mb-tl">Tanggal Penilaian</label><input id="mb-t" type="date" value="${s.t}"><small id="mb-ts"></small></div>
 <div class="box" style="margin-bottom:0"><h4>Pengecualian Pasal 38 ayat (3)</h4><p class="small" style="margin:0">Untuk neraca pemerintah pusat atau neraca SDA, laporan berlaku sampai nilainya dicantumkan di neraca. Untuk pemindahtanganan yang memerlukan persetujuan Presiden atau DPR, berlaku sampai permohonan persetujuan disetujui, sepanjang konsep suratnya disampaikan dalam masa berlaku.</p></div>
 </div><div class="result" id="mb-res"></div></div></section>`;
};
function hitungMB() {
 const s = {j:$('#mb-j').value, t:$('#mb-t').value, dasar:$('#mb-d').value}; store.tool.mb = s; save();
 const lab = {survei:['Tanggal terakhir survei lapangan', 'Pasal 38 ayat (2) huruf a'], sk:['Tanggal surat keterangan dari pengelola, pengguna, kuasa pengguna barang, atau Pemohon', 'Pasal 38 ayat (2) huruf b'], ba:['Tanggal terakhir Berita Acara Pengumpulan Data', 'Pasal 38 ayat (2) huruf c'], asumsi:['Tanggal yang diasumsikan terjadi transaksi', 'Pasal 38 ayat (2) huruf d']}[s.dasar];
 $('#mb-tl').textContent = lab[0]; $('#mb-ts').textContent = 'Inilah tanggal Penilaian, ' + lab[1] + '.';
 const d = pd(s.t), box = $('#mb-res'); if (!d) { box.innerHTML = '<div class="lbl">Isi tanggal Penilaian.</div>'; return; }
 const m = JL[s.j][1], end = addM(d, m), ajukan = addM(end, -1), maks = addM(end, 6), now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
 const sisa = Math.round((end - today) / 864e5), sisaAj = Math.round((ajukan - today) / 864e5);
 const status = sisa < 0 ? (Math.round((maks - today) / 864e5) >= 0 ? 'Masa berlaku sudah berakhir. Perpanjangan hanya mungkin bila telah diajukan tepat waktu.' : 'Masa berlaku dan batas perpanjangan maksimal sudah lewat.') : sisaAj < 0 ? `Masih berlaku ${sisa} hari lagi, tetapi batas mengajukan perpanjangan sudah lewat.` : `Masih berlaku ${sisa} hari lagi. Perpanjangan dapat diajukan sampai ${sisaAj} hari lagi.`;
 box.innerHTML = `<div class="lbl">Berlaku sampai</div><div class="big" style="font-size:clamp(24px,3vw,32px)">${tgl(end)}</div><div class="lbl" style="margin-top:4px">${JL[s.j][0]}, ${m >= 12 ? m / 12 + ' tahun' : m + ' bulan'} sejak ${tgl(d)}</div><hr>
 <table><tbody><tr><td>Batas mengajukan perpanjangan</td><td class="num">${ajukan.toLocaleDateString('id-ID')}</td></tr><tr><td>Batas maksimal bila diperpanjang</td><td class="num">${maks.toLocaleDateString('id-ID')}</td></tr></tbody></table>
 <hr><p style="margin:0"><b>Status hari ini:</b> ${status}</p><p class="small" style="opacity:.85;margin-top:10px">Hitungan memakai bulan kalender. Cara menetapkan hari terakhir (sama dengan tanggal Penilaian atau sehari sebelumnya) ikuti kebijakan kantor.</p>`;
}

/* ---------- alat: cek berkas ---------- */
V.dokumen = () => {
 const s = Object.assign({o:'tb', a:'bmn', c:{}}, store.tool.dok);
 return head('<a href="#kerjakan">Kerjakan</a> / Cek Berkas', 'Cek kelengkapan berkas', 'Daftar periksa permohonan Penilaian Properti menurut Pasal 8, 44, dan 45. Centang yang sudah ada; centang tersimpan di peramban ini.') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="f2"><div class="field"><label for="dk-o">Jenis objek</label><select id="dk-o">${Object.entries(BERKAS.objek).map(([k, v]) => `<option value="${k}" ${s.o === k ? 'selected' : ''}>${v.nama}</option>`).join('')}</select></div>
 <div class="field"><label for="dk-a">Asal atau status objek</label><select id="dk-a">${Object.entries(BERKAS.asal).map(([k, v]) => `<option value="${k}" ${s.a === k ? 'selected' : ''}>${v.nama}</option>`).join('')}</select></div></div>
 <div id="dk-list"></div>
 <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" id="dk-copy">${I.copy} Salin daftar</button><button class="btn ghost" type="button" id="dk-clear">Hapus centang</button></div>
 </div><div class="result" id="dk-res"></div></div></section>`;
};
function dkItems() {
 const o = BERKAS.objek[$('#dk-o').value], a = BERKAS.asal[$('#dk-a').value];
 return [...BERKAS.umum.map(x => ({g:'Surat permohonan', ...x})), {g:'Data awal objek', t:o.data, p:'Pasal 44 ayat (1)'}, ...o.dok.map(x => ({g:'Bukti kepemilikan atau legalitas', ...x})), ...a.dok.map(x => ({g:'Dokumen tambahan menurut asal objek', ...x}))];
}
function isiDok() {
 const s = Object.assign({c:{}}, store.tool.dok); s.o = $('#dk-o').value; s.a = $('#dk-a').value; store.tool.dok = s; save();
 const items = dkItems(), key = i => s.o + s.a + i; let g = '';
 $('#dk-list').innerHTML = items.map((x, i) => { const h = x.g !== g ? `<h4 style="margin:16px 0 4px">${x.g}</h4>` : ''; g = x.g; return h + `<label class="check"><input type="checkbox" data-c="${key(i)}" ${s.c[key(i)] ? 'checked' : ''}><span>${x.t} <span class="pasal">${x.p}</span>${x.alt ? `<br><span class="small muted">${x.alt}</span>` : ''}</span></label>`; }).join('');
 rekapDok();
}
function rekapDok() {
 const s = store.tool.dok, cb = $$('[data-c]'); cb.forEach(c => s.c[c.dataset.c] = c.checked); save();
 const n = cb.filter(c => c.checked).length, t = cb.length, kurang = dkItems().filter((x, i) => !cb[i].checked);
 $('#dk-res').innerHTML = `<div class="lbl">Kelengkapan</div><div class="big">${n} dari ${t}</div><div class="meter" style="margin:10px 0;background:color-mix(in srgb,var(--bg) 20%,transparent)"><i style="width:${n / t * 100}%"></i></div>
 ${kurang.length ? `<p style="margin:0 0 6px"><b>Belum ada:</b></p><ul style="margin:0;padding-left:20px">${kurang.map(x => `<li>${x.t}</li>`).join('')}</ul><hr><p class="small" style="opacity:.85;margin:0">Berkas yang kurang akan diminta saat verifikasi dan harus dilengkapi paling lambat 15 hari kerja; bila tidak, berkas dikembalikan (Pasal 14 ayat (5) sampai (7)).</p>` : '<p style="margin:0">Semua butir tercentang. Kebenaran dan kelengkapan dokumen tetap tanggung jawab Pemohon (Pasal 8 ayat (4)).</p>'}`;
}

/* ---------- alat: teknik survei ---------- */
const SV = {
 tl:['Objek berupa sebagian tanah dan/atau bangunan, atau selain tanah dan bangunan', 'Biaya survei langsung tidak ekonomis dibanding manfaatnya', 'Data di luar objek dapat diperoleh dari sumber sekunder', 'Ada kondisi: bencana atau kahar, jaringan memadai untuk video call, dan/atau penguasa objek bersedia memfasilitasi'],
 pl:['Objek berupa: Properti sederhana selain tanah yang objek sejenisnya pernah dinilai Penilai ini lewat survei langsung; bangunan atau barang lain yang pernah dinilai Penilai ini lewat survei langsung; Instrumen Keuangan; atau SDA', 'Data pembanding, analisis pasar, dan data lain dapat diperoleh tanpa survei langsung', 'Ada petunjuk teknis pengumpulan data oleh pihak lain dari Direktur Jenderal']
};
V.survei = () => head('<a href="#kerjakan">Kerjakan</a> / Teknik Survei', 'Pemilih teknik survei lapangan', 'Jawab keadaan di lapangan; hasilnya menunjukkan teknik yang boleh dipakai dan berita acara yang dibuat (Pasal 24 sampai 26).') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="field"><span style="font-weight:700;font-size:14px">Keadaan objek dan akses</span>
 ${[['a', 'Penilai dapat datang dan objek dapat diakses dengan aman'], ['b', 'Penilai dapat datang, tetapi objek tidak dapat diakses langsung demi keamanan dan keselamatan'], ['c', 'Penilai sulit datang (jarak, biaya, bencana), tetapi ada pihak yang dapat membantu'], ['d', 'Penguasa objek tidak kooperatif, ada pihak yang menghambat, keamanan tidak terjamin, atau objek tidak ditemukan']].map(([v, t], i) => `<label class="check"><input type="radio" name="sv" value="${v}" ${i === 2 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
 <div id="sv-more"><h4 style="margin:14px 0 4px">Syarat survei tidak langsung <span class="pasal">Pasal 24 ayat (4)</span></h4>${SV.tl.map((t, i) => `<label class="check"><input type="checkbox" data-tl="${i}" checked><span>${t}</span></label>`).join('')}
 <h4 style="margin:14px 0 4px">Syarat survei oleh pihak lain <span class="pasal">Pasal 24 ayat (7)</span></h4>${SV.pl.map((t, i) => `<label class="check"><input type="checkbox" data-pl="${i}"><span>${t}</span></label>`).join('')}</div>
 </div><div class="result" id="sv-res"></div></div></section>`;
function hitungSurvei() {
 const k = ($('input[name=sv]:checked') || {}).value, more = $('#sv-more'); more.hidden = k !== 'c';
 const tl = $$('[data-tl]').every(c => c.checked), pl = $$('[data-pl]').every(c => c.checked);
 let h, d, ba;
 if (k === 'a') { h = 'Survei langsung'; d = 'Kumpulkan data di lapangan, cocokkan data awal dengan kondisi objek, dan kumpulkan data lain yang diperlukan (Pasal 24 ayat (2), Pasal 25 ayat (1)).'; ba = 'Berita Acara Survei Lapangan, ditandatangani Penilai dan pihak Pemohon, pendamping, atau saksi (Pasal 25 ayat (2)).'; }
 else if (k === 'b') { h = 'Survei langsung dengan alat bantu'; d = 'Gunakan drone, aplikasi pemetaan online, alat ukur elektronik, alat ukur optik, atau alat lain (Pasal 24 ayat (3)).'; ba = 'Berita Acara Survei Lapangan yang juga menjelaskan kondisi yang dihadapi Penilai (Pasal 25 ayat (3)).'; }
 else if (k === 'd') { h = 'Survei tidak dapat dilakukan'; d = 'Penilaian tidak dilanjutkan dan permohonan dikembalikan tertulis. Bila hanya sebagian objek, objek lain tetap dinilai (Pasal 26 ayat (4) dan (5)).'; ba = 'Berita Acara Tidak Dapat Melakukan Survei Lapangan, ditandatangani Penilai dan pihak yang mengetahui penyebabnya (Pasal 26 ayat (3)).'; }
 else if (tl) { h = 'Survei tidak langsung'; d = 'Semua syarat minimal terpenuhi; pengumpulan data dapat dilakukan, misalnya lewat panggilan video (Pasal 24 ayat (4)).' + (pl ? ' Survei oleh pihak lain juga dimungkinkan.' : ''); ba = 'Berita Acara Survei Lapangan dengan bukti pendukung seperti tangkapan layar video call atau dokumentasi rapat (Pasal 25 ayat (4) dan (5)).'; }
 else if (pl) { h = 'Survei oleh pihak lain'; d = 'Pemohon, penguasa objek, atau pihak yang kompeten melakukan pendataan (Pasal 24 ayat (5) sampai (7)).'; ba = 'Formulir pendataan disertai surat keterangan dari pengelola, pengguna, kuasa pengguna barang, atau Pemohon (Pasal 25 ayat (6) dan (7)).'; }
 else { h = 'Belum memenuhi syarat'; d = 'Syarat survei tidak langsung maupun survei oleh pihak lain belum semuanya terpenuhi. Upayakan survei langsung; bila tetap tidak mungkin, survei tidak dapat dilaksanakan (Pasal 26 ayat (1)).'; ba = 'Bila akhirnya tidak dapat disurvei: Berita Acara Tidak Dapat Melakukan Survei Lapangan.'; }
 $('#sv-res').innerHTML = `<div class="lbl">Teknik yang dapat dipakai</div><div class="big" style="font-size:clamp(24px,3vw,34px)">${h}</div><hr><p>${d}</p><div class="lbl">Dokumen yang dibuat</div><p style="margin:4px 0 0">${ba}</p>`;
}

/* ---------- alat: kewenangan ---------- */
const KW = [
 {id:'bmn', t:'BMN pada pengguna/kuasa pengguna barang', sub:[['Kewenangan pengelolaannya di Direktur Jenderal', 'D', 'Pasal 18 ayat (1) huruf a'], ['Kewenangan pengelolaannya di Kepala Kanwil atau pejabat eselon II Kantor Pusat', 'K', 'Pasal 18 ayat (2) huruf a'], ['Kewenangan pengelolaannya di Kepala KPKNL, atau telah dilimpahkan kepada pengguna barang', 'P', 'Pasal 18 ayat (3) huruf a'], ['Untuk Penilaian underlying asset SBSN', 'D', 'Pasal 18 ayat (1) huruf a angka 2']]},
 {id:'tukar', t:'Barang yang akan menjadi BMN melalui tukar menukar', sub:[['Proses tukar menukar kewenangan Direktur Jenderal', 'D', 'Pasal 18 ayat (1) huruf b'], ['Proses tukar menukar kewenangan Kepala Kanwil atau eselon II Kantor Pusat', 'K', 'Pasal 18 ayat (2) huruf b'], ['Proses tukar menukar kewenangan Kepala KPKNL', 'P', 'Pasal 18 ayat (3) huruf b']]},
 {id:'knt', t:'Kekayaan negara tertentu (ABMA/T, aset hulu migas dan minerba, barang tegahan, BMKT, rampasan, gratifikasi, eks bank likuidasi, eks IJJDF)', sebar:'Pasal 18 ayat (1) huruf c, (2) huruf c, (3) huruf d'},
 {id:'bumn', t:'Aset BUMN/BUMD, badan hukum dengan kepemilikan negara, lembaga atau badan hukum publik, Persero', sebar:'Pasal 18 ayat (1) huruf d, (2) huruf d, (3) huruf e'},
 {id:'ent', t:'Entitas, Ekuitas, atau Instrumen Keuangan', lv:'D', p:'Pasal 18 ayat (1) huruf e'},
 {id:'rugi', t:'Kerugian Ekonomis', lv:'K', p:'Pasal 18 ayat (2) huruf e'},
 {id:'atb', t:'Aset Tak Berwujud (ATB)', lv:'P', p:'Pasal 18 ayat (3) huruf f'},
 {id:'sda', t:'SDA', sub:[['Pengelolaan di kantor pusat kementerian, BUMN, atau badan hukum lain', 'D', 'Pasal 18 ayat (1) huruf f'], ['Pengelolaan di pemerintah provinsi', 'K', 'Pasal 18 ayat (2) huruf f'], ['Pengelolaan di pemerintah kota/kabupaten', 'P', 'Pasal 18 ayat (3) huruf g']]},
 {id:'bmd', t:'BMD dan/atau kekayaan daerah', sub:[['Pemerintah provinsi', 'K', 'Pasal 18 ayat (2) huruf g'], ['Pemerintah kota/kabupaten/desa', 'P', 'Pasal 18 ayat (3) huruf h']]},
 {id:'kp', t:'Objek lain di KPKNL: barang yang akan ditetapkan statusnya, Barang Jaminan, Benda Sitaan, barang temuan, pengadaan tanah, bongkaran', lv:'P', p:'Pasal 18 ayat (3) huruf c, j, k, l, m'}
];
const LV = {D:['Direktur', 'Penilai Pemerintah di Kantor Pusat, atau di Kanwil/KPKNL bila lebih efektif dan efisien (Pasal 17 ayat (1)).'], K:['Kepala Kantor Wilayah', 'Penilai di Kanwil untuk seluruh wilayah kerjanya, atau Penilai di KPKNL bila lebih efektif dan efisien (Pasal 17 ayat (2)).'], P:['Kepala Kantor Pelayanan (KPKNL)', 'Penilai di wilayah kerjanya, untuk objek di wilayah kerjanya atau kota/kabupaten yang berbatasan langsung (Pasal 17 ayat (3)).']};
V.kewenangan = () => head('<a href="#kerjakan">Kerjakan</a> / Kewenangan', 'Kantor yang berwenang menugaskan Penilai', 'Ringkasan Pasal 17 dan 18. Untuk kasus yang tidak tercakup, rujuk bunyi pasal dan keputusan pelimpahan yang berlaku.') +
 `<section class="band"><div class="wrap tool"><div class="panel">
 <div class="field"><label for="kw-o">Objek Penilaian</label><select id="kw-o">${KW.map(k => `<option value="${k.id}">${k.t}</option>`).join('')}</select></div>
 <div class="field" id="kw-sub-box"><label for="kw-sub">Rincian</label><select id="kw-sub"></select></div>
 <div class="field" id="kw-seb-box"><label for="kw-seb">Sebaran lokasi objek dalam satu permohonan</label><select id="kw-seb"><option value="P">Dalam wilayah kerja satu KPKNL</option><option value="K">Minimal 2 wilayah kerja KPKNL</option><option value="D">Minimal 4 wilayah kerja Kanwil</option></select></div>
 <div class="box" style="margin-bottom:0"><h4>Pengecualian untuk KPKNL</h4><p class="small" style="margin:0">Untuk laporan keuangan pemerintah pusat atau revaluasi BMN, KPKNL boleh menilai BMN di luar wilayah kerjanya bila satkernya berkedudukan di wilayah kerja KPKNL (Pasal 17 ayat (4)). KPKNL di Jakarta boleh menilai BMN di wilayah KPKNL yang berbatasan langsung (Pasal 17 ayat (5)).</p></div>
 </div><div class="result" id="kw-res"></div></div></section>`;
function hitungKW(resetSub) {
 const k = KW.find(x => x.id === $('#kw-o').value), sb = $('#kw-sub');
 $('#kw-sub-box').hidden = !k.sub; $('#kw-seb-box').hidden = !k.sebar;
 if (k.sub && (resetSub || !sb.options.length)) sb.innerHTML = k.sub.map((x, i) => `<option value="${i}">${x[0]}</option>`).join('');
 let lv, p;
 if (k.sub) { const x = k.sub[+sb.value || 0]; lv = x[1]; p = x[2]; } else if (k.sebar) { lv = $('#kw-seb').value; p = k.sebar; } else { lv = k.lv; p = k.p; }
 $('#kw-res').innerHTML = `<div class="lbl">Yang menugaskan Penilai</div><div class="big" style="font-size:clamp(26px,3.4vw,38px)">${LV[lv][0]}</div><div class="lbl" style="margin-top:6px">${p}</div><hr><p style="margin:0">${LV[lv][1]}</p><hr><p class="small" style="margin:0;opacity:.85">Permohonan yang salah alamat diteruskan ke kantor yang berwenang (Pasal 14 ayat (4)).</p>`;
}

/* ---------- alat: HBU ---------- */
const HS = [{n:'Ruko dua lantai', l:true, f:true, k:true, v:2850000000}, {n:'Rumah tinggal', l:false, f:true, k:true, v:2400000000}, {n:'Gudang', l:true, f:true, k:true, v:2100000000}];
V.hbu = () => {
 const s = store.tool.hbu || HS;
 return head('<a href="#kerjakan">Kerjakan</a> / HBU', 'Analisis HBU sederhana', 'Uji setiap alternatif penggunaan tanah terhadap aspek legalitas, fisik, dan keuangan; dari yang lolos, pilih yang memberi nilai tertinggi (produktivitas maksimal). Pasal 50. Angka contoh adalah ilustrasi.') +
 `<section class="band"><div class="wrap tool"><div class="panel"><div class="scroll"><table class="stack"><thead><tr><th>Alternatif</th><th>Legal</th><th>Fisik</th><th>Keuangan</th><th class="num">Perkiraan nilai (Rp)</th><th></th></tr></thead><tbody id="h-rows">${s.map((x, i) => hRow(x, i)).join('')}</tbody></table></div>
 <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" id="h-add">Tambah alternatif</button><button class="btn ghost" type="button" id="h-reset">Kembalikan contoh</button></div>
 <div class="box"><h4>Dasar identifikasi alternatif</h4><p class="small" style="margin:0">Tanah kosong: pengamatan penggunaan tanah sekitar dan/atau rencana pengembangan dari Pemohon. Tanah yang sudah dikembangkan: penggunaan saat Penilaian, pengamatan sekitar, dan/atau rencana pengembangan (Pasal 50 ayat (3) huruf a).</p></div>
 </div><div class="result" id="h-res"></div></div></section>`;
};
const hRow = (x, i) => `<tr data-hr="${i}"><td data-l="Alternatif"><input type="text" value="${esc(x.n)}" data-hn aria-label="Nama alternatif"></td>${['l', 'f', 'k'].map((a, j) => `<td data-l="${['Legal', 'Fisik', 'Keuangan'][j]}"><input type="checkbox" data-h${a} ${x[a] ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--mag)" aria-label="${['Legal', 'Fisik', 'Keuangan'][j]}"></td>`).join('')}<td data-l="Nilai"><input type="text" inputmode="numeric" data-hv value="${x.v.toLocaleString('id-ID')}" style="text-align:right" aria-label="Perkiraan nilai"></td><td><button type="button" class="btn ghost" data-hdel style="min-height:36px;padding:4px 10px" aria-label="Hapus">×</button></td></tr>`;
function hitungHBU() {
 const s = $$('#h-rows tr').map(tr => ({n:$('[data-hn]', tr).value, l:$('[data-hl]', tr).checked, f:$('[data-hf]', tr).checked, k:$('[data-hk]', tr).checked, v:parseNum($('[data-hv]', tr).value)}));
 store.tool.hbu = s; save();
 const ok = s.filter(x => x.l && x.f && x.k), best = ok.sort((a, b) => b.v - a.v)[0], mx = Math.max(1, ...s.map(x => x.v));
 $('#h-res').innerHTML = `<div class="lbl">Penggunaan tertinggi dan terbaik</div><div class="big">${best ? esc(best.n || 'Tanpa nama') : 'Belum ada yang lolos'}</div>${best ? `<div class="lbl" style="margin-top:4px">${rp(best.v)}</div>` : ''}<hr>
 ${s.map(x => { const lolos = x.l && x.f && x.k, why = [!x.l && 'legal', !x.f && 'fisik', !x.k && 'keuangan'].filter(Boolean).join(', '); return `<div style="margin:10px 0;opacity:${lolos ? 1 : .6}"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>${esc(x.n || 'Tanpa nama')}${lolos ? '' : ` · gugur: ${why}`}</span><b class="nowrap">${rp(x.v)}</b></div><div class="meter" style="background:color-mix(in srgb,var(--bg) 20%,transparent);margin-top:4px"><i style="width:${x.v / mx * 100}%;background:${x === best ? 'var(--mag)' : lolos ? 'var(--bg)' : 'var(--brown)'}"></i></div></div>`; }).join('')}
 <hr><p class="small" style="margin:0;opacity:.85">Analisis HBU dilakukan secara sederhana untuk objek berupa tanah (Pasal 28 ayat (3) huruf b, Pasal 50 ayat (2)).</p>`;
}

V.notfound = () => head('Tidak ditemukan', 'Halaman tidak ditemukan', 'Alamat ini tidak ada. Kembali ke beranda atau gunakan pencarian di atas.');

/* ---------- router ---------- */
const TITLE = {beranda:'', pahami:'Pahami', kerjakan:'Kerjakan', alur:'Alur Penilaian', kelas:'Kelas Penilaian', kamus:'Kamus Istilah', pasal:'Peta Pasal', angka:'Angka Penting', situasi:'Situasi Lapangan', ujian:'Ujian Campuran', simpulan:'Rekonsiliasi dan Pembulatan', dokumen:'Cek Berkas', survei:'Teknik Survei', kewenangan:'Kewenangan', hbu:'Analisis HBU', 'jenis-nilai':'Jenis Nilai', 'kalkulator-pasar':'Pendekatan Pasar', 'kalkulator-biaya':'Pendekatan Biaya', 'kalkulator-pendapatan':'Pendekatan Pendapatan', 'masa-berlaku':'Masa Berlaku'};
function route() {
 const h = decodeURIComponent(location.hash.slice(1)) || 'beranda';
 if (mapRO) { mapRO.disconnect(); mapRO = null; }
 let html, sec = 'beranda', ttl;
 if (/^modul-\d+$/.test(h)) { const n = +h.split('-')[1]; html = V.modul(n); sec = 'pahami'; ttl = MODUL[n - 1] ? 'Modul ' + n : null; }
 else if (h.startsWith('situasi-')) { html = V.situasiDetail(h.slice(8)); sec = 'pahami'; ttl = 'Situasi'; }
 else if (h.startsWith('az-')) return;
 else if (V[h] && !['modul', 'situasiDetail', 'notfound'].includes(h)) { html = V[h](); ttl = TITLE[h]; sec = ALAT.some(a => a.id === h) || h === 'kerjakan' ? 'kerjakan' : h === 'beranda' ? 'beranda' : 'pahami'; }
 else html = V.notfound();
 main.innerHTML = html;
 document.title = (ttl ? ttl + ' · ' : '') + 'Pandu Penilaian';
 $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.sec === sec));
 window.scrollTo(0, 0);
 init(h);
}
function init(h) {
 if (h === 'beranda') { const svg = $('#map'); mapRO = new ResizeObserver(() => drawMap(svg)); mapRO.observe(svg); }
 if (h === 'alur') showStep('1-0');
 if (h === 'kamus') isiKamus();
 if (h === 'jenis-nilai') { jnG = null; jnI = null; jnRender(); }
 if (h === 'kalkulator-pasar') hitungPasar();
 if (h === 'kalkulator-biaya') hitungBiaya();
 if (h === 'kalkulator-pendapatan') { dMode = null; hitungPend(); }
 if (h === 'simpulan') hitungSimp();
 if (h === 'masa-berlaku') hitungMB();
 if (h === 'dokumen') isiDok();
 if (h === 'survei') hitungSurvei();
 if (h === 'kewenangan') hitungKW(true);
 if (h === 'hbu') hitungHBU();
}

/* ---------- event ---------- */
const H = () => decodeURIComponent(location.hash.slice(1)) || 'beranda';
main.addEventListener('input', e => {
 const t = e.target, h = H();
 if (t.id === 'q-home') return hasilCari(t.value, $('#r-home'));
 if (t.id === 'q-kamus') return isiKamus(t.value);
 if (h === 'kalkulator-pasar') hitungPasar();
 else if (h === 'kalkulator-biaya') hitungBiaya();
 else if (h === 'kalkulator-pendapatan') hitungPend();
 else if (h === 'simpulan') hitungSimp();
 else if (h === 'masa-berlaku') hitungMB();
 else if (h === 'survei') hitungSurvei();
 else if (h === 'hbu') hitungHBU();
});
main.addEventListener('change', e => {
 const t = e.target, h = H();
 if (h === 'jenis-nilai' && t.name === 'jn') { jnI = +t.value; jnRender(); }
 else if (h === 'dokumen') { if (t.id === 'dk-o' || t.id === 'dk-a') isiDok(); else rekapDok(); }
 else if (h === 'kewenangan') hitungKW(t.id === 'kw-o');
 else if (h === 'masa-berlaku') hitungMB();
 else if (h === 'kalkulator-biaya') hitungBiaya();
 else if (h === 'survei') hitungSurvei();
 else if (h === 'hbu') hitungHBU();
});
main.addEventListener('focusout', e => { const t = e.target; if (t.matches && t.matches('input[inputmode=numeric]') && t.value) t.value = parseNum(t.value).toLocaleString('id-ID'); });
main.addEventListener('click', e => {
 const t = e.target.closest('button,a'); if (!t) return;
 if (t.classList.contains('opt')) return jawab(t);
 if (t.dataset.step) return showStep(t.dataset.step);
 if (t.id === 'ulang') { const h = H(); if (/^modul-/.test(h)) { delete store.prog[h.split('-')[1]]; save(); } route(); return; }
 if (t.id === 'ujian-baru') return route();
 if (t.dataset.g) { jnG = t.dataset.g; $$('[data-g]').forEach(b => b.classList.toggle('on', b === t)); return jnRender(); }
 if (t.dataset.m) { dMode = t.dataset.m; return hitungPend(); }
 if (t.dataset.az) { e.preventDefault(); const el = document.getElementById('az-' + t.dataset.az); if (el) el.scrollIntoView({behavior:'smooth', block:'start'}); return; }
 if (t.id === 'p-reset') { delete store.tool.pasar; save(); return route(); }
 if (t.id === 'p-auto') { $$('[data-w]').forEach((inp, c) => { const g = $$(`[data-a^="${c}-"]`).reduce((a, x) => a + Math.abs(parseNum(x.value)), 0); inp.dataset.inv = 1 / (g + 1); }); const S = $$('[data-w]').reduce((a, x) => a + +x.dataset.inv, 0); $$('[data-w]').forEach(x => x.value = Math.round(+x.dataset.inv / S * 100)); return hitungPasar(); }
 if (t.id === 'dk-clear') { store.tool.dok.c = {}; save(); return isiDok(); }
 if (t.id === 'dk-copy') { const txt = 'Daftar berkas Penilaian (' + $('#dk-o').selectedOptions[0].text + ', ' + $('#dk-a').selectedOptions[0].text + ')\n' + dkItems().map((x, i) => ($$('[data-c]')[i].checked ? '[x] ' : '[ ] ') + x.t + ' (' + x.p + ')').join('\n'); navigator.clipboard.writeText(txt).then(() => toast('Daftar disalin'), () => toast('Peramban menolak menyalin')); return; }
 if (t.id === 'h-add') { $('#h-rows').insertAdjacentHTML('beforeend', hRow({n:'', l:true, f:true, k:true, v:0}, $$('#h-rows tr').length)); return hitungHBU(); }
 if (t.dataset.hdel !== undefined) { t.closest('tr').remove(); return hitungHBU(); }
 if (t.id === 'h-reset') { delete store.tool.hbu; save(); return route(); }
});
function toast(m) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.append(d); setTimeout(() => d.remove(), 1800); }

/* pencarian di header */
const qTop = $('#q-top'), rTop = $('#r-top');
qTop.addEventListener('input', () => hasilCari(qTop.value, rTop));
qTop.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('a', rTop); if (a) location.hash = a.getAttribute('href'); } if (e.key === 'Escape') { rTop.hidden = true; qTop.blur(); } });
document.addEventListener('click', e => { if (!e.target.closest('.qs')) rTop.hidden = true; if (!e.target.closest('.bigsearch')) { const r = $('#r-home'); if (r) r.hidden = true; } if (e.target.closest('.dropdown a')) { rTop.hidden = true; qTop.value = ''; } });
main.addEventListener('keydown', e => { if (e.target.id === 'q-home' && e.key === 'Enter') { const a = $('#r-home a'); if (a) location.hash = a.getAttribute('href'); } });
window.addEventListener('hashchange', route);
$('#nav').innerHTML = `<a href="#beranda" data-sec="beranda">${I.home}<span>Beranda</span></a><a href="#pahami" data-sec="pahami">${I.book}<span>Pahami</span></a><a href="#kerjakan" data-sec="kerjakan">${I.tool}<span>Kerjakan</span></a>`;
$('.qs').insertAdjacentHTML('afterbegin', I.search);
route();
}
