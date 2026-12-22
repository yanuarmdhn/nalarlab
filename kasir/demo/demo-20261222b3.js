"use strict";
/* Kasir Warung Kelontong — demo statis.
   Semua data contoh hidup di browser pengunjung. Tidak ada server,
   tidak ada pembayaran yang diproses. Aturan warungnya sama dengan
   aplikasi aslinya: hutang pelanggan mati secara bawaan dan hanya
   pemilik yang bisa menyalakannya; kalau hidup, sekali hutang
   maksimal Rp 50.000 dan satu hutang belum lunas per pelanggan.
   Diskon kasir maksimal 20%, keranjang
   dibatasi stok, dan transaksi yang sudah dibayar tidak dibatalkan. */


var HUTANG_MAX = 50000, DISKON_MAX = 20, KUNCI = "kasir-warung-demo-v1";

/* Katalog contoh: nama barang generik, tanpa merek asli.
   [nama, kategori, satuan, harga jual, harga modal, stok, gambar] */
var KATALOG = [
["Beras premium","Sembako","kg",15000,13800,48,"beras"],
["Minyak goreng 1 L","Sembako","pouch",19000,17500,24,"minyak"],
["Gula pasir 1 kg","Sembako","bungkus",18000,16500,30,"gula"],
["Telur ayam","Sembako","butir",3000,2600,90,"telur"],
["Tepung terigu 1 kg","Sembako","bungkus",13000,11500,18,"tepung"],
["Gas LPG 3 kg (isi ulang)","Sembako","tabung",22000,20500,4,"gas"],
["Garam dapur 250 g","Sembako","bungkus",3000,2200,40,"garam"],
["Kecap manis 275 ml","Sembako","botol",12000,10000,16,"kecap"],
["Saus sambal sachet","Sembako","sachet",1000,700,120,"saus"],
["Mie goreng","Makanan","bungkus",3500,2900,120,"mie-goreng"],
["Mie kuah ayam","Makanan","bungkus",3500,2900,96,"mie-kuah"],
["Sarden kaleng 155 g","Makanan","kaleng",11000,9500,14,"sarden"],
["Roti tawar","Makanan","bungkus",15000,12000,8,"roti"],
["Biskuit kelapa","Jajan","bungkus",10000,8000,20,"biskuit"],
["Keripik kentang 68 g","Jajan","bungkus",12000,9500,22,"keripik"],
["Wafer cokelat","Jajan","pcs",3000,2200,60,"wafer"],
["Cokelat susu 25 g","Jajan","batang",9000,7000,6,"cokelat"],
["Permen kopi","Jajan","bungkus",5000,3500,50,"permen"],
["Kacang gurih","Jajan","bungkus",4000,3000,44,"kacang"],
["Air mineral 600 ml","Minuman","botol",4000,2500,72,"air"],
["Air galon 19 L (isi ulang)","Minuman","galon",20000,16000,9,"galon"],
["Teh botol 450 ml","Minuman","botol",6000,4500,36,"teh-botol"],
["Teh celup isi 25","Minuman","kotak",8000,6200,15,"teh-celup"],
["Kopi hitam sachet","Minuman","sachet",1500,1000,150,"kopi"],
["Kopi susu sachet","Minuman","sachet",2000,1400,110,"kopi-susu"],
["Susu kental manis kaleng","Minuman","kaleng",13000,11000,18,"susu"],
["Es krim stick cokelat","Minuman","pcs",5000,3500,28,"eskrim"],
["Deterjen bubuk 800 g","Rumah Tangga","bungkus",18000,15000,15,"deterjen"],
["Sabun cuci piring 650 ml","Rumah Tangga","botol",13000,10500,12,"cuci-piring"],
["Tisu wajah 250 lembar","Rumah Tangga","bungkus",9000,7000,26,"tisu"],
["Obat nyamuk bakar","Rumah Tangga","kotak",6000,4500,5,"obat-nyamuk"],
["Korek api gas","Rumah Tangga","pcs",3000,1800,44,"korek"],
["Sabun mandi batang","Perawatan","pcs",5000,3800,38,"sabun"],
["Sampo sachet","Perawatan","sachet",1000,650,200,"sampo"],
["Pasta gigi 75 g","Perawatan","tube",9000,7200,17,"pasta-gigi"],
["Minyak kayu putih 30 ml","Perawatan","botol",12000,9500,7,"kayu-putih"]
];
var METODE = [["tunai","Tunai"],["qris","QRIS"],["ewallet","E-wallet"],["transfer","Transfer"]];
function namaMetode(m){ for (var i=0;i<METODE.length;i++) if (METODE[i][0]===m) return METODE[i][1]; return m; }
function rp(n){ return "Rp " + Math.round(n).toLocaleString("id-ID"); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function cleanName(v){ return String(v||"").trim().replace(/\s+/g," "); }
function normName(v){ return cleanName(v).toLowerCase(); }
function awalHari(ts){ var d=new Date(ts); d.setHours(0,0,0,0); return d.getTime(); }
function tgl(ts){ return new Date(ts).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}); }
function tglJam(ts){ return tgl(ts)+" · "+new Date(ts).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":"); }
function isoHari(ts){ var d=new Date(ts); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }

