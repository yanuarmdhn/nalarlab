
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
    method:"tunai",paidNow:sub-discAmt,customer:null,hutang:null,cashGiven:null,change:null};
  if (ekstra) for (var k in ekstra) tx[k]=ekstra[k];
  return tx;
}
function barisDari(p,qty){ return {pid:p.id,nm:p.nm,unit:p.unit,price:p.price,cost:p.cost,qty:qty,art:p.art}; }

function dataContoh(){
  var produk=KATALOG.map(function(c,i){ return {id:i+1,nm:c[0],cat:c[1],unit:c[2],price:c[3],cost:c[4],stock:c[5],art:c[6]}; });
  var rnd=prng(20261221), txs=[], id=1, hari=86400000, kini=Date.now();
  /* barang yang paling sering dibeli di warung */
  var laris=[10,10,11,24,24,25,4,4,20,34,1,16,19,27,23,9,2,3,18,15,21,33,13,26,30,6,8,28,36,12];
  function pilih(){ return produk[laris[Math.floor(rnd()*laris.length)]-1]; }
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
    var baris=barisSpec.map(function(s){ return barisDari(produk[s[0]-1],s[1]); });
    var ts=awalHari(kini-hariLalu*hari)+10*3600000+15*60000;
    var tx=buatTx(id++,ts,baris,0,{method:"tunai",customer:nama});
    var sisa=tx.total-dibayar;
    var payments=(cicilan||[]).map(function(c){ return {ts:Math.min(awalHari(kini-c[0]*hari)+16*3600000,kini-30*60000),amt:c[1],method:c[2]}; });
    payments.forEach(function(p){ sisa-=p.amt; });
    tx.paidNow=dibayar;
    tx.hutang={awal:tx.total-dibayar,sisa:sisa,jatuhTempo:awalHari(kini+tempoHari*hari),payments:payments};
    txs.push(tx); return tx;
  }
  hutangContoh(9, [[1,2],[2,1]], "Bu Sari", 0, 5, [[3,49000,"tunai"]]);   /* 49.000, lunas dicicil sekali */
  hutangContoh(5, [[10,5],[4,10],[24,6]], "Pak Dedi", 10000, 7, [[2,10000,"tunai"],[1,36500,"tunai"]]); /* 56.500, lunas */
  hutangContoh(1, [[21,1],[10,2],[34,4]], "Mbak Rina", 0, 7, [[0,31000,"tunai"]]); /* 31.000, lunas hari ini */
  txs.sort(function(a,b){ return a.ts-b.ts; });
  txs.forEach(function(t,i){ t.id=i+1; });
  return {produk:produk, txs:txs, nextId:txs.length+1, pengaturan:{hutang:false}};
}

