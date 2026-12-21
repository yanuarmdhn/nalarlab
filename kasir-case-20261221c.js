
/* Language priority: ?lang= > cookie (shared across nalarlab.loc.cc and
   kasir.nalarlab.loc.cc) > localStorage (preview fallback) > Indonesian. */
var LANG=(function(){
  var m=/[?&]lang=(id|en)\b/.exec(location.search);
  if(m)return m[1];
  var c=/(?:^|; )nalarlab-lang=(id|en)\b/.exec(document.cookie);
  if(c)return c[1];
  try{var v=localStorage.getItem("nalarlab-lang");if(v==="id"||v==="en")return v;}catch(e){}
  return "id";
})();
function saveLang(l){
  try{
    var dom=/(^|\.)nalarlab\.loc\.cc$/.test(location.hostname)?"; domain=.nalarlab.loc.cc":"";
    document.cookie="nalarlab-lang="+l+"; path=/; max-age=31536000; SameSite=Lax"+dom;
  }catch(e){}
  try{localStorage.setItem("nalarlab-lang",l);}catch(e){}
}
var curFilter="all";
var SHOTS=[
 {src:"/kasir-case-assets/mobile-kasir-20261221a.jpg",cap:"Register — phone",k:"phone",alt:"Register on a phone: product grid with prices and stock",capId:"Kasir — HP",altId:"Kasir di HP: kisi produk dengan harga dan stok"},
 {src:"/kasir-case-assets/mobile-keranjang-20261221a.jpg",cap:"Cart & payment — phone",k:"phone",alt:"Cart on a phone with totals and payment options",capId:"Keranjang & pembayaran — HP",altId:"Keranjang di HP dengan total dan pilihan pembayaran"},
 {src:"/kasir-case-assets/mobile-hutang-20261221a.jpg",cap:"Hutang book — phone, owner opt-in mode",k:"phone",alt:"Customer credit list on a phone with amounts and due dates",capId:"Buku hutang — HP, mode opt-in pemilik",altId:"Daftar hutang pelanggan di HP dengan nominal dan jatuh tempo"},
 {src:"/kasir-case-assets/mobile-laporan-20261221a.jpg",cap:"Profit report — phone",k:"phone",alt:"Report on a phone showing revenue, cost and profit",capId:"Laporan laba — HP",altId:"Laporan di HP: omzet, modal, dan laba"},
 {src:"/kasir-case-assets/mobile-stok-belanja-20261221a.jpg",cap:"Stock & restock — phone",k:"phone",alt:"Stock and shopping recommendations on a phone",capId:"Stok & saran belanja — HP",altId:"Stok dan saran belanja di HP"},
 {src:"/kasir-case-assets/mobile-kasir-buat-pin-20261221a.jpg",cap:"Create owner PIN — phone",k:"phone",alt:"Register prompting the owner to create a PIN",capId:"Buat PIN pemilik — HP",altId:"Kasir meminta pemilik membuat PIN"},
 {src:"/kasir-case-assets/mobile-laporan-terkunci-20261221a.jpg",cap:"Report locked — phone",k:"phone",alt:"Report screen locked behind the owner PIN",capId:"Laporan terkunci — HP",altId:"Layar laporan terkunci PIN pemilik"},
 {src:"/kasir-case-assets/desktop-kasir-20261221a.jpg",cap:"Register — desktop",k:"desktop",wide:true,alt:"Register on desktop with product grid and cart side by side",capId:"Kasir — desktop",altId:"Kasir di desktop: kisi produk dan keranjang bersebelahan"},
 {src:"/kasir-case-assets/desktop-laporan-20261221a.jpg",cap:"Report — desktop",k:"desktop",wide:true,alt:"Monthly report on desktop with charts and totals",capId:"Laporan — desktop",altId:"Laporan bulanan di desktop dengan grafik dan total"},
 {src:"/kasir-case-assets/desktop-kasir-buat-pin-20261221a.jpg",cap:"Locked by default — desktop",k:"desktop",wide:true,alt:"Desktop register with owner areas locked until a PIN is set",capId:"Terkunci secara bawaan — desktop",altId:"Kasir desktop dengan area pemilik terkunci sampai PIN dibuat"}
];
var gal=document.getElementById("gallery");
function render(f){
  curFilter=f;
  gal.innerHTML="";
  SHOTS.forEach(function(s,i){
    if(f!=="all"&&s.k!==f)return;
    var b=document.createElement("button");
    b.type="button"; b.className="shot"+(s.wide?" wide":"");
    var capT=LANG==="id"?s.capId:s.cap, altT=LANG==="id"?s.altId:s.alt;
    b.setAttribute("aria-label",(LANG==="id"?"Perbesar: ":"Enlarge: ")+capT);
    var fr=document.createElement("span"); fr.className="frame";
    var im=document.createElement("img"); im.src=s.src; im.alt=altT; im.loading="lazy";
    fr.appendChild(im);
    var cap=document.createElement("figcaption");
    var a=document.createElement("span"); a.textContent="FIG. "+String(i+2).padStart(2,"0")+" — "+capT.toUpperCase();
    var c=document.createElement("span"); c.textContent="+";
    cap.appendChild(a); cap.appendChild(c);
    b.appendChild(fr); b.appendChild(cap);
    b.addEventListener("click",function(){openLb(s);});
    gal.appendChild(b);
  });
}
render("all");
document.querySelectorAll(".gal-tools button").forEach(function(b){
  b.addEventListener("click",function(){
    document.querySelectorAll(".gal-tools button").forEach(function(x){x.setAttribute("aria-pressed","false");});
    b.setAttribute("aria-pressed","true"); render(b.dataset.f);
  });
});
var lb=document.getElementById("lb"),lastFocus=null;
function openLb(s){
  lastFocus=document.activeElement;
  document.getElementById("lb-img").src=s.src;
  document.getElementById("lb-img").alt=LANG==="id"?s.altId:s.alt;
  document.getElementById("lb-cap").textContent=(LANG==="id"?s.capId:s.cap).toUpperCase()+(LANG==="id"?" · DATA CONTOH":" · EXAMPLE DATA");
  lb.classList.add("open"); document.body.style.overflow="hidden";
  document.getElementById("lb-close").focus();
}
function closeLb(){lb.classList.remove("open");document.body.style.overflow="";if(lastFocus)lastFocus.focus();}
document.getElementById("lb-close").addEventListener("click",closeLb);
lb.addEventListener("click",function(e){if(e.target===lb||e.target.classList.contains("stage"))closeLb();});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&lb.classList.contains("open"))closeLb();});

