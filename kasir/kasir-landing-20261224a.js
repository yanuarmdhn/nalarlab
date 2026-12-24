var I18N = {
id: {
  _title:"Kasir Warung Kelontong: aplikasi kasir untuk warung",
  _desc:"Demo kasir untuk warung kelontong: stok jelas, laba kelihatan, kas rapi.",
  ariaNav:"Utama", ariaLang:"Pilih bahasa", ariaProof:"Isi demonya", ariaHome:"Kembali ke homepage nalarlab", footerHome:"Kembali ke nalarlab",
  ariaLedger:"Diagram tutup kas: hitungan awal ditambah penjualan tunai menghasilkan uang yang seharusnya ada di laci, lalu hasil hitungan saat tutup dibandingkan dengannya dan selisihnya ditampilkan",
  navProblems:"Masalah", navFeatures:"Fitur", navHow:"Di meja kasir", navFaq:"FAQ",
  tryDemo:"Coba demo", readCase:"Baca cerita pembuatannya",
  heroEyebrow:"Aplikasi kasir untuk warung kelontong",
  heroTitle:'Stok jelas. Laba kelihatan. <span class="hl">Kas rapi.</span>',
  heroLead:"Kasir Warung Kelontong mencatat penjualan, stok, laba, dan uang di laci kas dalam satu tempat. Pemilik jadi tahu persis bagaimana kondisi warungnya, tanpa menebak-nebak dari buku catatan.",
  heroStatus:"<strong>Status saat ini:</strong> ini demo untuk dicoba. Belum dijual untuk menjalankan warung sungguhan.",
  heroNote:"Demo berjalan langsung di browser, memakai produk contoh.",
  proof1:"produk contoh di rak, dari beras sampai LPG",
  proof2:"test case terdokumentasi, dicek dengan angka pasti",
  proof3b:"Mati", proof3:"hutang pembeli dari awal. Hanya pemilik yang bisa menyalakannya",
  heroCaption:"Layar kasirnya: pilih produk, periksa keranjang, lalu terima pembayaran.",
  altHero:"Layar kasir Kasir Warung Kelontong di desktop: daftar produk warung dengan harga dan jumlah stok, dan keranjang senilai Rp 36.500",
  probEyebrow:"Di warung", probH2:"Warung kecil, catatan gampang tercecer",
  prob1h:"Stok cuma tebakan", prob1p:"Barang habis tanpa ada yang sadar, lalu pembeli berikutnya pulang dengan tangan kosong.",
  prob2h:"Laba tidak pernah jelas", prob2p:"Uang masuk tiap hari, tapi laba bersihnya berapa, tidak ada yang tahu pasti.",
  prob3h:"Hutang menumpuk", prob3p:'Hutang pembeli, yang “bayar nanti”, terus bertambah di buku catatan sampai total aslinya tidak jelas lagi.',
  featEyebrow:"Fiturnya", featH2:"Untuk meja kasir warung",
  f1tag:"Kasir &amp; barcode", f1h:"Pindai, periksa keranjang, terima pembayaran",
  f1p1:"Produk bisa ditambah lewat barcode atau diketuk dari daftar. Keranjang diperiksa dulu sebelum pembayaran, jadi kesalahan ketahuan selagi masih gampang diperbaiki.",
  f1p2:"Tunai, QRIS, e-wallet, dan transfer bank bisa dipilih saat pembayaran. Pembayaran QRIS, e-wallet, dan transfer <strong>hanya dicatat, tidak diproses</strong>. Aplikasi mencatat cara pembeli membayar, uangnya sendiri tidak lewat aplikasi ini.",
  f1cap:"Kasir yang sama, di HP.", altF1:"Kasir di HP, dengan daftar produk, harga, dan jumlah stok",
  f2tag:"Stok &amp; belanja", f2h:"Tahu apa yang mulai habis",
  f2p1:"Jumlah stok berubah sendiri setiap ada barang terjual. Tiap produk punya batas stok minimum sendiri, bawaannya 10. Begitu stok menyentuh batas itu, produknya masuk daftar belanja, jadi belanja stok berangkat dari data, bukan dari ingatan.",
  f2p2:"Nilai stok di rak juga kelihatan, per kategori.",
  f2cap:"Nilai stok per kategori, dan apa yang perlu dibeli berikutnya.",
  altF2:"Layar stok dan belanja yang menunjukkan nilai stok di rak, per kategori",
  f3tag:"Laporan laba", f3h:"Lihat berapa yang dihasilkan warung",
  f3p1:"Laporan harian, mingguan, dan bulanan memisahkan omzet dari laba. Pemilik bisa membedakan hari yang ramai dari hari yang benar-benar menguntungkan.",
  f3p2:"Harga modal, pengeluaran, dan stok yang hilang masuk ke laporan yang sama. Angka labanya tidak dibuat kelihatan bagus dengan menyembunyikan biaya.",
  f3cap:"Omzet bukan laba. Laporan ini memisahkan keduanya.",
  altF3:"Layar laporan bulanan yang memisahkan omzet, harga modal, laba kotor, dan pengeluaran",
  ledgerHead:"Tutup kas", ledgerEach:"Tiap hari",
  l1b:"Hitungan awal", l1s:"dihitung saat buka",
  l2b:"+ Penjualan tunai", l2s:"dari kasir",
  l3b:"= Seharusnya di laci", l3s:"hasil hitungan",
  l4b:"Dihitung saat tutup", l4s:"dihitung lagi",
  l5b:"Selisih, kalau ada", l5s:"ditampilkan, tidak disembunyikan",
  f4tag:"Laci kas", f4h:"Buka dan tutup kas dengan rapi",
  f4p:"Setiap hari dimulai dan diakhiri dengan menghitung uang kas. Kalau isi laci dan catatan tidak cocok, selisihnya langsung kelihatan, selagi kejadiannya masih gampang diingat.",
  f5tag:"Hutang pembeli", f5h:"Hutang mulai dalam keadaan mati",
  f5p:"Hutang tidak sehat untuk warung kecil, jadi fiturnya mulai dalam keadaan mati. Setiap penjualan dibayar lunas, sampai pemilik memutuskan lain.",
  f5rule:"<strong>Kalau pemilik menyalakannya:</strong> hanya pemilik yang bisa, batasnya <strong>Rp 50.000</strong>, dan hutang baru tidak bisa dibuka selama hutang lama belum lunas. Pengingatnya dikirim manual, tidak pernah otomatis.",
  f5cap:"Di sini hutang sedang dinyalakan pemilik. Bawaannya mati.",
  altF5:"Layar hutang pembeli, dalam keadaan menyala, dengan batas Rp 50.000 dan sisa hutang",
  exampleTag:"Contoh",
  ariaPaket:"Contoh panel Paket Cepat: total belanja Rp 36.500, tombol uang pas dan pecahan Rp 5.000 sampai Rp 100.000, pembulatan tunai dalam keadaan mati, dan tombol kirim struk via WhatsApp yang ditekan manual",
  paketHead:"Paket Cepat", payTotalLabel:"Total belanja", payCashLabel:"Uang dari pembeli",
  cashExact:"Uang pas", cash5:"Rp 5.000", cash10:"Rp 10.000", cash20:"Rp 20.000", cash50:"Rp 50.000", cash100:"Rp 100.000",
  roundLabel:"Pembulatan tunai Rp 100 / Rp 500", roundState:"Mati, kecuali pemilik menyalakannya",
  waLabel:"Kirim struk via WhatsApp", waSub:"Ditekan manual oleh pemilik",
  paketTag:"Paket Cepat", paketH:"Bayar tunai, tanpa hitung lama",
  paketP1:"Tombol uang cepat berisi pecahan yang biasa diserahkan pembeli, dari Rp 5.000 sampai Rp 100.000, plus tombol uang pas. Ketuk nominalnya, kembaliannya langsung terhitung.",
  paketP2:"Pembulatan tunai ke Rp 100 atau Rp 500 bisa dinyalakan pemilik kalau warungnya memang begitu. Bawaannya mati, jadi total belanja tidak berubah sendiri.",
  paketP3:"Struk WhatsApp juga manual. Aplikasi menyiapkan isi struknya, pemilik yang menekan kirim. Tidak ada struk yang terkirim sendiri.",
  ariaCurah:"Contoh daftar produk: beras curah 1,5 kg dan 2,5 kg ditimbang, sedangkan minyak, gula, dan tepung kemasan adalah produk sendiri. Hanya beras yang curah",
  curahTag:"Beras curah", curahH:"Beras ditimbang, yang lain tetap kemasan",
  curahP1:"Beras satu-satunya yang dijual curah. Pembeli bisa minta 1,5 kg atau 2,5 kg, harganya dihitung dari harga per kilo, dan stok berkurang sesuai timbangan.",
  curahP2:"Minyak, gula, dan tepung tetap dijual per kemasan. Tiap ukuran kemasan jadi produk sendiri, jadi stok dan harganya jelas per kemasan, tidak tercampur dengan timbangan.",
  curahHead:"Curah &amp; kemasan",
  c1b:"Beras curah 1,5 kg", c2b:"Beras curah 2,5 kg", cWeighed:"ditimbang",
  c3b:"Minyak kemasan 1 L", c4b:"Gula kemasan 1 kg", c5b:"Tepung kemasan 1 kg", cOwn:"produk sendiri",
  cTotal:"Hanya beras yang curah", cTotalSub:"yang lain per kemasan",
  q7:"Beras bisa dibeli curah? Minyak dan gula bagaimana?",
  a7:"Beras bisa, ditimbang per kilo, misalnya 1,5 kg atau 2,5 kg. Minyak, gula, dan tepung tidak curah. Ketiganya dijual per kemasan, dan tiap ukuran kemasan tercatat sebagai produk sendiri.",
  q8:"Pembulatan tunai dan struk WhatsApp bekerja bagaimana?",
  a8:"Pembulatan ke Rp 100 atau Rp 500 bawaannya mati dan hanya pemilik yang bisa menyalakannya. Struk WhatsApp disiapkan aplikasi, lalu pemilik menekan kirim sendiri. Tidak ada yang terkirim otomatis.",
  s1h:"Label harga", s1p:"Cetak label rak dari daftar produk yang sama dengan yang dipakai kasir, jadi harga di rak dan di layar selalu sama. Jumlah label tiap produk bisa diatur, jadi produk yang dipajang lebih banyak dicetak lebih banyak.",
  s2h:"PIN pemilik", s2p:"PIN membuat area khusus pemilik, yaitu laporan, pengaturan, dan hutang, tetap tertutup dari layar kasir sehari-hari.",
  s3h:"Ekspor &amp; backup", s3p:"Data penjualan dan stok bisa diekspor dan di-backup, jadi catatan warung tidak pernah terkunci di satu layar.",
  howEyebrow:"Di meja kasir", howH2:"Dari barang masuk sampai kas ditutup",
  step1n:"Pertama", step1h:"Masukkan barangnya", step1p:"Pindai barcode atau ketuk produknya. Periksa keranjang sebelum pembayaran.",
  step2n:"Kedua", step2h:"Terima pembayaran", step2p:"Tombol uang cepat menghitung kembaliannya. QRIS, e-wallet, dan transfer dicatat sebagai cara pembayaran.",
  step3n:"Terakhir", step3h:"Baca hasil harinya", step3p:"Stok, laba, dan kas berubah bersamaan. Tutup kas, lalu lihat ringkasan hari itu dalam satu laporan.",
  galEyebrow:"Layar aplikasi", galH2:"Layar-layarnya",
  g1:"Kasir di HP", g2:"Keranjang, diperiksa sebelum pembayaran", g3:"Laporan laba", g4:"Laporan tetap di balik PIN",
  altG1:"Layar kasir di HP", altG2:"Pemeriksaan keranjang sebelum pembayaran, senilai Rp 36.500",
  altG3:"Laporan laba di HP", altG4:"Layar laporan terkunci yang meminta PIN pemilik",
  faqEyebrow:"FAQ", faqH2:"Yang sering ditanyakan",
  q1:"Bisa dipakai menjalankan warung sungguhan sekarang?",
  a1:"Belum. Ini demo untuk dicoba, bukan produk yang dijual untuk menjalankan warung sungguhan. Demonya menunjukkan cara kasir ini bekerja, dengan produk dan penjualan contoh.",
  q2:"Perlu internet?",
  a2:"Demo ini berjalan di browser. Versi untuk dipakai warung tiap hari harus tetap bisa jualan saat koneksi putus. Itu salah satu hal yang masih harus dibuktikan sebelum rilis sungguhan.",
  q3:"Pembayaran QRIS, e-wallet, atau transfer diproses di sini?",
  a3:"Tidak. Pembayaran itu dicatat, bukan diproses. Pembeli membayar lewat aplikasi atau banknya sendiri, Kasir hanya mencatat caranya supaya catatan hari itu cocok.",
  q4:"Hutang pembeli bekerja bagaimana?",
  a4:"Bawaannya mati. Hanya pemilik yang bisa menyalakannya, batasnya Rp 50.000, dan hutang baru tidak bisa dibuka selama masih ada yang belum lunas. Pengingat dikirim manual oleh pemilik, tidak pernah otomatis.",
  q5:"Data ini milik siapa?",
  a5:"Milik warung. Produk, penjualan, dan stok bisa diekspor dan di-backup, jadi catatannya bisa dibawa keluar aplikasi kapan pun pemilik mau.",
  q6:"Berapa harganya?",
  a6:"Belum ada yang dijual, jadi belum ada harga yang bisa disebutkan. Kalau nanti berbayar, harganya akan ditulis jelas di sini sebelum siapa pun membayar.",
  finalEyebrow:"Coba demonya", finalH2:"Buka kasirnya, coba jual beberapa barang",
  finalBody:"Demonya memakai produk contoh, jadi aman dicoba sepuasnya. Buka demonya, jual beberapa barang, tutup kas, lalu baca laporannya. Kalau lebih ingin melihat bagaimana aplikasi ini dirancang dan diuji, cerita pembuatannya menceritakan sisi itu.",
  footer:"Kasir Warung Kelontong, proyek nalarlab, Desember 2026. Belum ada yang dijual."
},
en: {
  _title:"Kasir Warung Kelontong: point of sale for Indonesian grocery stalls",
  _desc:"A point-of-sale demo for Indonesian grocery stalls: clear stock, visible profit, tidy cash.",
  ariaNav:"Main", ariaLang:"Choose language", ariaProof:"What is in the demo", ariaHome:"Back to the nalarlab homepage", footerHome:"Back to nalarlab",
  ariaLedger:"Diagram of a till closing: opening count plus cash sales gives the expected cash; the counted cash is compared with it, and any gap is shown",
  navProblems:"Problems", navFeatures:"Features", navHow:"At the counter", navFaq:"FAQ",
  tryDemo:"Try the demo", readCase:"Read how it was built",
  heroEyebrow:"Point of sale for Indonesian grocery stalls",
  heroTitle:'Clear stock. Visible profit. <span class="hl">Tidy cash.</span>',
  heroLead:"Kasir Warung Kelontong is a till for a <em>warung kelontong</em>, a small Indonesian grocery stall. It keeps sales, stock, profit, and the cash drawer in one place, so the owner can see how the shop is really doing.",
  heroStatus:"<strong>Where it stands:</strong> a demo to try. It is not sold for running a real shop yet.",
  heroNote:"The demo runs in your browser, with sample products.",
  proof1:"sample products on the shelves, from rice to LPG",
  proof2:"documented test cases, checked with exact numbers",
  proof3b:"Off", proof3:"customer credit by default. Only the owner can switch it on",
  heroCaption:"The till screen: pick products, check the cart, then take payment. The app itself is in Indonesian, the language of the counter.",
  altHero:"Kasir Warung Kelontong desktop till screen: a grid of grocery products with prices and stock counts, and a cart totalling Rp 36,500",
  probEyebrow:"At the stall", probH2:"Small shop, easy to lose track",
  prob1h:"Stock is a guess", prob1p:"Something runs out, nobody noticed, and the next customer leaves empty-handed.",
  prob2h:"Profit stays unclear", prob2p:"Money comes in every day, but what the shop actually earned is hard to say.",
  prob3h:"Credit piles up", prob3p:"<em>Hutang</em>, customer credit or “pay later”, grows in a notebook until nobody knows the real total.",
  featEyebrow:"What it does", featH2:"Made for the shop counter",
  f1tag:"Till &amp; barcode", f1h:"Scan, check the cart, take payment",
  f1p1:"Products can be added by barcode or tapped from the grid. The cart is reviewed before payment, so mistakes are caught while they are still easy to fix.",
  f1p2:"Cash, QRIS, e-wallet, and bank transfer can be chosen at checkout. QRIS, e-wallet, and transfer payments are <strong>recorded, not processed</strong>. The app notes how the customer paid; it does not move the money.",
  f1cap:"The same till, on a phone.", altF1:"The till on a phone, with product tiles, prices, and stock counts",
  f2tag:"Stock &amp; shopping", f2h:"Know what is running low",
  f2p1:"Stock counts update as items sell. Each product has its own minimum stock level, 10 by default. Once stock reaches that level, the product lands on the shopping list, so restocking starts from facts instead of memory.",
  f2p2:"The stock on the shelves has a value too, shown category by category.",
  f2cap:"Stock value by category, and what to buy next.",
  altF2:"Stock and shopping screen showing the value of stock on the shelves, by category",
  f3tag:"Profit reports", f3h:"See what the shop earned",
  f3p1:"Daily, weekly, and monthly reports separate sales from profit. The owner can tell a busy day from a profitable one.",
  f3p2:"Costs, expenses, and stock losses sit in the same report, so the profit figure is not flattered by leaving them out.",
  f3cap:"Sales are not profit. The report keeps them apart.",
  altF3:"Monthly report screen separating sales, cost of goods, gross profit, and expenses",
  ledgerHead:"Closing the till", ledgerEach:"Each day",
  l1b:"Opening count", l1s:"counted in",
  l2b:"+ Cash sales", l2s:"from the till",
  l3b:"= Expected in the drawer", l3s:"worked out",
  l4b:"Counted at close", l4s:"counted again",
  l5b:"Any gap", l5s:"shown, not hidden",
  f4tag:"Cash drawer", f4h:"Open and close the till cleanly",
  f4p:"Each day starts and ends with a cash count. If the drawer and the records disagree, the gap is visible straight away, while the day is still fresh enough to explain it.",
  f5tag:"Customer credit", f5h:"Hutang is off by default",
  f5p:"Credit is unhealthy for a small shop, so <em>hutang</em> starts switched off. Every sale is paid in full until the owner decides otherwise.",
  f5rule:"<strong>If the owner switches it on:</strong> only the owner can, the limit is <strong>Rp 50,000</strong>, and no new credit opens while an old balance is still unpaid. Reminders are sent manually, never automatically.",
  f5cap:"Shown switched on by the owner. Off by default.",
  altF5:"Customer credit screen, shown switched on, with the Rp 50,000 limit and the outstanding balance",
  exampleTag:"Example",
  ariaPaket:"Example Paket Cepat panel: a Rp 36,500 total, exact-amount and Rp 5,000 to Rp 100,000 quick cash buttons, cash rounding switched off, and a WhatsApp receipt button pressed manually",
  paketHead:"Paket Cepat", payTotalLabel:"Total", payCashLabel:"Cash from the customer",
  cashExact:"Exact", cash5:"Rp 5,000", cash10:"Rp 10,000", cash20:"Rp 20,000", cash50:"Rp 50,000", cash100:"Rp 100,000",
  roundLabel:"Cash rounding to Rp 100 / Rp 500", roundState:"Off, unless the owner switches it on",
  waLabel:"Send receipt via WhatsApp", waSub:"Pressed manually by the owner",
  paketTag:"Paket Cepat (quick checkout)", paketH:"Cash payment, without the slow counting",
  paketP1:"Quick cash buttons carry the notes customers usually hand over, from Rp 5,000 to Rp 100,000, plus an exact-amount button. Tap the note, and the change is worked out straight away.",
  paketP2:"Cash rounding to Rp 100 or Rp 500 can be switched on by the owner if that is how the shop trades. It is off by default, so totals never change on their own.",
  paketP3:"The WhatsApp receipt is manual too. The app prepares the receipt, the owner presses send. Nothing is ever sent by itself.",
  ariaCurah:"Example product list: loose rice at 1.5 kg and 2.5 kg is weighed, while packaged oil, sugar, and flour are their own products. Only rice is sold loose",
  curahTag:"Loose rice (beras curah)", curahH:"Rice is weighed, the rest stays packaged",
  curahP1:"Rice is the only thing sold loose, <em>curah</em>. A customer can ask for 1.5 kg or 2.5 kg; the price comes from the per-kilo rate, and stock falls by the amount weighed.",
  curahP2:"Oil, sugar, and flour stay packaged. Each pack size is its own product, so its stock and price stay clear per pack, never mixed up with the scales.",
  curahHead:"Loose &amp; packaged",
  c1b:"Loose rice 1.5 kg", c2b:"Loose rice 2.5 kg", cWeighed:"weighed",
  c3b:"Packaged oil 1 L", c4b:"Packaged sugar 1 kg", c5b:"Packaged flour 1 kg", cOwn:"its own product",
  cTotal:"Only rice is sold loose", cTotalSub:"the rest is per pack",
  q7:"Can rice be bought loose? What about oil and sugar?",
  a7:"Rice can, weighed by the kilo, 1.5 kg or 2.5 kg for example. Oil, sugar, and flour are not sold loose. They are sold per pack, and each pack size is recorded as its own product.",
  q8:"How do cash rounding and the WhatsApp receipt work?",
  a8:"Rounding to Rp 100 or Rp 500 is off by default, and only the owner can switch it on. The WhatsApp receipt is prepared by the app, then the owner presses send. Nothing goes out automatically.",
  s1h:"Price labels", s1p:"Print shelf labels from the same product list the till uses, so shelf and screen agree. How many labels each product gets can be set per item, so products displayed in greater numbers get more labels.",
  s2h:"Owner PIN", s2p:"A PIN keeps owner-only areas (reports, settings, credit) away from the everyday till screen.",
  s3h:"Export &amp; backup", s3p:"Sales and stock data can be exported and backed up, so the shop’s records are never trapped in one screen.",
  howEyebrow:"At the counter", howH2:"From items in to till closed",
  step1n:"First", step1h:"Add the items", step1p:"Scan the barcode or tap the product. Check the cart before payment.",
  step2n:"Then", step2h:"Take payment", step2p:"Quick cash buttons work out the change. QRIS, e-wallet, and transfer are recorded as the payment method.",
  step3n:"At close", step3h:"Read the day", step3p:"Stock, profit, and cash update together. Close the till and see the day in one report.",
  galEyebrow:"App screens", galH2:"Screens from the app",
  g1:"The till on a phone", g2:"The cart, checked before payment", g3:"Profit report", g4:"Reports stay behind the PIN",
  altG1:"Mobile till screen", altG2:"Cart review before payment, totalling Rp 36,500",
  altG3:"Profit report on a phone", altG4:"Locked report screen asking for the owner PIN",
  faqEyebrow:"FAQ", faqH2:"What people ask",
  q1:"Can I run my real shop on this today?",
  a1:"Not yet. This is a demo to try, not a product sold for running a real shop. It shows how the till would work, with sample products and sales.",
  q2:"Does it need the internet?",
  a2:"The demo runs in the browser. A version for daily shop use would need to keep selling when the connection drops. That is part of what a real release still has to prove.",
  q3:"Does it process QRIS, e-wallet, or transfer payments?",
  a3:"No. Those payments are recorded, not processed. The customer pays through their own app or bank; Kasir only notes the method so the day’s records match.",
  q4:"How does hutang (customer credit) work?",
  a4:"It is off by default. Only the owner can switch it on, the limit is Rp 50,000, and no new credit opens while a balance is unpaid. Reminders are sent manually by the owner, never automatically.",
  q5:"Whose data is it?",
  a5:"The shop’s. Products, sales, and stock can be exported and backed up, so the records can leave the app whenever the owner wants.",
  q6:"What does it cost?",
  a6:"Nothing is for sale yet, so there is no price to quote. Any future price would be stated here plainly before anyone pays.",
  finalEyebrow:"Try the demo", finalH2:"Open the till, sell a few items",
  finalBody:"The demo uses sample products, so nothing real is at risk. Open it, sell a few items, close the till, and read the report. If you would rather see how it was designed and tested, the case study tells that side of the story.",
  footer:"Kasir Warung Kelontong, a nalarlab project, December 2026. Nothing here is for sale yet."
}
};

