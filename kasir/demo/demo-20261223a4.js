var TR_RE=[
[/^(\d+) macam barang · sudah dipotong diskon (\d+)%$/,"$1 kinds of goods · $2% discount already taken off"],
[/^(\d+) macam barang$/,function(m,n){ return n+(n==="1"?" kind of goods":" kinds of goods"); }],
[/^Masukkan ke keranjang · /,"Add to cart · "],
[/^Timbang (.+)$/,"Weigh $1"],
[/^Tambah (.+) ke keranjang$/,"Add $1 to cart"],
[/^Kurangi hitungan (.+) setengah kg$/,"Lower the count for $1 by half a kg"],
[/^Tambah hitungan (.+) setengah kg$/,"Raise the count for $1 by half a kg"],
[/^Kurangi (.+) setengah kg$/,"Take off $1, half a kg"],
[/^Tambah (.+) setengah kg$/,"Add $1, half a kg"],
[/^Kurangi hitungan ulang (.+)$/,"Lower the recount for $1"],
[/^Tambah hitungan ulang (.+)$/,"Raise the recount for $1"],
[/^Kurangi hitungan (.+)$/,"Lower the count for $1"],
[/^Tambah hitungan (.+)$/,"Raise the count for $1"],
[/^Kurangi label (.+)$/,"One fewer label for $1"],
[/^Tambah label (.+)$/,"One more label for $1"],
[/^Kurangi (.+)$/,"Take off $1"],
[/^Tambah (.+)$/,"Add $1"],
[/^Stok ([\d,]+) (\S+) · ketuk untuk menimbang$/,"Stock $1 $2 · loose, tap to weigh"],
[/^Stok habis · ketuk untuk menimbang$/,"Out of stock · loose, sold by weight"],
[/^Stok ([\d,]+) (\S+)$/,"Stock $1 $2"],
[/^Tinggal ([\d,]+) (\S+) · min\. ([\d,]+) · ketuk untuk menimbang$/,"Only $1 $2 left, min. $3, loose, tap to weigh"],
[/^Tinggal ([\d,]+) (\S+) · min\. ([\d,]+)$/,"Only $1 $2 left · min. $3"],
[/^ · semua stok sudah masuk keranjang$/," · all the stock is in the cart"],
[/^Tidak ada barang yang cocok dengan “(.*)”. Coba kata lain, atau kosongkan pencariannya\.$/,
 "Nothing matches “$1”. Try another word, or clear the search."],
[/^(Rp [\d.]+) per kg · stok ([\d,]+) kg\. Minyak, gula, dan tepung dijual per kemasan, jadi pilih ukurannya di daftar barang\.$/,
 "Loose, sold by weight at $1 per kg · $2 kg in stock. Cooking oil, sugar, and flour come in packs, so pick the size from the product list."],
[/^Stok (.+) tinggal ([\d,]+) kg, dan ([\d,]+) kg sudah ada di keranjang\. Kurangi beratnya\.$/,
 "Only $2 kg of $1 left in stock, and $3 kg is already in the cart. Bring the weight down."],
[/^Stok (.+) tinggal ([\d,]+) kg\. Kurangi beratnya\.$/,
 "Only $2 kg of $1 left in stock. Bring the weight down."],
[/^Harga (Rp [\d.]+) per kg\. Stok tersedia ([\d,]+) kg; ([\d,]+) kg sudah ada di keranjang, ini menambah\.$/,
 "Weighed out for each buyer at $1 per kg. $2 kg in stock; $3 kg is already in the cart, this adds to it."],
[/^Harga (Rp [\d.]+) per kg\. Stok tersedia ([\d,]+) kg\.$/,
 "Weighed out for each buyer at $1 per kg. $2 kg in stock."],
[/^Pembulatan tunai ke (Rp [\d.]+) terdekat$/,"Cash rounding to the nearest $1"],
[/^Pembulatan tunai tidak berlaku untuk (.+); yang dibayar persis (Rp [\d.]+)\.$/,
 "Cash rounding does not apply to $1; you pay exactly $2."],
[/^Pembayaran (.+) hanya dicatat di kasir\. Uangnya tetap diterima lewat aplikasi pembayaran warung, demo ini tidak memproses pembayaran apa pun\.$/,
 "$1 payments are only recorded at checkout. The money still comes through the shop's payment app; this demo does not process any payment."],
[/^(.+) masih punya hutang (Rp [\d.]+) yang belum lunas, jatuh tempo (.+)\. Satu pelanggan hanya boleh punya satu hutang berjalan\.$/,
 "$1 still has $2 of hutang unpaid, due $3. A customer can only have one running hutang."],
[/^Melebihi batas (Rp [\d.]+)\. Minta dibayar (Rp [\d.]+) lagi sekarang\.$/,
 "Over the $1 limit. Ask for $2 more now."],
[/^Batas sekali hutang (Rp [\d.]+)\. Sisanya dicatat di buku hutang\.$/,
 "One hutang can be at most $1. The rest goes in the hutang book."],
[/^(.+) ditimbang mulai 0,1 kg\. Tambah sedikit lagi, atau keluarkan dari keranjang\.$/,
 "$1 is loose and sold by weight, from 0,1 kg up. Add a little more, or take it out of the cart."],
[/^(.+) dijual per (\S+) utuh, tidak bisa pecahan\. Bulatkan jumlahnya di keranjang\.$/,
 function(m,nm,u){ return nm+" is sold in whole "+unitPlural(u,2)+", no fractions. Round the quantity in the cart."; }],
[/^Stok (.+) tinggal ([\d,]+) (\S+)\. Kurangi jumlahnya di keranjang\.$/,
 function(m,nm,q,u){ return "Only "+q+" "+unitPlural(u,parseFloat(q.replace(",",".")))+" of "+nm+" left in stock. Bring the quantity down in the cart."; }],
[/^Sekali hutang maksimal (Rp [\d.]+), sedangkan sisanya (Rp [\d.]+)\. Minta dibayar sekarang minimal (Rp [\d.]+) lagi supaya sisanya masuk batas\.$/,
 "One hutang can be at most $1, and this one leaves $2. Ask for at least $3 more now so the rest fits the limit."],
[/^(.+) masih punya hutang (Rp [\d.]+) yang belum lunas \(jatuh tempo (.+)\)\. Lunasi dulu yang lama, baru bisa hutang lagi\.$/,
 "$1 still has $2 of hutang unpaid (due $3). Settle the old one first, then they can take hutang again."],
[/^Uang yang diterima kurang dari yang dibayar sekarang \((Rp [\d.]+)\)\.$/,
 "The cash handed over is less than what is being paid now ($1)."],
[/^Uang yang diterima masih kurang\. Yang harus dibayar (Rp [\d.]+) \(total (Rp [\d.]+) dibulatkan tunai\)\.$/,
 "The cash handed over is still short. There is $1 to pay (the $2 total, rounded for cash)."],
[/^Uang yang diterima masih kurang\. Yang harus dibayar (Rp [\d.]+)\.$/,
 "The cash handed over is still short. There is $1 to pay."],
[/^Pembayaran melebihi sisa hutang \((Rp [\d.]+)\)\.$/,
 "That payment is more than the hutang left ($1)."],
[/^(.+) belum terhitung\. Selesaikan dulu hitungan raknya\.$/,
 "$1 has not been counted yet. Finish counting the shelf first."],
[/^(.+) dihitung per (\S+) utuh, tidak bisa pecahan\.$/,
 function(m,nm,u){ return nm+" is counted in whole "+unitPlural(u,2)+", no fractions."; }],
[/^Struk transaksi #(\d+)$/,"Receipt for sale #$1"],
[/^Sisa hutang (.+) $/,"Hutang left for $1 "],
[/^, jatuh tempo (.+)\. Stok barangnya sudah berkurang\.$/,
 ", due $1. The stock has already gone down."],
[/^(.+) · struk yang sama seperti saat transaksinya dibuat, dengan sisa hutang terbaru\.$/,
 "$1 · the same receipt as when the sale was made, with the latest hutang left."],
[/^(.+) · struk yang sama seperti saat transaksinya dibuat\.$/,
 "$1 · the same receipt as when the sale was made."],
[/^PDF struk (\d+) mm diunduh\. Buka file-nya, lalu pilih Cetak di HP atau aplikasi printer kamu\.$/,
 "The $1 mm receipt PDF has downloaded. Open the file, then choose Print on your phone or in your printer app."],
[/^Aturannya sederhana dan ditegakkan aplikasi: sekali hutang maksimal (Rp [\d.]+), dan satu pelanggan hanya boleh punya satu hutang yang belum lunas\. Yang paling dekat jatuh tempo tampil paling atas\.$/,
 "The rules are simple and the app enforces them: one hutang can be at most $1, and a customer can only have one unpaid hutang at a time. The one due soonest sits at the top."],
[/^(\d+) pelanggan belum lunas$/,function(m,n){ return n+(n==="1"?" customer":" customers")+" still unpaid"; }],
[/^(\d+) pelanggan$/,function(m,n){ return n+(n==="1"?" customer":" customers"); }],
[/^(Rp [\d.]+) lewat jatuh tempo$/,"$1 past its due date"],
[/^Telat (\d+) hari$/,function(m,n){ return n+(n==="1"?" day":" days")+" overdue"; }],
[/^Jatuh tempo (\d+) hari lagi$/,function(m,n){ return "Due in "+n+(n==="1"?" day":" days"); }],
[/^Jatuh tempo (.+)$/,"Due $1"],
[/^Belanja (.+) · total (Rp [\d.]+) · dibayar di awal (Rp [\d.]+) · (\d+) kali cicilan$/,
 "Bought $1 · total $2 · $3 paid up front · $4 instalments"],
[/^Belanja (.+) · total (Rp [\d.]+) · dibayar di awal (Rp [\d.]+)$/,
 "Bought $1 · total $2 · $3 paid up front"],
[/^Belanja (.+) · total (Rp [\d.]+) · (\d+) kali cicilan$/,
 "Bought $1 · total $2 · $3 instalments"],
[/^Belanja (.+) · total (Rp [\d.]+)$/,"Bought $1 · total $2"],
[/^Sudah dibayar (Rp [\d.]+) dari (Rp [\d.]+) \((\d+)%\)$/,"$1 paid of $2 ($3%)"],
[/^Cicilan (Rp [\d.]+) · (.+) · (.+)$/,"Instalment $1 · $2 · $3"],
[/^Belanja (.+) · (\d+) kali pembayaran, terakhir (.+)$/,
 "Bought $1 · $2 payments, last on $3"],
[/^Belanja (.+)$/,"Bought $1"],
[/^Hutang $/,"Hutang "],
[/^ · sisa $/," · left "],
[/^ · jatuh tempo (.+)$/," · due $1"],
[/^Lunasi semua · (Rp [\d.]+)$/,"Settle it all · $1"],
[/^(\d+) transaksi dalam dua minggu terakhir, ditambah yang baru kamu buat di demo ini\. Ketuk satu baris untuk melihat isinya dan mencetak ulang struknya\.$/,
 "$1 sales from the last two weeks, plus any you have just made in this demo. Tap a row to see what was in it and print the receipt again."],
[/^(\d+) transaksi · (Rp [\d.]+)$/,"$1 sales · $2"],
[/^(\d+) transaksi$/,"$1 sales"],
[/^(.+) · ([\d,]+) barang$/,"$1 · $2 items"],
[/ · dicatat$/," · recorded"],
[/^Diskon (\d+)%$/,"Discount $1%"],
[/^Cicilan (.+) · (.+)$/,"Instalment $1 · $2"],
[/^Omzet dihitung pada hari barangnya terjual, termasuk yang hutang\. Modal diambil dari harga beli barangnya, jadi labanya bukan tebakan\. Coba jual sesuatu di menu Kasir, lalu kembali ke sini\.$/,
 "Sales count on the day the goods were sold, hutang included. Cost comes from what the goods were bought for, so the profit is not a guess. Try selling something in Checkout, then come back here."],
[/^Omzet dihitung pada hari barangnya terjual\. Modal diambil dari harga beli barangnya, jadi labanya bukan tebakan\. Coba jual sesuatu di menu Kasir, lalu kembali ke sini\.$/,
 "Sales count on the day the goods were sold. Cost comes from what the goods were bought for, so the profit is not a guess. Try selling something in Checkout, then come back here."],
[/^Margin ([\d,]+)% dari omzet$/,"$1% margin on sales"],
[/^(\d+) opname pada periode ini, bersih (−?Rp [\d.]+)$/,
 "$1 stock counts in this period, net $2"],
[/^Setelah susut opname bersih (−?Rp [\d.]+), laba periode ini $/,
 "After net opname shrinkage of $1, profit for this period is "],
[/^\. Barang yang lebih saat opname nilainya (Rp [\d.]+) dan sudah mengurangi susut bersih itu\.$/,
 ". Goods found over at stock count were worth $1 and have already reduced that net shrinkage."],
[/^Selisih pembulatan tunai pada periode ini: $/,
 "Cash-rounding difference for this period: "],
[/^\. Omzet di atas tetap dihitung dari total belanja sebelum dibulatkan\.$/,
 ". Sales above are still counted from the cart total before rounding."],
[/^Batang merah muda itu hari ini\. Tertinggi (Rp [\d.]+) dalam sehari\.$/,
 "The pink bar is today. The best day brought in $1."],
[/^Terakhir disetujui (.+)\. Susutnya dihitung dari harga modal barang yang kurang di rak\.$/,
 "Last approved $1. Shrinkage is worked out from the cost price of whatever is missing from the shelf."],
[/^Belum ada opname yang disetujui\. Susutnya dihitung dari harga modal barang yang kurang di rak\.$/,
 "No stock count has been approved yet. Shrinkage is worked out from the cost price of whatever is missing from the shelf."],
[/^(\d+) barang$/,function(m,n){ return n+(n==="1"?" item":" items"); }],
[/ · jual /," · sells "],
[/ · modal /," · cost "],
[/^(\d+) cocok$/,function(m,n){ return n+(n==="1"?" match":" matches"); }],
[/^(\d+) kurang$/,"$1 short"],
[/^(\d+) lebih$/,"$1 over"],
[/^Lebih (Rp [\d.]+) · bersih (−?Rp [\d.]+)$/,"Over $1 · net $2"],
[/^(.+): catatan ([\d,]+) (\S+), fisik ([\d,]+) (\S+) \((short|over) ([\d,]+) (\S+), (Rp [\d.]+)\)$/,
 "$1: records $2 $3, shelf $4 $5 ($6 $7 $8, $9)"],
[/^(\d+) dari (\d+) barang terhitung$/,"$1 of $2 items counted"],
[/^(\d+) lagi$/,"$1 to go"],
[/ · timbang, boleh pecahan$/," · loose, sold by weight, fractions allowed"],
[/^Jumlah fisik (.+)$/,"Physical quantity of $1"],
[/^(\d+) dari (\d+) terhitung$/,"$1 of $2 counted"],
[/^Catatan ([\d,]+) (\S+) · fisik ([\d,]+|—) (\S+) · selisih ([\d,]+) (\S+) · (?:modal|cost) (Rp [\d.]+)\/(\S+)$/,
 "Records $1 $2 · shelf $3 $4 · difference $5 $6 · cost $7/$8"],
[/^Catatan ([\d,]+) (\S+) · fisik ([\d,]+|—) (\S+) · (?:modal|cost) (Rp [\d.]+)\/(\S+)$/,
 "Records $1 $2 · shelf $3 $4 · cost $5/$6"],
[/^Hitung ulang (.+)$/,"Recount $1"],
[/^Susut bersih (−?Rp [\d.]+)$/,"Net shrinkage $1"],
[/^(\d+) barang belum terhitung, persetujuan terkunci\.$/,
 "$1 items not counted yet, approval is locked."],
[/^Semua ×(\d+)$/,"All ×$1"],
[/^(\d+) label$/,function(m,n){ return n+(n==="1"?" label":" labels"); }],
[/^(\d+) halaman$/,function(m,n){ return n+(n==="1"?" page":" pages"); }],
[/^Jumlah label (.+)$/,"Number of labels for $1"],
[/^Pelanggan boleh berhutang, sekali maksimal (Rp [\d.]+) dan satu hutang berjalan per pelanggan\.$/,
 "Customers can take hutang, at most $1 at a time and one running hutang per customer."],
[/^Masih ada sisa hutang (Rp [\d.]+) dari (\d+) pelanggan\. Sisa itu tetap bisa dicicil atau dilunasi di menu Hutang; yang dimatikan hanya hutang baru\.$/,
 "There is still $1 of hutang left from $2 customers. It can still be paid off bit by bit or settled in the Hutang menu; only new hutang is switched off."],
[/^Total belanja tunai dibulatkan ke (Rp [\d.]+) terdekat, supaya kembalian tidak perlu uang receh\. Selisihnya tercatat di struk dan laporan\.$/,
 "Cash totals are rounded to the nearest $1, so change does not need small coins. The difference is written on the receipt and in Reports."],
[/^Hidup · (Rp [\d.]+)$/,"On · $1"],
[/^Stok sekarang ([\d,]+) (\S+) · $/,"Stock now $1 $2 · "],
[/^Stok sekarang ([\d,]+) (\S+)$/,"Stock now $1 $2"],
[/^Turunkan stok minimum (.+)$/,"Lower the minimum stock for $1"],
[/^Stok minimum (.+)$/,"Minimum stock for $1"],
[/^Naikkan stok minimum (.+)$/,"Raise the minimum stock for $1"],
[/^Semua transaksi, perubahan stok, dan riwayat opname yang kamu buat di browser ini dihapus, data awalnya dimuat ulang, hutang pelanggan dan pembulatan tunai kembali mati, dan stok minimum kembali 10 untuk semua barang\. Tidak ada data orang lain yang tersentuh\.$/,
 "Every sale, stock change, and stock-count history you made in this browser is deleted, the starting data is loaded again, customer hutang and cash rounding go back to off, and minimum stock returns to 10 for everything. Nobody else's data is touched."]
];
function trText(s){
  if (LANG!=="en" || s==null) return s;
  s=String(s);
  var m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  var core=m[2];
  if (Object.prototype.hasOwnProperty.call(TR,core))
    return m[1]+TR[core]+m[3];
  var out=s;
  for (var i=0;i<TR_RE.length;i++)
    out=out.replace(TR_RE[i][0],TR_RE[i][1]);
  /* Nama barang bisa berdiri sendiri di kartu, atau nempel di
     kalimat dan aria-label. Ganti yang terpanjang dulu supaya
     ukuran kemasan tidak tertukar. */
  for (var j=0;j<NAMA_EN_URUT.length;j++){
    var idNama=NAMA_EN_URUT[j];
    if (out.indexOf(idNama)>=0) out=out.split(idNama).join(NAMA_EN[idNama]);
  }
  return out;
}
/* Terjemahkan layar yang baru digambar: simpul teks dan atribut yang
   dibaca pengguna. Isi struk dilewati karena teksStruk sudah menulis
   dalam bahasa yang dipilih, nama barangnya termasuk. */
function terjemahkanLayar(akar){
  if (LANG!=="en" || !akar) return;
  var walker=document.createTreeWalker(akar,NodeFilter.SHOW_TEXT);
  var simpul=[];
  while (walker.nextNode()) simpul.push(walker.currentNode);
  simpul.forEach(function(n){
    var induk=n.parentElement;
    if (!induk) return;
    if (induk.closest(".receipt,.langseg,script,style")) return;
    var baru=trText(n.nodeValue);
    if (baru!==n.nodeValue) n.nodeValue=baru;
  });
  var berAtribut=akar.querySelectorAll("[placeholder],[aria-label],[title]");
  for (var i=0;i<berAtribut.length;i++){
    var el=berAtribut[i];
    ["placeholder","aria-label","title"].forEach(function(a){
      if (el.hasAttribute(a)){
        var lama=el.getAttribute(a), baru=trText(lama);
        if (baru!==lama) el.setAttribute(a,baru);
      }
    });
  }
}


/* ---------- tampilan ---------- */
var ui={tab:"kasir",cat:"Semua",q:"",cart:{},disc:"",modal:null,pay:null,cicil:null,openTx:null,periode:"7",salin:"",
  receipt:null,strukBaru:true,cetak:{buka:false,kertas:58,diunduh:false},
  curah:null,label:null,wa:{buka:false,nomor:""},produkTab:"opname",
  opname:{fase:"mulai",hitung:{},q:"",cat:"Semua",salin:"",hasil:null,buang:false}};
var I={
 cart:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.5a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21.5 7H6"/></svg>',
 book:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
 clock:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
 chart:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 search:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 info:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
 lock:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
 reset:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 2.6-6.3L3 8"/><path d="M3 3v5h5"/></svg>',
 store:'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12.5V20h14v-7.5"/><path d="M9.5 20v-5h5v5"/></svg>',
 printer:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
 download:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>',
 chev:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
 x:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 clip:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="m9 14 2 2 4-4"/></svg>',
 box:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
 back:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>'
};
function art(k){ return ART[k]||ART.paket||""; }
function isiKeranjang(){
  var baris=[];
  for (var pid in ui.cart){ var p=produk(+pid); if (p && ui.cart[pid]>0) baris.push({p:p,qty:ui.cart[pid]}); }
  baris.sort(function(a,b){ return a.p.id-b.p.id; });
  return baris;
}
function hitungKeranjang(){
  var baris=isiKeranjang(), sub=0, n=0;
  baris.forEach(function(b){ sub+=b.p.price*b.qty; n+=b.qty; });
  sub=Math.round(sub); n=bulatkan2(n);
  var pct=ui.disc===""?0:+ui.disc;
  var valid = pct>=0 && pct<=DISKON_MAX;
  var discAmt=valid?Math.round(sub*pct/100):0;
  /* jenis = jumlah macam barang. Jumlah satuan bisa pecahan karena
     beras ditimbang, jadi yang ditulis sebagai "barang" macamnya. */
  return {baris:baris,sub:sub,n:n,jenis:baris.length,pct:pct,valid:valid,discAmt:discAmt,total:sub-discAmt};
}
/* Mengubah jumlah barang yang sudah ada di keranjang tidak boleh
   menggambar ulang layar. Daftar keranjang (.cart-items) adalah
   kotak gulir sendiri di dalam lembar keranjang HP maupun di panel
   samping desktop; render() membuat simpulnya baru, gulirannya
   mulai dari nol lagi, dan barang paling bawah yang sedang diketuk
   +/- mental ke atas. Jadi selama barisnya tetap ada, yang berubah
   hanya teks di simpul yang sudah terpasang: jumlah, total baris,
   catatan stok penuh, subtotal, potongan, total, dan lencana jumlah
   di kartu barang. Simpul tombolnya tidak diganti, jadi fokus dan
   posisi gulir di mana pun tidak bergerak. Gambar ulang hanya untuk
   perubahan bentuk: barang baru masuk atau barang keluar dari
   keranjang, dan render() menyimpan guliran serta fokus untuk itu. */
function tambah(id,delta){
  var p=produk(id); if (!p) return;
  var sebelum=ui.cart[id]||0, q=bulatkan2(sebelum+delta);
  if (q>p.stock) q=p.stock;
  if (q<=0) delete ui.cart[id]; else ui.cart[id]=q;
  if (sebelum>0 && q>0 && perbaruiBarisKeranjang(p,q)) return;
  render();
}
function perbaruiBarisKeranjang(p,q){
  var baris=document.querySelectorAll('[data-ci="'+p.id+'"]');
  if (!baris.length) return false;
  var penuh=q>=p.stock;
  for (var i=0;i<baris.length;i++){
    setTeks(baris[i].querySelector("[data-ci-q]"), fmtQty(q)+(p.curah?" kg":""));
    setTeks(baris[i].querySelector("[data-ci-lt]"), rp(p.price*q));
    setTeks(baris[i].querySelector("[data-ci-un]"),
      rp(p.price)+" / "+unitLabel(p.unit)+(penuh?" · semua stok sudah masuk keranjang":""));
    var tambahBtn=baris[i].querySelector('[data-act="inc"]');
    if (tambahBtn){
      /* Tombol + yang baru mati tidak boleh menelan fokus: serahkan
         ke tombol − di baris yang sama, tanpa menggeser guliran. */
      var sedangFokus=document.activeElement===tambahBtn;
      tambahBtn.disabled=penuh;
      tambahBtn.style.opacity=penuh?".35":"";
      if (penuh && sedangFokus){
        var kurangBtn=baris[i].querySelector('[data-act="dec"]');
        if (kurangBtn){ try{ kurangBtn.focus({preventScroll:true}); }catch(e){ kurangBtn.focus(); } }
      }
    }
  }
  var k=hitungKeranjang();
  teksLive("jenis-keranjang", k.jenis+" macam barang");
  teksLive("subtotal-keranjang", rp(k.sub));
  teksLive("potongan", teksPotongan(k));
  perbaruiPesan("pesan-diskon", keadaanPesanDiskon(k));
  teksLive("total-keranjang", rp(k.total));
  untukSemua('[data-act="pay"]', function(b){ b.disabled=!k.valid; });
  untukSemua('[data-badge="'+p.id+'"]', function(el){ setTeks(el, fmtQty(q)); });
  return true;
}
/* Beras curah masuk keranjang lewat timbangan, bukan ketukan kartu.
   Jumlahnya menambah yang sudah ada, dibatasi stok. */
function masukCurah(id, kg){
  var p=produk(id); if (!p) return;
  var q=bulatkan2((ui.cart[id]||0)+kg);
  if (q>p.stock) q=p.stock;
  ui.cart[id]=q;
}

/* ---------- perbarui di tempat selagi mengetik ----------
   Mengetik tidak memanggil render(), tidak mengganti innerHTML
   simpul mana pun, tidak menulis localStorage, tidak memanggil
   focus() atau scrollIntoView(), dan tidak mengubah kelas atau
   gaya elemen besar. Yang boleh berubah per digit hanya textContent
   simpul kecil yang sudah ada sejak lembar dibuka (label dan nilai
   kotak kembalian/sisa, isi slot pesan, angka total), plus kelas
   kotak kecil itu sendiri kalau keadaannya memang berganti.
   Kotak dan slotnya selalu terpasang dengan tinggi tetap, jadi
   tinggi lembar tidak pernah berubah karena ketikan. Ini disengaja
   seketat itu karena di HP Android sungguhan versi sebelumnya,
   yang mengganti innerHTML kotak kembalian tiap digit di bawah
   overlay tembus pandang, masih terasa berkedip walau di desktop
   bersih. Keadaan tiap kotak dihitung fungsi yang sama untuk
   gambar pertama dan untuk ketikan, supaya tidak pernah berbeda. */
function untukSemua(pemilih, fn){
  var daftar=document.querySelectorAll(pemilih);
  for (var i=0;i<daftar.length;i++) fn(daftar[i]);
}
function setTeks(el, teks){ teks=trText(teks); if (el && el.textContent!==teks) el.textContent=teks; }
function teksLive(nama, teks){
  untukSemua('[data-live="'+nama+'"]', function(el){ setTeks(el, teks); });
}
/* Kotak status dua simpul teks. keadaan = [kelas, label, nilai]. */
function htmlKotak(nama, keadaan){
  return '<div class="'+keadaan[0]+'" data-live="'+nama+'"><span data-b="label">'+esc(keadaan[1])
    +'</span><b data-b="nilai">'+esc(keadaan[2])+'</b></div>';
}
function perbaruiKotak(nama, keadaan){
  untukSemua('[data-live="'+nama+'"]', function(el){
    if (el.className!==keadaan[0]) el.className=keadaan[0];
    setTeks(el.querySelector('[data-b="label"]'), keadaan[1]);
    setTeks(el.querySelector('[data-b="nilai"]'), keadaan[2]);
  });
}
/* Slot pesan bertinggi tetap. keadaan = [kelas, teks]. */
function htmlPesan(nama, keadaan){
  return '<div class="'+keadaan[0]+'" data-live="'+nama+'">'+esc(keadaan[1])+'</div>';
}
function perbaruiPesan(nama, keadaan){
  untukSemua('[data-live="'+nama+'"]', function(el){
    if (el.className!==keadaan[0]) el.className=keadaan[0];
    setTeks(el, keadaan[1]);
  });
}
/* Pesan salah dari tombol konfirmasi. Selagi mengetik pesannya
   disembunyikan dengan visibility, bukan dicopot, supaya tinggi
   lembar tidak menyusut mendadak di digit pertama. */
function htmlSalah(nama, pesan){
  return '<div class="err" role="alert" data-live="'+nama+'"'+(pesan?"":" hidden")+'>'+esc(pesan)+'</div>';
}
function sembunyikanSalah(nama){
  untukSemua('[data-live="'+nama+'"]', function(el){
    if (!el.hidden && !el.classList.contains("err-sembunyi")){
      el.classList.add("err-sembunyi"); el.setAttribute("aria-hidden","true");
    }
  });
}

function vKasir(){
  var cats=["Semua"]; DB.produk.forEach(function(p){ if (cats.indexOf(p.cat)<0) cats.push(p.cat); });
  var h='<div class="kasir"><section>';
  h+='<div class="searchrow"><div class="search">'+I.search+'<input id="q" type="search" placeholder="Cari barang, misalnya mie atau beras" value="'+esc(ui.q)+'" aria-label="Cari barang"></div></div>';
  h+='<div class="cats">'+cats.map(function(c){
    return '<button class="cat" data-act="cat" data-v="'+esc(c)+'" aria-pressed="'+(ui.cat===c)+'">'+esc(catLabel(c))+'</button>';
  }).join("")+'</div>';
  h+='<div data-live="daftar-barang">'+htmlDaftarBarang()+'</div>';
  h+='</section><aside class="cart" id="cart-desktop">'+vKeranjang()+'</aside></div>';
  var k=hitungKeranjang();
  if (k.n) h+='<button class="cartbar" data-act="open-cart"><span class="n">'+k.jenis+'</span><span><span class="t" data-live="total-keranjang">'+rp(k.total)+'</span></span><span class="go">Lihat keranjang</span></button>';
  return h;
}
/* Kartu barang dibangun sekali per kategori. Selagi mencari tidak
   ada satu pun ilustrasi SVG yang dibuat ulang: kartu yang tidak
   cocok hanya disembunyikan, yang cocok ditampilkan lagi. */
function cocokCari(teksKartu, q){ return !q || teksKartu.indexOf(q)>=0; }
function htmlDaftarBarang(){
  var q=ui.q.trim().toLowerCase(), ada=false;
  var daftar=DB.produk.filter(function(p){ return ui.cat==="Semua"||p.cat===ui.cat; });
  var kartu=daftar.map(function(p){
    var q2=ui.cart[p.id]||0, habis=p.stock<=0, menipis=!habis&&stokMenipis(p),
      teks=(p.nm+" "+namaEn(p.nm)+" "+p.cat+" "+catLabel(p.cat)+(p.curah?" timbang loose weighed sold by weight":"")).toLowerCase(), cocok=cocokCari(teks,q);
    if (cocok) ada=true;
    return '<button class="card" data-act="add" data-id="'+p.id+'" data-cari="'+esc(teks)+'" '
      +(habis?"disabled ":"")+(cocok?"":"hidden ")
      +'aria-label="'+(p.curah?"Timbang "+esc(p.nm):"Tambah "+esc(p.nm)+" ke keranjang")+'">'
      +(q2?'<span class="qty" data-badge="'+p.id+'">'+fmtQty(q2)+'</span>':"")
      +'<span class="art">'+art(p.art)+'</span>'
      +'<span class="nm">'+esc(p.nm)+(p.curah?' <span class="pill blue">Curah</span>':"")+'</span>'
      +'<span class="pr">'+rp(p.price)+' <span>/ '+esc(unitLabel(p.unit))+'</span></span>'
      +'<span class="st'+(habis?" out":menipis?" low":"")+'">'
      +(habis?"Stok habis":menipis?"Tinggal "+fmtQty(p.stock)+" "+esc(unitLabel(p.unit))+" · min. "+fmtQty(minStok(p))
        :"Stok "+fmtQty(p.stock)+" "+esc(unitLabel(p.unit)))
      +(p.curah?" · ketuk untuk menimbang":"")+'</span></button>';
  }).join("");
  return '<div class="grid">'+kartu+'</div>'
    +'<div class="empty" data-live="cari-kosong"'+(ada?" hidden":"")+'>'+esc(pesanCariKosong())+'</div>';
}
function pesanCariKosong(){
  return 'Tidak ada barang yang cocok dengan \u201c'+ui.q+'\u201d. Coba kata lain, atau kosongkan pencariannya.';
}
function perbaruiCari(){
  var q=ui.q.trim().toLowerCase(), ada=false;
  untukSemua('[data-cari]', function(el){
    var cocok=cocokCari(el.dataset.cari, q);
    if (el.hidden===cocok) el.hidden=!cocok;
    if (cocok) ada=true;
  });
  untukSemua('[data-live="cari-kosong"]', function(el){
    if (!ada) setTeks(el, pesanCariKosong());
    if (el.hidden!==ada) el.hidden=ada;
  });
}
function vKeranjang(){
  var k=hitungKeranjang();
  var h='<div class="cart-h"><h2>Keranjang</h2>'+(k.n?'<span class="c" data-live="jenis-keranjang">'+k.jenis+' macam barang</span>':"")
    +(k.n?'<button class="btn small" style="margin-left:auto" data-act="clear-cart">Kosongkan</button>':"")+'</div>';
  if (!k.baris.length)
    return h+'<div class="cart-empty">Belum ada barang.<br>Ketuk kartu barang untuk mulai jualan.</div>';
  h+='<div class="cart-items">'+k.baris.map(function(b){
    var penuh=b.qty>=b.p.stock;
    return '<div class="ci" data-ci="'+b.p.id+'"><div class="art">'+art(b.p.art)+'</div><div style="flex:1;min-width:0">'
      +'<div class="nm">'+esc(b.p.nm)+'</div><div class="un" data-ci-un>'+rp(b.p.price)+' / '+esc(unitLabel(b.p.unit))+(penuh?' · semua stok sudah masuk keranjang':"")+'</div>'
      +'<div class="stepper"><button data-act="dec" data-id="'+b.p.id+'" aria-label="Kurangi '+esc(b.p.nm)+(b.p.curah?" setengah kg":"")+'">−</button>'
      +'<span class="q" data-ci-q>'+fmtQty(b.qty)+(b.p.curah?" kg":"")+'</span>'
      +'<button data-act="inc" data-id="'+b.p.id+'" aria-label="Tambah '+esc(b.p.nm)+(b.p.curah?" setengah kg":"")+'" '+(penuh?'disabled style="opacity:.35"':"")+'>+</button></div></div>'
      +'<div class="lt" data-ci-lt>'+rp(b.p.price*b.qty)+'</div></div>';
  }).join("")+'</div>';
  h+='<div class="cart-f">'
    +'<div class="row"><span class="l">Subtotal</span><span data-live="subtotal-keranjang">'+rp(k.sub)+'</span></div>'
    +'<div class="row"><span class="l">Diskon kasir</span><span class="disc"><input id="disc" type="text" inputmode="numeric" data-digit="1" autocomplete="off" placeholder="0" value="'+esc(ui.disc)+'" aria-label="Diskon dalam persen"><span class="l">%</span></span></div>'
    +'<div class="row"><span class="l">Potongan</span><span data-live="potongan" style="color:var(--ok);font-weight:700">'+esc(teksPotongan(k))+'</span></div>'
    +htmlPesan("pesan-diskon", keadaanPesanDiskon(k))
    +'<div class="row total"><span>Total</span><span data-live="total-keranjang">'+rp(k.total)+'</span></div>'
    +'<button class="btn primary paybtn" data-act="pay" '+(k.valid?"":"disabled")+'>Bayar</button>'
    +'<p class="note" style="margin:10px 0 0;font-size:12px">Periksa keranjang sebelum dibayar. Transaksi yang sudah dibayar tidak dibatalkan, sama seperti di warung aslinya.</p>'
    +'</div>';
  return h;
}

/* ----- beras curah -----
   Beras ditimbang, jadi ketukan kartunya membuka timbangan ini,
   bukan langsung menambah satu. Pilihan cepatnya 0,5 sampai 10 kg,
   atau ketik sendiri misalnya 2,25. Minyak, gula, dan tepung tidak
   ikut ditimbang: mereka kemasan dengan ukuran masing-masing. */
var PILIHAN_CURAH=[0.5,1,1.5,2,2.5,3,5,10];
function bukaCurah(id){
  ui.curah={id:id,kg:1,ketik:"",error:""};
  ui.modal="curah"; render();
}
function kgCurah(){
  var c=ui.curah;
  if (c.ketik!==""){
    var v=parseFloat(String(c.ketik).replace(",","."));
    return isNaN(v)?0:bulatkan2(v);
  }
  return c.kg;
}
function keadaanCurah(){
  var p=produk(ui.curah.id), kg=kgCurah(), sudah=ui.cart[p.id]||0;
  if (!(kg>0)) return ["slot-pesan ingat","Isi dulu beratnya, misalnya 1,5."];
  if (kg<0.1) return ["slot-pesan ingat","Paling sedikit 0,1 kg sekali timbang."];
  if (bulatkan2(sudah+kg)>p.stock)
    return ["slot-pesan ingat","Stok "+p.nm+" tinggal "+fmtQty(p.stock)+" kg"
      +(sudah?", dan "+fmtQty(sudah)+" kg sudah ada di keranjang":"")+". Kurangi beratnya."];
  return ["slot-pesan","Harga "+rp(p.price)+" per kg. Stok tersedia "+fmtQty(p.stock)+" kg"
    +(sudah?"; "+fmtQty(sudah)+" kg sudah ada di keranjang, ini menambah":"")+"."];
}
function perbaruiCurah(){
  var p=produk(ui.curah.id), kg=kgCurah();
  perbaruiPesan("pesan-curah", keadaanCurah());
  teksLive("total-curah", kg>0?fmtQty(kg)+" kg · "+rp(p.price*kg):"—");
  sembunyikanSalah("salah-curah");
}
function vCurah(){
  var p=produk(ui.curah.id), c=ui.curah, kg=kgCurah();
  var h='<div class="hd"><h2>Timbang '+esc(p.nm)+'</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
    +'<p class="note" style="margin:8px 0 0">'+rp(p.price)+' per kg · stok '+fmtQty(p.stock)+' kg. Minyak, gula, dan tepung dijual per kemasan, jadi pilih ukurannya di daftar barang.</p>'
    +'<label class="f">Berat yang dibeli</label><div class="preset">'
    +PILIHAN_CURAH.map(function(v){
        var mati=bulatkan2((ui.cart[p.id]||0)+v)>p.stock;
        return '<button data-act="curah-pilih" data-v="'+v+'" aria-pressed="'+(c.ketik===""&&c.kg===v)+'"'+(mati?" disabled":"")+'>'
          +'<b>'+fmtQty(v)+' kg</b><span>'+rp(p.price*v)+'</span></button>';
      }).join("")
    +'</div>'
    +'<label class="f" for="curah-kg">Atau ketik berat sendiri <span>— dalam kg, misalnya 2,25</span></label>'
    +'<input class="inp" id="curah-kg" type="text" inputmode="decimal" autocomplete="off" placeholder="Misalnya 2,25" value="'+esc(c.ketik)+'">'
    +htmlPesan("pesan-curah", keadaanCurah())
    +htmlSalah("salah-curah", c.error)
    +'<button class="btn primary paybtn" data-act="curah-masuk">Masukkan ke keranjang · <span data-live="total-curah">'
    +(kg>0?fmtQty(kg)+" kg · "+rp(p.price*kg):"—")+'</span></button>';
  return h;
}

/* ----- pembayaran ----- */
function bukaBayar(){
  var k=hitungKeranjang();
  ui.pay={mode:"lunas",method:"tunai",cash:"",customer:"",paidNow:"",tempo:isoHari(Date.now()+7*86400000),error:"",total:k.total};
  ui.modal="pay"; render();
}
function teksPotongan(k){ return k.discAmt?"\u2212"+rp(k.discAmt):rp(0); }
function keadaanPesanDiskon(k){
  return k.valid
    ? ["slot-pesan","Diskon kasir maksimal "+DISKON_MAX+"%."]
    : ["slot-pesan ingat","Maksimal "+DISKON_MAX+"%. Lebih besar butuh PIN pemilik, jadi tidak diteruskan di demo."];
}
/* Selagi diskon diketik: angka potongan, isi slot pesan, total (di
   keranjang dan di bilah keranjang HP), dan hidup-matinya tombol
   Bayar. Semuanya simpul yang sudah ada; tinggi keranjang tetap. */
function perbaruiDiskon(sumber){
  var k=hitungKeranjang();
  teksLive("potongan", teksPotongan(k));
  perbaruiPesan("pesan-diskon", keadaanPesanDiskon(k));
  teksLive("total-keranjang", rp(k.total));
  untukSemua('[data-act="pay"]', function(b){ b.disabled=!k.valid; });
  /* Keranjang bisa ada dua salinan (samping layar dan lembar HP);
     salinan kolom diskon yang tidak diketik ikut disamakan. */
  untukSemua('[id="disc"]', function(el){
    if (el!==sumber && el.value!==ui.disc) el.value=ui.disc;
  });
}

function htmlChipsMetode(){
  var p=ui.pay;
  return '<label class="f">Cara bayar</label><div class="chips">'+METODE.map(function(m){
    return '<button class="chip" data-act="method" data-v="'+m[0]+'" aria-pressed="'+(p.method===m[0])+'">'+namaMetode(m[0])+'</button>';
  }).join("")+'</div>'
  +(p.method!=="tunai"?'<p class="note" style="margin:9px 0 0">Pembayaran '+namaMetode(p.method)+' hanya dicatat di kasir. Uangnya tetap diterima lewat aplikasi pembayaran warung, demo ini tidak memproses pembayaran apa pun.</p>':"");
}
/* Paket Cepat: tombol nominal tunai. Uang pas mengikuti yang harus
   dibayar; nominal di bawahnya mati, tidak bisa diketuk. Total di
   atas Rp100.000 dapat nominal yang lebih besar. Label tombol tidak
   berganti selagi mengetik, jadi barisnya tidak berubah tinggi;
   yang berubah hanya hidup-matinya. */
function nominalCepat(harus){
  var daftar=[10000,20000,50000,100000];
  if (harus>100000){
    var atas=Math.ceil(harus/50000)*50000;
    daftar.push(atas);
    if (atas===harus) daftar.push(atas+50000);
  }
  return daftar;
}
function htmlChipsUang(harus){
  return '<button data-act="cashchip" data-uang-pas="1" data-v="'+harus+'"'+(harus>0?"":" disabled")+'>Uang pas</button>'
    +nominalCepat(harus).map(function(v){
        return '<button data-act="cashchip" data-v="'+v+'"'+(v<harus?" disabled":"")+'>'+rp(v)+'</button>'; }).join("");
}
function perbaruiChipsUang(harus){
  untukSemua('[data-act="cashchip"]', function(b){
    if (b.dataset.uangPas){
      if (b.dataset.v!==String(harus)) b.dataset.v=harus;
      b.disabled=!(harus>0);
    } else {
      b.disabled=(+b.dataset.v)<harus;
    }
  });
}
function keadaanKembalian(harus){
  var g=+ui.pay.cash||0;
  if (!(g>0) || !(harus>0)) return ["change kosong","Kembalian","\u2014"];
  return g>=harus ? ["change","Kembalian",rp(g-harus)]
                  : ["change short","Masih kurang",rp(harus-g)];
}
function htmlUangTunai(harus, label){
  return '<label class="f" for="cash">'+label+'</label>'
    +'<input class="inp" id="cash" type="text" inputmode="numeric" data-digit="1" autocomplete="off" placeholder="0" value="'+esc(fmtUang(ui.pay.cash))+'">'
    +'<div class="note" style="margin-top:10px;font-size:12px;font-weight:700">Nominal cepat</div>'
    +'<div class="money" role="group" aria-label="Nominal cepat">'+htmlChipsUang(harus)+'</div>'
    +htmlKotak("kembalian", keadaanKembalian(harus));
}
function pesanHutangLama(){
  var p=ui.pay, lama=hutangAktif(p.customer);
  return lama?cleanName(p.customer)+' masih punya hutang '+rp(lama.hutang.sisa)+' yang belum lunas, jatuh tempo '+tgl(lama.hutang.jatuhTempo)+'. Satu pelanggan hanya boleh punya satu hutang berjalan.':"";
}
function perbaruiHutangLama(){
  var pesan=pesanHutangLama();
  untukSemua('[data-live="hutang-lama"]', function(el){
    setTeks(el, pesan);
    if (el.hidden===!!pesan) el.hidden=!pesan;
  });
}
function keadaanSisaHutang(total, dibayar){
  var sisa=total-dibayar;
  return [sisa>HUTANG_MAX||sisa<=0?"change short":"change","Sisa hutang",rp(Math.max(sisa,0))];
}
function keadaanPesanHutang(total, dibayar){
  var sisa=total-dibayar;
  if (sisa>HUTANG_MAX)
    return ["slot-pesan ingat","Melebihi batas "+rp(HUTANG_MAX)+". Minta dibayar "+rp(sisa-HUTANG_MAX)+" lagi sekarang."];
  if (sisa<=0)
    return ["slot-pesan ingat","Yang dibayar sudah menutup total belanja. Pakai Bayar lunas saja."];
  return ["slot-pesan","Batas sekali hutang "+rp(HUTANG_MAX)+". Sisanya dicatat di buku hutang."];
}
/* Cara bayar dan uang tunai untuk bagian yang dibayar sekarang selalu
   terpasang sejak mode hutang dibuka, juga selagi "dibayar sekarang"
   masih kosong. Dulu bagian ini dipasang saat angkanya menyeberangi
   nol, dan lembarnya mendadak bertambah tinggi di tengah mengetik.
   Kalau akhirnya tidak ada yang dibayar sekarang, pilihan di sini
   tidak dipakai checkout. */
function htmlBagianDibayar(dibayar){
  return htmlChipsMetode()+(ui.pay.method==="tunai"?htmlUangTunai(dibayar,"Uang yang diterima"):"");
}
function harusTunai(){
  if (ui.pay.mode==="hutang") return Math.max(0,+ui.pay.paidNow||0);
  var total=hitungKeranjang().total;
  /* Pembulatan hanya untuk tunai lunas. */
  return ui.pay.method==="tunai" ? totalDibulatkan(total) : total;
}
/* Selagi uang tunai diketik, yang berubah cuma teks kotak kembalian. */
function perbaruiTunai(){
  sembunyikanSalah("salah-bayar");
  perbaruiKotak("kembalian", keadaanKembalian(harusTunai()));
}
/* Selagi "dibayar sekarang" diketik: teks kotak sisa, isi slot pesan,
   nilai tersembunyi tombol "Uang pas", dan teks kotak kembalian.
   Tidak ada simpul yang dipasang, dicopot, atau dibangun ulang. */
function perbaruiDibayar(){
  var total=hitungKeranjang().total, dibayar=Math.max(0,+ui.pay.paidNow||0);
  sembunyikanSalah("salah-bayar");
  perbaruiKotak("sisa-hutang", keadaanSisaHutang(total, dibayar));
  perbaruiPesan("pesan-hutang", keadaanPesanHutang(total, dibayar));
  perbaruiChipsUang(dibayar);
  perbaruiKotak("kembalian", keadaanKembalian(dibayar));
}
function vBayar(){
  var k=hitungKeranjang(), p=ui.pay, total=k.total;
  var h='<div class="hd"><h2>Pembayaran</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>';
  h+='<div class="big-total"><div class="k">Total belanja</div><div class="v">'+rp(total)+'</div>'
    +'<div class="note">'+k.jenis+' macam barang'+(k.discAmt?' · sudah dipotong diskon '+k.pct+"%":"")+'</div></div>';
  var langkah=langkahPembulatan(), dibulatkan=totalDibulatkan(total);
  if (langkah && p.mode==="lunas" && p.method==="tunai" && dibulatkan!==total)
    h+='<div class="printbox" style="margin-top:6px">'
      +'<div class="row"><span class="l">Pembulatan tunai ke '+rp(langkah)+' terdekat</span><span>'
      +(dibulatkan>total?"+":"−")+rp(Math.abs(dibulatkan-total))+'</span></div>'
      +'<div class="row total" style="font-size:15px"><span>Yang dibayar</span><span>'+rp(dibulatkan)+'</span></div>'
      +'<p class="note" style="margin:6px 0 0;font-size:12.5px">Pembulatan ini pilihan pemilik warung dan hanya berlaku untuk tunai. Selisihnya tercatat di struk dan laporan.</p></div>';
  else if (langkah && p.mode==="lunas" && p.method!=="tunai")
    h+='<p class="note" style="margin:8px 0 0">Pembulatan tunai tidak berlaku untuk '+namaMetode(p.method)+'; yang dibayar persis '+rp(total)+'.</p>';
  if (!hutangDiizinkan()) p.mode="lunas";
  if (hutangDiizinkan())
    h+='<div class="two" style="margin-top:12px">'
      +'<button class="mode" data-act="mode" data-v="lunas" aria-pressed="'+(p.mode==="lunas")+'"><b>Bayar lunas</b><span>Tunai, QRIS, e-wallet, atau transfer</span></button>'
      +'<button class="mode" data-act="mode" data-v="hutang" aria-pressed="'+(p.mode==="hutang")+'"><b>Hutang</b><span>Boleh dibayar sebagian sekarang, sisanya dicatat</span></button></div>';

  if (p.mode==="lunas"){
    h+=htmlChipsMetode();
    if (p.method==="tunai") h+=htmlUangTunai(harusTunai(),"Uang yang diterima");
  } else {
    var dibayar=Math.max(0,+p.paidNow||0);
    h+='<label class="f" for="customer">Nama pelanggan</label>'
      +'<input class="inp" id="customer" type="text" placeholder="Misalnya Bu Sari" value="'+esc(p.customer)+'" autocomplete="off">'
      +'<div class="err" data-live="hutang-lama"'+(pesanHutangLama()?"":" hidden")+'>'+esc(pesanHutangLama())+'</div>';
    h+='<label class="f" for="paidNow">Dibayar sekarang <span>— kosongkan kalau hutang penuh</span></label>'
      +'<input class="inp" id="paidNow" type="text" inputmode="numeric" data-digit="1" autocomplete="off" placeholder="0" value="'+esc(fmtUang(p.paidNow))+'">';
    h+=htmlKotak("sisa-hutang", keadaanSisaHutang(total, dibayar));
    h+=htmlPesan("pesan-hutang", keadaanPesanHutang(total, dibayar));
    h+=htmlBagianDibayar(dibayar);
    h+='<label class="f" for="tempo">Jatuh tempo</label><input class="inp" id="tempo" type="date" value="'+esc(p.tempo)+'">';
  }
  h+=htmlSalah("salah-bayar", p.error);
  h+='<button class="btn '+(p.mode==="hutang"?"pink":"primary")+' paybtn" data-act="confirm-pay">'
    +(p.mode==="hutang"?"Catat hutang":"Selesaikan pembayaran")+'</button>';
  return h;
}
function konfirmasiBayar(){
  var k=hitungKeranjang(), p=ui.pay;
  var r=checkout({cart:ui.cart,discPct:k.pct,mode:p.mode,method:p.method,cashGiven:p.cash,
    customer:p.customer,paidNow:+p.paidNow||0,
    jatuhTempo:p.tempo?new Date(p.tempo+"T00:00:00").getTime():null});
  if (r.error){ p.error=r.error; render(); return; }
  ui.cart={}; ui.disc=""; ui.pay=null; ui.modal="receipt"; ui.receipt=r.tx; ui.strukBaru=true;
  ui.cetak={buka:false,kertas:ui.cetak.kertas,diunduh:false}; ui.salin=""; ui.wa={buka:false,nomor:""}; render();
}
/* Baris hutang di struk, sama untuk layar, salinan teks, dan PDF,
   seperti di aplikasi aslinya. [label, nilai, tebal] */
function barisHutang(t){
  if (!t.hutang) return [];
  var rows=[], cicil=t.hutang.payments.reduce(function(s,p){ return s+p.amt; },0);
  if (t.paidNow>0) rows.push([L("Dibayar (","Paid (")+namaMetode(t.method)+")", rp(t.paidNow), false]);
  if (t.cashGiven){ rows.push([L("Uang diterima","Cash handed over"), rp(t.cashGiven), false]); rows.push([L("Kembalian","Change"), rp(t.change), false]); }
  rows.push(["Hutang", rp(t.hutang.awal), false]);
  if (cicil>0) rows.push([L("Sudah dicicil","Instalments paid"), rp(cicil), false]);
  rows.push([t.hutang.sisa===0?L("Hutang lunas","Hutang settled"):L("Sisa hutang","Hutang left"), rp(t.hutang.sisa), true]);
  return rows;
}
function teksStruk(t){
  var S=[], w=32;
  function garis(c){ return new Array(w+1).join(c||"-"); }
  function dua(a,b){ a=String(a); b=String(b); var s=w-a.length-b.length; return s>0?a+new Array(s+1).join(" ")+b:a+"\n"+new Array(Math.max(w-b.length,0)+1).join(" ")+b; }
  S.push("      WARUNG KELONTONG");
  S.push(L("        struk demo","       demo receipt"));
  S.push(garis("="));
  S.push(dua("No. #"+t.id, tglJam(t.ts).replace(" · "," ")));
  if (t.customer) S.push(L("Pelanggan: ","Customer: ")+t.customer);
  S.push(garis());
  t.items.forEach(function(b){
    S.push(namaTampil(b.nm));
    S.push(dua("  "+fmtQty(b.qty)+(b.curah?" kg":"")+" x "+rp(b.price), rp(b.price*b.qty)));
  });
  S.push(garis());
  S.push(dua("Subtotal", rp(t.subtotal)));
  if (t.discAmt) S.push(dua(L("Diskon ","Discount ")+t.discPct+"%", "-"+rp(t.discAmt)));
  S.push(dua("TOTAL", rp(t.total)));
  if (t.hutang){
    barisHutang(t).forEach(function(r){ S.push(dua(r[2]?r[0].toUpperCase():r[0], r[1])); });
    S.push(L("Jatuh tempo: ","Due: ")+tgl(t.hutang.jatuhTempo));
  } else {
    if (t.pembulatan){
      S.push(dua(L("Pembulatan tunai","Cash rounding"), (t.pembulatan>0?"+":"-")+rp(Math.abs(t.pembulatan))));
      S.push(dua(L("Total dibayar","Total paid"), rp(t.totalDibayar)));
    }
    S.push(dua(L("Bayar (","Paid (")+namaMetode(t.method)+")", rp(t.cashGiven||t.totalDibayar||t.total)));
    if (t.change!=null) S.push(dua(L("Kembalian","Change"), rp(t.change)));
    if (t.method!=="tunai") S.push(L("(dicatat di kasir)","(recorded at checkout)"));
  }
  S.push(garis("="));
  S.push(L("   Terima kasih, sehat selalu.","     Thank you, stay well."));
  return S.join("\n");
}

/* Struk PDF seukuran kertas thermal, hitam putih, dibuat langsung di
   browser pengunjung: teks Courier tanpa pustaka, sama caranya dengan
   aplikasi aslinya. Demo ini tidak tersambung ke printer, jadi
   file-nya dicetak dari HP atau aplikasi printer pemilik warung. */
function asciiStruk(v){
  return String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/×/g,"x").replace(/·/g,"-").replace(/[−–—]/g,"-")
    .replace(/[^\x20-\x7e]/g,"");
}
function barisStrukPdf(t, cols){
  var garis={text:new Array(cols+1).join("-")};
  function bungkus(v){
    var kata=asciiStruk(v).split(/\s+/).filter(Boolean), out=[], cur="";
    kata.forEach(function(w){
      if (!cur) cur=w;
      else if (cur.length+1+w.length<=cols) cur+=" "+w;
      else { out.push(cur); cur=w; }
      while (cur.length>cols){ out.push(cur.slice(0,cols)); cur=cur.slice(cols); }
    });
    if (cur) out.push(cur);
    return out.length?out:[""];
  }
  function pasangan(kiri, kanan, tebal){
    var l=asciiStruk(kiri), r=asciiStruk(kanan);
    if (l.length+r.length+1<=cols)
      return [{text:l+new Array(cols-l.length-r.length+1).join(" ")+r, bold:!!tebal}];
    return bungkus(l).map(function(text){ return {text:text, bold:!!tebal}; })
      .concat([{text:new Array(Math.max(0,cols-r.length)+1).join(" ")+r, bold:!!tebal}]);
  }
  var lines=[
    {text:"WARUNG KELONTONG", bold:true, center:true},
    {text:L("struk demo","demo receipt"), center:true},
    {text:"No. #"+t.id, center:true},
    {text:asciiStruk(tglJam(t.ts).replace(" · "," - ")), center:true},
    garis
  ];
  t.items.forEach(function(b){
    bungkus(namaTampil(b.nm)).forEach(function(text){ lines.push({text:text}); });
    lines=lines.concat(pasangan(fmtQty(b.qty)+(b.curah?" kg":"")+" x "+rp(b.price), rp(b.price*b.qty)));
  });
  lines.push(garis);
  lines=lines.concat(pasangan("Subtotal", rp(t.subtotal)));
  if (t.discAmt) lines=lines.concat(pasangan(L("Diskon ","Discount ")+t.discPct+"%", "-"+rp(t.discAmt)));
  lines=lines.concat(pasangan("Total", rp(t.total), true));
  if (t.hutang){
    barisHutang(t).forEach(function(r){ lines=lines.concat(pasangan(r[0], r[1], r[2])); });
    if (t.customer) bungkus(L("Pelanggan: ","Customer: ")+t.customer).forEach(function(text){ lines.push({text:text}); });
    bungkus(L("Jatuh tempo: ","Due: ")+tgl(t.hutang.jatuhTempo)).forEach(function(text){ lines.push({text:text}); });
  } else {
    if (t.pembulatan){
      lines=lines.concat(pasangan(L("Pembulatan tunai","Cash rounding"), (t.pembulatan>0?"+":"-")+rp(Math.abs(t.pembulatan))));
      lines=lines.concat(pasangan(L("Total dibayar","Total paid"), rp(t.totalDibayar), true));
    }
    lines=lines.concat(pasangan(L("Bayar (","Paid (")+namaMetode(t.method)+")", rp(t.cashGiven||t.totalDibayar||t.total)));
    if (t.method==="tunai" && t.change!=null) lines=lines.concat(pasangan(L("Kembalian","Change"), rp(t.change), true));
    if (t.method!=="tunai") lines.push({text:L("(dicatat di kasir)","(recorded at checkout)")});
  }
  lines.push(garis);
  bungkus(L("Terima kasih, sehat selalu.","Thank you, stay well.")).forEach(function(text){ lines.push({text:text, center:true}); });
  return lines;
}