/* Index: the label always names the section you are in (number + title),
   on tap/click and while scrolling, phone select and desktop rail alike. */
var jump=document.getElementById("jump");
var links=[].slice.call(document.querySelectorAll("#railnav a"));
var secs=links.map(function(a){return document.querySelector(a.getAttribute("href"));}).filter(Boolean);
var lockUntil=0;
function setActive(id){
  jump.value=id||"";
  links.forEach(function(a){
    var on=a.getAttribute("href")==="#"+id;
    a.classList.toggle("on",on);
    if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");
  });
}
function spy(){
  if(Date.now()<lockUntil)return;
  var doc=document.documentElement;
  var atBottom=window.scrollY>0 && doc.scrollHeight-(window.scrollY+window.innerHeight)<6;
  if(atBottom){setActive(secs[secs.length-1].id);return;}
  var current="";
  secs.forEach(function(sec){ if(sec.getBoundingClientRect().top<=140) current=sec.id; });
  setActive(current);
}
function goTo(id){
  var t=document.getElementById(id);
  if(!t)return;
  setActive(id);
  /* Hold the chosen label while the smooth scroll travels, then hand
     control back to the scroll spy once it has landed. */
  lockUntil=Date.now()+1100;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  t.scrollIntoView({behavior:reduce?"auto":"smooth"});
  setTimeout(function(){lockUntil=0;spy();},1150);
}
jump.addEventListener("change",function(){ if(this.value) goTo(this.value); });
links.forEach(function(a){
  a.addEventListener("click",function(e){
    e.preventDefault();
    var id=a.getAttribute("href").slice(1);
    if(window.history&&history.replaceState)history.replaceState(null,"","#"+id);
    goTo(id);
  });
});
var spyQueued=false;
window.addEventListener("scroll",function(){
  if(spyQueued)return; spyQueued=true;
  requestAnimationFrame(function(){spyQueued=false;spy();});
},{passive:true});
window.addEventListener("resize",spy);
if(location.hash && document.getElementById(location.hash.slice(1))) setActive(location.hash.slice(1));
else spy();

/* ---- Indonesian version -------------------------------------------------
   English is the source in the markup above and is captured at load, so EN
   restores it exactly. Indonesian strings are grouped by component, in
   document order within each group. Terms that read better in English stay
   English: demo, barcode, QRIS, e-wallet, PIN, Excel, PDF, screenshot,
   test case, manual QA, bug, landing page, thermal, backup, sandbox,
   server, opt-in, product owner. */
