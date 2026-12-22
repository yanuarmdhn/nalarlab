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
    +'<button class="btn" data-act="copy-receipt">Salin struk</button></div>'
    +'<button class="btn wide'+(ui.wa.buka?" on":"")+'" data-act="toggle-wa" aria-expanded="'+ui.wa.buka+'">Kirim struk via WhatsApp</button>';
  if (ui.wa.buka)
    h+='<div class="printbox" id="wabox"><p class="pt">Struk lewat WhatsApp</p>'
      +'<label class="f" for="wa-nomor">Nomor WhatsApp pelanggan <span>— boleh kosong, nanti pilih kontak di WhatsApp</span></label>'
      +'<input class="inp" id="wa-nomor" type="tel" inputmode="tel" autocomplete="off" placeholder="Misalnya 0812 3456 7890" value="'+esc(ui.wa.nomor)+'">'
      +'<a class="btn primary wide" id="wa-link" href="'+esc(tautanWhatsApp(t,ui.wa.nomor))+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Buka WhatsApp, pesan sudah terisi</a>'
      +'<p class="note" style="margin:10px 0 0;font-size:12.5px">WhatsApp terbuka dengan struknya sudah tertulis. Kamu yang memeriksa lalu menekan tombol kirim di sana; demo ini tidak mengirim apa pun sendiri dan tidak menyimpan nomornya.</p></div>';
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
      +'<div class="items-line">'+t.items.map(function(b){ return esc(b.nm)+" ×"+fmtQty(b.qty)+(b.curah?" kg":""); }).join(", ")+'</div>'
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
  h+='<div class="simnote">'+I.info+'<div>Di aplikasi aslinya ada pengingat hutang lewat WhatsApp yang dibuka dengan pesan sudah terisi, lalu pemilik warung sendiri yang menekan kirim. Demo ini tidak menyimpan nomor telepon siapa pun, jadi pengingatnya sengaja tidak ada. Struk belanja tetap bisa dikirim manual dari layar struk.</div></div>';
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
      +'<span class="t2" style="display:block">'+new Date(t.ts).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":")+' · '+fmtQty(bulatkan2(t.items.reduce(function(s,b){return s+b.qty;},0)))+' barang</span></span>'
      +labelTx(t)+'<span class="amt">'+rp(t.total)+'</span><span class="chev">'+I.chev+'</span></button>';
    if (open){
      h+='<div class="det">'+t.items.map(function(b){
          return '<div class="row"><span>'+esc(b.nm)+' <span class="l">×'+fmtQty(b.qty)+(b.curah?" kg":"")+'</span></span><span>'+rp(b.price*b.qty)+'</span></div>'; }).join("")
        +(t.discAmt?'<div class="row"><span class="l">Diskon '+t.discPct+'%</span><span>−'+rp(t.discAmt)+'</span></div>':"")
        +'<div class="row total" style="font-size:15px"><span>Total</span><span>'+rp(t.total)+'</span></div>'
        +(t.pembulatan?'<div class="row"><span class="l">Pembulatan tunai</span><span>'+(t.pembulatan>0?"+":"−")+rp(Math.abs(t.pembulatan))+'</span></div>'
          +'<div class="row"><span class="l">Total dibayar</span><b>'+rp(t.totalDibayar)+'</b></div>':"")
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
  var selisihBulat=txs.reduce(function(s,t){ return s+(t.pembulatan||0); },0);
  if (selisihBulat)
    h+='<p class="note" style="margin:-4px 0 14px">Selisih pembulatan tunai pada periode ini: <b style="color:var(--ink)">'
      +(selisihBulat>0?"+":"−")+rp(Math.abs(selisihBulat))+'</b>. Omzet di atas tetap dihitung dari total belanja sebelum dibulatkan.</p>';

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
          +'<span class="q">'+fmtQty(bulatkan2(b.qty))+' '+esc(b.unit)+' · '+rp(b.uang)+'</span></div>'; }).join("")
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

  var menipis=DB.produk.filter(stokMenipis).sort(function(a,b){ return (a.stock-minStok(a))-(b.stock-minStok(b)); });
  var stok='<div class="panel"><h3>Stok yang menipis</h3><p class="hint">Barang yang stoknya sudah menyentuh stok minimumnya. Bawaannya 10 untuk semua barang dan bisa diubah per barang di Pengaturan demo. Di aplikasi aslinya ini lanjut ke rekomendasi belanja per dus, renteng, atau karung.</p>'
    +(menipis.length?menipis.slice(0,7).map(function(p){
        return '<div class="rank"><span class="nm">'+esc(p.nm)+'</span><span class="pill '+(p.stock<=0?"red":"amber")+'">'
          +(p.stock<=0?"Habis":fmtQty(p.stock)+" "+esc(p.unit)+" · min. "+fmtQty(minStok(p)))+'</span></div>'; }).join("")
      :'<p class="note">Semua stok masih di atas stok minimumnya.</p>')+'</div>';
  var labelPanel='<div class="panel"><h3>Label harga rak</h3><p class="hint">Atur jumlah label untuk tiap barang, misalnya beras dua label dan gula tiga, lalu unduh PDF A4-nya. Label besar 8 per halaman, label kecil 24 per halaman.</p>'
    +'<button class="btn" data-act="open-label">Atur jumlah label per barang</button></div>';

  h+='<div class="cols"><div style="display:flex;flex-direction:column;gap:14px">'+chart+metode+'</div>'
    +'<div style="display:flex;flex-direction:column;gap:14px">'+rank+stok+labelPanel+'</div></div>';
  h+='<div class="simnote">'+I.lock+'<div><b>Yang sengaja tidak ada di demo ini.</b> PIN pemilik, cadangan data terenkripsi kata sandi, ekspor Excel, supplier, dan koreksi stok hidup di aplikasi aslinya, dan sebagian ditegakkan server. Menirunya di browser akan terlihat aman padahal tidak, jadi lebih baik tidak ditampilkan sama sekali daripada dipalsukan.</div></div>';
  return h;
}

