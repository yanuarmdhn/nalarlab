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
function metodeValid(m){ for (var i=0;i<METODE.length;i++) if (METODE[i][0]===m) return true; return false; }
/* Daftar putih: metode di luar METODE tidak pernah ditampilkan apa
   adanya, jadi string jahat di data tidak bisa jadi HTML. */
function namaMetode(m){ if (m==="tunai") return L("Tunai","Cash"); for (var i=0;i<METODE.length;i++) if (METODE[i][0]===m) return METODE[i][1]; return L("Lainnya","Other"); }
function rp(n){ return "Rp " + Math.round(n).toLocaleString("id-ID"); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function cleanName(v){ return String(v||"").trim().replace(/\s+/g," ").slice(0,60); }
function normName(v){ return cleanName(v).toLowerCase().replace(/[.,\s]+$/,""); }
function awalHari(ts){ var d=new Date(ts); d.setHours(0,0,0,0); return d.getTime(); }
function tgl(ts){ return new Date(ts).toLocaleDateString(LANG==="en"?"en-GB":"id-ID",{day:"numeric",month:"short",year:"numeric"}); }
function tglJam(ts){ return tgl(ts)+" · "+new Date(ts).toLocaleTimeString(LANG==="en"?"en-GB":"id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":"); }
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
/* Kasir Warung Kelontong — demo statis, versi preview.
   Semua data contoh hidup di browser pengunjung. Tidak ada server,
   tidak ada pembayaran yang diproses. Aturan warungnya sama dengan
   aplikasi aslinya: hutang pelanggan mati secara bawaan dan hanya
   pemilik yang bisa menyalakannya; kalau hidup, sekali hutang
   maksimal Rp 50.000 dan satu hutang belum lunas per pelanggan.
   Diskon kasir maksimal 20%, keranjang
   dibatasi stok, dan transaksi yang sudah dibayar tidak dibatalkan.
   Preview ini menambahkan Paket Cepat (tombol nominal tunai,
   pembulatan tunai pilihan pemilik yang mati secara bawaan, struk
   WhatsApp yang dikirim manual, stok minimum per barang), jumlah
   label harga per barang, dan beras curah yang ditimbang. Minyak,
   gula, dan tepung tetap dijual per kemasan sebagai barang terpisah. */

var HUTANG_MAX = 50000, DISKON_MAX = 20, KUNCI = "kasir-warung-demo-v4";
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
function metodeValid(m){ for (var i=0;i<METODE.length;i++) if (METODE[i][0]===m) return true; return false; }
/* Daftar putih: metode di luar METODE tidak pernah ditampilkan apa
   adanya, jadi string jahat di data tidak bisa jadi HTML. */
function namaMetode(m){ if (m==="tunai") return L("Tunai","Cash"); for (var i=0;i<METODE.length;i++) if (METODE[i][0]===m) return METODE[i][1]; return L("Lainnya","Other"); }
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
function cleanName(v){ return String(v||"").trim().replace(/\s+/g," ").slice(0,60); }
function normName(v){ return cleanName(v).toLowerCase().replace(/[.,\s]+$/,""); }
function awalHari(ts){ var d=new Date(ts); d.setHours(0,0,0,0); return d.getTime(); }
function tgl(ts){ return new Date(ts).toLocaleDateString(LANG==="en"?"en-GB":"id-ID",{day:"numeric",month:"short",year:"numeric"}); }
function tglJam(ts){ return tgl(ts)+" · "+new Date(ts).toLocaleTimeString(LANG==="en"?"en-GB":"id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":"); }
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
  return {produk:produk, txs:txs, nextId:txs.length+1, opname:[], nextOpnameId:1, pengaturan:{hutang:false,pembulatan:0}};
}

/* ---------- simpan di browser pengunjung ---------- */
/* Data di browser pengunjung tidak dipercaya begitu saja. Bentuk
   tiap field diperiksa saat dimuat; satu saja meleset, seluruhnya
   dibuang dan demo mulai lagi dari data contoh yang bersih, bukan
   berhenti di tengah jalan sebelum tombol Reset sempat tampil.
   Field lama yang belum ada (pengaturan, opname, stok minimum)
   diisi bawaannya seperti migrasi sebelumnya. */
var OPNAME_MAKS=100000, UANG_MAKS=1000000000000;
function angkaDi(v,min,maks){ return typeof v==="number"&&isFinite(v)&&v>=min&&v<=maks; }
function idValid(v){ return angkaDi(v,1,1000000000)&&Math.round(v)===v; }
function teksDi(v,maks){ return typeof v==="string"&&v.length>0&&v.length<=maks; }
function tsValid(v,maksDepan){ return angkaDi(v,946684800000,Date.now()+maksDepan); }
function artValid(v){ return typeof v==="string"&&typeof ART!=="undefined"
  &&Object.prototype.hasOwnProperty.call(ART,v)&&typeof ART[v]==="string"; }
function dataBersih(d){
  if (!d||typeof d!=="object"||Array.isArray(d)) return null;
  if (!Array.isArray(d.produk)||!d.produk.length||d.produk.length>500) return null;
  if (!Array.isArray(d.txs)||d.txs.length>10000) return null;
  var produk=[], idProduk=new Set();
  for (var i=0;i<d.produk.length;i++){
    var pr=d.produk[i];
    if (!pr||typeof pr!=="object"||!idValid(pr.id)||idProduk.has(pr.id)) return null;
    if (!teksDi(pr.nm,120)||!teksDi(pr.cat,40)||!teksDi(pr.unit,30)) return null;
    if (!angkaDi(pr.price,0,100000000)||!angkaDi(pr.cost,0,100000000)) return null;
    if (!angkaDi(pr.stock,0,OPNAME_MAKS)) return null;
    if (pr.minStok!=null&&!angkaDi(pr.minStok,0,999)) return null;
    if (pr.curah!=null&&typeof pr.curah!=="boolean") return null;
    idProduk.add(pr.id);
    produk.push({id:pr.id,nm:pr.nm,cat:pr.cat,unit:pr.unit,price:pr.price,cost:pr.cost,
      stock:pr.stock,art:artValid(pr.art)?pr.art:"paket",
      minStok:pr.minStok==null?MIN_STOK_BAWAAN:Math.round(pr.minStok),
      curah:pr.curah==null?(i===0):pr.curah,
      kode:teksDi(pr.kode,30)?pr.kode:"WRG-"+String(pr.id).padStart(4,"0")});
  }
  var txs=[], idTx=new Set(), maksId=0;
  for (var j=0;j<d.txs.length;j++){
    var t=d.txs[j];
    if (!t||typeof t!=="object"||!idValid(t.id)||idTx.has(t.id)) return null;
    if (!tsValid(t.ts,366*86400000)||!metodeValid(t.method)) return null;
    if (!Array.isArray(t.items)||!t.items.length||t.items.length>500) return null;
    if (!angkaDi(t.subtotal,0,UANG_MAKS)||!angkaDi(t.discPct,0,DISKON_MAX)
      ||!angkaDi(t.discAmt,0,UANG_MAKS)||!angkaDi(t.total,0,UANG_MAKS)
      ||t.total>t.subtotal+1||!angkaDi(t.paidNow,0,UANG_MAKS)) return null;
    if (t.customer!=null&&!(typeof t.customer==="string"&&t.customer.length<=60)) return null;
    if (t.cashGiven!=null&&!angkaDi(t.cashGiven,0,UANG_MAKS)) return null;
    if (t.change!=null&&!angkaDi(t.change,0,UANG_MAKS)) return null;
    if (t.pembulatan!=null&&!angkaDi(t.pembulatan,-500,500)) return null;
    if (t.totalDibayar!=null&&!angkaDi(t.totalDibayar,0,UANG_MAKS)) return null;
    var items=[];
    for (var k=0;k<t.items.length;k++){
      var b=t.items[k];
      if (!b||typeof b!=="object"||!idValid(b.pid)||!teksDi(b.nm,120)||!teksDi(b.unit,30)) return null;
      if (!angkaDi(b.price,0,100000000)||!angkaDi(b.cost,0,100000000)
        ||!angkaDi(b.qty,0.000001,OPNAME_MAKS)) return null;
      if (b.curah!=null&&typeof b.curah!=="boolean") return null;
      items.push({pid:b.pid,nm:b.nm,unit:b.unit,price:b.price,cost:b.cost,qty:b.qty,
        art:artValid(b.art)?b.art:"paket",curah:!!b.curah});
    }
    var hutang=null;
    if (t.hutang!=null){
      var hu=t.hutang;
      if (!hu||typeof hu!=="object"||!angkaDi(hu.awal,0,HUTANG_MAX)
        ||!angkaDi(hu.sisa,0,HUTANG_MAX)||hu.sisa>hu.awal+1
        ||!tsValid(hu.jatuhTempo,366*86400000)||!Array.isArray(hu.payments)
        ||hu.payments.length>1000) return null;
      var payments=[], dibayarCicil=0;
      for (var m=0;m<hu.payments.length;m++){
        var pay=hu.payments[m];
        if (!pay||typeof pay!=="object"||!tsValid(pay.ts,366*86400000)
          ||!angkaDi(pay.amt,0.000001,UANG_MAKS)||!metodeValid(pay.method)) return null;
        dibayarCicil+=pay.amt;
        payments.push({ts:pay.ts,amt:pay.amt,method:pay.method});
      }
      if (Math.abs(hu.awal-dibayarCicil-hu.sisa)>1) return null;
      hutang={awal:hu.awal,sisa:hu.sisa,jatuhTempo:hu.jatuhTempo,payments:payments};
    }
    idTx.add(t.id); if (t.id>maksId) maksId=t.id;
    txs.push({id:t.id,ts:t.ts,items:items,subtotal:t.subtotal,discPct:t.discPct,
      discAmt:t.discAmt,total:t.total,method:t.method,paidNow:t.paidNow,
      customer:t.customer==null?null:cleanName(t.customer),hutang:hutang,
      cashGiven:t.cashGiven==null?null:t.cashGiven,
      change:t.change==null?null:t.change,
      pembulatan:t.pembulatan==null?0:t.pembulatan,
      totalDibayar:t.totalDibayar==null?t.total:t.totalDibayar});
  }
  var opname=[], maksOp=0;
  if (d.opname!=null){
    if (!Array.isArray(d.opname)||d.opname.length>24) return null;
    for (var n=0;n<d.opname.length;n++){
      var o=d.opname[n];
      if (!o||typeof o!=="object"||!idValid(o.id)||!tsValid(o.ts,366*86400000)) return null;
      if (!Array.isArray(o.items)||o.items.length>500) return null;
      if (!angkaDi(o.cocok,0,500)||!angkaDi(o.kurang,0,500)||!angkaDi(o.lebih,0,500)
        ||!angkaDi(o.susut,0,UANG_MAKS)||!angkaDi(o.lebihNilai,0,UANG_MAKS)
        ||!angkaDi(o.bersih,-UANG_MAKS,UANG_MAKS)) return null;
      var oItems=[];
      for (var q=0;q<o.items.length;q++){
        var r=o.items[q];
        if (!r||typeof r!=="object"||!idValid(r.pid)||!teksDi(r.nm,120)||!teksDi(r.unit,30)) return null;
        if (!angkaDi(r.catatan,0,OPNAME_MAKS)||!angkaDi(r.fisik,0,OPNAME_MAKS)
          ||!angkaDi(r.selisih,-OPNAME_MAKS,OPNAME_MAKS)
          ||!angkaDi(r.modal,0,100000000)||!angkaDi(r.nilai,-UANG_MAKS,UANG_MAKS)) return null;
        if (["cocok","kurang","lebih","belum"].indexOf(r.status)<0) return null;
        oItems.push({pid:r.pid,nm:r.nm,unit:r.unit,curah:!!r.curah,catatan:r.catatan,
          fisik:r.fisik,selisih:r.selisih,modal:r.modal,nilai:r.nilai,status:r.status});
      }
      if (o.id>maksOp) maksOp=o.id;
      opname.push({id:o.id,ts:o.ts,items:oItems,cocok:o.cocok,kurang:o.kurang,
        lebih:o.lebih,susut:o.susut,lebihNilai:o.lebihNilai,bersih:o.bersih});
    }
  }
  var pengaturan={hutang:false,pembulatan:0};
  if (d.pengaturan!=null){
    if (typeof d.pengaturan!=="object") return null;
    if (d.pengaturan.hutang!=null&&typeof d.pengaturan.hutang!=="boolean") return null;
    pengaturan.hutang=!!d.pengaturan.hutang;
    pengaturan.pembulatan=[0,100,500].indexOf(d.pengaturan.pembulatan)>=0?d.pengaturan.pembulatan:0;
  }
  return {produk:produk,txs:txs,
    nextId:idValid(d.nextId)&&d.nextId>maksId?d.nextId:maksId+1,
    opname:opname,
    nextOpnameId:idValid(d.nextOpnameId)&&d.nextOpnameId>maksOp?d.nextOpnameId:maksOp+1,
    pengaturan:pengaturan};
}
var memori=null;
function muat(){
  try{ var s=localStorage.getItem(KUNCI);
    if (s){ var bersih=dataBersih(JSON.parse(s));
      if (bersih){ simpan(bersih); return bersih; } }
  }catch(e){}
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
  if (!langkah || !isFinite(total) || !(total>0)) return total;
  var hasil=Math.round(total/langkah)*langkah;
  /* Terdekat sungguhan: total sangat kecil tidak melonjak satu
     langkah penuh, dan tidak dibulatkan jadi gratis. */
  return hasil>0?hasil:total;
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
  if (!o||typeof o!=="object"||!o.cart||typeof o.cart!=="object")
    return {error:trText("Keranjangnya masih kosong.")};
  if (!metodeValid(o.method))
    return {error:trText("Cara bayar itu tidak dikenal. Pilih Tunai, QRIS, E-wallet, atau Transfer.")};
  if (o.mode!=="lunas"&&o.mode!=="hutang")
    return {error:trText("Cara bayar itu tidak dikenal. Pilih Tunai, QRIS, E-wallet, atau Transfer.")};
  var baris=[];
  for (var pid in o.cart){
    var p=produk(+pid), qty=o.cart[pid];
    if (!p) continue;
    if (!isFinite(qty)||qty>OPNAME_MAKS)
      return {error:trText("Jumlah barang di keranjang tidak masuk akal. Periksa lagi jumlahnya.")};
    if (qty<=0) continue;
    if (p.curah){
      qty=bulatkan2(qty);
      if (qty<0.1) return {error:trText(p.nm+" ditimbang mulai 0,1 kg. Tambah sedikit lagi, atau keluarkan dari keranjang.")};
    } else if (qty!==Math.round(qty)){
      return {error:trText(p.nm+" dijual per "+p.unit+" utuh, tidak bisa pecahan. Bulatkan jumlahnya di keranjang.")};
    }
    if (qty>p.stock) return {error:trText("Stok "+p.nm+" tinggal "+fmtQty(p.stock)+" "+p.unit+". Kurangi jumlahnya di keranjang.")};
    baris.push(barisDari(p,qty));
  }
  if (!baris.length) return {error:trText("Keranjangnya masih kosong.")};
  if (!isFinite(o.discPct) || !(o.discPct>=0) || o.discPct>DISKON_MAX)
    return {error:trText("Diskon kasir maksimal "+DISKON_MAX+"%. Diskon lebih besar butuh PIN pemilik di aplikasi aslinya.")};
  var tx=buatTx(DB.nextId, Date.now(), baris, o.discPct||0, {method:o.method});
  if (tx.total<=0) return {error:trText("Total belanja tidak boleh nol.")};

  if (o.mode==="hutang"){
    if (!hutangDiizinkan())
      return {error:trText("Hutang pelanggan sedang dimatikan. Pemilik warung bisa menyalakannya di Pengaturan demo; selama mati, belanja harus dibayar lunas.")};
    var nama=cleanName(o.customer);
    if (!nama) return {error:trText("Isi dulu nama pelanggannya, supaya hutangnya tercatat atas nama siapa.")};
    if (o.paidNow!=null&&!isFinite(o.paidNow)) return {error:trText("Jumlah yang dibayar sekarang tidak masuk akal. Periksa lagi angkanya.")};
    var dibayar=Math.max(0, Math.round(o.paidNow||0));
    if (dibayar>=tx.total) return {error:trText("Yang dibayar sekarang sudah menutup total belanja. Pakai Bayar lunas saja.")};
    var sisa=tx.total-dibayar;
    if (sisa>HUTANG_MAX)
      return {error:trText("Sekali hutang maksimal "+rp(HUTANG_MAX)+", sedangkan sisanya "+rp(sisa)+". Minta dibayar sekarang minimal "+rp(sisa-HUTANG_MAX)+" lagi supaya sisanya masuk batas.")};
    var lama=hutangAktif(nama);
    if (lama)
      return {error:trText(nama+" masih punya hutang "+rp(lama.hutang.sisa)+" yang belum lunas (jatuh tempo "+tgl(lama.hutang.jatuhTempo)+"). Lunasi dulu yang lama, baru bisa hutang lagi.")};
    if (!o.jatuhTempo||!isFinite(o.jatuhTempo)) return {error:trText("Pilih dulu tanggal jatuh temponya.")};
    if (awalHari(o.jatuhTempo)<awalHari(Date.now()))
      return {error:trText("Tanggal jatuh temponya sudah lewat. Pilih tanggal hari ini atau sesudahnya.")};
    if (awalHari(o.jatuhTempo)>awalHari(Date.now()+90*86400000))
      return {error:trText("Jatuh tempo hutang paling jauh 90 hari. Pilih tanggal yang lebih dekat.")};
    tx.customer=nama; tx.paidNow=dibayar;
    tx.hutang={awal:sisa,sisa:sisa,jatuhTempo:awalHari(o.jatuhTempo),payments:[]};
    if (dibayar>0 && o.method==="tunai" && o.cashGiven!=null && o.cashGiven!==""){
      if (!isFinite(+o.cashGiven)||+o.cashGiven>UANG_MAKS) return {error:trText("Uang yang diterima tidak masuk akal. Periksa lagi angkanya.")};
      if (+o.cashGiven<dibayar) return {error:trText("Uang yang diterima kurang dari yang dibayar sekarang ("+rp(dibayar)+").")};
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
      if (!isFinite(g)||g>UANG_MAKS)
        return {error:trText("Uang yang diterima tidak masuk akal. Periksa lagi angkanya.")};
      if (!g || g<tx.totalDibayar)
        return {error:trText("Uang yang diterima masih kurang. Yang harus dibayar "+rp(tx.totalDibayar)
          +(tx.pembulatan?" (total "+rp(tx.total)+" dibulatkan tunai)":"")+".")};
      tx.cashGiven=g; tx.change=g-tx.totalDibayar;
    }
  }
  baris.forEach(function(b){ var pr=produk(b.pid); pr.stock=bulatkan2(pr.stock-b.qty); });
  DB.txs.push(tx); DB.nextId++; simpan(DB);
  return {tx:tx};
}
function bayarCicilan(txId, amt, method){
  if (!metodeValid(method))
    return {error:trText("Cara bayar itu tidak dikenal. Pilih Tunai, QRIS, E-wallet, atau Transfer.")};
  if (!isFinite(+amt)||+amt>UANG_MAKS)
    return {error:trText("Jumlah pembayarannya tidak masuk akal. Periksa lagi angkanya.")};
  var tx=null; DB.txs.forEach(function(t){ if (t.id===txId) tx=t; });
  if (!tx || !tx.hutang || tx.hutang.sisa<=0) return {error:trText("Hutang ini sudah lunas.")};
  amt=Math.round(+amt||0);
  if (amt<=0) return {error:trText("Isi dulu jumlah pembayarannya.")};
  if (amt>tx.hutang.sisa) return {error:trText("Pembayaran melebihi sisa hutang ("+rp(tx.hutang.sisa)+").")};
  tx.hutang.payments.push({ts:Date.now(),amt:amt,method:method});
  tx.hutang.sisa-=amt; simpan(DB);
  return {tx:tx};
}
function resetDemo(){ DB=dataContoh(); simpan(DB); return DB; }

/* ---------- stok opname ----------
   Hitung buta: yang memegang rak memasukkan jumlah fisik tanpa
   melihat catatan, supaya hitungannya tidak mengejar angka catatan.
   Daftar barang, stok catatan, dan harga modal semuanya membaca
   data Kasir yang sama, jadi penjualan yang baru terjadi langsung
   mengubah angka yang dibandingkan. Beras curah boleh pecahan kg,
   barang kemasan harus utuh. Persetujuan pemilik mengganti stok
   Kasir mengikuti fisik dan mencatat susutnya; riwayatnya ikut
   tersimpan di browser pengunjung bersama data demo lainnya.
   Di aplikasi aslinya menu ini terkunci PIN pemilik dan tersembunyi
   di mode kasir. Demo ini tidak meniru PIN itu. */
function opnameRiwayat(){ return Array.isArray(DB.opname)?DB.opname:[]; }
function selisihOpname(hitung){
  var rows=DB.produk.map(function(p){
    var fisik=hitung&&hitung[p.id]!==""&&hitung[p.id]!=null?+hitung[p.id]:NaN;
    var sel=isFinite(fisik)?bulatkan2(fisik-p.stock):NaN;
    return {pid:p.id,nm:p.nm,unit:p.unit,curah:!!p.curah,catatan:p.stock,fisik:fisik,
      selisih:sel,modal:p.cost,nilai:isFinite(sel)?Math.round(sel*p.cost):NaN,
      status:!isFinite(sel)?"belum":sel<0?"kurang":sel>0?"lebih":"cocok"};
  });
  var t={rows:rows,cocok:0,kurang:0,lebih:0,belum:0,susut:0,lebihNilai:0,bersih:0};
  rows.forEach(function(r){
    if (r.status==="cocok") t.cocok++;
    else if (r.status==="kurang"){ t.kurang++; t.susut+=-r.nilai; }
    else if (r.status==="lebih"){ t.lebih++; t.lebihNilai+=r.nilai; }
    else t.belum++;
  });
  t.bersih=t.susut-t.lebihNilai;
  t.rows=rows.slice().sort(function(a,b){
    var na=isFinite(a.nilai)?Math.abs(a.nilai):-1, nb=isFinite(b.nilai)?Math.abs(b.nilai):-1;
    return nb-na || a.pid-b.pid;
  });
  return t;
}
/* Angka fisik yang jauh melampaui catatan hampir selalu salah
   ketik (nol kebanyakan). Bukan dilarang, tapi persetujuannya
   minta ketukan kedua sesudah peringatan, supaya stok tidak
   tertimpa angka yang tidak disengaja. */
function opnameJanggal(t){
  return t.rows.filter(function(r){ return isFinite(r.fisik)&&r.fisik>50&&r.fisik>r.catatan*5+50; });
}
function setujuiOpname(hitung){
  for (var i=0;i<DB.produk.length;i++){
    var p=DB.produk[i], v=hitung?hitung[p.id]:null;
    if (v===""||v==null||!isFinite(+v)||+v<0)
      return {error:trText(p.nm+" belum terhitung. Selesaikan dulu hitungan raknya.")};
    if (+v>OPNAME_MAKS)
      return {error:trText(p.nm+" terhitung "+fmtQty(+v)+" "+p.unit+", itu di luar batas wajar rak warung. Periksa lagi hitungannya.")};
    if (!p.curah && +v!==Math.round(+v))
      return {error:trText(p.nm+" dihitung per "+p.unit+" utuh, tidak bisa pecahan.")};
  }
  var t=selisihOpname(hitung);
  var entry={id:DB.nextOpnameId||1,ts:Date.now(),items:t.rows,
    cocok:t.cocok,kurang:t.kurang,lebih:t.lebih,
    susut:t.susut,lebihNilai:t.lebihNilai,bersih:t.bersih};
  t.rows.forEach(function(r){ produk(r.pid).stock=bulatkan2(r.fisik); });
  if (!Array.isArray(DB.opname)) DB.opname=[];
  DB.opname.unshift(entry);
  if (DB.opname.length>24) DB.opname.length=24;
  DB.nextOpnameId=entry.id+1;
  simpan(DB);
  return {entry:entry};
}
function opnamePeriode(){
  var kini=Date.now(), daftar=opnameRiwayat();
  if (ui.periode==="hari") return daftar.filter(function(o){ return awalHari(o.ts)===awalHari(kini); });
  if (ui.periode==="7") return daftar.filter(function(o){ return o.ts>=awalHari(kini-6*86400000); });
  return daftar.slice();
}
function totalOpname(daftar){
  var t={n:daftar.length,susut:0,lebihNilai:0,bersih:0};
  daftar.forEach(function(o){ t.susut+=o.susut||0; t.lebihNilai+=o.lebihNilai||0; });
  t.bersih=t.susut-t.lebihNilai;
  return t;
}
function teksOpnameWA(t, disetujui, ts){
  var W=[L("Stok opname Warung Kelontong \u2014 ","Stock count, Warung Kelontong \u2014 ")+tglJam(ts||Date.now()),
    L(DB.produk.length+" barang dihitung: "+t.cocok+" cocok, "+t.kurang+" kurang, "+t.lebih+" lebih.",
      DB.produk.length+" items counted: "+t.cocok+" match, "+t.kurang+" short, "+t.lebih+" over."),
    L("Susut ","Shrinkage ")+rp(t.susut)+L(", lebih ",", over ")+rp(t.lebihNilai)+L(", bersih ",", net ")+(t.bersih<0?"\u2212":"")+rp(Math.abs(t.bersih))+"."];
  var selisih=t.rows.filter(function(r){ return r.status==="kurang"||r.status==="lebih"; });
  if (selisih.length){
    W.push(L("Yang selisih:","Where it differs:"));
    selisih.forEach(function(r){
      W.push("- "+namaTampil(r.nm)+L(": catatan ",": records ")+fmtQty(r.catatan)+" "+unitLabel(r.unit)
        +L(", fisik ",", shelf ")+fmtQty(r.fisik)+" "+unitLabel(r.unit)
        +" ("+statusLabel(r.status)+" "+fmtQty(Math.abs(r.selisih))+" "+unitLabel(r.unit)+", "+rp(Math.abs(r.nilai))+")");
    });
  } else W.push(L("Semua barang cocok dengan catatan.","Everything matches the records."));
  W.push(disetujui?L("Stok Kasir sudah diperbarui mengikuti hitungan fisik.",
      "Stock in Checkout has been updated to match the physical count.")
    :L("Belum disetujui, stok Kasir belum berubah.",
      "Not approved yet, stock in Checkout has not changed."));
  return W.join("\n");
}


/* ---------- bahasa: Indonesia dan English ----------
   Pilihan bahasa dibagi dengan landing Kasir: cookie nalarlab-lang
   di domain .nalarlab.loc.cc, localStorage sebagai cadangan, dan
   ?lang=id|en di alamat yang menang atas keduanya. Nama barang
   diterjemahkan di English (groceries, bukan staples: kata itu
   ambigu dengan alat kantor), nama Indonesianya tetap jadi kunci
   data dan tetap bisa dicari. Angka dan Rp tetap
   format Indonesia. Istilah warung kelontong dan hutang
   dipertahankan di English dan dijelaskan pada pemakaian pertama
   di banner Kasir. Curah tidak ikut: di English berasnya loose,
   sold by weight, ditimbang untuk tiap pembeli. Kata untuk
   grosir karungan sengaja tidak dipakai di sini. */
function bacaBahasa(){
  try{
    var q=new URLSearchParams(location.search).get("lang");
    if (q==="id"||q==="en") return q;
  }catch(e){}
  try{
    var m=document.cookie.match(/(?:^|;\s*)nalarlab-lang=(id|en)(?:;|$)/);
    if (m) return m[1];
  }catch(e){}
  try{
    var s=localStorage.getItem("nalarlab-lang");
    if (s==="id"||s==="en") return s;
  }catch(e){}
  return "id";
}
var LANG=bacaBahasa();
function simpanBahasa(){
  try{ localStorage.setItem("nalarlab-lang",LANG); }catch(e){}
  try{
    var host=location.hostname, domain="";
    if (host==="nalarlab.loc.cc" || /\.nalarlab\.loc\.cc$/.test(host))
      domain="; Domain=.nalarlab.loc.cc";
    document.cookie="nalarlab-lang="+LANG+"; Path=/; Max-Age=31536000; SameSite=Lax"
      +domain+(location.protocol==="https:"?"; Secure":"");
  }catch(e){}
  try{ history.replaceState(null,"","?lang="+LANG); }catch(e){}
}
try{
  if (new URLSearchParams(location.search).get("lang")===LANG) simpanBahasa();
}catch(e){}
function L(id,en){ return LANG==="en"?en:id; }
var CAT_EN={"Semua":"All","Sembako":"Groceries","Makanan":"Food","Jajan":"Snacks",
  "Minuman":"Drinks","Rumah Tangga":"Household","Perawatan":"Personal care"};
var UNIT_EN={"bungkus":"pack","butir":"each","pouch":"pouch","tabung":"cylinder",
  "botol":"bottle","kaleng":"can","batang":"bar","kotak":"box","galon":"gallon",
  "tube":"tube","sachet":"sachet","pcs":"pcs","kg":"kg"};
/* Nama barang di English. Kunci datanya tetap nama Indonesia,
   jadi stok, transaksi lama, dan riwayat opname tidak berubah;
   yang berganti hanya yang dibaca pengunjung. Kemasan gambarnya
   tetap sama. */
var NAMA_EN={"Beras premium curah":"Premium loose rice",
  "Beras premium":"Premium rice",
  "Minyak goreng 500 ml":"Cooking oil 500 ml",
  "Minyak goreng 1 L":"Cooking oil 1 L",
  "Minyak goreng 2 L":"Cooking oil 2 L",
  "Gula pasir 250 g":"Granulated sugar 250 g",
  "Gula pasir 500 g":"Granulated sugar 500 g",
  "Gula pasir 1 kg":"Granulated sugar 1 kg",
  "Telur ayam":"Chicken eggs",
  "Tepung terigu 500 g":"Wheat flour 500 g",
  "Tepung terigu 1 kg":"Wheat flour 1 kg",
  "Gas LPG 3 kg (isi ulang)":"LPG gas 3 kg (refill)",
  "Garam dapur 250 g":"Table salt 250 g",
  "Kecap manis 275 ml":"Sweet soy sauce 275 ml",
  "Saus sambal sachet":"Chilli sauce sachet",
  "Mie goreng":"Instant fried noodles",
  "Mie kuah ayam":"Chicken soup instant noodles",
  "Sarden kaleng 155 g":"Canned sardines 155 g",
  "Roti tawar":"White sandwich bread",
  "Biskuit kelapa":"Coconut biscuits",
  "Keripik kentang 68 g":"Potato crisps 68 g",
  "Wafer cokelat":"Chocolate wafer",
  "Cokelat susu 25 g":"Milk chocolate 25 g",
  "Permen kopi":"Coffee sweets",
  "Kacang gurih":"Savoury peanuts",
  "Air mineral 600 ml":"Mineral water 600 ml",
  "Air galon 19 L (isi ulang)":"19 L water gallon (refill)",
  "Teh botol 450 ml":"Bottled tea 450 ml",
  "Teh celup isi 25":"Tea bags, pack of 25",
  "Kopi hitam sachet":"Black coffee sachet",
  "Kopi susu sachet":"Milky coffee sachet",
  "Susu kental manis kaleng":"Canned sweetened condensed milk",
  "Es krim stick cokelat":"Chocolate ice cream stick",
  "Deterjen bubuk 800 g":"Laundry powder 800 g",
  "Sabun cuci piring 650 ml":"Dish soap 650 ml",
  "Tisu wajah 250 lembar":"Facial tissues, 250 sheets",
  "Obat nyamuk bakar":"Mosquito coils",
  "Korek api gas":"Gas lighter",
  "Sabun mandi batang":"Bar soap",
  "Sampo sachet":"Shampoo sachet",
  "Pasta gigi 75 g":"Toothpaste 75 g",
  "Minyak kayu putih 30 ml":"Cajuput oil 30 ml"};
var NAMA_EN_URUT=Object.keys(NAMA_EN).sort(function(a,b){ return b.length-a.length; });
function namaTampil(nm){ return LANG==="en"?(NAMA_EN[nm]||nm):nm; }
function namaEn(nm){ return NAMA_EN[nm]||""; }
function catLabel(c){ return LANG==="en"?(CAT_EN[c]||c):c; }
function unitLabel(u){ return LANG==="en"?(UNIT_EN[u]||u):u; }
function unitPlural(u,q){
  var s=UNIT_EN[u]||u;
  if (q===1 || /^(pcs|kg|each|sachet|pouch)$/.test(s)) return s;
  return s+"s";
}
function statusLabel(s){
  if (LANG!=="en") return s;
  return s==="kurang"?"short":s==="lebih"?"over":s==="cocok"?"matches":s;
}
/* Kalimat layar yang persis sama di kedua bahasa cukup satu baris di
   sini. Yang mengandung angka, nama, atau tanggal ditangani pola di
   bawahnya. English-nya ditulis sebagai kalimat orang warung, bukan
   terjemahan kata per kata. */
var TR={
"Kembali ke halaman produk":"Back to the product page",
"Beranda nalarlab":"nalarlab home",
"Kembali ke situs nalarlab":"Back to the nalarlab site",
"Demo portofolio nalarlab":"nalarlab portfolio demo",
"Pengaturan demo":"Demo settings",
"Cara bayar itu tidak dikenal. Pilih Tunai, QRIS, E-wallet, atau Transfer.":
"That way of paying is not one of the choices. Pick Cash, QRIS, E-wallet, or Transfer.",
"Jumlah barang di keranjang tidak masuk akal. Periksa lagi jumlahnya.":
"A quantity in the cart does not make sense. Check the amounts again.",
"Jumlah yang dibayar sekarang tidak masuk akal. Periksa lagi angkanya.":
"The amount being paid now does not make sense. Check the number again.",
"Tanggal jatuh temponya sudah lewat. Pilih tanggal hari ini atau sesudahnya.":
"That due date has already passed. Pick today or a later date.",
"Jatuh tempo hutang paling jauh 90 hari. Pilih tanggal yang lebih dekat.":
"Hutang can be due at most 90 days out. Pick a nearer date.",
"Uang yang diterima tidak masuk akal. Periksa lagi angkanya.":
"The cash handed over does not make sense. Check the number again.",
"Jumlah pembayarannya tidak masuk akal. Periksa lagi angkanya.":
"That payment amount does not make sense. Check the number again.",
"Angkanya jauh dari catatan, ketuk lagi kalau yakin":
"Those numbers are far from the records, tap again if you are sure",
"Lainnya":"Other",
"Kasir":"Checkout","Riwayat":"History","Produk":"Products","Laporan":"Reports",
"Ini demo, silakan dicoba sebebasnya.":"This is a demo. Poke around as much as you like.",
"Barang, harga, dan nama pelanggan di sini hanya untuk demo. Perubahanmu tersimpan di browser ini saja, tidak dikirim ke mana pun, dan tombol Reset demo mengembalikan semuanya seperti awal. Yang bisa dicoba di demo ini: tombol nominal tunai cepat, pembulatan tunai pilihan pemilik, struk WhatsApp manual, stok minimum per barang, jumlah label harga per barang, beras curah yang ditimbang, dan stok opname hitung buta di menu Produk yang membaca stok demo yang sama. Hutang pelanggan dan pembulatan tunai mati secara bawaan; pemilik bisa menyalakannya di Pengaturan demo.":
"Kasir Warung Kelontong runs the checkout at a warung kelontong, the small neighbourhood grocery shop you find on almost every Indonesian street. The goods, prices, and customer names here are made for the demo. Anything you change stays in this browser, nothing is sent anywhere, and Reset demo puts it all back. In this demo you can try quick cash amounts, owner-chosen cash rounding, a manual WhatsApp receipt, a minimum stock level per item, shelf-label quantities per item, premium loose rice sold by weight and weighed out for each buyer, and a blind stock count under Products that reads the same demo stock. Hutang, where a regular takes goods now and pays later, and cash rounding are both off by default; the owner can switch them on in Demo settings.",
"Kasir Warung Kelontong adalah project portofolio Yanuar Ramadhan: aturan bisnis dan QA manual olehnya, kode dibangun dengan bantuan AI. Belum dipakai warung sungguhan. Ilustrasi kemasannya generik, tanpa merek asli. Source code-nya sedang tidak dibuka untuk umum.":
"Kasir Warung Kelontong is a portfolio project by Yanuar Ramadhan: the shop rules and manual QA are his, the code was built with AI help. No real shop uses it yet. The pack illustrations are generic, with no real brands. The source code is not public for now.",
"Cari barang, misalnya mie atau beras":"Search groceries, say noodles or rice",
"Cari barang":"Search groceries",
"Lihat keranjang":"View cart",
"Stok habis":"Out of stock","Curah":"Loose",
"Keranjang":"Cart","Kosongkan":"Clear",
"Belum ada barang.":"Nothing here yet.",
"Ketuk kartu barang untuk mulai jualan.":"Tap a product card to start a sale.",
"Subtotal":"Subtotal","Diskon kasir":"Checkout discount",
"Diskon dalam persen":"Discount in percent","Potongan":"Taken off",
"Diskon kasir maksimal 20%.":"Checkout discount goes up to 20%.",
"Maksimal 20%. Lebih besar butuh PIN pemilik, jadi tidak diteruskan di demo.":
"20% is the limit. Anything bigger needs the owner's PIN, so the demo stops here.",
"Total":"Total","Bayar":"Pay",
"Periksa keranjang sebelum dibayar. Transaksi yang sudah dibayar tidak dibatalkan, sama seperti di warung aslinya.":
"Check the cart before you take payment. Once a sale is paid it cannot be cancelled, same as in a real shop.",
"Berat yang dibeli":"Weight being bought",
"Atau ketik berat sendiri":"Or type the weight yourself",
"— dalam kg, misalnya 2,25":"— in kg, say 2,25",
"Misalnya 2,25":"Say 2,25",
"Isi dulu beratnya, misalnya 1,5.":"Put a weight in first, say 1,5.",
"Paling sedikit 0,1 kg sekali timbang.":"At least 0,1 kg per weighing.",
"Beratnya paling sedikit 0,1 kg. Periksa lagi isianmu.":
"The weight has to be at least 0,1 kg. Check what you typed.",
"Tutup":"Close",
"Pembayaran":"Payment","Total belanja":"Cart total","Yang dibayar":"To pay",
"Pembulatan ini pilihan pemilik warung dan hanya berlaku untuk tunai. Selisihnya tercatat di struk dan laporan.":
"Rounding is the shop owner's choice and only applies to cash. The difference is written on the receipt and in Reports.",
"Bayar lunas":"Pay in full",
"Tunai, QRIS, e-wallet, atau transfer":"Cash, QRIS, e-wallet, or transfer",
"Boleh dibayar sebagian sekarang, sisanya dicatat":"Pay part now if you like, the rest goes in the book",
"Cara bayar":"How they pay",
"Uang yang diterima":"Cash handed over",
"Nominal cepat":"Quick amounts","Uang pas":"Exact cash",
"Kembalian":"Change","Masih kurang":"Still short",
"Nama pelanggan":"Customer name","Misalnya Bu Sari":"Say Bu Sari",
"Dibayar sekarang":"Paid now",
"— kosongkan kalau hutang penuh":"— leave empty if it all goes on hutang",
"Sisa hutang":"Hutang left","Hutang lunas":"Hutang settled",
"Yang dibayar sudah menutup total belanja. Pakai Bayar lunas saja.":
"What is paid now already covers the whole cart. Use Pay in full instead.",
"Jatuh tempo":"Due date","Catat hutang":"Record the hutang",
"Selesaikan pembayaran":"Finish payment",
"Keranjangnya masih kosong.":"The cart is still empty.",
"Diskon kasir maksimal 20%. Diskon lebih besar butuh PIN pemilik di aplikasi aslinya.":
"Checkout discount goes up to 20%. A bigger discount needs the owner's PIN in the real app.",
"Total belanja tidak boleh nol.":"The cart total cannot be zero.",
"Hutang pelanggan sedang dimatikan. Pemilik warung bisa menyalakannya di Pengaturan demo; selama mati, belanja harus dibayar lunas.":
"Customer hutang is switched off. The shop owner can turn it on in Demo settings; while it is off, everything has to be paid in full.",
"Isi dulu nama pelanggannya, supaya hutangnya tercatat atas nama siapa.":
"Put the customer's name in first, so the hutang is recorded under someone.",
"Yang dibayar sekarang sudah menutup total belanja. Pakai Bayar lunas saja.":
"What is paid now already covers the whole cart. Use Pay in full instead.",
"Pilih dulu tanggal jatuh temponya.":"Pick a due date first.",
"Hutang ini sudah lunas.":"This hutang is already settled.",
"Isi dulu jumlah pembayarannya.":"Put the payment amount in first.",
"Hutang tercatat":"Hutang recorded","Pembayaran beres":"Payment done",
"Kembalian untuk pelanggan":"Change for the customer",
"Cetak struk":"Print receipt","Salin struk":"Copy receipt",
"Kirim struk via WhatsApp":"Send the receipt by WhatsApp",
"Struk lewat WhatsApp":"Receipt by WhatsApp",
"Nomor WhatsApp pelanggan":"Customer's WhatsApp number",
"— boleh kosong, nanti pilih kontak di WhatsApp":"— can be empty, pick the contact in WhatsApp later",
"Misalnya 0812 3456 7890":"Say 0812 3456 7890",
"Buka WhatsApp, pesan sudah terisi":"Open WhatsApp, message ready",
"WhatsApp terbuka dengan struknya sudah tertulis. Kamu yang memeriksa lalu menekan tombol kirim di sana; demo ini tidak mengirim apa pun sendiri dan tidak menyimpan nomornya.":
"WhatsApp opens with the receipt already written. You check it and press send there yourself; this demo sends nothing on its own and does not keep the number.",
"Ukuran kertas thermal":"Thermal paper size",
"Unduh PDF struk":"Download receipt PDF",
"Demo ini tidak tersambung ke printer. PDF-nya hitam putih seukuran kertas yang dipilih; unduh, lalu cetak dari HP atau aplikasi printer kamu.":
"This demo is not connected to a printer. The PDF is black and white at the paper size you picked; download it, then print from your phone or your printer app.",
"Transaksi baru":"New sale",
"Buku hutang":"Hutang book",
"Hutang baru sedang dimatikan pemilik warung.":"New hutang is switched off by the shop owner.",
"Sisa di bawah ini tetap bisa dicicil atau dilunasi, tapi belanja baru tidak bisa dihutangkan sampai pemilik menyalakannya lagi di Pengaturan demo.":
"What is left below can still be paid off bit by bit or settled, but new shopping cannot go on hutang until the owner turns it back on in Demo settings.",
"Belum lunas":"Still unpaid","Sudah telat":"Overdue",
"Tidak ada yang lewat jatuh tempo":"Nothing is past its due date",
"Batas sekali hutang":"Limit per hutang",
"Lebih dari itu harus dibayar sebagian dulu":"Anything over that has to be part-paid first",
"Tidak ada hutang yang berjalan. Buku hutangnya bersih.":
"No hutang is running. The hutang book is clean.",
"Lunas":"Settled","Jatuh tempo hari ini":"Due today",
"Terima pembayaran":"Take a payment","Sudah lunas":"Settled",
"Di aplikasi aslinya ada pengingat hutang lewat WhatsApp yang dibuka dengan pesan sudah terisi, lalu pemilik warung sendiri yang menekan kirim. Demo ini tidak menyimpan nomor telepon siapa pun, jadi pengingatnya sengaja tidak ada. Struk belanja tetap bisa dikirim manual dari layar struk.":
"In the real app there is a hutang reminder by WhatsApp that opens with the message already written, and the shop owner presses send themselves. This demo does not keep anyone's phone number, so the reminder is deliberately missing. A shopping receipt can still be sent by hand from the receipt screen.",
"Jumlah yang dibayar":"Amount being paid",
"Hanya dicatat di kasir, uangnya diterima lewat aplikasi pembayaran warung.":
"Only recorded at checkout; the money comes through the shop's payment app.",
"Sisa sesudah dibayar":"Left after this payment",
"Melebihi sisa":"Over what is left","Sesudah ini":"After this",
"Catat pembayaran":"Record the payment",
"Riwayat transaksi":"Sales history",
"Hari ini":"Today","Kemarin":"Yesterday",
"Dibayar di awal":"Paid up front","Uang diterima":"Cash handed over",
"Dicatat di kasir":"Recorded at checkout",
"Cetak ulang struk":"Print the receipt again",
"Periode laporan":"Report period","7 hari terakhir":"Last 7 days",
"Semua data demo":"All demo data","Omzet":"Sales",
"Modal barang":"Cost of goods",
"Harga beli barang yang terjual":"What the sold goods cost to buy",
"Laba kotor":"Gross profit","Susut opname":"Opname shrinkage",
"Belum ada opname pada periode ini":"No stock count in this period yet",
"Hutang berjalan":"Hutang running",
"Omzet 14 hari terakhir":"Sales, last 14 days",
"Paling laris":"Best sellers",
"Menurut jumlah barang yang keluar pada periode ini.":
"By how many items went out in this period.",
"Belum ada penjualan pada periode ini.":"No sales in this period yet.",
"Cara pelanggan membayar":"How customers pay",
"QRIS, e-wallet, dan transfer hanya dicatat di kasir.":
"QRIS, e-wallet, and transfer are only recorded at checkout.",
"Stok yang menipis":"Stock running low",
"Barang yang stoknya sudah menyentuh stok minimumnya. Bawaannya 10 untuk semua barang dan bisa diubah per barang di Pengaturan demo. Di aplikasi aslinya ini lanjut ke rekomendasi belanja per dus, renteng, atau karung.":
"Items whose stock has hit their minimum level. The default is 10 for everything and can be changed per item in Demo settings. In the real app this leads into restock suggestions by carton, strip, or sack.",
"Habis":"Out",
"Semua stok masih di atas stok minimumnya.":"All stock is still above its minimum level.",
"Stok opname":"Stock count",
"Susut, barang kurang":"Shrinkage, goods short",
"Barang lebih":"Goods over",
"Bersih pada periode ini":"Net for this period",
"Buka Opname":"Open stock count",
"Label harga rak":"Shelf price labels",
"Atur jumlah label untuk tiap barang, misalnya beras dua label dan gula tiga, lalu unduh PDF A4-nya. Label besar 8 per halaman, label kecil 24 per halaman.":
"Set how many labels each item gets, say two for rice and three for sugar, then download the A4 PDF. Large labels run 8 to a page, small ones 24.",
"Atur jumlah label per barang":"Set label quantities per item",
"Yang sengaja tidak ada di demo ini.":"What this demo deliberately leaves out.",
"PIN pemilik yang mengunci menu Opname, cadangan data terenkripsi kata sandi, ekspor Excel, dan supplier hidup di aplikasi aslinya, dan sebagian ditegakkan server. Opname di demo ini bisa dicoba tanpa PIN, jadi alurnya kelihatan tetapi kuncinya tidak. Menirunya di browser akan terlihat aman padahal tidak, jadi lebih baik tidak ditampilkan sama sekali daripada dipalsukan.":
"The owner PIN that locks the stock count, password-encrypted data backups, Excel export, and suppliers live in the real app, and some of it is enforced by the server. The stock count here can be tried without a PIN, so you see the flow but not the lock. Faking it in the browser would look safe when it is not, so it is better left out than dressed up.",
"Menu produk":"Product menu","Stok barang":"Stock",
"Stok yang sama dengan yang dijual di menu Kasir dan yang dibandingkan saat opname. Jual sesuatu, lalu kembali ke sini: angkanya sudah berkurang.":
"The same stock that gets sold in Checkout and checked against the shelf at stock count. Sell something, then come back here: the number has already gone down.",
"Macam barang":"Kinds of goods",
"Semua ikut dihitung saat opname":"All of them get counted at stock count",
"Nilai stok":"Stock value",
"Dari harga modal barang di rak":"At the cost price of what is on the shelf",
"Stok menipis":"Running low",
"Sudah menyentuh stok minimumnya":"Already at their minimum level",
"Catatan stok dicek melawan barang yang benar-benar ada di rak. Yang kurang kelihatan jumlah dan nilai modalnya, yang lebih juga, jadi pemilik tahu susutnya berapa rupiah, bukan cuma berapa barang.":
"The stock records get checked against what is actually on the shelf. Shortages show up with their quantity and cost value, and so do overages, so the owner knows the shrinkage in rupiah, not just in items.",
"Hitung dulu, catatan dibuka belakangan":"Count first, records opened after",
"Keliling rak dan masukkan jumlah fisik tiap barang. Angka catatan sengaja tidak ditampilkan, supaya hitunganmu tidak mengejar catatan.":
"Walk the shelf and enter the physical quantity of each item. The recorded figures are deliberately hidden, so your count does not chase the records.",
"Setelah semua barang terhitung, perbandingannya dibuka: mana yang cocok, kurang, atau lebih, urut dari selisih rupiah terbesar. Yang ragu bisa dihitung ulang di tempat.":
"Once everything is counted, the comparison opens: what matches, what is short, what is over, sorted by the biggest rupiah difference. Anything doubtful can be recounted on the spot.",
"Kalau hasilnya disetujui, stok Kasir diperbarui mengikuti hitungan fisik dan susutnya masuk Laporan. Ringkasannya bisa disalin untuk WhatsApp.":
"If the result is approved, stock in Checkout is updated to match the physical count and the shrinkage lands in Reports. The summary can be copied for WhatsApp.",
"Daftar barangnya membaca data Kasir yang sama, jadi tidak ada input dua kali. Beras curah dihitung per kg dan boleh pecahan, barang kemasan per satuan utuh.":
"The item list reads the same data as Checkout, so nothing is typed in twice. Premium loose rice is sold by weight, so it is counted per kg and can be a fraction; packaged groceries count in whole units.",
"Mulai hitung rak":"Start counting the shelf",
"Di aplikasi aslinya menu Opname terkunci PIN pemilik dan tersembunyi di mode kasir, dan persetujuannya ditegakkan server. Demo ini tidak meniru PIN itu, jadi siapa pun yang membuka demo bisa mencoba alurnya sampai selesai.":
"In the real app the stock count is locked behind the owner PIN, hidden in checkout mode, and approval is enforced by the server. This demo does not imitate that PIN, so anyone who opens the demo can try the flow through to the end.",
"Riwayat opname":"Stock-count history",
"Belum ada opname yang disetujui di demo ini. Hasil pertamamu akan tercatat di sini dan tetap ada setelah halaman dimuat ulang.":
"No stock count has been approved in this demo yet. Your first result will be recorded here and will still be there after the page reloads.",
"susut":"shrinkage",
"Mode hitung buta":"Blind count mode",
"Angka catatan tidak ditampilkan di layar ini. Hitung barangnya di rak, lalu masukkan jumlahnya. Rak yang kosong tandai saja, itu tetap terhitung.":
"The recorded figures are not shown on this screen. Count the goods on the shelf, then enter the quantities. Mark an empty shelf as empty; it still counts as counted.",
"Semua sudah terhitung":"Everything is counted",
"Cari barang di rak":"Search the shelf",
"Terhitung":"Counted","Belum":"Not yet","Rak kosong":"Shelf empty",
"Tidak ada barang yang cocok dengan pencarian itu di kategori ini.":
"Nothing in this category matches that search.",
"Selisihnya baru dibuka setelah semua barang terhitung.":
"The differences only open once everything is counted.",
"Semua terhitung. Selisihnya siap dibuka.":
"Everything counted. The differences are ready to open.",
"Buka selisih":"Open the differences",
"Yakin buang hitungan ini? Ketuk sekali lagi":
"Sure you want to throw this count away? Tap once more",
"Berhenti, buang hitungan ini":"Stop and throw this count away",
"Cocok":"Matches","Kurang":"Short","Lebih":"Over",
"Belum terhitung":"Not counted yet","Hitung ulang":"Recount",
"Opname ini sudah disetujui. Stok Kasir sekarang mengikuti hitungan fisik, dan susutnya tercatat di Laporan.":
"This stock count has been approved. Stock in Checkout now matches the physical count, and the shrinkage is recorded in Reports.",
"Catatan lawan hitungan fisik, urut dari selisih rupiah terbesar. Nilai selisihnya dihitung dari harga modal. Yang masih ragu, hitung ulang dulu sebelum disetujui.":
"Records against the physical count, sorted by the biggest rupiah difference. Differences are valued at cost price. Recount anything doubtful before approving.",
"Fisik sama dengan catatan":"Shelf matches the records",
"Susut":"Shrinkage","dari harga modal":"at cost price",
"Nilainya":"Worth","Susut bersih":"Net shrinkage",
"Susut dikurangi yang lebih":"Shrinkage minus the overages",
"Salin ringkasan WhatsApp":"Copy the WhatsApp summary",
"Lihat Laporan":"See Reports","Opname baru":"New stock count",
"Disetujui berarti stok Kasir diganti mengikuti fisik.":
"Approving replaces the stock in Checkout with what is on the shelf.",
"Setujui, perbarui stok Kasir":"Approve and update Checkout stock",
"Perbaiki hitungan":"Fix the count",
"Tentukan berapa label untuk tiap barang. Barang yang tidak perlu label dikosongkan saja jumlahnya.":
"Decide how many labels each item gets. Set the quantity to zero for anything that does not need a label.",
"Ukuran label":"Label size",
"Besar · 8 per A4":"Large · 8 per A4","Kecil · 24 per A4":"Small · 24 per A4",
"Isi semua barang sekaligus":"Fill every item at once",
"Total label":"Total labels","Perkiraan kertas A4":"A4 paper needed",
"Sekali unduh maksimal 500 label. Kurangi dulu jumlahnya.":
"One download can hold at most 500 labels. Bring the quantities down first.",
"Unduh PDF label A4":"Download the A4 label PDF",
"PDF labelnya diunduh. Cetak di kertas A4, lalu gunting mengikuti garisnya.":
"The label PDF has downloaded. Print it on A4, then cut along the lines.",
"Jumlah label per barang":"Labels per item",
"Di aplikasi aslinya pengaturan ini khusus pemilik warung. Demo ini tidak memakai PIN, jadi siapa pun yang membuka demo bisa mengubahnya. Jangan anggap ini pengaman sungguhan.":
"In the real app these settings belong to the shop owner. This demo uses no PIN, so anyone who opens it can change them. Do not treat this as real security.",
"Hutang pelanggan":"Customer hutang",
"Mati secara bawaan. Pelanggan harus membayar lunas, dan pilihan hutang tidak muncul di kasir.":
"Off by default. Customers have to pay in full, and the hutang option does not appear at checkout.",
"Hidup":"On","Mati":"Off",
"Batasnya tetap ditegakkan: sisa sekali hutang maksimal Rp 50.000, boleh dibayar sebagian sekarang, dan pelanggan yang masih punya sisa belum bisa hutang lagi.":
"The limits still hold: at most Rp 50.000 left on one hutang, part can be paid now, and a customer who still owes cannot take hutang again.",
"Pembulatan tunai":"Cash rounding",
"Mati secara bawaan. Total belanja dibayar persis sampai rupiah terakhir.":
"Off by default. The cart total is paid exactly, down to the last rupiah.",
"Hanya untuk pembayaran tunai lunas. QRIS, e-wallet, transfer, dan hutang selalu persis.":
"Only for cash paid in full. QRIS, e-wallet, transfer, and hutang are always exact.",
"Rp 100 terdekat":"Nearest Rp 100","Rp 500 terdekat":"Nearest Rp 500",
"Stok minimum per barang":"Minimum stock per item",
"Barang ditandai menipis kalau stoknya menyentuh angka ini, di kartu barang dan di Laporan. Bawaannya 10 untuk semua barang; naikkan untuk barang yang cepat habis, turunkan untuk yang lambat.":
"An item is flagged as running low once its stock hits this number, on its product card and in Reports. The default is 10 for everything; raise it for fast movers, lower it for slow ones.",
"menipis":"running low",
"Total dibayar":"Total paid",
"Tidak jadi":"Cancel","Ya, reset demo":"Yes, reset the demo"
};