var ID={
cat:["KATALOG / PROYEK","ITEM KWK-01","APLIKASI KASIR · WEB APP","DESEMBER 2026"],
nav:["<i>01</i>Masalahnya","<i>02</i>Screenshot","<i>03</i>Peta fitur","<i>04</i>Keputusan bisnis","<i>05</i>QA &amp; bukti","<i>06</i>Bug yang diperbaiki","<i>07</i>Keamanan","<i>08</i>Batasan"],
railFoot:["PRODUCT OWNER + MANUAL QA<br>YANUAR RAMADHAN<br>KODE DIBANGUN DENGAN BANTUAN AI"],
options:["Indeks…","01 · Masalahnya","02 · Screenshot","03 · Peta fitur","04 · Keputusan bisnis","05 · QA &amp; bukti","06 · Bug yang diperbaiki","07 · Keamanan","08 · Batasan"],
heroTop:["<b>KWK-01</b> · Proyek","Aplikasi kasir","Web app, HP dulu","Desember 2026"],
one:["Aplikasi kasir buat warung kelontong, dibangun mengikuti cara warung benar-benar jalan: hutang mati kecuali pemilik menghidupkannya, stok dibeli per dus dan dijual per sachet, dan laba dipisah dari uang kas di laci."],
status:["Status","Preview pribadi yang sudah jalan. <b>Belum dipakai warung sungguhan</b> — belum ada pengguna, belum ada pendapatan, pembayaran tidak diproses, dan belum ada versi Android.",
"Peran saya","Product owner dan manual QA. Aturan bisnisnya dari saya, tiap paket saya uji dengan angka yang pasti; kodenya dibangun dengan bantuan AI.",
"Data","Data contoh, dan dilabeli sebagai data contoh — sekitar 1.014 transaksi selama 90 hari, supaya laporan dan saran belanjanya bisa dinilai. Bukan catatan warung sungguhan."],
ctas:["Coba demo","<span class=\"lbl\">Landing page — kasir.nalarlab.loc.cc</span>"],
demoNote:["Landing page-nya di <span class=\"mono\">kasir.nalarlab.loc.cc</span>, demo yang bisa diklik, dengan data contoh, di <span class=\"mono\">kasir.nalarlab.loc.cc/demo</span>. Demo-nya sendiri berbahasa Indonesia, sama seperti aplikasinya."],
heroCap:["FIG. 01 — KASIR, HP","DATA CONTOH"],
stats:["Produk, label generik","Modul, dari kasir sampai PIN","Test case dengan angka pasti","Celah keamanan ditemukan &amp; ditutup"],
secH2:["Kasir generik tidak paham cara warung jalan","Screenshot","Peta fitur","Keputusannya dari saya","Proses QA dan buktinya","Bug yang ditemukan dan diperbaiki","Tujuh celah, ditulis dulu, lalu ditutup","Batasannya"],
secTag:["KENAPA DIBUAT","DATA CONTOH · KETUK UNTUK PERBESAR","ENAM MODUL","ATURAN BISNIS","MANUAL QA · ANGKA PASTI","ENAM TEMUAN · TANPA DILEBIH-LEBIHKAN","REVIEW KEAMANAN · DESEMBER 2026","JUJUR SOAL BATASNYA"],
sectionP:[
"Warung kelontong itu toko kecil di pojok jalan: beras dijual per kilo, telur per butir, kopi per sachet. Aturannya sosial dulu, baru komersial — dan aplikasi kasir siap pakai biasanya salah di tempat yang itu-itu juga.",
"Screenshot hutang menampilkan mode opt-in; secara bawaan hutang mati.",
"Semua layar menampilkan data contoh. Ilustrasi produknya memakai label generik — tanpa nama merek atau logo asli — dan tidak ada nomor HP asli di mana pun.",
"Kodenya dibantu AI. Aturan-aturan ini tidak. Semuanya lahir dari pertanyaan bagaimana warung sebenarnya jalan, dan beberapa di antaranya justru menghapus fitur yang biasanya dibawa aplikasi kasir generik.",
"Tidak ada automated test suite, dan catatan ujinya bilang begitu apa adanya. Yang ada: tiap paket fitur diuji di sandbox yang terpisah dari data live, melawan hitungan tangan, sampai ke rupiah dan butir telur terakhir.",
"Kasus hutang di atas jalan dengan opt-in pemilik dalam keadaan hidup. Saklar mati-secara-bawaannya sendiri sudah diuji dari ujung ke ujung — mati, dipaksa, dibuka kuncinya, dimatikan lagi saat masih ada yang berhutang, sampai lewat reset dan backup.",
"Totalnya 41 test case terdokumentasi: 21 dari paket aslinya, 9 uji ulang keamanan, dan 11 untuk saklar hutang. Catatan lengkap 41 test case itu disimpan di TESTING.md.",
"Jalur PIN, backup, restore, dan hapus data melewati review keamanan yang disengaja. Celahnya ditulis di SECURITY.md apa adanya, tidak diperhalus — lalu diperbaiki atas permintaan saya dan diuji ulang dengan angka pasti."],
gridCode:["P-01 · HUTANG","P-02 · SATUAN","P-03 · OMZET VS KAS","P-04 · MODAL","P-05 · KEDALUWARSA","P-06 · HP DULU","M-01","M-02","M-03","M-04","M-05","M-06"],
gridH3:["Hutang mati, kecuali pemilik bilang lain","Dibeli per dus, dijual per bungkus","Omzet bukan uang di laci","Harga supplier naik-turun","Roti basi di rak","Meja kasirnya sebuah HP",
"Kasir — jualan, barcode, struk","Hutang — buku hutang, mati secara bawaan","Untung &amp; kas — laba dan uang kas","Stok pintar","Data — ekspor dan backup","Label rak &amp; PIN pemilik"],
gridP:[
"<em class=\"term\">Hutang</em> — ambil dulu, bayar nanti — itu cara tetangga belanja di antara tanggal gajian. Kalau tidak dicatat, diam-diam modal warung yang kemakan. Jadi aplikasi ini datang dengan hutang dalam keadaan mati: semua penjualan dibayar lunas. Kalau pemilik memang sengaja menghidupkannya, batasnya ikut berlaku — maks Rp 50.000 per pelanggan, satu hutang terbuka dalam satu waktu, dan hutang kedua ditolak walau namanya diketik dengan huruf besar atau spasi yang beda. Dimatikan lagi, hutang baru berhenti; saldo yang sudah terbuka tetap bisa ditagih sampai lunas.",
"Mie instan datang satu <em class=\"term\">dus</em> isi 40 dan dijual satu <em class=\"term\">bungkus</em> sekali jalan. Kopi datang serenteng isi 10, beras sekarung 25 kg, telur sepapan 30. Beli dua dus mie harus menambah stok 80 bungkus — dan harga jual tidak pernah ganti satuan.",
"<em class=\"term\">Omzet</em> dan uang kas itu dua angka berbeda begitu ada penjualan yang tidak dibayar tunai. Saat hutang hidup, hutang dihitung omzet pada tanggal penjualan dan uang kas pada tanggal pembayaran — tidak pernah dua kali. Saat tutup kas, laci dicek melawan kas yang seharusnya, dan selisihnya ditampilkan, bukan disembunyikan.",
"<em class=\"term\">Harga modal</em> dihitung rata-rata tertimbang dari semua pembelian, jadi laba tetap jujur saat supplier menaikkan harga. Tiap penjualan menyimpan modalnya sendiri, artinya laporan bulan lalu tidak pernah berubah belakangan.",
"Stok dicatat per batch lengkap dengan tanggal kedaluwarsa. Yang sudah dekat ditandai; yang sudah rusak dihapus dari stok, dan modal yang hilang muncul di laporan sebagai kerugian stok, bukan menguap begitu saja.",
"Kebanyakan warung tidak punya komputer di meja kasir. Jualan dan stok — dan hutang, kalau pemilik menghidupkannya — dirancang untuk satu HP, target sentuh besar, dan kata-kata Indonesia yang pendek. Tampilan desktop itu layar kedua yang lebih lebar, bukan aslinya."],
gridLi:[
"36 sembako dan jajanan, pencarian dan kategori, keranjang dibatasi stok",
"Barcode dari kamera atau ketik manual; kode contoh bisa diganti kode asli di kemasan",
"Tunai lengkap dengan kembalian; QRIS, e-wallet, dan transfer dicatat sebagai cara bayar, tidak pernah diproses",
"Struk sebagai teks yang bisa disalin atau PDF thermal 58/80&nbsp;mm, bisa dicetak ulang dari riwayat",
"Mati secara bawaan; hanya pemilik yang bisa menghidupkannya, karyawan tidak bisa mengubahnya",
"Saat hidup: maks Rp 50.000 untuk sisa yang belum dibayar dan satu hutang terbuka per pelanggan, ditegakkan di server",
"Bayar sebagian, cicilan dengan catatan pembayaran, jatuh tempo yang paling telat paling atas, riwayat per pelanggan, dan pengingat WhatsApp yang dikirim pemilik sendiri — tidak pernah terkirim otomatis",
"Dimatikan, hutang baru terblokir; saldo terbuka tetap bisa ditagih sampai lunas",
"Laporan harian, mingguan, dan bulanan, bisa pindah periode dan dibandingkan",
"Omzet, modal, laba kotor, pengeluaran, kerugian stok, margin",
"Yang paling laris ditampilkan terpisah dari yang paling menguntungkan",
"Buka-tutup laci kas, kas yang seharusnya dan selisihnya ditulis jelas",
"Supplier, pembelian banyak item sekaligus, hutang ke supplier, satuan bertingkat",
"Modal rata-rata tertimbang; belanja stok itu persediaan, bukan biaya operasional",
"Saran belanja dari kecepatan jual 30 hari, alasannya ditampilkan",
"Batch kedaluwarsa, koreksi stok pakai alasan, riwayat pergerakan, nilai persediaan",
"Ekspor Excel sungguhan 7 sheet per periode; angka tetap angka, tanggal tetap tanggal",
"Laporan PDF A4 bulanan buat pemilik",
"Backup terenkripsi passphrase secara bawaan, preview sebelum restore, konfirmasi diketik",
"Impor produk CSV dengan review per baris, dan reset mulai bersih yang menghapus data contoh untuk selamanya",
"Lembar label A4, besar atau kecil, dengan barcode Code 128 yang bisa di-scan",
"PIN pemilik dengan mode karyawan yang ditegakkan di server, buat warung yang dijaga karyawan",
"Modal, laba, ekspor, dan ubah harga tetap terkunci; jualan tetap jalan",
"Pengaturan toko terbawa ke struk, laporan, Excel, dan pesan WhatsApp"],
th:["Keputusan","Kenapa","Yang dicegah","Kasus","Input","Hasil","Kasus","Input","Hasil","Temuan","Ketahuan dari","Perbaikannya","Celah","Perbaikannya"],
td:[
"Tidak ada tombol batalkan transaksi, di mana pun","Sekali dibayar, penjualan selesai. Tombol void tidak cocok dengan praktik warung dan itu celah klasik kecurangan karyawan.","Transaksi dibatalkan diam-diam setelah pelanggan pergi. Kesalahan ditangkap sebelum pembayaran: input barcode plus review keranjang.",
"Hutang mati secara bawaan; opt-in pemilik, lalu dibatasi","Hutang itu kepercayaan, tapi kepercayaan tanpa batas menguras modal — dan buat banyak warung, jumlah hutang yang paling sehat itu tidak ada. Bawaannya melindungi arus kas; menghidupkan hutang adalah keputusan pemilik yang disengaja, dan batasnya berlaku dari transaksi pertama: Rp 50.000, satu hutang terbuka per pelanggan.","Hutang menyelinap masuk karena kebiasaan, hutang menumpuk — termasuk nama yang sama diketik dengan huruf atau spasi beda — dan hutang baru setelah dimatikan. Saldo terbuka tetap bisa ditagih. Ditegakkan di tampilan dan di server.",
"Stok berkurang di setiap penjualan, hutang termasuk","Berasnya sudah keluar dari rak, dibayar atau belum (saat hutang dihidupkan).","Stok hantu, saran belanja yang salah, dan menjual barang yang sudah tidak ada.",
"Omzet dan laba sekali, pada tanggal penjualan; kas pada tanggal pembayaran","Omzet menjawab “warungnya jalan bagaimana”; laci menjawab “uangnya di mana”. Satu angka tidak bisa menjawab dua-duanya.","Omzet terhitung dua kali saat hutang dilunasi, dan laci yang tidak pernah cocok.",
"Pengingat WhatsApp tidak pernah terkirim otomatis","Saat hutang hidup, menagih hutang tetangga itu urusan sosial. Aplikasinya menyiapkan pesan; pemilik yang memutuskan.","Robot menagih orang yang sebenarnya mau diberi waktu seminggu lagi oleh pemilik. Nomor HP karangan juga tidak ditanam.",
"Preview sebelum deploy, selalu","Tidak ada proyek saya yang naik live sebelum saya uji sendiri di HP dan saya bilang terus terang.","Mengirim pekerjaan yang belum diuji — termasuk halaman ini, yang memang preview.",
"Stok berkurang, tunai lalu hutang (opt-in hidup)","Jual beras 3 kg tunai, lalu 2 kg hutang","<span class=\"num\">47 → 44 → 42 kg</span> <span class=\"verdict\">PASS</span>",
"Batas hutang, dua sisi garisnya (opt-in hidup)","Hutang <span class=\"num\">Rp 50.000</span>, lalu <span class=\"num\">Rp 50.001</span> dan <span class=\"num\">Rp 95.000</span>","Batas pas diterima; dua-duanya yang lewat batas ditolak, stok tidak berubah <span class=\"verdict\">PASS</span>",
"Satu hutang per pelanggan (opt-in hidup)","Hutang kedua, nama diketik dengan huruf dan spasi beda","Ditolak. Baru diterima setelah hutang pertama lunas <span class=\"verdict\">PASS</span>",
"Bayar sebagian dan cicilan (opt-in hidup)","Total <span class=\"num\">Rp 95.000</span>; kemudian bayar <span class=\"num\">Rp 20.000</span>","<span class=\"num\">Rp 45.000</span> tunai + <span class=\"num\">Rp 50.000</span> hutang; sisa <span class=\"num\">Rp 30.000</span>; bayar kelebihan ditolak <span class=\"verdict\">PASS</span>",
"Laba","Beras 2 kg + mie 2 bungkus","Omzet <span class=\"num\">Rp 37.000</span>, modal <span class=\"num\">Rp 33.400</span>, laba <span class=\"num\">Rp 3.600</span> <span class=\"verdict\">PASS</span>",
"Laci kas","Kas awal <span class=\"num\">Rp 200.000</span> + <span class=\"num\">37.000</span> + <span class=\"num\">15.000</span> − pengeluaran <span class=\"num\">10.000</span>","Seharusnya <span class=\"num\">Rp 242.000</span>. Dihitung 240.000 — kurang 2.000, ditampilkan apa adanya <span class=\"verdict\">PASS</span>",
"Modal rata-rata tertimbang","Beli mie 2 dus seharga <span class=\"num\">Rp 248.000</span> tunai","Stok <span class=\"num\">119 → 199</span> bungkus, modal <span class=\"num\">Rp 2.900 → 2.980</span>, laci berkurang <span class=\"verdict\">PASS</span>",
"Saran belanja","Telur: sisa 89, terjual sekitar 11,8 per hari","Habis dalam sekitar 8 hari; beli 3 papan <span class=\"verdict\">PASS</span>",
"Ekspor Excel, dibaca balik","Bulan berjalan, dibuka ulang dengan openpyxl","7 sheet, total <span class=\"num\">Rp 7.668.500</span> — persis omzet di laporan <span class=\"verdict\">PASS</span>",
"Barcode label","Render PDF labelnya, decode pikselnya","Terbaca balik sebagai <span class=\"num\">WRG-0001</span> dan <span class=\"num\">WRG-0002</span> — bisa di-scan, bukan hiasan <span class=\"verdict\">PASS</span>",
"Backup dan restore","Restore setelah stok beras berubah; lalu file rusak","Beras <span class=\"num\">44 → 47 kg</span> kembali; file rusak ditolak tanpa perubahan apa pun <span class=\"verdict\">PASS</span>",
"Hapus data contoh","Dijalankan di database uji, lalu dimuat ulang","Yang tersisa persis catatan pemilik; data contoh tidak balik <span class=\"verdict\">PASS</span>",
"Mati secara bawaan","Setup baru, buka checkout","Yang ditawarkan hanya Tunai, QRIS, E-wallet, dan Transfer — tidak ada hutang, tidak ada bayar sebagian <span class=\"verdict\">PASS</span>",
"Hutang dipaksa tanpa lewat tampilan","Checkout hutang karangan dikirim langsung ke server saat hutang mati","Ditolak di server dengan “Warung ini tidak menerima hutang”; stok tidak berubah <span class=\"verdict\">PASS</span>",
"Jualan tidak terganggu, tanpa PIN","Penjualan tunai <span class=\"num\">Rp 15.000</span>, dibayar <span class=\"num\">Rp 20.000</span>","Diterima, kembalian <span class=\"num\">Rp 5.000</span>, tanpa PIN sama sekali <span class=\"verdict\">PASS</span>",
"Hanya pemilik yang kuncinya terbuka yang bisa mengubah saklarnya","Saklar dicoba saat terkunci, lalu dengan kunci sesi palsu","Dua-duanya ditolak. Hanya pemilik dengan PIN terbuka yang bisa menggesernya <span class=\"verdict\">PASS</span>",
"Batas berlaku dari transaksi pertama","Hutang dihidupkan; hutang <span class=\"num\">Rp 50.001</span> dan <span class=\"num\">Rp 50.000</span>","Yang lewat garis ditolak, batas pas diterima <span class=\"verdict\">PASS</span>",
"Bayar sebagian, satu hutang dalam satu waktu","Total <span class=\"num\">Rp 60.000</span>, dibayar <span class=\"num\">Rp 10.000</span>; lalu hutang kedua","Bayar sebagian diterima, hutang <span class=\"num\">Rp 50.000</span>; hutang kedua terblokir <span class=\"verdict\">PASS</span>",
"Dimatikan saat masih ada yang berhutang","Saldo <span class=\"num\">Rp 50.000</span>; cicil <span class=\"num\">Rp 20.000</span>, lalu coba hutang baru","Cicilan diterima, sisa <span class=\"num\">Rp 30.000</span> tetap bisa ditagih; hutang baru terblokir <span class=\"verdict\">PASS</span>",
"Tab, reset, backup, supplier","Lunasi sampai nol saat mati; reset; backup lalu restore file lama; beli hutang ke supplier","Tab hutang sembunyi di saldo nol; reset mengembalikan hutang ke mati; backup membawa <span class=\"num\">hutangAktif</span> dan backup lama terbaca mati, tanpa bahan PIN di dalamnya; hutang ke supplier tidak terpengaruh <span class=\"verdict\">PASS</span>",
"Label kemasan terpotong — MIE GORENG, KACANG, KOPI SUSU, GULA PASIR","Probe UI di HP","Ukuran dan posisi teks label diperbaiki per kemasan",
"Banner stok menipis membuka layar Laporan","Uji alur: mengetuk peringatan harusnya sampai ke produknya","Sekarang membuka Produk dengan filter stok menipis aktif, stok paling sedikit di atas",
"Ada menu “batalkan transaksi”","Review pemilik — cacat desain, bukan cacat kode","Dihapus di mana-mana: struk, riwayat, server. Pencegahannya pindah ke sebelum pembayaran",
"Hutang contoh yang ditanam (mode opt-in) melanggar aturannya sendiri","Dicek ulang setelah batas Rp 50.000 ditetapkan","18 transaksi diubah jadi tunai, 6 ditandai lunas. Omzet tidak berubah",
"Label rak kecil tumpang tindih","Memeriksa PDF hasil render, bukan cuma kodenya","Layout diperbaiki, lalu barcode-nya di-decode dari piksel buat memastikan",
"Kolom status terpotong di PDF laporan","Mengekstrak dan memeriksa keluaran PDF-nya","Lebar kolom diperbaiki",
"Tidak ada PIN artinya semua orang pemilik","<b>Terkunci secara bawaan.</b> Area pemilik ditolak di server sampai PIN dibuat dan dimasukkan; PIN pertama hanya bisa dibuat pemilik yang terautentikasi. Jualan tetap jalan.",
"Data yang dikirim ke karyawan membocorkan modal, pengeluaran, dan nomor HP","<b>Data disaring sebelum dikirim.</b> Modal, pembelian, supplier, dan pengeluaran tidak pernah sampai ke layar karyawan; nomor HP disamarkan (<span class=\"num\">0812••••7890</span>); tutup kas karyawan dihitung tanpa melihat angka seharusnya.",
"Diskon karyawan sampai 100%","<b>Maks 20%, di server,</b> dan total tidak pernah bisa nol. Diuji: 21% dan 100% ditolak saat terkunci; pemilik boleh sampai 40%, tidak pernah 100%.",
"Aksi seed dan setup tanpa penjaga","<b>Semua 37 aksi diaudit;</b> matriks penjaganya ditulis di SECURITY.md. Seeding, pengeluaran, dan ubah jatuh tempo khusus pemilik.",
"PIN lemah: 4 digit, hashing ringan, lockout datar","<b>6–8 digit, PBKDF2 600.000 iterasi</b> (level OWASP), lockout eksponensial — 1, 2, 4 menit sampai 60.",
"Checkout tidak atomik; baris ganda bisa menjual melebihi stok","<b>Atomik dan idempoten.</b> Baris ganda digabung sebelum stok dicek (roti 5+4 melawan stok 8: ditolak), submit dua kali menjual sekali, stok tidak pernah minus.",
"Backup teks polos dan tanpa tanda tangan","<b>Backup passphrase AES-256-GCM secara bawaan.</b> Satu karakter berubah, file-nya ditolak; tidak ada nama produk, nomor HP, atau bahan PIN di dalamnya."],
sub:["Cara tiap paket diuji","Buktinya, lengkap dengan angkanya","Saklar hutang, diuji ulang di sandbox","Yang jujur masih tersisa","Belum terverifikasi di HP sungguhan","Batasannya dan keputusan berikutnya"],
process:[
"<span><b>Uji sandbox dengan angka pasti.</b> Transaksi tertentu dimasukkan; hasilnya harus cocok dengan hitungan tangan.</span>",
"<span><b>Uji batas.</b> Nilai persis di batas dan satu langkah melewatinya.</span>",
"<span><b>Uji negatif.</b> Yang harus ditolak diuji seserius yang harus diterima.</span>",
"<span><b>Idempoten.</b> Seeding, backfill, dan migrasi dijalankan berulang untuk memastikan tidak ada yang dobel.</span>",
"<span><b>Probe HP dan desktop.</b> Overflow, target sentuh 44px, chevron sejajar, teks tidak terpotong.</span>",
"<span><b>Cek copywriting tiap rilis.</b> Semua teks yang terlihat dibaca balik; istilah teknis pakai kata sederhana.</span>",
"<span><b>Keluaran dibaca balik.</b> Excel dibuka ulang dan ditotal, teks PDF diekstrak, barcode label di-decode dari piksel hasil render. File yang berhasil dibuat belum tentu benar.</span>",
"<span><b>Uji destruktif hanya di database uji.</b> Reset, restore, dan penguncian PIN tidak pernah menyentuh data asli — dan jumlah data live dipastikan utuh sesudahnya.</span>"],
callout:["Pelajaran yang berulang","Tiga dari enam temuan itu tidak akan ketahuan dari membaca kode atau melihat layar aplikasinya. Ketahuannya dari membuka file yang dihasilkan aplikasi, dan dari mengetuk alurnya seperti pengguna sungguhan."],
plain:[
"Karyawan tetap melihat total transaksi dan riwayat — perlu buat riwayat dan, saat hutang hidup, buat hutang — jadi karyawan yang niat bisa menjumlah omzet sendiri walau modal dan laba terkunci.",
"Pembayaran hutang (saat hutang hidup) dan buka-tutup laci mempercayai karyawan. <b>Tidak ada audit log</b> siapa melakukan apa.",
"PIN pemilik itu kunci di dalam aplikasi, <b>bukan pengganti autentikasi sungguhan</b>. Deploy mandiri butuh login yang benar di depannya.",
"QRIS, e-wallet, dan transfer itu cara bayar yang dicatat — tidak pernah diproses atau diverifikasi.",
"Scan barcode pakai kamera",
"Tombol WhatsApp (saat hutang hidup) mendarat di WhatsApp dengan pesan sudah terisi",
"Unduhan file dan pemilih file",
"Label rak hasil cetak di-scan dari kertas",
"Auto-lock 10 menit, ditunggu sampai habis",
"Membuat PIN pemilik pertama dan restore backup terenkripsi di HP pemilik",
"<b>Hutang pelanggan mati secara bawaan dan hanya opt-in pemilik.</b> Itu keputusan produk, bukan fitur yang belum dibuat.",
"<b>Satu warung, satu perangkat, online saja.</b> Cetak struk berupa unduhan PDF; cetak langsung ke printer thermal Bluetooth belum dibuat.",
"<b>Source-nya tidak jalan mandiri apa adanya</b> — dibangun buat runtime hosted yang SDK-nya tidak ada di npm. Dokumentasinya bilang begitu terus terang, lengkap dengan peta porting-nya.",
"<b>Android, offline, cetak Bluetooth</b> itu proyek terpisah dengan keputusan teknologinya sendiri: produk buat warung sungguhan, bahan portofolio, atau dua-duanya. Pilihan itu datang sebelum kode apa pun."],
galBtn:["Semua","HP","Desktop"],
footer:["NALARLAB · KWK-01","YANUAR RAMADHAN — PRODUCT OWNER &amp; MANUAL QA","LANDING PAGE + DEMO LIVE"]
};
var GROUPS={
cat:".rail .cat span",nav:"#railnav a",railFoot:".rail .foot",options:"#jump option",
heroTop:".hero-top > span",one:".hero .one",status:".status .row > span",ctas:".ctas .btn",
demoNote:".demo-note",heroCap:".hero-shot figcaption span",stats:".stats span",
secH2:".sec-head h2",secTag:".sec-head .tag",sectionP:"section > p",
gridCode:".grid .code",gridH3:".grid h3",gridP:".grid article > p",gridLi:".grid li",
th:"table th",td:"table td",sub:"h3.sub",process:".process li",
callout:".callout .k, .callout p",plain:".plain li",galBtn:".gal-tools button",footer:"footer span"
};
var ORIG={}, SVGS={};
Object.keys(GROUPS).forEach(function(k){
  ORIG[k]=[]; SVGS[k]=[];
  document.querySelectorAll(GROUPS[k]).forEach(function(el){
    ORIG[k].push(el.innerHTML);
    var sv=el.querySelector("svg"); SVGS[k].push(sv?sv.outerHTML:"");
  });
});
var DATAK={Why:"Kenapa",Prevents:"Yang dicegah",Input:"Input",Result:"Hasil","Found by":"Ketahuan dari",Fix:"Perbaikannya"};
var ARIA={
 en:{nav:"Sections",jump:"Jump to section",status:"Project status",gal:"Filter screenshots",lb:"Screenshot viewer",close:"Close",home:"Back to nalarlab homepage",homeHint:"Homepage",footerHome:"← Back to nalarlab homepage",heroAlt:"The register on a phone: a grid of staple and snack products with prices and stock counts",
     title:"Kasir Warung Kelontong — nalarlab",
     meta:"A point-of-sale app for Indonesian neighbourhood shops: customer credit off unless the owner turns it on, stock bought by the carton and sold by the sachet, profit kept separate from cash in the drawer."},
 id:{nav:"Bagian",jump:"Lompat ke bagian",status:"Status proyek",gal:"Saring screenshot",lb:"Penampil screenshot",close:"Tutup",home:"Kembali ke beranda nalarlab",homeHint:"Beranda",footerHome:"← Kembali ke beranda nalarlab",heroAlt:"Kasir di HP: kisi sembako dan jajanan dengan harga dan jumlah stok",
     title:"Kasir Warung Kelontong — nalarlab",
     meta:"Aplikasi kasir buat warung kelontong: hutang mati kecuali pemilik menghidupkannya, stok dibeli per dus dan dijual per sachet, laba dipisah dari uang kas di laci."}
};
function applyLang(l,push){
  var keep=jump.value;
  LANG=(l==="en")?"en":"id";
  document.documentElement.lang=LANG;
  Object.keys(GROUPS).forEach(function(k){
    var els=document.querySelectorAll(GROUPS[k]);
    els.forEach(function(el,i){
      if(LANG==="id"&&ID[k]&&ID[k][i]!=null){
        el.innerHTML=(SVGS[k][i]&&ID[k][i].indexOf("<svg")<0?SVGS[k][i]:"")+ID[k][i];
      }else el.innerHTML=ORIG[k][i];
    });
  });
  document.querySelectorAll("td[data-k]").forEach(function(td){
    if(!td.dataset.kEn)td.dataset.kEn=td.getAttribute("data-k");
    td.setAttribute("data-k",LANG==="id"?(DATAK[td.dataset.kEn]||td.dataset.kEn):td.dataset.kEn);
  });
  var a=ARIA[LANG];
  document.title=a.title;
  var md=document.querySelector('meta[name="description"]'); if(md)md.setAttribute("content",a.meta);
  document.getElementById("railnav").setAttribute("aria-label",a.nav);
  jump.setAttribute("aria-label",a.jump);
  document.querySelector(".status").setAttribute("aria-label",a.status);
  document.querySelector(".gal-tools").setAttribute("aria-label",a.gal);
  lb.setAttribute("aria-label",a.lb);
  document.getElementById("lb-close").setAttribute("aria-label",a.close);
  document.querySelector(".hero-shot img").alt=a.heroAlt;
  document.querySelectorAll("a.home-brand").forEach(function(el){el.setAttribute("aria-label",a.home);});
  document.querySelectorAll("[data-home-hint]").forEach(function(el){el.textContent=a.homeHint;});
  document.getElementById("footer-home").textContent=a.footerHome;
  document.getElementById("cta-product").href="https://kasir.nalarlab.loc.cc/?lang="+LANG;
  document.querySelectorAll(".langsw button").forEach(function(b){
    b.setAttribute("aria-pressed",b.dataset.lang===LANG?"true":"false");
  });
  render(curFilter);
  /* Keep the index naming the section you are in, in the new language. */
  setActive(keep);
  saveLang(LANG);
  if(push){try{
    var u=new URL(location.href); u.searchParams.set("lang",LANG);
    history.replaceState(null,"",u.pathname+u.search+u.hash);
  }catch(e){}}
}
document.querySelectorAll(".langsw button").forEach(function(b){
  b.addEventListener("click",function(){applyLang(b.dataset.lang,true);});
});
applyLang(LANG,false);