/* ----- label harga rak -----
   Jumlah label diatur per barang (beras dua, gula tiga, dan
   seterusnya), jalan pintasnya semua ×1/×2/×3/×5. PDF A4 dibuat di
   browser: label besar 8 per halaman, kecil 24 per halaman, label
   yang sama berurutan per barang, maksimal 500 label sekali unduh. */
function bukaLabel(){
  if (!ui.label){
    var jumlah={};
    DB.produk.forEach(function(p){ jumlah[p.id]=1; });
    ui.label={ukuran:"kecil",jumlah:jumlah,diunduh:false};
  }
  ui.modal="label"; render();
}
function totalLabel(){
  var n=0;
  DB.produk.forEach(function(p){ n+=ui.label.jumlah[p.id]||0; });
  return n;
}
function perHalamanLabel(){ return ui.label.ukuran==="besar"?8:24; }
function vLabel(){
  var total=totalLabel(), per=perHalamanLabel(), halaman=Math.ceil(total/per);
  var h='<div class="hd"><h2>Label harga rak</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
    +'<p class="note" style="margin:8px 0 0">Tentukan berapa label untuk tiap barang. Barang yang tidak perlu label dikosongkan saja jumlahnya.</p>'
    +'<label class="f">Ukuran label</label><div class="seg" role="group" aria-label="Ukuran label">'
    +[["besar","Besar · 8 per A4"],["kecil","Kecil · 24 per A4"]].map(function(o){
        return '<button data-act="label-ukuran" data-v="'+o[0]+'" aria-pressed="'+(ui.label.ukuran===o[0])+'">'+o[1]+'</button>'; }).join("")
    +'</div>'
    +'<label class="f">Isi semua barang sekaligus</label><div class="chips">'
    +[1,2,3,5].map(function(n){
        return '<button class="chip" data-act="label-semua" data-v="'+n+'">Semua ×'+n+'</button>'; }).join("")
    +'<button class="chip" data-act="label-semua" data-v="0">Kosongkan</button></div>'
    +'<div class="printbox"><div class="row"><span class="l">Total label</span><b>'+total+' label</b></div>'
    +'<div class="row"><span class="l">Perkiraan kertas A4</span><b>'+(total?halaman+" halaman":"—")+'</b></div>'
    +(total>LABEL_MAKS?'<p class="note" style="margin:8px 0 0;color:var(--danger);font-weight:700">Sekali unduh maksimal '+LABEL_MAKS+' label. Kurangi dulu jumlahnya.</p>':"")
    +'<button class="btn primary wide" data-act="label-unduh" '+(!total||total>LABEL_MAKS?"disabled":"")+'>'+I.download+' Unduh PDF label A4</button>'
    +(ui.label.diunduh?'<p class="note" role="status" style="margin:10px 0 0;font-size:12.5px">PDF labelnya diunduh. Cetak di kertas A4, lalu gunting mengikuti garisnya.</p>':"")
    +'</div>'
    +'<label class="f">Jumlah label per barang</label><div class="list" style="gap:8px">'
    +DB.produk.map(function(p){
        var q=ui.label.jumlah[p.id]||0;
        return '<div class="labelrow"><div class="art">'+art(p.art)+'</div>'
          +'<div style="flex:1;min-width:0"><div class="nm">'+esc(p.nm)+'</div>'
          +'<div class="un">'+rp(p.price)+' / '+esc(p.unit)+' · '+esc(p.kode)+'</div></div>'
          +'<div class="stepper" style="margin-top:0"><button data-act="label-kurang" data-id="'+p.id+'" aria-label="Kurangi label '+esc(p.nm)+'" '+(q<=0?'disabled style="opacity:.35"':"")+'>−</button>'
          +'<span class="q" aria-label="Jumlah label '+esc(p.nm)+'">'+q+'</span>'
          +'<button data-act="label-tambah" data-id="'+p.id+'" aria-label="Tambah label '+esc(p.nm)+'">+</button></div></div>';
      }).join("")
    +'</div>';
  return h;
}
function pdfLabel(){
  var besar=ui.label.ukuran==="besar";
  var kolom=besar?2:4, baris=besar?4:6;
  var lebarHal=595, tinggiHal=842, margin=28;
  var lebarSel=(lebarHal-margin*2)/kolom, tinggiSel=(tinggiHal-margin*2)/baris;
  var daftar=[];
  DB.produk.forEach(function(p){
    var q=ui.label.jumlah[p.id]||0;
    for (var i=0;i<q;i++) daftar.push(p);
  });
  function escPdf(v){ return asciiStruk(v).replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)"); }
  function teks(x,y,ukuran,tebal,isi){
    return "BT /"+(tebal?"FB":"F")+" "+ukuran+" Tf "+x.toFixed(1)+" "+y.toFixed(1)+" Td ("+escPdf(isi)+") Tj ET";
  }
  var halaman=[];
  for (var awal=0; awal<daftar.length; awal+=kolom*baris){
    var isi=[];
    daftar.slice(awal,awal+kolom*baris).forEach(function(p,idx){
      var cx=margin+(idx%kolom)*lebarSel, cy=tinggiHal-margin-Math.floor(idx/kolom)*tinggiSel;
      isi.push("0.75 g "+cx.toFixed(1)+" "+(cy-tinggiSel).toFixed(1)+" "+lebarSel.toFixed(1)+" "+tinggiSel.toFixed(1)+" re S 0 g");
      var nama=asciiStruk(p.nm), maksHuruf=besar?26:17;
      var barisNama=[];
      while (nama.length>maksHuruf && barisNama.length<2){
        var potong=nama.lastIndexOf(" ",maksHuruf);
        if (potong<6) potong=maksHuruf;
        barisNama.push(nama.slice(0,potong)); nama=nama.slice(potong).trim();
      }
      barisNama.push(nama);
      barisNama.slice(0,2).forEach(function(b,n){
        isi.push(teks(cx+10, cy-(besar?30:20)-n*(besar?16:12), besar?13:9.5, true, b));
      });
      isi.push(teks(cx+10, cy-tinggiSel+(besar?44:30), besar?22:15, true, rp(p.price)));
      isi.push(teks(cx+10, cy-tinggiSel+(besar?24:16), besar?10:8, false,
        "per "+p.unit+(p.curah?" - ditimbang":"")+"  ·  "+p.kode));
    });
    halaman.push(isi.join("\n"));
  }
  if (!halaman.length) halaman.push("");
  var objek=["<< /Type /Catalog /Pages 2 0 R >>"];
  var kids=halaman.map(function(_,n){ return (3+n*2)+" 0 R"; }).join(" ");
  objek.push("<< /Type /Pages /Kids ["+kids+"] /Count "+halaman.length+" >>");
  halaman.forEach(function(isi,n){
    objek.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+lebarHal+" "+tinggiHal+"] /Contents "+(4+n*2)
      +" 0 R /Resources << /Font << /F "+(3+halaman.length*2)+" 0 R /FB "+(4+halaman.length*2)+" 0 R >> >> >>");
    objek.push("<< /Length "+isi.length+" >>\nstream\n"+isi+"\nendstream");
  });
  objek.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objek.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  var pdf="%PDF-1.4\n", offsets=[];
  objek.forEach(function(body,n){ offsets.push(pdf.length); pdf+=(n+1)+" 0 obj\n"+body+"\nendobj\n"; });
  var xref=pdf.length;
  pdf+="xref\n0 "+(objek.length+1)+"\n0000000000 65535 f \n";
  offsets.forEach(function(o){ pdf+=String(o).padStart(10,"0")+" 00000 n \n"; });
  pdf+="trailer\n<< /Size "+(objek.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
  return pdf;
}
function unduhPdfLabel(){
  var url=URL.createObjectURL(new Blob([pdfLabel()],{type:"application/pdf"}));
  var a=document.createElement("a");
  a.href=url; a.download="label-harga-"+ui.label.ukuran+"-"+totalLabel()+".pdf";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); },4000);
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
  var langkah=langkahPembulatan();
  h+='<div class="setrow"><div class="tx2"><b>Pembulatan tunai</b>'
    +'<p>'+(langkah
        ? "Total belanja tunai dibulatkan ke "+rp(langkah)+" terdekat, supaya kembalian tidak perlu uang receh. Selisihnya tercatat di struk dan laporan."
        : "Mati secara bawaan. Total belanja dibayar persis sampai rupiah terakhir.")
    +'</p><p>Hanya untuk pembayaran tunai lunas. QRIS, e-wallet, transfer, dan hutang selalu persis.</p>'
    +'<p class="setstate" style="color:'+(langkah?"var(--warn)":"var(--ok)")+'">'+(langkah?"Hidup · "+rp(langkah):"Mati")+'</p></div></div>'
    +'<div class="seg" role="group" aria-label="Pembulatan tunai" style="margin-top:10px">'
    +[[0,"Mati"],[100,"Rp 100 terdekat"],[500,"Rp 500 terdekat"]].map(function(o){
        return '<button data-act="pembulatan" data-v="'+o[0]+'" aria-pressed="'+(langkah===o[0])+'">'+o[1]+'</button>'; }).join("")
    +'</div>';
  h+='<label class="f" style="margin-top:22px">Stok minimum per barang</label>'
    +'<p class="note" style="margin:0 0 10px">Barang ditandai menipis kalau stoknya menyentuh angka ini, di kartu barang dan di Laporan. Bawaannya '+MIN_STOK_BAWAAN+' untuk semua barang; naikkan untuk barang yang cepat habis, turunkan untuk yang lambat.</p>'
    +'<div class="list" style="gap:8px">'
    +DB.produk.map(function(p){
        var m=minStok(p);
        return '<div class="labelrow"><div class="art">'+art(p.art)+'</div>'
          +'<div style="flex:1;min-width:0"><div class="nm">'+esc(p.nm)+'</div>'
          +'<div class="un">Stok sekarang '+fmtQty(p.stock)+' '+esc(p.unit)+(stokMenipis(p)?' · <b style="color:var(--warn)">menipis</b>':"")+'</div></div>'
          +'<div class="stepper" style="margin-top:0"><button data-act="min-kurang" data-id="'+p.id+'" aria-label="Turunkan stok minimum '+esc(p.nm)+'" '+(m<=0?'disabled style="opacity:.35"':"")+'>−</button>'
          +'<span class="q" aria-label="Stok minimum '+esc(p.nm)+'">'+m+'</span>'
          +'<button data-act="min-tambah" data-id="'+p.id+'" aria-label="Naikkan stok minimum '+esc(p.nm)+'">+</button></div></div>';
      }).join("")
    +'</div>';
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
    h+='<div class="banner">'+I.info+'<div><b>Ini demo, silakan dicoba sebebasnya.</b> Barang, harga, dan pelanggannya data contoh. Semua yang kamu ubah tersimpan di browser ini saja, tidak dikirim ke mana-mana, dan tombol Reset demo mengembalikannya seperti semula. Yang baru di demo ini: tombol nominal tunai cepat, pembulatan tunai pilihan pemilik, struk WhatsApp manual, stok minimum per barang, jumlah label harga per barang, dan beras curah yang ditimbang. Hutang pelanggan dan pembulatan tunai mati secara bawaan; pemilik bisa menyalakannya di Pengaturan demo.</div></div>';
  h+= ui.tab==="kasir"?vKasir():ui.tab==="hutang"?vHutang():ui.tab==="riwayat"?vRiwayat():vLaporan();
  h+='<footer class="foot">Kasir Warung Kelontong adalah project portofolio Yanuar Ramadhan: aturan bisnis dan QA manual olehnya, kode dibangun dengan bantuan AI. Belum dipakai warung sungguhan. '
    +'Ilustrasi kemasannya generik, tanpa merek asli. Source code-nya sedang tidak dibuka untuk umum.'
    +'<nav class="footnav" aria-label="Kembali ke situs nalarlab">'
    +'<a href="https://kasir.nalarlab.loc.cc/">'+I.back+'Kembali ke halaman produk</a>'
    +'<a href="https://nalarlab.loc.cc/">Beranda nalarlab</a></nav></footer></main>';

  if (ui.modal){
    var isi="";
    if (ui.modal==="pay") isi=vBayar();
    else if (ui.modal==="receipt") isi=vStruk();
    else if (ui.modal==="cicil") isi=vCicil();
    else if (ui.modal==="curah") isi=vCurah();
    else if (ui.modal==="label") isi=vLabel();
    else if (ui.modal==="settings") isi=vPengaturan();
    else if (ui.modal==="cart") isi='<div class="hd"><h2>Keranjang</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div><div class="cart as-sheet" style="margin:6px -20px -6px">'+vKeranjang().replace(/<div class="cart-h">.*?<\/div>/,"")+'</div>';
    else if (ui.modal==="reset") isi='<div class="hd"><h2>Reset demo?</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
      +'<p class="note" style="margin:10px 0 0;font-size:14px">Semua transaksi dan perubahan stok yang kamu buat di browser ini dihapus, data contohnya dimuat ulang dari awal, hutang pelanggan dan pembulatan tunai kembali mati, dan stok minimum kembali '+MIN_STOK_BAWAAN+' untuk semua barang. Tidak ada data orang lain yang tersentuh.</p>'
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
  else if (act==="add"){
    var barang=produk(id);
    if (barang && barang.curah) bukaCurah(id); else tambah(id,1);
  }
  else if (act==="inc"||act==="dec"){
    var b2=produk(id), langkahQty=b2&&b2.curah?0.5:1;
    tambah(id, act==="inc"?langkahQty:-langkahQty);
  }
  else if (act==="curah-pilih"){ ui.curah.kg=+v; ui.curah.ketik=""; ui.curah.error=""; render(); }
  else if (act==="curah-masuk"){
    var kg=kgCurah(), pCurah=produk(ui.curah.id);
    if (!(kg>=0.1)){ ui.curah.error="Beratnya paling sedikit 0,1 kg. Periksa lagi isianmu."; render(); }
    else if (bulatkan2((ui.cart[pCurah.id]||0)+kg)>pCurah.stock){
      ui.curah.error="Stok "+pCurah.nm+" tinggal "+fmtQty(pCurah.stock)+" kg. Kurangi beratnya."; render();
    } else { masukCurah(pCurah.id,kg); ui.curah=null; ui.modal=null; render(); }
  }
  else if (act==="clear-cart"){ ui.cart={}; ui.disc=""; if (ui.modal==="cart") ui.modal=null; render(); }
  else if (act==="open-cart"){ ui.modal="cart"; render(); }
  else if (act==="pay") bukaBayar();
  else if (act==="close"){ ui.modal=null; ui.pay=null; ui.cicil=null; ui.curah=null; render(); }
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
  else if (act==="toggle-wa"){
    ui.wa.buka=!ui.wa.buka; render();
    var kotakWa=document.getElementById("wabox");
    if (kotakWa) kotakWa.scrollIntoView({block:"nearest"});
  }
  else if (act==="open-label") bukaLabel();
  else if (act==="label-ukuran"){ ui.label.ukuran=v==="besar"?"besar":"kecil"; ui.label.diunduh=false; render(); }
  else if (act==="label-semua"){
    DB.produk.forEach(function(p){ ui.label.jumlah[p.id]=+v; });
    ui.label.diunduh=false; render();
  }
  else if (act==="label-tambah"||act==="label-kurang"){
    var qLabel=(ui.label.jumlah[id]||0)+(act==="label-tambah"?1:-1);
    ui.label.jumlah[id]=Math.max(0,Math.min(99,qLabel));
    ui.label.diunduh=false; render();
  }
  else if (act==="label-unduh"){
    if (totalLabel()>0 && totalLabel()<=LABEL_MAKS){ unduhPdfLabel(); ui.label.diunduh=true; render(); }
  }
  else if (act==="pembulatan"){ aturPembulatan(+v); render(); }
  else if (act==="min-tambah"||act==="min-kurang"){
    var pMin=produk(id);
    if (pMin) aturMinStok(id, minStok(pMin)+(act==="min-tambah"?1:-1));
    render();
  }
  else if (act==="kertas"){ ui.cetak.kertas=+v===80?80:58; ui.cetak.diunduh=false; render(); gulirKeCetak(); }
  else if (act==="download-receipt"){ if (ui.receipt){ unduhPdfStruk(ui.receipt, ui.cetak.kertas); ui.cetak.diunduh=true; render(); gulirKeCetak(); } }
  else if (act==="reprint"){
    var txLama=null; DB.txs.forEach(function(t){ if (t.id===id) txLama=t; });
    if (txLama){ ui.receipt=txLama; ui.strukBaru=false; ui.salin=""; ui.wa={buka:false,nomor:""};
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
  else if (act==="reset-yes"){ resetDemo(); ui.cart={}; ui.disc=""; ui.modal=null; ui.openTx=null; ui.tab="kasir"; ui.cat="Semua"; ui.q=""; ui.label=null; ui.curah=null; ui.wa={buka:false,nomor:""}; window.scrollTo(0,0); render(); }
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
  else if (id==="curah-kg"){
    /* Hanya angka, satu koma atau titik desimal, dua angka di
       belakangnya. Kolomnya dirapikan di tempat, layar tidak
       digambar ulang selagi mengetik. */
    var bersih=e.target.value.replace(/[^\d.,]/g,"");
    var pisah=bersih.search(/[.,]/);
    if (pisah>=0) bersih=bersih.slice(0,pisah+1)+bersih.slice(pisah+1).replace(/[.,]/g,"").slice(0,2);
    if (e.target.value!==bersih) e.target.value=bersih;
    ui.curah.ketik=bersih; ui.curah.error="";
    perbaruiCurah();
  }
  else if (id==="wa-nomor"){
    ui.wa.nomor=e.target.value;
    var tautan=document.getElementById("wa-link");
    if (tautan && ui.receipt) tautan.href=tautanWhatsApp(ui.receipt, ui.wa.nomor);
  }
});
document.addEventListener("keydown", function(e){
  if (e.key==="Escape" && ui.modal){ ui.modal=null; render(); }
});
render();

/* Dibuka untuk pengujian otomatis: aturan yang sama persis dengan
   yang dipakai tombol-tombol di layar. */
window.KasirDemo={checkout:checkout,bayarCicilan:bayarCicilan,resetDemo:resetDemo,ringkas:ringkas,
  hutangBelumLunas:hutangBelumLunas,hutangDiizinkan:hutangDiizinkan,aturHutang:aturHutang,db:function(){return DB;},render:render,teksStruk:teksStruk,
  pdfStruk:pdfStruk,barisStrukPdf:barisStrukPdf,fmtUang:fmtUang,ui:function(){return ui;},
  langkahPembulatan:langkahPembulatan,aturPembulatan:aturPembulatan,totalDibulatkan:totalDibulatkan,
  nominalCepat:nominalCepat,tautanWhatsApp:tautanWhatsApp,aturMinStok:aturMinStok,stokMenipis:stokMenipis,
  pdfLabel:pdfLabel,totalLabel:function(){ return ui.label?totalLabel():0; },fmtQty:fmtQty};