/* ---------- data contoh ---------- */
function prng(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

function buatTx(id, ts, baris, discPct, ekstra){
  var sub=0; baris.forEach(function(b){ sub+=b.price*b.qty; });
  var discAmt=Math.round(sub*discPct/100);
  var tx={id:id,ts:ts,items:baris,subtotal:sub,discPct:discPct,discAmt:discAmt,total:sub-discAmt,
    method:"tunai",paidNow:sub-discAmt,customer:null,hutang:null,cashGiven:null,change:null};
  if (ekstra) for (var k in ekstra) tx[k]=ekstra[k];
  return tx;
}
function barisDari(p,qty){ return {pid:p.id,nm:p.nm,unit:p.unit,price:p.price,cost:p.cost,qty:qty,art:p.art}; }


"use strict";
/* Kasir Warung Kelontong — demo statis.
   Semua data contoh hidup di browser pengunjung. Tidak ada server,
   tidak ada pembayaran yang diproses. Aturan warungnya sama dengan
   aplikasi aslinya: hutang pelanggan mati secara bawaan dan hanya
   pemilik yang bisa menyalakannya; kalau hidup, sekali hutang
   maksimal Rp 50.000 dan satu hutang belum lunas per pelanggan.
   Diskon kasir maksimal 20%, keranjang
   dibatasi stok, dan transaksi yang sudah dibayar tidak dibatalkan.
   Versi ini menambahkan Paket Cepat (tombol nominal tunai,
   pembulatan tunai pilihan pemilik yang mati secara bawaan, struk
   WhatsApp yang dikirim manual, stok minimum per barang), jumlah
   label harga per barang, dan beras curah yang ditimbang. Minyak,
   gula, dan tepung tetap dijual per kemasan sebagai barang terpisah. */

var HUTANG_MAX = 50000, DISKON_MAX = 20, KUNCI = "kasir-warung-demo-v2";
var MIN_STOK_BAWAAN = 10, LABEL_MAKS = 500;

/* Ilustrasi kemasan per ukuran: gambar dasarnya sama, tulisan
   ukurannya diganti supaya cocok dengan barangnya. */
if (typeof ART!=="undefined"){
  if (ART.minyak){
    ART["minyak-500"]=ART.minyak
      .replace('<circle cx="82" cy="30" r="8.5"','<circle cx="82" cy="30" r="11.5"')
      .replace('font-size="7" font-weight="700" letter-spacing="0.4" fill="#fff">1 L',
        'font-size="6" font-weight="700" letter-spacing="0" fill="#fff">500 ml');
    ART["minyak-2l"]=ART.minyak.replace(">1 L<",">2 L<");
  }
  if (ART.gula){
    ART["gula-250"]=ART.gula.replace(">PASIR 1 kg<",">PASIR 250 g<");
    ART["gula-500"]=ART.gula.replace(">PASIR 1 kg<",">PASIR 500 g<");
  }
  if (ART.tepung) ART["tepung-500"]=ART.tepung.replace(">TERIGU 1 kg<",">TERIGU 500 g<");
}

/* Katalog contoh: nama barang generik, tanpa merek asli.
   [nama, kategori, satuan, harga jual, harga modal, stok, gambar]
   Beras satu-satunya barang curah: harganya per kg dan jumlahnya
   ditimbang. Minyak, gula, dan tepung kemasan, tiap ukuran barang
   sendiri-sendiri. */
var KATALOG = [
["Beras premium curah","Sembako","kg",15000,13800,48,"beras"],
["Minyak goreng 500 ml","Sembako","pouch",10500,9500,20,"minyak-500"],
["Minyak goreng 1 L","Sembako","pouch",19000,17500,24,"minyak"],
["Minyak goreng 2 L","Sembako","pouch",37500,34500,10,"minyak-2l"],
["Gula pasir 250 g","Sembako","bungkus",5000,4200,36,"gula-250"],
["Gula pasir 500 g","Sembako","bungkus",9500,8400,28,"gula-500"],
["Gula pasir 1 kg","Sembako","bungkus",18000,16500,30,"gula"],
["Telur ayam","Sembako","butir",3000,2600,90,"telur"],
["Tepung terigu 500 g","Sembako","bungkus",7000,5900,22,"tepung-500"],
["Tepung terigu 1 kg","Sembako","bungkus",13000,11500,18,"tepung"],
["Gas LPG 3 kg (isi ulang)","Sembako","tabung",22000,20500,4,"gas"],
["Garam dapur 250 g","Sembako","bungkus",3000,2200,40,"garam"],
["Kecap manis 275 ml","Sembako","botol",12000,10000,16,"kecap"],
["Saus sambal sachet","Sembako","sachet",1000,700,120,"saus"],
["Mie goreng","Makanan","bungkus",3500,2900,120,"mie-goreng"],
["Mie kuah ayam","Makanan","bungkus",3500,2900,96,"mie-kuah"],
["Sarden kaleng 155 g","Makanan","kaleng",11000,9500,14,"sarden"],
["Roti tawar","Makanan","bungkus",15000,12000,8,"roti"],
["Biskuit kelapa","Jajan","bungkus",10000,8000,20,"biskuit"],
["Keripik kentang 68 g","Jajan","bungkus",12000,9500,22,"keripik"],
["Wafer cokelat","Jajan","pcs",3000,2200,60,"wafer"],
["Cokelat susu 25 g","Jajan","batang",9000,7000,6,"cokelat"],
["Permen kopi","Jajan","bungkus",5000,3500,50,"permen"],
["Kacang gurih","Jajan","bungkus",4000,3000,44,"kacang"],
["Air mineral 600 ml","Minuman","botol",4000,2500,72,"air"],
["Air galon 19 L (isi ulang)","Minuman","galon",20000,16000,9,"galon"],
["Teh botol 450 ml","Minuman","botol",6000,4500,36,"teh-botol"],
["Teh celup isi 25","Minuman","kotak",8000,6200,15,"teh-celup"],
["Kopi hitam sachet","Minuman","sachet",1500,1000,150,"kopi"],
["Kopi susu sachet","Minuman","sachet",2000,1400,110,"kopi-susu"],
["Susu kental manis kaleng","Minuman","kaleng",13000,11000,18,"susu"],
["Es krim stick cokelat","Minuman","pcs",5000,3500,28,"eskrim"],
["Deterjen bubuk 800 g","Rumah Tangga","bungkus",18000,15000,15,"deterjen"],
["Sabun cuci piring 650 ml","Rumah Tangga","botol",13000,10500,12,"cuci-piring"],
["Tisu wajah 250 lembar","Rumah Tangga","bungkus",9000,7000,26,"tisu"],
["Obat nyamuk bakar","Rumah Tangga","kotak",6000,4500,5,"obat-nyamuk"],
["Korek api gas","Rumah Tangga","pcs",3000,1800,44,"korek"],
["Sabun mandi batang","Perawatan","pcs",5000,3800,38,"sabun"],
["Sampo sachet","Perawatan","sachet",1000,650,200,"sampo"],
["Pasta gigi 75 g","Perawatan","tube",9000,7200,17,"pasta-gigi"],
["Minyak kayu putih 30 ml","Perawatan","botol",12000,9500,7,"kayu-putih"]
];
var METODE = [["tunai","Tunai"],["qris","QRIS"],["ewallet","E-wallet"],["transfer","Transfer"]];
function namaMetode(m){ for (var i=0;i<METODE.length;i++) if (METODE[i][0]===m) return METODE[i][1]; return m; }
function rp(n){ return "Rp " + Math.round(n).toLocaleString("id-ID"); }
/* Jumlah barang: utuh untuk kemasan, pecahan kg untuk beras curah.
   Ditulis dengan koma desimal, misalnya 1,5. */
function fmtQty(q){
  var v=Math.round((+q||0)*100)/100;
  return String(v).replace(".",",");
}
function bulatkan2(q){ return Math.round(q*100)/100; }
/* Kolom uang dan diskon sengaja BUKAN type="number". Di Chrome,
   selectionStart kolom number selalu null, jadi sesudah layar digambar
   ulang kursor tidak bisa dikembalikan dan jatuh ke awal kolom:
   mengetik 50000 terbaca 00005, dan menghapus pun mulai dari awal lagi.
   Kolomnya teks dengan papan tombol angka; yang disimpan di ui tetap
   digit mentah ("50000"), yang tampil berformat ribuan ("50.000"),
   dan kursor dilacak dari jumlah digit di depannya, bukan posisi huruf,
   supaya titik ribuan yang muncul atau hilang tidak menggesernya. */
function digitSaja(v, maks){ return String(v==null?"":v).replace(/\D/g,"").replace(/^0+(?=\d)/,"").slice(0,maks); }
function fmtUang(v){ var d=digitSaja(v,12); return d?Number(d).toLocaleString("id-ID"):""; }
function posisiSesudahDigit(teks, n){
  if (n<=0) return 0;
  var c=0;
  for (var i=0;i<teks.length;i++) if (/\d/.test(teks[i])){ c++; if (c===n) return i+1; }
  return teks.length;
}
/* Baca satu ketikan di kolom digit: kembalikan digit mentahnya, dan
   rapikan kolomnya di tempat. Kolom yang sedang diketik tidak pernah
   diganti nodenya, jadi fokus, papan tombol, dan kursornya diam. */
function olahInputDigit(e, lama, maks, uang){
  var el=e.target, sel=el.selectionStart==null?el.value.length:el.selectionStart;
  var sebelum=(el.value.slice(0,sel).match(/\d/g)||[]).length;
  var digits=el.value.replace(/\D/g,"");
  /* Backspace atau Delete yang cuma menghapus titik ribuan: digitnya
     tidak berkurang, jadi hapus digit di sebelah titik itu. Tanpa ini
     satu tekanan terasa tidak melakukan apa-apa. */
  if (uang && digits && digits===String(lama||"")
      && (e.inputType==="deleteContentBackward" || e.inputType==="deleteContentForward")){
    if (e.inputType==="deleteContentBackward" && sebelum>0){
      digits=digits.slice(0,sebelum-1)+digits.slice(sebelum); sebelum--;
    } else if (e.inputType==="deleteContentForward" && sebelum<digits.length){
      digits=digits.slice(0,sebelum)+digits.slice(sebelum+1);
    }
  }
  var nol=(digits.match(/^0+(?=\d)/)||[""])[0].length;
  if (nol){ digits=digits.slice(nol); sebelum=Math.max(0,sebelum-nol); }
  if (digits.length>maks){ digits=digits.slice(0,maks); sebelum=Math.min(sebelum,maks); }
  /* Tulis ulang hanya kalau formatnya memang berubah (titik ribuan
     muncul atau hilang, nol di depan dibuang). Menulis nilai yang
     sama ke kolom yang sedang diketik bisa mengganggu papan tombol
     di HP tanpa guna. */
  var tampil = uang ? fmtUang(digits) : digits;
  if (el.value!==tampil) el.value=tampil;
  var pos=posisiSesudahDigit(el.value, sebelum);
  if (el.selectionStart!==pos || el.selectionEnd!==pos)
    try{ el.setSelectionRange(pos,pos); }catch(err){}
  return digits;
}
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function cleanName(v){ return String(v||"").trim().replace(/\s+/g," "); }
function normName(v){ return cleanName(v).toLowerCase(); }
function awalHari(ts){ var d=new Date(ts); d.setHours(0,0,0,0); return d.getTime(); }
function tgl(ts){ return new Date(ts).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}); }
function tglJam(ts){ return tgl(ts)+" · "+new Date(ts).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":"); }
function isoHari(ts){ var d=new Date(ts); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }

/* ---------- data contoh ---------- */
function prng(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

function buatTx(id, ts, baris, discPct, ekstra){
  var sub=0; baris.forEach(function(b){ sub+=b.price*b.qty; });
  var discAmt=Math.round(sub*discPct/100);
  var tx={id:id,ts:ts,items:baris,subtotal:sub,discPct:discPct,discAmt:discAmt,total:sub-discAmt,
    method:"tunai",paidNow:sub-discAmt,customer:null,hutang:null,cashGiven:null,change:null,
    pembulatan:0,totalDibayar:sub-discAmt};
  if (ekstra) for (var k in ekstra) tx[k]=ekstra[k];
  return tx;
}
function barisDari(p,qty){ return {pid:p.id,nm:p.nm,unit:p.unit,price:p.price,cost:p.cost,qty:qty,art:p.art,curah:!!p.curah}; }

function dataContoh(){
  var produk=KATALOG.map(function(c,i){
    return {id:i+1,nm:c[0],cat:c[1],unit:c[2],price:c[3],cost:c[4],stock:c[5],art:c[6],
      minStok:MIN_STOK_BAWAAN, curah:i===0, kode:"WRG-"+String(i+1).padStart(4,"0")};
  });
  var perNama={}; produk.forEach(function(p){ perNama[p.nm]=p; });
  var rnd=prng(20261221), txs=[], id=1, hari=86400000, kini=Date.now();
  /* barang yang paling sering dibeli di warung */
  var laris=["Mie goreng","Mie goreng","Mie kuah ayam","Kopi hitam sachet","Kopi hitam sachet",
    "Kopi susu sachet","Telur ayam","Telur ayam","Air mineral 600 ml","Sampo sachet",
    "Beras premium curah","Wafer cokelat","Kacang gurih","Es krim stick cokelat","Teh celup isi 25",
    "Saus sambal sachet","Minyak goreng 1 L","Gula pasir 1 kg","Permen kopi","Keripik kentang 68 g",
    "Air galon 19 L (isi ulang)","Sabun mandi batang","Roti tawar","Susu kental manis kaleng",
    "Tisu wajah 250 lembar","Gas LPG 3 kg (isi ulang)","Kecap manis 275 ml","Deterjen bubuk 800 g",
    "Minyak kayu putih 30 ml","Sarden kaleng 155 g"];
  function pilih(){ return perNama[laris[Math.floor(rnd()*laris.length)]]; }
  for (var d=13; d>=0; d--){
    var jumlah = d===0 ? 5 : 7+Math.floor(rnd()*6);
    for (var i=0;i<jumlah;i++){
      var n=1+Math.floor(rnd()*3.2), pakai={}, baris=[];
      for (var j=0;j<n;j++){
        var p=pilih(); if (pakai[p.id]) continue; pakai[p.id]=1;
        var qty = p.price<=2000 ? 1+Math.floor(rnd()*5) : p.price<=6000 ? 1+Math.floor(rnd()*4) : 1+Math.floor(rnd()*2);
        baris.push(barisDari(p,qty));
      }
      if (!baris.length) continue;
      var jam = d===0 ? Math.max(6, new Date(kini).getHours()-5+i) : 6+Math.floor(rnd()*15);
      var ts=awalHari(kini-d*hari)+Math.min(jam,21)*3600000+Math.floor(rnd()*59)*60000;
      if (ts>kini) ts=kini-(jumlah-i)*37*60000;
      var r=rnd(), m = r<0.62?"tunai":r<0.8?"qris":r<0.92?"ewallet":"transfer";
      var tx=buatTx(id++,ts,baris, rnd()<0.08?5:0,{method:m});
      if (m==="tunai"){ tx.cashGiven=Math.ceil(tx.total/10000)*10000||10000; tx.change=tx.cashGiven-tx.total; }
      txs.push(tx);
    }
  }
  /* Tiga hutang lama yang semuanya sudah lunas. Tampilan pertama
     tidak menekan pengunjung dengan sisa hutang; riwayat lunasnya
     tetap kelihatan di Riwayat dan Laporan. */
  function hutangContoh(hariLalu, barisSpec, nama, dibayar, tempoHari, cicilan){
    var baris=barisSpec.map(function(s){ return barisDari(perNama[s[0]],s[1]); });
    var ts=awalHari(kini-hariLalu*hari)+10*3600000+15*60000;
    var tx=buatTx(id++,ts,baris,0,{method:"tunai",customer:nama});
    var sisa=tx.total-dibayar;
    var payments=(cicilan||[]).map(function(c){ return {ts:Math.min(awalHari(kini-c[0]*hari)+16*3600000,kini-30*60000),amt:c[1],method:c[2]}; });
    payments.forEach(function(p){ sisa-=p.amt; });
    tx.paidNow=dibayar;
    tx.hutang={awal:tx.total-dibayar,sisa:sisa,jatuhTempo:awalHari(kini+tempoHari*hari),payments:payments};
    txs.push(tx); return tx;
  }
  hutangContoh(9, [["Beras premium curah",2],["Minyak goreng 1 L",1]], "Bu Sari", 0, 5, [[3,49000,"tunai"]]);   /* 49.000, lunas dicicil sekali */
  hutangContoh(5, [["Mie goreng",5],["Telur ayam",10],["Kopi hitam sachet",6]], "Pak Dedi", 10000, 7, [[2,10000,"tunai"],[1,36500,"tunai"]]); /* 56.500, lunas */
  hutangContoh(1, [["Air galon 19 L (isi ulang)",1],["Mie goreng",2],["Sampo sachet",4]], "Mbak Rina", 0, 7, [[0,31000,"tunai"]]); /* 31.000, lunas hari ini */
  txs.sort(function(a,b){ return a.ts-b.ts; });
  txs.forEach(function(t,i){ t.id=i+1; });
  /* Pembulatan tunai mati secara bawaan; pemilik yang menyalakannya. */
  return {produk:produk, txs:txs, nextId:txs.length+1, pengaturan:{hutang:false,pembulatan:0}};
}

/* ---------- simpan di browser pengunjung ---------- */
var memori=null;
function muat(){
  try{ var s=localStorage.getItem(KUNCI); if (s){ var d=JSON.parse(s);
    if (d && d.produk && d.txs){
      /* Data demo lama belum punya pengaturan: hutang dan pembulatan
         dianggap mati. Sisa hutang lama tidak dihapus dan tetap
         bisa ditagih. Stok minimum yang belum ada diisi bawaannya. */
      if (!d.pengaturan) d.pengaturan={hutang:false,pembulatan:0};
      if (typeof d.pengaturan.hutang!=="boolean") d.pengaturan.hutang=false;
      if ([0,100,500].indexOf(d.pengaturan.pembulatan)<0) d.pengaturan.pembulatan=0;
      d.produk.forEach(function(p,i){
        if (typeof p.minStok!=="number") p.minStok=MIN_STOK_BAWAAN;
        if (typeof p.curah!=="boolean") p.curah=(i===0);
        if (!p.kode) p.kode="WRG-"+String(p.id).padStart(4,"0");
      });
      simpan(d);
      return d;
    } } }catch(e){}
  if (memori) return memori;
  var d=dataContoh(); simpan(d); return d;
}
function simpan(d){ memori=d; try{ localStorage.setItem(KUNCI, JSON.stringify(d)); }catch(e){} }
var DB=muat();

/* ---------- hitungan & aturan ---------- */
function produk(id){ for (var i=0;i<DB.produk.length;i++) if (DB.produk[i].id===id) return DB.produk[i]; return null; }
function hutangBelumLunas(){ return DB.txs.filter(function(t){ return t.hutang && t.hutang.sisa>0; }); }
function hutangAktif(nama){
  var n=normName(nama); if (!n) return null;
  var h=hutangBelumLunas();
  for (var i=0;i<h.length;i++) if (normName(h[i].customer)===n) return h[i];
  return null;
}
function hutangDiizinkan(){ return !!(DB.pengaturan && DB.pengaturan.hutang); }
function aturHutang(hidup){
  if (!DB.pengaturan) DB.pengaturan={hutang:false,pembulatan:0};
  DB.pengaturan.hutang=!!hidup; simpan(DB); return DB.pengaturan.hutang;
}
/* Pembulatan tunai: pilihan pemilik, mati secara bawaan (0), atau
   dibulatkan ke Rp100 / Rp500 terdekat. Hanya untuk pembayaran
   tunai lunas; QRIS, e-wallet, transfer, dan hutang tetap persis. */
function langkahPembulatan(){
  var v=DB.pengaturan?DB.pengaturan.pembulatan:0;
  return (v===100||v===500)?v:0;
}
function aturPembulatan(v){
  if (!DB.pengaturan) DB.pengaturan={hutang:false,pembulatan:0};
  DB.pengaturan.pembulatan=(v===100||v===500)?v:0; simpan(DB);
  return DB.pengaturan.pembulatan;
}
function totalDibulatkan(total){
  var langkah=langkahPembulatan();
  if (!langkah || !(total>0)) return total;
  return Math.max(langkah, Math.round(total/langkah)*langkah);
}
function minStok(p){ return typeof p.minStok==="number"?p.minStok:MIN_STOK_BAWAAN; }
function stokMenipis(p){ return p.stock<=minStok(p); }
function aturMinStok(id, nilai){
  var p=produk(id); if (!p) return null;
  p.minStok=Math.max(0, Math.min(999, Math.round(nilai)));
  simpan(DB); return p.minStok;
}
function modalTx(t){ return t.items.reduce(function(s,b){ return s+b.cost*b.qty; },0); }
function ringkas(txs){
  var omzet=0,modal=0;
  txs.forEach(function(t){ omzet+=t.total; modal+=modalTx(t); });
  return {omzet:omzet,modal:modal,laba:omzet-modal,n:txs.length};
}
/* Satu pintu checkout. Kalau ada aturan yang dilanggar, tidak ada
   transaksi yang dibuat dan stok tidak berkurang. */
function checkout(o){
  var baris=[];
  for (var pid in o.cart){
    var p=produk(+pid), qty=o.cart[pid];
    if (!p || qty<=0) continue;
    if (p.curah){
      qty=bulatkan2(qty);
      if (qty<0.1) return {error:p.nm+" ditimbang mulai 0,1 kg. Tambah sedikit lagi, atau keluarkan dari keranjang."};
    } else if (qty!==Math.round(qty)){
      return {error:p.nm+" dijual per "+p.unit+" utuh, tidak bisa pecahan. Bulatkan jumlahnya di keranjang."};
    }
    if (qty>p.stock) return {error:"Stok "+p.nm+" tinggal "+fmtQty(p.stock)+" "+p.unit+". Kurangi jumlahnya di keranjang."};
    baris.push(barisDari(p,qty));
  }
  if (!baris.length) return {error:"Keranjangnya masih kosong."};
  if (!(o.discPct>=0) || o.discPct>DISKON_MAX)
    return {error:"Diskon kasir maksimal "+DISKON_MAX+"%. Diskon lebih besar butuh PIN pemilik di aplikasi aslinya."};
  var tx=buatTx(DB.nextId, Date.now(), baris, o.discPct||0, {method:o.method});
  if (tx.total<=0) return {error:"Total belanja tidak boleh nol."};

  if (o.mode==="hutang"){
    if (!hutangDiizinkan())
      return {error:"Hutang pelanggan sedang dimatikan. Pemilik warung bisa menyalakannya di Pengaturan demo; selama mati, belanja harus dibayar lunas."};
    var nama=cleanName(o.customer);
    if (!nama) return {error:"Isi dulu nama pelanggannya, supaya hutangnya tercatat atas nama siapa."};
    var dibayar=Math.max(0, Math.round(o.paidNow||0));
    if (dibayar>=tx.total) return {error:"Yang dibayar sekarang sudah menutup total belanja. Pakai Bayar lunas saja."};
    var sisa=tx.total-dibayar;
    if (sisa>HUTANG_MAX)
      return {error:"Sekali hutang maksimal "+rp(HUTANG_MAX)+", sedangkan sisanya "+rp(sisa)+". Minta dibayar sekarang minimal "+rp(sisa-HUTANG_MAX)+" lagi supaya sisanya masuk batas."};
    var lama=hutangAktif(nama);
    if (lama)
      return {error:nama+" masih punya hutang "+rp(lama.hutang.sisa)+" yang belum lunas (jatuh tempo "+tgl(lama.hutang.jatuhTempo)+"). Lunasi dulu yang lama, baru bisa hutang lagi."};
    if (!o.jatuhTempo) return {error:"Pilih dulu tanggal jatuh temponya."};
    tx.customer=nama; tx.paidNow=dibayar;
    tx.hutang={awal:sisa,sisa:sisa,jatuhTempo:awalHari(o.jatuhTempo),payments:[]};
    if (dibayar>0 && o.method==="tunai" && o.cashGiven!=null && o.cashGiven!==""){
      if (+o.cashGiven<dibayar) return {error:"Uang yang diterima kurang dari yang dibayar sekarang ("+rp(dibayar)+")."};
      tx.cashGiven=+o.cashGiven; tx.change=tx.cashGiven-dibayar;
    }
  } else {
    tx.paidNow=tx.total;
    if (o.method==="tunai"){
      /* Pembulatan hanya di sini: tunai dan lunas. Selisihnya
         tercatat di transaksi dan struk, kembalian dihitung dari
         total yang sudah dibulatkan. */
      tx.totalDibayar=totalDibulatkan(tx.total);
      tx.pembulatan=tx.totalDibayar-tx.total;
      tx.paidNow=tx.totalDibayar;
      var g=+o.cashGiven;
      if (!g || g<tx.totalDibayar)
        return {error:"Uang yang diterima masih kurang. Yang harus dibayar "+rp(tx.totalDibayar)
          +(tx.pembulatan?" (total "+rp(tx.total)+" dibulatkan tunai)":"")+"."};
      tx.cashGiven=g; tx.change=g-tx.totalDibayar;
    }
  }
  baris.forEach(function(b){ var pr=produk(b.pid); pr.stock=bulatkan2(pr.stock-b.qty); });
  DB.txs.push(tx); DB.nextId++; simpan(DB);
  return {tx:tx};
}
function bayarCicilan(txId, amt, method){
  var tx=null; DB.txs.forEach(function(t){ if (t.id===txId) tx=t; });
  if (!tx || !tx.hutang || tx.hutang.sisa<=0) return {error:"Hutang ini sudah lunas."};
  amt=Math.round(+amt||0);
  if (amt<=0) return {error:"Isi dulu jumlah pembayarannya."};
  if (amt>tx.hutang.sisa) return {error:"Pembayaran melebihi sisa hutang ("+rp(tx.hutang.sisa)+")."};
  tx.hutang.payments.push({ts:Date.now(),amt:amt,method:method});
  tx.hutang.sisa-=amt; simpan(DB);
  return {tx:tx};
}
function resetDemo(){ DB=dataContoh(); simpan(DB); return DB; }

/* ---------- tampilan ---------- */
var ui={tab:"kasir",cat:"Semua",q:"",cart:{},disc:"",modal:null,pay:null,cicil:null,openTx:null,periode:"7",salin:"",
  receipt:null,strukBaru:true,cetak:{buka:false,kertas:58,diunduh:false},
  curah:null,label:null,wa:{buka:false,nomor:""}};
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
function tambah(id,delta){
  var p=produk(id), q=bulatkan2((ui.cart[id]||0)+delta);
  if (q>p.stock) q=p.stock;
  if (q<=0) delete ui.cart[id]; else ui.cart[id]=q;
  render();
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
function setTeks(el, teks){ if (el && el.textContent!==teks) el.textContent=teks; }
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
    return '<button class="cat" data-act="cat" data-v="'+esc(c)+'" aria-pressed="'+(ui.cat===c)+'">'+esc(c)+'</button>';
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
      teks=(p.nm+" "+p.cat+(p.curah?" curah timbang":"")).toLowerCase(), cocok=cocokCari(teks,q);
    if (cocok) ada=true;
    return '<button class="card" data-act="add" data-id="'+p.id+'" data-cari="'+esc(teks)+'" '
      +(habis?"disabled ":"")+(cocok?"":"hidden ")
      +'aria-label="'+(p.curah?"Timbang "+esc(p.nm):"Tambah "+esc(p.nm)+" ke keranjang")+'">'
      +(q2?'<span class="qty">'+fmtQty(q2)+'</span>':"")
      +'<span class="art">'+art(p.art)+'</span>'
      +'<span class="nm">'+esc(p.nm)+(p.curah?' <span class="pill blue">Curah</span>':"")+'</span>'
      +'<span class="pr">'+rp(p.price)+' <span>/ '+esc(p.unit)+'</span></span>'
      +'<span class="st'+(habis?" out":menipis?" low":"")+'">'
      +(habis?"Stok habis":menipis?"Tinggal "+fmtQty(p.stock)+" "+esc(p.unit)+" · min. "+fmtQty(minStok(p))
        :"Stok "+fmtQty(p.stock)+" "+esc(p.unit))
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
  var h='<div class="cart-h"><h2>Keranjang</h2>'+(k.n?'<span class="c">'+k.jenis+' macam barang</span>':"")
    +(k.n?'<button class="btn small" style="margin-left:auto" data-act="clear-cart">Kosongkan</button>':"")+'</div>';
  if (!k.baris.length)
    return h+'<div class="cart-empty">Belum ada barang.<br>Ketuk kartu barang untuk mulai jualan.</div>';
  h+='<div class="cart-items">'+k.baris.map(function(b){
    var penuh=b.qty>=b.p.stock;
    return '<div class="ci"><div class="art">'+art(b.p.art)+'</div><div style="flex:1;min-width:0">'
      +'<div class="nm">'+esc(b.p.nm)+'</div><div class="un">'+rp(b.p.price)+' / '+esc(b.p.unit)+(penuh?' · semua stok sudah masuk keranjang':"")+'</div>'
      +'<div class="stepper"><button data-act="dec" data-id="'+b.p.id+'" aria-label="Kurangi '+esc(b.p.nm)+(b.p.curah?" setengah kg":"")+'">−</button>'
      +'<span class="q">'+fmtQty(b.qty)+(b.p.curah?" kg":"")+'</span>'
      +'<button data-act="inc" data-id="'+b.p.id+'" aria-label="Tambah '+esc(b.p.nm)+(b.p.curah?" setengah kg":"")+'" '+(penuh?'disabled style="opacity:.35"':"")+'>+</button></div></div>'
      +'<div class="lt">'+rp(b.p.price*b.qty)+'</div></div>';
  }).join("")+'</div>';
  h+='<div class="cart-f">'
    +'<div class="row"><span class="l">Subtotal</span><span>'+rp(k.sub)+'</span></div>'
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
    return '<button class="chip" data-act="method" data-v="'+m[0]+'" aria-pressed="'+(p.method===m[0])+'">'+m[1]+'</button>';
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
      +'<div class="row total" style="font-size:15px"><span>Total dibayar</span><span>'+rp(dibulatkan)+'</span></div>'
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
  if (t.paidNow>0) rows.push(["Dibayar ("+namaMetode(t.method)+")", rp(t.paidNow), false]);
  if (t.cashGiven){ rows.push(["Uang diterima", rp(t.cashGiven), false]); rows.push(["Kembalian", rp(t.change), false]); }
  rows.push(["Hutang", rp(t.hutang.awal), false]);
  if (cicil>0) rows.push(["Sudah dicicil", rp(cicil), false]);
  rows.push([t.hutang.sisa===0?"Hutang lunas":"Sisa hutang", rp(t.hutang.sisa), true]);
  return rows;
}
function teksStruk(t){
  var L=[], w=32;
  function garis(c){ return new Array(w+1).join(c||"-"); }
  function dua(a,b){ a=String(a); b=String(b); var s=w-a.length-b.length; return s>0?a+new Array(s+1).join(" ")+b:a+"\n"+new Array(Math.max(w-b.length,0)+1).join(" ")+b; }
  L.push("      WARUNG KELONTONG");
  L.push("     struk demo — data contoh");
  L.push(garis("="));
  L.push(dua("No. #"+t.id, tglJam(t.ts).replace(" · "," ")));
  if (t.customer) L.push("Pelanggan: "+t.customer);
  L.push(garis());
  t.items.forEach(function(b){
    L.push(b.nm);
    L.push(dua("  "+fmtQty(b.qty)+(b.curah?" kg":"")+" x "+rp(b.price), rp(b.price*b.qty)));
  });
  L.push(garis());
  L.push(dua("Subtotal", rp(t.subtotal)));
  if (t.discAmt) L.push(dua("Diskon "+t.discPct+"%", "-"+rp(t.discAmt)));
  L.push(dua("TOTAL", rp(t.total)));
  if (t.hutang){
    barisHutang(t).forEach(function(r){ L.push(dua(r[2]?r[0].toUpperCase():r[0], r[1])); });
    L.push("Jatuh tempo: "+tgl(t.hutang.jatuhTempo));
  } else {
    if (t.pembulatan){
      L.push(dua("Pembulatan tunai", (t.pembulatan>0?"+":"-")+rp(Math.abs(t.pembulatan))));
      L.push(dua("Total dibayar", rp(t.totalDibayar)));
    }
    L.push(dua("Bayar ("+namaMetode(t.method)+")", rp(t.cashGiven||t.totalDibayar||t.total)));
    if (t.change!=null) L.push(dua("Kembalian", rp(t.change)));
    if (t.method!=="tunai") L.push("(dicatat di kasir)");
  }
  L.push(garis("="));
  L.push("   Terima kasih, sehat selalu.");
  return L.join("\n");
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
    {text:"struk demo - data contoh", center:true},
    {text:"No. #"+t.id, center:true},
    {text:asciiStruk(tglJam(t.ts).replace(" · "," - ")), center:true},
    garis
  ];
  t.items.forEach(function(b){
    bungkus(b.nm).forEach(function(text){ lines.push({text:text}); });
    lines=lines.concat(pasangan(fmtQty(b.qty)+(b.curah?" kg":"")+" x "+rp(b.price), rp(b.price*b.qty)));
  });
  lines.push(garis);
  lines=lines.concat(pasangan("Subtotal", rp(t.subtotal)));
  if (t.discAmt) lines=lines.concat(pasangan("Diskon "+t.discPct+"%", "-"+rp(t.discAmt)));
  lines=lines.concat(pasangan("Total", rp(t.total), true));
  if (t.hutang){
    barisHutang(t).forEach(function(r){ lines=lines.concat(pasangan(r[0], r[1], r[2])); });
    if (t.customer) bungkus("Pelanggan: "+t.customer).forEach(function(text){ lines.push({text:text}); });
    bungkus("Jatuh tempo: "+tgl(t.hutang.jatuhTempo)).forEach(function(text){ lines.push({text:text}); });
  } else {
    if (t.pembulatan){
      lines=lines.concat(pasangan("Pembulatan tunai", (t.pembulatan>0?"+":"-")+rp(Math.abs(t.pembulatan))));
      lines=lines.concat(pasangan("Total dibayar", rp(t.totalDibayar), true));
    }
    lines=lines.concat(pasangan("Bayar ("+namaMetode(t.method)+")", rp(t.cashGiven||t.totalDibayar||t.total)));
    if (t.method==="tunai" && t.change!=null) lines=lines.concat(pasangan("Kembalian", rp(t.change), true));
    if (t.method!=="tunai") lines.push({text:"(dicatat di kasir)"});
  }
  lines.push(garis);
  bungkus("Terima kasih, sehat selalu.").forEach(function(text){ lines.push({text:text, center:true}); });
  return lines;
}
function pdfStruk(t, mm){
  mm = mm===80 ? 80 : 58;
  var lebar=mm*72/25.4, margin=mm===58?8:10, font=mm===58?8:9;
  var cols=Math.floor((lebar-margin*2)/(font*0.6));
  var lines=barisStrukPdf(t, cols), lineH=font*1.5;
  var tinggi=margin*2+lines.length*lineH+6;
  function escPdf(v){ return v.replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)"); }
  var isi=lines.map(function(l,n){
    var x=l.center?Math.max(margin,(lebar-l.text.length*font*0.6)/2):margin;
    var y=tinggi-margin-font-n*lineH;
    return "BT /"+(l.bold?"FB":"F")+" "+font+" Tf "+x.toFixed(1)+" "+y.toFixed(1)+" Td ("+escPdf(l.text)+") Tj ET";
  }).join("\n");
  var objek=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+lebar.toFixed(1)+" "+tinggi.toFixed(1)+"] /Contents 4 0 R /Resources << /Font << /F 5 0 R /FB 6 0 R >> >> >>",
    "<< /Length "+isi.length+" >>\nstream\n"+isi+"\nendstream",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>"
  ];
  var pdf="%PDF-1.4\n", offsets=[];
  objek.forEach(function(body,n){ offsets.push(pdf.length); pdf+=(n+1)+" 0 obj\n"+body+"\nendobj\n"; });
  var xref=pdf.length;
  pdf+="xref\n0 "+(objek.length+1)+"\n0000000000 65535 f \n";
  offsets.forEach(function(o){ pdf+=String(o).padStart(10,"0")+" 00000 n \n"; });
  pdf+="trailer\n<< /Size "+(objek.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
  return pdf;
}
function unduhPdfStruk(t, mm){
  var url=URL.createObjectURL(new Blob([pdfStruk(t,mm)],{type:"application/pdf"}));
  var a=document.createElement("a");
  a.href=url; a.download="struk-demo-"+t.id+"-"+mm+"mm.pdf";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); },4000);
}
/* Layar digambar ulang tiap ketukan, jadi panel kertas digulir
   terlihat lagi supaya pengguna tidak terlempar ke atas struk. */
function gulirKeCetak(){
  var kotak=document.getElementById("printbox");
  if (kotak) kotak.scrollIntoView({block:"nearest"});
}
/* Struk WhatsApp manual: demo hanya menyiapkan pesannya. WhatsApp
   terbuka dengan teks sudah terisi dan pengguna sendiri yang
   menekan tombol kirim di sana; tidak ada yang terkirim sendiri,
   dan nomornya tidak disimpan. */
function tautanWhatsApp(t, nomor){
  var teks="Halo, ini struk belanja di Warung Kelontong:\n\n"+teksStruk(t);
  var digit=String(nomor||"").replace(/\D/g,"");
  if (digit.indexOf("0")===0) digit="62"+digit.slice(1);
  return "https://wa.me/"+digit+"?text="+encodeURIComponent(teks);
}