function applyLang(lang, save){
  if(lang !== "en" && lang !== "id") lang = "id";
  var t = I18N[lang];
  document.documentElement.lang = lang;
  document.title = t._title;
  var meta = document.querySelector('meta[name="description"]');
  if(meta) meta.setAttribute("content", t._desc);
  document.querySelectorAll("[data-t]").forEach(function(el){
    var v = t[el.getAttribute("data-t")]; if(v != null) el.innerHTML = v;
  });
  document.querySelectorAll("[data-t-alt]").forEach(function(el){
    var v = t[el.getAttribute("data-t-alt")]; if(v != null) el.setAttribute("alt", v);
  });
  document.querySelectorAll("[data-t-aria]").forEach(function(el){
    var v = t[el.getAttribute("data-t-aria")]; if(v != null) el.setAttribute("aria-label", v);
  });
  document.querySelectorAll(".lang button").forEach(function(b){
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
  });
  document.querySelectorAll(".case-link").forEach(function(a){
    a.href = "https://nalarlab.loc.cc/kasir-warung-kelontong-case?lang=" + lang;
  });
  if(save){
    /* Cookie on the parent domain so the choice carries between
       kasir.nalarlab.loc.cc and nalarlab.loc.cc; localStorage is the
       fallback for previews on other hosts. */
    try{
      document.cookie = "nalarlab-lang=" + lang + "; domain=.nalarlab.loc.cc; path=/; max-age=31536000; SameSite=Lax" +
        (window.location.protocol === "https:" ? "; Secure" : "");
    }catch(e){}
    try{ localStorage.setItem("nalarlab-lang", lang); }catch(e){}
    try{
      var u = new URL(window.location.href);
      u.searchParams.set("lang", lang);
      window.history.replaceState(null, "", u.toString());
    }catch(e){}
  }
}

(function(){
  /* Priority: ?lang= param, then parent-domain cookie, then
     localStorage, then Indonesian. */
  var lang = null;
  try{ lang = new URLSearchParams(window.location.search).get("lang"); }catch(e){}
  if(lang !== "id" && lang !== "en"){
    var m = document.cookie.match(/(?:^|;\s*)nalarlab-lang=(id|en)(?:;|$)/);
    lang = m ? m[1] : null;
  }
  if(lang !== "id" && lang !== "en"){
    try{ lang = localStorage.getItem("nalarlab-lang"); }catch(e){}
  }
  if(lang !== "id" && lang !== "en") lang = "id";
  applyLang(lang, false);
  document.querySelectorAll(".lang button").forEach(function(b){
    b.addEventListener("click", function(){ applyLang(b.getAttribute("data-lang"), true); });
  });
})();