/* ---------- simpan di browser pengunjung ---------- */
var memori=null;
function muat(){
  try{ var s=localStorage.getItem(KUNCI); if (s){ var d=JSON.parse(s);
    if (d && d.produk && d.txs){
      /* Data demo lama belum punya pengaturan: hutang dianggap mati.
         Sisa hutang lama tidak dihapus dan tetap bisa ditagih. */
      if (!d.pengaturan || typeof d.pengaturan.hutang!=="boolean"){ d.pengaturan={hutang:false}; simpan(d); }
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
  if (!DB.pengaturan) DB.pengaturan={hutang:false};
  DB.pengaturan.hutang=!!hidup; simpan(DB); return DB.pengaturan.hutang;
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
    if (qty>p.stock) return {error:"Stok "+p.nm+" tinggal "+p.stock+" "+p.unit+". Kurangi jumlahnya di keranjang."};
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
      var g=+o.cashGiven;
      if (!g || g<tx.total) return {error:"Uang yang diterima masih kurang. Totalnya "+rp(tx.total)+"."};
      tx.cashGiven=g; tx.change=g-tx.total;
    }
  }
  baris.forEach(function(b){ produk(b.pid).stock-=b.qty; });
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
  receipt:null,strukBaru:true,cetak:{buka:false,kertas:58,diunduh:false}};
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
  var pct=ui.disc===""?0:+ui.disc;
  var valid = pct>=0 && pct<=DISKON_MAX;
  var discAmt=valid?Math.round(sub*pct/100):0;
  return {baris:baris,sub:sub,n:n,pct:pct,valid:valid,discAmt:discAmt,total:sub-discAmt};
}
function tambah(id,delta){
  var p=produk(id), q=(ui.cart[id]||0)+delta;
  if (q>p.stock) q=p.stock;
  if (q<=0) delete ui.cart[id]; else ui.cart[id]=q;
  render();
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
  if (k.n) h+='<button class="cartbar" data-act="open-cart"><span class="n">'+k.n+'</span><span><span class="t" data-live="total-keranjang">'+rp(k.total)+'</span></span><span class="go">Lihat keranjang</span></button>';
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
    var q2=ui.cart[p.id]||0, habis=p.stock<=0, teks=(p.nm+" "+p.cat).toLowerCase(), cocok=cocokCari(teks,q);
    if (cocok) ada=true;
    return '<button class="card" data-act="add" data-id="'+p.id+'" data-cari="'+esc(teks)+'" '
      +(habis?"disabled ":"")+(cocok?"":"hidden ")+'aria-label="Tambah '+esc(p.nm)+' ke keranjang">'
      +(q2?'<span class="qty">'+q2+'</span>':"")
      +'<span class="art">'+art(p.art)+'</span>'
      +'<span class="nm">'+esc(p.nm)+'</span>'
      +'<span class="pr">'+rp(p.price)+' <span>/ '+esc(p.unit)+'</span></span>'
      +'<span class="st'+(habis?" out":p.stock<=8?" low":"")+'">'+(habis?"Stok habis":p.stock<=8?"Tinggal "+p.stock+" "+esc(p.unit):"Stok "+p.stock+" "+esc(p.unit))+'</span></button>';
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
  var h='<div class="cart-h"><h2>Keranjang</h2>'+(k.n?'<span class="c">'+k.n+' barang</span>':"")
    +(k.n?'<button class="btn small" style="margin-left:auto" data-act="clear-cart">Kosongkan</button>':"")+'</div>';
  if (!k.baris.length)
    return h+'<div class="cart-empty">Belum ada barang.<br>Ketuk kartu barang untuk mulai jualan.</div>';
  h+='<div class="cart-items">'+k.baris.map(function(b){
    var penuh=b.qty>=b.p.stock;
    return '<div class="ci"><div class="art">'+art(b.p.art)+'</div><div style="flex:1;min-width:0">'
      +'<div class="nm">'+esc(b.p.nm)+'</div><div class="un">'+rp(b.p.price)+' / '+esc(b.p.unit)+(penuh?' · semua stok sudah masuk keranjang':"")+'</div>'
      +'<div class="stepper"><button data-act="dec" data-id="'+b.p.id+'" aria-label="Kurangi '+esc(b.p.nm)+'">−</button>'
      +'<span class="q">'+b.qty+'</span>'
      +'<button data-act="inc" data-id="'+b.p.id+'" aria-label="Tambah '+esc(b.p.nm)+'" '+(penuh?'disabled style="opacity:.35"':"")+'>+</button></div></div>'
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
/* Tombol nominalnya selalu empat dan labelnya tidak pernah berganti,
   jadi barisnya tidak pernah berubah tinggi. Yang mengikuti angka
   hanya nilai tersembunyi tombol "Uang pas". */
function htmlChipsUang(harus){
  return '<button data-act="cashchip" data-uang-pas="1" data-v="'+harus+'"'+(harus>0?"":" disabled")+'>Uang pas</button>'
    +[20000,50000,100000].map(function(v){
        return '<button data-act="cashchip" data-v="'+v+'">'+rp(v)+'</button>'; }).join("");
}
function perbaruiChipsUang(harus){
  untukSemua('[data-uang-pas]', function(b){
    if (b.dataset.v!==String(harus)) b.dataset.v=harus;
    if (b.disabled===!!(harus>0)) b.disabled=!(harus>0);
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
    +'<div class="money">'+htmlChipsUang(harus)+'</div>'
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
  return ui.pay.mode==="hutang" ? Math.max(0,+ui.pay.paidNow||0) : hitungKeranjang().total;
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
    +'<div class="note">'+k.n+' barang'+(k.discAmt?' · sudah dipotong diskon '+k.pct+"%":"")+'</div></div>';
  if (!hutangDiizinkan()) p.mode="lunas";
  if (hutangDiizinkan())
    h+='<div class="two" style="margin-top:12px">'
      +'<button class="mode" data-act="mode" data-v="lunas" aria-pressed="'+(p.mode==="lunas")+'"><b>Bayar lunas</b><span>Tunai, QRIS, e-wallet, atau transfer</span></button>'
      +'<button class="mode" data-act="mode" data-v="hutang" aria-pressed="'+(p.mode==="hutang")+'"><b>Hutang</b><span>Boleh dibayar sebagian sekarang, sisanya dicatat</span></button></div>';

  if (p.mode==="lunas"){
    h+=htmlChipsMetode();
    if (p.method==="tunai") h+=htmlUangTunai(total,"Uang yang diterima");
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
  ui.cetak={buka:false,kertas:ui.cetak.kertas,diunduh:false}; ui.salin=""; render();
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
    L.push(dua("  "+b.qty+" x "+rp(b.price), rp(b.price*b.qty)));
  });
  L.push(garis());
  L.push(dua("Subtotal", rp(t.subtotal)));
  if (t.discAmt) L.push(dua("Diskon "+t.discPct+"%", "-"+rp(t.discAmt)));
  L.push(dua("TOTAL", rp(t.total)));
  if (t.hutang){
    barisHutang(t).forEach(function(r){ L.push(dua(r[2]?r[0].toUpperCase():r[0], r[1])); });
    L.push("Jatuh tempo: "+tgl(t.hutang.jatuhTempo));
  } else {
    L.push(dua("Bayar ("+namaMetode(t.method)+")", rp(t.cashGiven||t.total)));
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
    lines=lines.concat(pasangan(b.qty+" x "+rp(b.price), rp(b.price*b.qty)));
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
    lines=lines.concat(pasangan("Bayar ("+namaMetode(t.method)+")", rp(t.cashGiven||t.total)));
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
function vStruk(){
  var t=ui.receipt, baru=ui.strukBaru, c=ui.cetak;
  var h='<div class="hd"><h2>'+(baru?(t.hutang?"Hutang tercatat":"Pembayaran beres"):"Struk transaksi #"+t.id)+'</h2>'
    +'<button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
    +(baru && t.change?'<div class="change" style="margin:12px 0"><span>Kembalian untuk pelanggan</span><b>'+rp(t.change)+'</b></div>':"")
    +(baru && t.hutang?'<p class="note" style="margin:10px 0 12px">Sisa hutang '+esc(t.customer)+' <b style="color:var(--ink)">'+rp(t.hutang.sisa)+'</b>, jatuh tempo '+tgl(t.hutang.jatuhTempo)+'. Stok barangnya sudah berkurang.</p>':"")
    +(!baru?'<p class="note" style="margin:8px 0 12px">'+tglJam(t.ts)+' · struk yang sama seperti saat transaksinya dibuat'+(t.hutang?", dengan sisa hutang terbaru":"")+'.</p>':"")
    +'<div class="receipt">'+esc(teksStruk(t))+'</div>'
    +(ui.salin?'<div class="okmsg">'+esc(ui.salin)+'</div>':"")
    +'<div class="two" style="margin-top:14px">'
    +'<button class="btn'+(c.buka?" on":"")+'" data-act="toggle-cetak" aria-expanded="'+c.buka+'">'+I.printer+' Cetak struk</button>'
    +'<button class="btn" data-act="copy-receipt">Salin struk</button></div>';
  if (c.buka)
    h+='<div class="printbox" id="printbox"><p class="pt">Ukuran kertas thermal</p>'
      +'<div class="paper" role="group" aria-label="Ukuran kertas thermal">'
      +[58,80].map(function(mm){
          return '<button data-act="kertas" data-v="'+mm+'" aria-pressed="'+(c.kertas===mm)+'">'+mm+' mm</button>';
        }).join("")+'</div>'
      +'<button class="btn primary wide" data-act="download-receipt">'+I.download+' Unduh PDF struk</button>'
      +'<p class="note" role="status" style="margin:10px 0 0;font-size:12.5px">'
      +(c.diunduh
          ? "PDF struk "+c.kertas+" mm diunduh. Buka file-nya, lalu pilih Cetak di HP atau aplikasi printer kamu."
          : "Demo ini tidak tersambung ke printer. PDF-nya hitam putih seukuran kertas yang dipilih; unduh, lalu cetak dari HP atau aplikasi printer kamu.")
      +'</p></div>';
  h+= baru
    ? '<button class="btn primary wide" data-act="new-tx">Transaksi baru</button>'
    : '<button class="btn wide" data-act="close">Tutup</button>';
  return h;
}

/* ----- hutang ----- */
function statusHutang(t){
  var hari=Math.round((awalHari(t.hutang.jatuhTempo)-awalHari(Date.now()))/86400000);
  if (t.hutang.sisa<=0) return {k:"green",t:"Lunas",hari:hari};
  if (hari<0) return {k:"red",t:"Telat "+(-hari)+" hari",hari:hari};
  if (hari===0) return {k:"amber",t:"Jatuh tempo hari ini",hari:hari};
  if (hari<=2) return {k:"amber",t:"Jatuh tempo "+hari+" hari lagi",hari:hari};
  return {k:"blue",t:"Jatuh tempo "+tgl(t.hutang.jatuhTempo),hari:hari};
}
function vHutang(){
  var aktif=hutangBelumLunas().sort(function(a,b){ return a.hutang.jatuhTempo-b.hutang.jatuhTempo; });
  var lunas=DB.txs.filter(function(t){ return t.hutang && t.hutang.sisa<=0; }).sort(function(a,b){ return b.ts-a.ts; });
  var total=aktif.reduce(function(s,t){ return s+t.hutang.sisa; },0);
  var telat=aktif.filter(function(t){ return statusHutang(t).hari<0; });
  var h='<h2 class="sec">Buku hutang</h2><p class="lede">Aturannya sederhana dan ditegakkan aplikasi: sekali hutang maksimal '+rp(HUTANG_MAX)+', dan satu pelanggan hanya boleh punya satu hutang yang belum lunas. Yang paling dekat jatuh tempo tampil paling atas.</p>';
  if (!hutangDiizinkan() && aktif.length)
    h+='<div class="err" style="margin:0 0 14px" role="status"><b>Hutang baru sedang dimatikan pemilik warung.</b> Sisa di bawah ini tetap bisa dicicil atau dilunasi, tapi belanja baru tidak bisa dihutangkan sampai pemilik menyalakannya lagi di Pengaturan demo.</div>';
  h+='<div class="stats">'
    +'<div class="stat hl"><div class="k">Belum lunas</div><div class="v">'+rp(total)+'</div><div class="s">'+aktif.length+' pelanggan</div></div>'
    +'<div class="stat"><div class="k">Sudah telat</div><div class="v">'+telat.length+'</div><div class="s">'+(telat.length?rp(telat.reduce(function(s,t){return s+t.hutang.sisa;},0))+" lewat jatuh tempo":"Tidak ada yang lewat jatuh tempo")+'</div></div>'
    +'<div class="stat"><div class="k">Batas sekali hutang</div><div class="v">'+rp(HUTANG_MAX)+'</div><div class="s">Lebih dari itu harus dibayar sebagian dulu</div></div></div>';
  if (!aktif.length) h+='<div class="empty">Tidak ada hutang yang berjalan. Buku hutangnya bersih.</div>';
  h+='<div class="list">'+aktif.map(function(t){
    var s=statusHutang(t), dibayar=t.total-t.hutang.sisa, pct=Math.round(dibayar/t.total*100);
    return '<article class="hcard'+(s.hari<0?" telat":"")+'"><div class="hd"><span class="who">'+esc(t.customer)+'</span>'
      +'<span class="pill '+s.k+'">'+s.t+'</span><span class="amt" style="margin-left:auto">'+rp(t.hutang.sisa)+'</span></div>'
      +'<div class="meta">Belanja '+tglJam(t.ts)+' · total '+rp(t.total)+(t.paidNow?' · dibayar di awal '+rp(t.paidNow):"")
      +(t.hutang.payments.length?' · '+t.hutang.payments.length+' kali cicilan':"")+'</div>'
      +'<div class="items-line">'+t.items.map(function(b){ return esc(b.nm)+" ×"+b.qty; }).join(", ")+'</div>'
      +'<div class="bar"><i style="width:'+pct+'%"></i></div>'
      +'<div class="meta">Sudah dibayar '+rp(dibayar)+' dari '+rp(t.total)+' ('+pct+'%)</div>'
      +(t.hutang.payments.length?'<div class="meta">'+t.hutang.payments.map(function(p){ return "Cicilan "+rp(p.amt)+" · "+namaMetode(p.method)+" · "+tgl(p.ts); }).join("<br>")+'</div>':"")
      +'<div style="margin-top:12px"><button class="btn primary small" data-act="cicil" data-id="'+t.id+'">Terima pembayaran</button></div></article>';
  }).join("")+'</div>';
  if (lunas.length) h+='<h2 class="sec" style="font-size:16px">Sudah lunas</h2><div class="list" style="margin-top:10px">'+lunas.map(function(t){
    return '<article class="hcard"><div class="hd"><span class="who">'+esc(t.customer)+'</span><span class="pill green">Lunas</span>'
      +'<span style="margin-left:auto;font-weight:800">'+rp(t.total)+'</span></div>'
      +'<div class="meta">Belanja '+tgl(t.ts)+(t.hutang.payments.length?' · '+t.hutang.payments.length+' kali pembayaran, terakhir '+tgl(t.hutang.payments[t.hutang.payments.length-1].ts):"")+'</div></article>';
  }).join("")+'</div>';
  h+='<div class="simnote">'+I.info+'<div>Di aplikasi aslinya ada pengingat WhatsApp yang dibuka dengan pesan sudah terisi, lalu pemilik warung sendiri yang menekan kirim. Demo ini tidak menyimpan nomor telepon siapa pun, jadi tombolnya sengaja tidak ada.</div></div>';
  return h;
}
function txCicil(){
  var t=null; DB.txs.forEach(function(x){ if (x.id===ui.cicil.id) t=x; }); return t;
}
function keadaanSisaCicilan(t){
  var amt=+ui.cicil.amt||0;
  if (!(amt>0)) return ["change kosong","Sisa sesudah dibayar","\u2014"];
  if (amt>t.hutang.sisa) return ["change short","Melebihi sisa",rp(amt-t.hutang.sisa)];
  if (amt===t.hutang.sisa) return ["change","Sesudah ini","Lunas"];
  return ["change","Sisa sesudah dibayar",rp(t.hutang.sisa-amt)];
}
/* Selagi cicilan diketik, yang berubah cuma teks kotak sisa. */
function perbaruiCicilan(){
  var t=txCicil(); if (!t) return;
  sembunyikanSalah("salah-cicil");
  perbaruiKotak("sisa-cicilan", keadaanSisaCicilan(t));
}
function vCicil(){
  var t=txCicil();
  if (!t) return "";
  var c=ui.cicil;
  return '<div class="hd"><h2>Terima pembayaran</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
    +'<p class="note" style="margin:6px 0 0">Hutang <b style="color:var(--ink)">'+esc(t.customer)+'</b> · sisa <b style="color:var(--ink)">'+rp(t.hutang.sisa)+'</b> · jatuh tempo '+tgl(t.hutang.jatuhTempo)+'</p>'
    +'<label class="f" for="cicil-amt">Jumlah yang dibayar</label>'
    +'<input class="inp" id="cicil-amt" type="text" inputmode="numeric" data-digit="1" autocomplete="off" placeholder="0" value="'+esc(fmtUang(c.amt))+'">'
    +'<div class="money"><button data-act="cicil-chip" data-v="'+t.hutang.sisa+'">Lunasi semua · '+rp(t.hutang.sisa)+'</button>'
    +(t.hutang.sisa>10000?'<button data-act="cicil-chip" data-v="10000">'+rp(10000)+'</button>':"")+'</div>'
    +'<label class="f">Cara bayar</label><div class="chips">'+METODE.map(function(m){
        return '<button class="chip" data-act="cicil-method" data-v="'+m[0]+'" aria-pressed="'+(c.method===m[0])+'">'+m[1]+'</button>'; }).join("")+'</div>'
    +(c.method!=="tunai"?'<p class="note" style="margin:9px 0 0">Hanya dicatat di kasir, uangnya diterima lewat aplikasi pembayaran warung.</p>':"")
    +htmlKotak("sisa-cicilan", keadaanSisaCicilan(t))
    +htmlSalah("salah-cicil", c.error)
    +'<button class="btn primary paybtn" data-act="confirm-cicil">Catat pembayaran</button>';
}

/* ----- riwayat ----- */
function labelTx(t){
  if (t.hutang && t.hutang.sisa>0) return '<span class="pill red">Hutang '+rp(t.hutang.sisa)+'</span>';
  if (t.hutang) return '<span class="pill green">Hutang lunas</span>';
  return '<span class="pill '+(t.method==="tunai"?"grey":"blue")+'">'+namaMetode(t.method)+(t.method==="tunai"?"":" · dicatat")+'</span>';
}
function vRiwayat(){
  var txs=DB.txs.slice().sort(function(a,b){ return b.ts-a.ts; });
  var h='<h2 class="sec">Riwayat transaksi</h2><p class="lede">'+txs.length+' transaksi contoh dalam dua minggu terakhir, ditambah yang baru kamu buat di demo ini. Ketuk satu baris untuk melihat isinya dan mencetak ulang struknya.</p><div class="list">';
  var hariTerakhir=null;
  txs.slice(0,60).forEach(function(t){
    var d=awalHari(t.ts);
    if (d!==hariTerakhir){
      hariTerakhir=d;
      var seHari=txs.filter(function(x){ return awalHari(x.ts)===d; });
      var nama = d===awalHari(Date.now())?"Hari ini":d===awalHari(Date.now()-86400000)?"Kemarin":new Date(d).toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long"});
      h+='<div class="row" style="margin-top:10px"><b style="font-size:13.5px">'+nama+'</b><span class="l" style="font-size:12.5px">'+seHari.length+' transaksi · '+rp(seHari.reduce(function(s,x){return s+x.total;},0))+'</span></div>';
    }
    var open=ui.openTx===t.id;
    h+='<div class="tx'+(open?" open":"")+'"><button data-act="tx" data-id="'+t.id+'" aria-expanded="'+open+'">'
      +'<span style="min-width:0"><span class="t1">#'+t.id+(t.customer?" · "+esc(t.customer):"")+'</span>'
      +'<span class="t2" style="display:block">'+new Date(t.ts).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":")+' · '+t.items.reduce(function(s,b){return s+b.qty;},0)+' barang</span></span>'
      +labelTx(t)+'<span class="amt">'+rp(t.total)+'</span><span class="chev">'+I.chev+'</span></button>';
    if (open){
      h+='<div class="det">'+t.items.map(function(b){
          return '<div class="row"><span>'+esc(b.nm)+' <span class="l">×'+b.qty+'</span></span><span>'+rp(b.price*b.qty)+'</span></div>'; }).join("")
        +(t.discAmt?'<div class="row"><span class="l">Diskon '+t.discPct+'%</span><span>−'+rp(t.discAmt)+'</span></div>':"")
        +'<div class="row total" style="font-size:15px"><span>Total</span><span>'+rp(t.total)+'</span></div>'
        +(t.hutang
          ? '<div class="row"><span class="l">Dibayar di awal</span><span>'+rp(t.paidNow)+'</span></div>'
            +t.hutang.payments.map(function(p){ return '<div class="row"><span class="l">Cicilan '+tgl(p.ts)+' · '+namaMetode(p.method)+'</span><span>'+rp(p.amt)+'</span></div>'; }).join("")
            +'<div class="row"><span class="l">Sisa hutang</span><b>'+(t.hutang.sisa?rp(t.hutang.sisa):"Lunas")+'</b></div>'
          : (t.cashGiven?'<div class="row"><span class="l">Uang diterima</span><span>'+rp(t.cashGiven)+'</span></div><div class="row"><span class="l">Kembalian</span><span>'+rp(t.change)+'</span></div>'
                        :'<div class="row"><span class="l">'+namaMetode(t.method)+'</span><span>Dicatat di kasir</span></div>'))
        +'<div style="margin-top:12px"><button class="btn small" data-act="reprint" data-id="'+t.id+'">'+I.printer+' Cetak ulang struk</button></div>'
        +'</div>';
    }
    h+='</div>';
  });
  return h+'</div>';
}

/* ----- laporan ----- */
function txPeriode(){
  var kini=Date.now();
  if (ui.periode==="hari") return DB.txs.filter(function(t){ return awalHari(t.ts)===awalHari(kini); });
  if (ui.periode==="7") return DB.txs.filter(function(t){ return t.ts>=awalHari(kini-6*86400000); });
  return DB.txs.slice();
}
function vLaporan(){
  var txs=txPeriode(), r=ringkas(txs);
  var margin=r.omzet?Math.round(r.laba/r.omzet*1000)/10:0;
  var hutang=hutangBelumLunas().reduce(function(s,t){ return s+t.hutang.sisa; },0);
  var tampilHutang=hutangDiizinkan()||hutangBelumLunas().length>0;
  var h='<h2 class="sec">Laporan</h2><p class="lede">Omzet dihitung pada hari barangnya terjual'+(tampilHutang?", termasuk yang hutang":"")+'. Modal diambil dari harga beli barangnya, jadi labanya bukan tebakan. Coba jual sesuatu di menu Kasir, lalu kembali ke sini.</p>';
  h+='<div class="seg" role="group" aria-label="Periode laporan" style="margin-bottom:15px">'
    +[["hari","Hari ini"],["7","7 hari terakhir"],["semua","Semua data demo"]].map(function(o){
      return '<button data-act="periode" data-v="'+o[0]+'" aria-pressed="'+(ui.periode===o[0])+'">'+o[1]+'</button>'; }).join("")+'</div>';
  h+='<div class="stats">'
    +'<div class="stat hl"><div class="k">Omzet</div><div class="v" id="st-omzet">'+rp(r.omzet)+'</div><div class="s">'+r.n+' transaksi</div></div>'
    +'<div class="stat"><div class="k">Modal barang</div><div class="v">'+rp(r.modal)+'</div><div class="s">Harga beli barang yang terjual</div></div>'
    +'<div class="stat"><div class="k">Laba kotor</div><div class="v" id="st-laba" style="color:var(--ok)">'+rp(r.laba)+'</div><div class="s">Margin '+String(margin).replace(".",",")+'% dari omzet</div></div>'
    +(tampilHutang?'<div class="stat"><div class="k">Hutang berjalan</div><div class="v">'+rp(hutang)+'</div><div class="s">'+hutangBelumLunas().length+' pelanggan belum lunas</div></div>':"")+'</div>';

  /* grafik 14 hari */
  var hari=[];
  for (var d=13; d>=0; d--){
    var a=awalHari(Date.now()-d*86400000);
    hari.push({a:a, v:DB.txs.filter(function(t){ return awalHari(t.ts)===a; }).reduce(function(s,t){ return s+t.total; },0)});
  }
  var maks=Math.max.apply(null, hari.map(function(x){ return x.v; }).concat([1]));
  var chart='<div class="panel"><h3>Omzet 14 hari terakhir</h3><p class="hint">Batang merah muda itu hari ini. Tertinggi '+rp(maks)+' dalam sehari.</p><div class="chart">'
    +hari.map(function(x,i){
      var dt=new Date(x.a);
      return '<div class="col'+(i===13?" today":"")+'" title="'+tgl(x.a)+' · '+rp(x.v)+'">'
        +'<div class="b" style="height:'+Math.max(3,Math.round(x.v/maks*112))+'px"></div>'
        +'<div class="d">'+(i%2===1||i===13?dt.getDate():"&nbsp;")+'</div></div>';
    }).join("")+'</div></div>';

  var hitung={};
  txs.forEach(function(t){ t.items.forEach(function(b){
    if (!hitung[b.nm]) hitung[b.nm]={nm:b.nm,qty:0,unit:b.unit,uang:0};
    hitung[b.nm].qty+=b.qty; hitung[b.nm].uang+=b.price*b.qty;
  }); });
  var terlaris=Object.keys(hitung).map(function(k){ return hitung[k]; })
    .sort(function(a,b){ return b.qty-a.qty; }).slice(0,6);
  var rank='<div class="panel"><h3>Paling laris</h3><p class="hint">Menurut jumlah barang yang keluar pada periode ini.</p>'
    +(terlaris.length?terlaris.map(function(b,i){
        return '<div class="rank"><span class="no">'+(i+1)+'</span><span class="nm">'+esc(b.nm)+'</span>'
          +'<span class="q">'+b.qty+' '+esc(b.unit)+' · '+rp(b.uang)+'</span></div>'; }).join("")
      :'<p class="note">Belum ada penjualan pada periode ini.</p>')+'</div>';

  var perMetode=METODE.map(function(m){
    var s=txs.filter(function(t){ return !t.hutang && t.method===m[0]; });
    return {nm:m[1],n:s.length,v:s.reduce(function(a,t){ return a+t.total; },0)};
  });
  var hutangPeriode=txs.filter(function(t){ return t.hutang; });
  var metode='<div class="panel"><h3>Cara pelanggan membayar</h3><p class="hint">QRIS, e-wallet, dan transfer hanya dicatat di kasir.</p>'
    +perMetode.map(function(m){
        return '<div class="rank"><span class="nm">'+m.nm+'</span><span class="q">'+m.n+' transaksi</span><b style="white-space:nowrap">'+rp(m.v)+'</b></div>'; }).join("")
    +'<div class="rank"><span class="nm">'+(hutangPeriode.some(function(t){return t.hutang.sisa>0;})?"Hutang":"Hutang lunas")+'</span><span class="q">'+hutangPeriode.length+' transaksi</span><b style="white-space:nowrap">'+rp(hutangPeriode.reduce(function(a,t){return a+t.total;},0))+'</b></div></div>';

  var menipis=DB.produk.filter(function(p){ return p.stock<=8; }).sort(function(a,b){ return a.stock-b.stock; });
  var stok='<div class="panel"><h3>Stok yang menipis</h3><p class="hint">Delapan satuan ke bawah. Di aplikasi aslinya ini lanjut ke rekomendasi belanja per dus, renteng, atau karung.</p>'
    +(menipis.length?menipis.slice(0,7).map(function(p){
        return '<div class="rank"><span class="nm">'+esc(p.nm)+'</span><span class="pill '+(p.stock<=0?"red":"amber")+'">'+(p.stock<=0?"Habis":p.stock+" "+esc(p.unit))+'</span></div>'; }).join("")
      :'<p class="note">Semua stok masih aman.</p>')+'</div>';

  h+='<div class="cols"><div style="display:flex;flex-direction:column;gap:14px">'+chart+metode+'</div>'
    +'<div style="display:flex;flex-direction:column;gap:14px">'+rank+stok+'</div></div>';
  h+='<div class="simnote">'+I.lock+'<div><b>Yang sengaja tidak ada di demo ini.</b> PIN pemilik, cadangan data terenkripsi kata sandi, ekspor Excel, label harga rak, supplier, dan koreksi stok hidup di aplikasi aslinya, dan sebagian ditegakkan server. Menirunya di browser akan terlihat aman padahal tidak, jadi lebih baik tidak ditampilkan sama sekali daripada dipalsukan.</div></div>';
  return h;
}

function vPengaturan(){
  var hidup=hutangDiizinkan(), sisa=hutangBelumLunas();
  var totalSisa=sisa.reduce(function(s,t){return s+t.hutang.sisa;},0);
  var h='<div class="hd"><h2>Pengaturan demo</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
    +'<p class="note" style="margin:8px 0 0">Di aplikasi aslinya pengaturan ini khusus pemilik warung. Demo ini tidak memakai PIN, jadi siapa pun yang membuka demo bisa mengubahnya. Jangan anggap ini pengaman sungguhan.</p>'
    +'<div class="setrow"><div class="tx2"><b>Hutang pelanggan</b>'
    +'<p>'+(hidup
        ? "Pelanggan boleh berhutang, sekali maksimal "+rp(HUTANG_MAX)+" dan satu hutang berjalan per pelanggan."
        : "Mati secara bawaan. Pelanggan harus membayar lunas, dan pilihan hutang tidak muncul di kasir.")
    +'</p><p class="setstate" style="color:'+(hidup?"var(--danger)":"var(--ok)")+'">'+(hidup?"Hidup":"Mati")+'</p></div>'
    +'<button class="switch" role="switch" aria-checked="'+hidup+'" aria-label="Hutang pelanggan" data-act="toggle-hutang"><i></i></button></div>';
  if (!hidup && sisa.length)
    h+='<div class="err" role="status">Masih ada sisa hutang '+rp(totalSisa)+' dari '+sisa.length+' pelanggan. Sisa itu tetap bisa dicicil atau dilunasi di menu Hutang; yang dimatikan hanya hutang baru.</div>';
  if (hidup)
    h+='<p class="note" style="margin:12px 0 0">Batasnya tetap ditegakkan: sisa sekali hutang maksimal '+rp(HUTANG_MAX)+', boleh dibayar sebagian sekarang, dan pelanggan yang masih punya sisa belum bisa hutang lagi.</p>';
  return h;
}

/* ---------- rangka ---------- */
/* Lembar yang terakhir digambar, hanya untuk gulirannya: lembar yang
   sama digambar ulang (mengganti cara bayar) tidak boleh melompat ke
   atas. Animasinya sudah dimatikan total di CSS. */
var modalTerakhir=null;
function render(){
  var fokus=document.activeElement, fid=fokus&&fokus.id, sel=null, digitKursor=null;
  if (fid && fokus.selectionStart!=null){
    sel=fokus.selectionStart;
    /* Kolom digit: ingat berapa digit di depan kursor, karena titik
       ribuan bisa bertambah atau hilang saat nilainya digambar ulang. */
    if (fokus.dataset && fokus.dataset.digit)
      digitKursor=(fokus.value.slice(0,sel).match(/\d/g)||[]).length;
  }
  var lembarLama=document.querySelector(".sheet");
  var lembarSama=!!(ui.modal && ui.modal===modalTerakhir && lembarLama);
  var gulirLembar=lembarSama?lembarLama.scrollTop:null;
  var nHutang=hutangBelumLunas().length;
  var tabHutang=hutangDiizinkan()||nHutang>0;
  if (ui.tab==="hutang" && !tabHutang) ui.tab="kasir";
  var tabs=[["kasir","Kasir",I.cart,0]];
  if (tabHutang) tabs.push(["hutang","Hutang",I.book,nHutang]);
  tabs.push(["riwayat","Riwayat",I.clock,0],["laporan","Laporan",I.chart,0]);
  var h='<nav class="exitbar" aria-label="Kembali ke situs nalarlab"><div class="exit-in">'
    +'<a class="exitlink" href="https://kasir.nalarlab.loc.cc/">'+I.back+'Kembali ke halaman produk</a>'
    +'<a class="exitlink home" href="https://nalarlab.loc.cc/">Beranda nalarlab</a>'
    +'</div></nav>'
    +'<header class="top"><div class="top-in"><div class="brandrow">'
    +'<span class="logo">'+I.store+'</span>'
    +'<div><h1>Kasir Warung Kelontong</h1><div class="sub">Demo portofolio nalarlab · data contoh</div></div>'
    +'<span class="demochip">DEMO</span><span class="spacer"></span>'
    +'<button class="btn small" data-act="settings-ask">Pengaturan demo</button>'
    +'<button class="btn small" data-act="reset-ask">'+I.reset+' Reset demo</button></div>'
    +'<nav class="tabs" role="tablist">'+tabs.map(function(t){
        return '<button class="tab" role="tab" data-act="tab" data-v="'+t[0]+'" aria-selected="'+(ui.tab===t[0])+'">'+t[2]+t[1]+(t[3]?'<span class="n">'+t[3]+'</span>':"")+'</button>';
      }).join("")+'</nav></div></header>';
  h+='<main class="wrap">';
  if (ui.tab==="kasir")
    h+='<div class="banner">'+I.info+'<div><b>Ini demo, silakan dicoba sebebasnya.</b> Barang, harga, dan pelanggannya data contoh. Semua yang kamu ubah tersimpan di browser ini saja, tidak dikirim ke mana-mana, dan tombol Reset demo mengembalikannya seperti semula. Hutang pelanggan mati secara bawaan; pemilik bisa menyalakannya di Pengaturan demo.</div></div>';
  h+= ui.tab==="kasir"?vKasir():ui.tab==="hutang"?vHutang():ui.tab==="riwayat"?vRiwayat():vLaporan();
  h+='<footer class="foot">Kasir Warung Kelontong adalah project portofolio Yanuar Ramadhan: aturan bisnis dan QA manual olehnya, kode dibangun dengan bantuan AI. Belum dipakai warung sungguhan. '
    +'Ilustrasi kemasannya generik, tanpa merek asli. Source code-nya sedang tidak dibuka untuk umum '
    +'(PolyForm Noncommercial: boleh dipelajari, tidak untuk dijual).'
    +'<nav class="footnav" aria-label="Kembali ke situs nalarlab">'
    +'<a href="https://kasir.nalarlab.loc.cc/">'+I.back+'Kembali ke halaman produk</a>'
    +'<a href="https://nalarlab.loc.cc/">Beranda nalarlab</a></nav></footer></main>';

  if (ui.modal){
    var isi="";
    if (ui.modal==="pay") isi=vBayar();
    else if (ui.modal==="receipt") isi=vStruk();
    else if (ui.modal==="cicil") isi=vCicil();
    else if (ui.modal==="settings") isi=vPengaturan();
    else if (ui.modal==="cart") isi='<div class="hd"><h2>Keranjang</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div><div class="cart as-sheet" style="margin:6px -20px -6px">'+vKeranjang().replace(/<div class="cart-h">.*?<\/div>/,"")+'</div>';
    else if (ui.modal==="reset") isi='<div class="hd"><h2>Reset demo?</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
      +'<p class="note" style="margin:10px 0 0;font-size:14px">Semua transaksi dan perubahan stok yang kamu buat di browser ini dihapus, data contohnya dimuat ulang dari awal, dan hutang pelanggan kembali mati. Tidak ada data orang lain yang tersentuh.</p>'
      +'<div class="two" style="margin-top:18px"><button class="btn" data-act="close">Tidak jadi</button>'
      +'<button class="btn pink" data-act="reset-yes">Ya, reset demo</button></div>';
    h+='<div class="overlay" data-act="overlay"><div class="sheet" role="dialog" aria-modal="true">'+isi+'</div></div>';
  }
  var app=document.getElementById("app");
  /* Kelas ini hanya berganti saat lembar dibuka atau ditutup, tidak
     pernah selagi mengetik. Lihat catatan overlay di CSS. */
  app.className=ui.modal?"ada-modal":"";
  app.innerHTML=h;
  modalTerakhir=ui.modal;
  if (gulirLembar!=null){
    var lembarBaru=document.querySelector(".sheet");
    if (lembarBaru) lembarBaru.scrollTop=gulirLembar;
  }
  if (fid){
    /* Keranjang bisa tampil dua kali (samping layar dan lembar di HP),
       jadi id yang sama bisa ada dua. Pilih yang di dalam lembar kalau
       ada, kalau tidak yang benar-benar kelihatan. */
    var calon=document.querySelectorAll('[id="'+fid+'"]'), el=null, i;
    for (i=0;i<calon.length;i++) if (calon[i].closest(".overlay")){ el=calon[i]; break; }
    if (!el) for (i=0;i<calon.length;i++) if (calon[i].offsetParent!==null){ el=calon[i]; break; }
    if (!el) el=calon[0];
    if (el){
      el.focus();
      var pos = digitKursor!=null ? posisiSesudahDigit(el.value, digitKursor)
              : sel!=null ? Math.min(sel, el.value.length) : null;
      if (pos!=null && el.setSelectionRange) try{ el.setSelectionRange(pos,pos); }catch(e){}
    }
  }
}

document.addEventListener("click", function(e){
  var el=e.target.closest("[data-act]"); if (!el) return;
  var act=el.dataset.act, id=+el.dataset.id, v=el.dataset.v;
  if (act==="overlay"){ if (e.target===el){ ui.modal=null; render(); } return; }
  if (act==="tab"){ ui.tab=v; ui.modal=null; window.scrollTo(0,0); render(); }
  else if (act==="cat"){ ui.cat=v; render(); }
  else if (act==="add"||act==="inc") tambah(id,1);
  else if (act==="dec") tambah(id,-1);
  else if (act==="clear-cart"){ ui.cart={}; ui.disc=""; if (ui.modal==="cart") ui.modal=null; render(); }
  else if (act==="open-cart"){ ui.modal="cart"; render(); }
  else if (act==="pay") bukaBayar();
  else if (act==="close"){ ui.modal=null; ui.pay=null; ui.cicil=null; render(); }
  else if (act==="mode"){ if (v==="hutang" && !hutangDiizinkan()) return; ui.pay.mode=v; ui.pay.error=""; ui.pay.cash=""; render(); }
  else if (act==="method"){ ui.pay.method=v; ui.pay.error=""; render(); }
  else if (act==="cashchip"){
    ui.pay.cash=v; ui.pay.error="";
    var kolomTunai=document.getElementById("cash");
    if (kolomTunai) kolomTunai.value=fmtUang(v);
    perbaruiTunai();
  }
  else if (act==="confirm-pay") konfirmasiBayar();
  else if (act==="new-tx"){ ui.modal=null; ui.receipt=null; ui.tab="kasir"; window.scrollTo(0,0); render(); }
  else if (act==="toggle-cetak"){ ui.cetak.buka=!ui.cetak.buka; render(); gulirKeCetak(); }
  else if (act==="kertas"){ ui.cetak.kertas=+v===80?80:58; ui.cetak.diunduh=false; render(); gulirKeCetak(); }
  else if (act==="download-receipt"){ if (ui.receipt){ unduhPdfStruk(ui.receipt, ui.cetak.kertas); ui.cetak.diunduh=true; render(); gulirKeCetak(); } }
  else if (act==="reprint"){
    var txLama=null; DB.txs.forEach(function(t){ if (t.id===id) txLama=t; });
    if (txLama){ ui.receipt=txLama; ui.strukBaru=false; ui.salin="";
      ui.cetak={buka:true,kertas:ui.cetak.kertas,diunduh:false}; ui.modal="receipt"; render(); }
  }
  else if (act==="copy-receipt"){
    var teks=teksStruk(ui.receipt);
    var beres=function(){ ui.salin="Struknya sudah disalin. Tinggal tempel di mana saja."; render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(teks).then(beres, function(){ ui.salin="Browser ini tidak mengizinkan salin otomatis. Tandai teks struknya lalu salin manual."; render(); });
    else { ui.salin="Browser ini tidak mengizinkan salin otomatis. Tandai teks struknya lalu salin manual."; render(); }
  }
  else if (act==="cicil"){ ui.cicil={id:id,amt:"",method:"tunai",error:""}; ui.modal="cicil"; render(); }
  else if (act==="cicil-chip"){
    ui.cicil.amt=v; ui.cicil.error="";
    var kolomCicil=document.getElementById("cicil-amt");
    if (kolomCicil) kolomCicil.value=fmtUang(v);
    perbaruiCicilan();
  }
  else if (act==="cicil-method"){ ui.cicil.method=v; render(); }
  else if (act==="confirm-cicil"){
    var r=bayarCicilan(ui.cicil.id, ui.cicil.amt, ui.cicil.method);
    if (r.error){ ui.cicil.error=r.error; render(); }
    else { ui.cicil=null; ui.modal=null; render(); }
  }
  else if (act==="tx"){ ui.openTx = ui.openTx===id?null:id; render(); }
  else if (act==="periode"){ ui.periode=v; render(); }
  else if (act==="settings-ask"){ ui.modal="settings"; render(); }
  else if (act==="toggle-hutang"){ aturHutang(!hutangDiizinkan()); render(); }
  else if (act==="reset-ask"){ ui.modal="reset"; render(); }
  else if (act==="reset-yes"){ resetDemo(); ui.cart={}; ui.disc=""; ui.modal=null; ui.openTx=null; ui.tab="kasir"; ui.cat="Semua"; ui.q=""; window.scrollTo(0,0); render(); }
});
/* Mengetik tidak pernah menggambar ulang layar; lihat catatan
   "perbarui di tempat selagi mengetik" di atas. Tiap kolom hanya
   memperbarui slot turunannya sendiri. */
document.addEventListener("input", function(e){
  var id=e.target.id;
  if (id==="q"){ ui.q=e.target.value; perbaruiCari(); }
  else if (id==="disc"){ ui.disc=olahInputDigit(e, ui.disc, 3, false); perbaruiDiskon(e.target); }
  else if (id==="cash"){ ui.pay.cash=olahInputDigit(e, ui.pay.cash, 12, true); ui.pay.error=""; perbaruiTunai(); }
  else if (id==="customer"){ ui.pay.customer=e.target.value; ui.pay.error="";
    sembunyikanSalah("salah-bayar"); perbaruiHutangLama(); }
  else if (id==="paidNow"){ ui.pay.paidNow=olahInputDigit(e, ui.pay.paidNow, 12, true); ui.pay.error=""; perbaruiDibayar(); }
  else if (id==="tempo"){ ui.pay.tempo=e.target.value; }
  else if (id==="cicil-amt"){ ui.cicil.amt=olahInputDigit(e, ui.cicil.amt, 12, true); ui.cicil.error=""; perbaruiCicilan(); }
});
document.addEventListener("keydown", function(e){
  if (e.key==="Escape" && ui.modal){ ui.modal=null; render(); }
});
render();

/* Dibuka untuk pengujian otomatis: aturan yang sama persis dengan
   yang dipakai tombol-tombol di layar. */
window.KasirDemo={checkout:checkout,bayarCicilan:bayarCicilan,resetDemo:resetDemo,ringkas:ringkas,
  hutangBelumLunas:hutangBelumLunas,hutangDiizinkan:hutangDiizinkan,aturHutang:aturHutang,db:function(){return DB;},render:render,teksStruk:teksStruk,
  pdfStruk:pdfStruk,barisStrukPdf:barisStrukPdf,fmtUang:fmtUang,ui:function(){return ui;}};
