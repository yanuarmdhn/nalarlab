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
  a.href=url; a.download=L("struk-demo-","receipt-demo-")+t.id+"-"+mm+"mm.pdf";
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
  var teks=L("Halo, ini struk belanja di Warung Kelontong:","Hello, here is your receipt from Warung Kelontong:")+"\n\n"+teksStruk(t);
  var digit=String(nomor||"").replace(/\D/g,"");
  if (digit.indexOf("0")===0) digit="62"+digit.slice(1);
  return "https://wa.me/"+digit+"?text="+encodeURIComponent(teks);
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
        return '<button class="chip" data-act="cicil-method" data-v="'+m[0]+'" aria-pressed="'+(c.method===m[0])+'">'+namaMetode(m[0])+'</button>'; }).join("")+'</div>'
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
  var h='<h2 class="sec">Riwayat transaksi</h2><p class="lede">'+txs.length+' transaksi dalam dua minggu terakhir, ditambah yang baru kamu buat di demo ini. Ketuk satu baris untuk melihat isinya dan mencetak ulang struknya.</p><div class="list">';
  var hariTerakhir=null;
  txs.slice(0,60).forEach(function(t){
    var d=awalHari(t.ts);
    if (d!==hariTerakhir){
      hariTerakhir=d;
      var seHari=txs.filter(function(x){ return awalHari(x.ts)===d; });
      var nama = d===awalHari(Date.now())?"Hari ini":d===awalHari(Date.now()-86400000)?"Kemarin":new Date(d).toLocaleDateString(LANG==="en"?"en-GB":"id-ID",{weekday:"long",day:"numeric",month:"long"});
      h+='<div class="row" style="margin-top:10px"><b style="font-size:13.5px">'+nama+'</b><span class="l" style="font-size:12.5px">'+seHari.length+' transaksi · '+rp(seHari.reduce(function(s,x){return s+x.total;},0))+'</span></div>';
    }
    var open=ui.openTx===t.id;
    h+='<div class="tx'+(open?" open":"")+'"><button data-act="tx" data-id="'+t.id+'" aria-expanded="'+open+'">'
      +'<span style="min-width:0"><span class="t1">#'+t.id+(t.customer?" · "+esc(t.customer):"")+'</span>'
      +'<span class="t2" style="display:block">'+new Date(t.ts).toLocaleTimeString(LANG==="en"?"en-GB":"id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":")+' · '+fmtQty(bulatkan2(t.items.reduce(function(s,b){return s+b.qty;},0)))+' barang</span></span>'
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
  var ops=opnamePeriode(), totOp=totalOpname(ops);
  var h='<h2 class="sec">Laporan</h2><p class="lede">Omzet dihitung pada hari barangnya terjual'+(tampilHutang?", termasuk yang hutang":"")+'. Modal diambil dari harga beli barangnya, jadi labanya bukan tebakan. Coba jual sesuatu di menu Kasir, lalu kembali ke sini.</p>';
  h+='<div class="seg" role="group" aria-label="Periode laporan" style="margin-bottom:15px">'
    +[["hari","Hari ini"],["7","7 hari terakhir"],["semua","Semua data demo"]].map(function(o){
      return '<button data-act="periode" data-v="'+o[0]+'" aria-pressed="'+(ui.periode===o[0])+'">'+o[1]+'</button>'; }).join("")+'</div>';
  h+='<div class="stats">'
    +'<div class="stat hl"><div class="k">Omzet</div><div class="v" id="st-omzet">'+rp(r.omzet)+'</div><div class="s">'+r.n+' transaksi</div></div>'
    +'<div class="stat"><div class="k">Modal barang</div><div class="v">'+rp(r.modal)+'</div><div class="s">Harga beli barang yang terjual</div></div>'
    +'<div class="stat"><div class="k">Laba kotor</div><div class="v" id="st-laba" style="color:var(--ok)">'+rp(r.laba)+'</div><div class="s">Margin '+String(margin).replace(".",",")+'% dari omzet</div></div>'
    +'<div class="stat"><div class="k">Susut opname</div><div class="v" id="st-susut" style="color:var(--danger)">'+rp(totOp.susut)+'</div><div class="s">'+(totOp.n?totOp.n+' opname pada periode ini, bersih '+(totOp.bersih<0?"−":"")+rp(Math.abs(totOp.bersih)):"Belum ada opname pada periode ini")+'</div></div>'
    +(tampilHutang?'<div class="stat"><div class="k">Hutang berjalan</div><div class="v">'+rp(hutang)+'</div><div class="s">'+hutangBelumLunas().length+' pelanggan belum lunas</div></div>':"")+'</div>';
  var selisihBulat=txs.reduce(function(s,t){ return s+(t.pembulatan||0); },0);
  if (totOp.n)
    h+='<p class="note" style="margin:-4px 0 14px">Setelah susut opname bersih '+(totOp.bersih<0?"−":"")+rp(Math.abs(totOp.bersih))
      +', laba periode ini <b style="color:var(--ink)">'+rp(r.laba-totOp.bersih)+'</b>. Barang yang lebih saat opname nilainya '+rp(totOp.lebihNilai)+' dan sudah mengurangi susut bersih itu.</p>';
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
          +'<span class="q">'+fmtQty(bulatkan2(b.qty))+' '+esc(unitLabel(b.unit))+' · '+rp(b.uang)+'</span></div>'; }).join("")
      :'<p class="note">Belum ada penjualan pada periode ini.</p>')+'</div>';

  var perMetode=METODE.map(function(m){
    var s=txs.filter(function(t){ return !t.hutang && t.method===m[0]; });
    return {nm:namaMetode(m[0]),n:s.length,v:s.reduce(function(a,t){ return a+t.total; },0)};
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
          +(p.stock<=0?"Habis":fmtQty(p.stock)+" "+esc(unitLabel(p.unit))+" · min. "+fmtQty(minStok(p)))+'</span></div>'; }).join("")
      :'<p class="note">Semua stok masih di atas stok minimumnya.</p>')+'</div>';
  var terakhir=opnameRiwayat()[0];
  var opPanel='<div class="panel"><h3>Stok opname</h3><p class="hint">'
    +(terakhir?"Terakhir disetujui "+tglJam(terakhir.ts)+". ":"Belum ada opname yang disetujui. ")
    +'Susutnya dihitung dari harga modal barang yang kurang di rak.</p>'
    +'<div class="rank"><span class="nm">Susut, barang kurang</span><b style="white-space:nowrap">'+rp(totOp.susut)+'</b></div>'
    +'<div class="rank"><span class="nm">Barang lebih</span><b style="white-space:nowrap">'+rp(totOp.lebihNilai)+'</b></div>'
    +'<div class="rank"><span class="nm">Bersih pada periode ini</span><b style="white-space:nowrap">'+(totOp.bersih<0?"−":"")+rp(Math.abs(totOp.bersih))+'</b></div>'
    +'<button class="btn" data-act="goto-opname" style="margin-top:12px">Buka Opname</button></div>';
  var labelPanel='<div class="panel"><h3>Label harga rak</h3><p class="hint">Atur jumlah label untuk tiap barang, misalnya beras dua label dan gula tiga, lalu unduh PDF A4-nya. Label besar 8 per halaman, label kecil 24 per halaman.</p>'
    +'<button class="btn" data-act="open-label">Atur jumlah label per barang</button></div>';

  h+='<div class="cols"><div style="display:flex;flex-direction:column;gap:14px">'+chart+metode+'</div>'
    +'<div style="display:flex;flex-direction:column;gap:14px">'+rank+stok+opPanel+labelPanel+'</div></div>';
  h+='<div class="simnote">'+I.lock+'<div><b>Yang sengaja tidak ada di demo ini.</b> PIN pemilik yang mengunci menu Opname, cadangan data terenkripsi kata sandi, ekspor Excel, dan supplier hidup di aplikasi aslinya, dan sebagian ditegakkan server. Opname di demo ini bisa dicoba tanpa PIN, jadi alurnya kelihatan tetapi kuncinya tidak. Menirunya di browser akan terlihat aman padahal tidak, jadi lebih baik tidak ditampilkan sama sekali daripada dipalsukan.</div></div>';
  return h;
}


/* ----- produk: stok barang dan stok opname ----- */
function vProduk(){
  var h='<h2 class="sec">Produk</h2>';
  h+='<div class="seg" role="group" aria-label="Menu produk" style="margin:10px 0 4px">'
    +[["stok","Stok barang"],["opname","Opname"]].map(function(o){
      return '<button data-act="produk-tab" data-v="'+o[0]+'" aria-pressed="'+(ui.produkTab===o[0])+'">'+o[1]+'</button>'; }).join("")+'</div>';
  return h+(ui.produkTab==="opname"?vOpname():vStokBarang());
}
function vStokBarang(){
  var nilai=DB.produk.reduce(function(a,p){ return a+p.stock*p.cost; },0);
  var menipis=DB.produk.filter(stokMenipis).length;
  var h='<p class="lede">Stok yang sama dengan yang dijual di menu Kasir dan yang dibandingkan saat opname. Jual sesuatu, lalu kembali ke sini: angkanya sudah berkurang.</p>';
  h+='<div class="stats">'
    +'<div class="stat hl"><div class="k">Macam barang</div><div class="v">'+DB.produk.length+'</div><div class="s">Semua ikut dihitung saat opname</div></div>'
    +'<div class="stat"><div class="k">Nilai stok</div><div class="v">'+rp(nilai)+'</div><div class="s">Dari harga modal barang di rak</div></div>'
    +'<div class="stat"><div class="k">Stok menipis</div><div class="v">'+menipis+' barang</div><div class="s">Sudah menyentuh stok minimumnya</div></div></div>';
  h+='<div class="list">'+DB.produk.map(function(p){
    var habis=p.stock<=0, tipis=!habis&&stokMenipis(p);
    return '<div class="labelrow"><span class="art">'+art(p.art)+'</span>'
      +'<div style="flex:1;min-width:0"><div class="nm">'+esc(p.nm)+'</div>'
      +'<div class="un">'+esc(catLabel(p.cat))+' · jual '+rp(p.price)+'/'+esc(unitLabel(p.unit))+' · modal '+rp(p.cost)+'</div></div>'
      +'<span class="pill '+(habis?"red":tipis?"amber":"green")+'">'+(habis?"Habis":fmtQty(p.stock)+" "+esc(unitLabel(p.unit)))+'</span></div>';
  }).join("")+'</div>';
  return h;
}
function opTerhitung(p){
  var v=ui.opname.hitung[p.id];
  return v!==undefined&&v!==""&&isFinite(+v)&&+v>=0&&(p.curah||+v===Math.round(+v));
}
function opJumlahTerhitung(){ return DB.produk.filter(opTerhitung).length; }
function opKategori(){
  var cats=["Semua"]; DB.produk.forEach(function(p){ if (cats.indexOf(p.cat)<0) cats.push(p.cat); });
  return cats;
}
function vOpname(){
  var o=ui.opname;
  if (o.fase==="hitung") return vOpnameHitung();
  if (o.fase==="selisih") return vOpnameSelisih(false);
  if (o.fase==="selesai") return vOpnameSelisih(true);
  var h='<p class="lede">Catatan stok dicek melawan barang yang benar-benar ada di rak. Yang kurang kelihatan jumlah dan nilai modalnya, yang lebih juga, jadi pemilik tahu susutnya berapa rupiah, bukan cuma berapa barang.</p>';
  h+='<div class="panel"><h3>Hitung dulu, catatan dibuka belakangan</h3>'
    +'<ol class="opsteps">'
    +'<li>Keliling rak dan masukkan jumlah fisik tiap barang. Angka catatan sengaja tidak ditampilkan, supaya hitunganmu tidak mengejar catatan.</li>'
    +'<li>Setelah semua barang terhitung, perbandingannya dibuka: mana yang cocok, kurang, atau lebih, urut dari selisih rupiah terbesar. Yang ragu bisa dihitung ulang di tempat.</li>'
    +'<li>Kalau hasilnya disetujui, stok Kasir diperbarui mengikuti hitungan fisik dan susutnya masuk Laporan. Ringkasannya bisa disalin untuk WhatsApp.</li></ol>'
    +'<p class="hint" style="margin:12px 0 0">Daftar barangnya membaca data Kasir yang sama, jadi tidak ada input dua kali. Beras curah dihitung per kg dan boleh pecahan, barang kemasan per satuan utuh.</p>'
    +'<button class="btn primary paybtn" data-act="op-mulai">Mulai hitung rak</button></div>';
  h+='<div class="simnote">'+I.lock+'<div>Di aplikasi aslinya menu Opname terkunci PIN pemilik dan tersembunyi di mode kasir, dan persetujuannya ditegakkan server. Demo ini tidak meniru PIN itu, jadi siapa pun yang membuka demo bisa mencoba alurnya sampai selesai.</div></div>';
  h+=vOpnameRiwayat();
  return h;
}
function vOpnameRiwayat(){
  var daftar=opnameRiwayat();
  var h='<h2 class="sec" style="font-size:16px;margin-top:22px">Riwayat opname</h2>';
  if (!daftar.length)
    return h+'<p class="note">Belum ada opname yang disetujui di demo ini. Hasil pertamamu akan tercatat di sini dan tetap ada setelah halaman dimuat ulang.</p>';
  h+='<div class="list">'+daftar.map(function(o){
    var selisih=o.items.filter(function(r){ return r.status==="kurang"||r.status==="lebih"; });
    return '<article class="hcard"><div class="hd"><span class="who">'+tglJam(o.ts)+'</span>'
      +'<span class="pill green">'+o.cocok+' cocok</span>'
      +(o.kurang?'<span class="pill red">'+o.kurang+' kurang</span>':"")
      +(o.lebih?'<span class="pill amber">'+o.lebih+' lebih</span>':"")
      +'<span style="margin-left:auto;text-align:right"><span class="amt">'+rp(o.susut)+'</span>'
      +'<span class="meta" style="display:block;margin:0">susut</span></span></div>'
      +'<div class="meta">Lebih '+rp(o.lebihNilai)+' · bersih '+(o.bersih<0?"−":"")+rp(Math.abs(o.bersih))+'</div>'
      +(selisih.length?'<div class="items-line" style="margin-top:6px">'+selisih.map(function(r){
          return esc(r.nm)+': catatan '+fmtQty(r.catatan)+' '+esc(unitLabel(r.unit))+', fisik '+fmtQty(r.fisik)+' '+esc(unitLabel(r.unit))
            +' ('+statusLabel(r.status)+' '+fmtQty(Math.abs(r.selisih))+' '+esc(unitLabel(r.unit))+', '+rp(Math.abs(r.nilai))+')';
        }).join("<br>")+'</div>':"")
      +'</article>';
  }).join("")+'</div>';
  return h;
}
function vOpnameHitung(){
  var o=ui.opname, n=opJumlahTerhitung(), total=DB.produk.length;
  var h='<p class="lede" style="margin-top:10px"><span class="pill blue">Mode hitung buta</span> '
    +'Angka catatan tidak ditampilkan di layar ini. Hitung barangnya di rak, lalu masukkan jumlahnya. Rak yang kosong tandai saja, itu tetap terhitung.</p>';
  h+='<div class="panel" style="padding:14px 16px"><div class="row" style="padding:0"><b id="op-progress">'+n+' dari '+total+' barang terhitung</b>'
    +'<span class="l" id="op-progress-sisa">'+(n<total?(total-n)+' lagi':"Semua sudah terhitung")+'</span></div>'
    +'<div class="bar"><i id="op-progress-bar" style="width:'+Math.round(n/total*100)+'%"></i></div></div>';
  h+='<div class="searchrow" style="margin-top:14px"><div class="search">'+I.search
    +'<input id="op-q" type="text" placeholder="Cari barang di rak" value="'+esc(o.q)+'" autocomplete="off" aria-label="Cari barang"></div></div>';
  h+='<div class="cats">'+opKategori().map(function(c){
    return '<button class="cat" data-act="op-cat" data-v="'+esc(c)+'" aria-pressed="'+(o.cat===c)+'">'+esc(catLabel(c))+'</button>'; }).join("")+'</div>';
  var q=o.q.trim().toLowerCase(), ada=false;
  var rows=DB.produk.filter(function(p){ return o.cat==="Semua"||p.cat===o.cat; }).map(function(p){
    var cocok=!q||p.nm.toLowerCase().indexOf(q)>=0||namaEn(p.nm).toLowerCase().indexOf(q)>=0||p.cat.toLowerCase().indexOf(q)>=0||catLabel(p.cat).toLowerCase().indexOf(q)>=0;
    if (cocok) ada=true;
    var v=o.hitung[p.id], sudah=opTerhitung(p);
    return '<div class="oprow'+(sudah?" sudah":"")+'" id="op-row-'+p.id+'" data-cari="'+esc((p.nm+" "+namaEn(p.nm)+" "+p.cat+" "+catLabel(p.cat)).toLowerCase())+'"'+(cocok?"":' style="display:none"')+'>'
      +'<span class="art">'+art(p.art)+'</span>'
      +'<div class="opmain"><div class="nm">'+esc(p.nm)+'</div>'
      +'<div class="un">'+esc(catLabel(p.cat))+' · per '+esc(unitLabel(p.unit))+(p.curah?" · timbang, boleh pecahan":"")+'</div></div>'
      +'<span class="pill '+(sudah?"green":"grey")+'" id="op-pill-'+p.id+'">'+(sudah?"Terhitung":"Belum")+'</span>'
      +'<div class="opctrl"><span class="opstep">'
      +'<button data-act="op-dec" data-id="'+p.id+'" aria-label="Kurangi hitungan '+esc(p.nm)+(p.curah?" setengah kg":"")+'">−</button>'
      +'<input class="opinput" id="op-in-'+p.id+'" data-op-id="'+p.id+'" type="text" inputmode="'+(p.curah?"decimal":"numeric")+'" '
      +'value="'+(v===undefined?"":esc(fmtQty(v)))+'" placeholder="0" aria-label="Jumlah fisik '+esc(p.nm)+'">'
      +'<button data-act="op-inc" data-id="'+p.id+'" aria-label="Tambah hitungan '+esc(p.nm)+(p.curah?" setengah kg":"")+'">+</button></span>'
      +'<span class="opunit">'+esc(unitLabel(p.unit))+'</span>'
      +'<button class="btn small" data-act="op-kosong" data-id="'+p.id+'" aria-pressed="'+(sudah&&+v===0)+'">Rak kosong</button></div></div>';
  }).join("");
  h+='<div class="list" id="op-list">'+rows+'</div>'
    +'<div class="empty" id="op-empty"'+(ada?' style="display:none;margin-top:11px"':' style="margin-top:11px"')+'>Tidak ada barang yang cocok dengan pencarian itu di kategori ini.</div>';
  h+='<div class="opbar"><div><div class="t" id="op-bar-t">'+n+' dari '+total+' terhitung</div>'
    +'<div class="s" id="op-bar-s">'+(n<total?"Selisihnya baru dibuka setelah semua barang terhitung.":"Semua terhitung. Selisihnya siap dibuka.")+'</div></div>'
    +'<button class="btn primary" data-act="op-buka" id="op-buka"'+(n<total?" disabled":"")+'>Buka selisih</button></div>';
  h+='<div style="margin-top:12px"><button class="btn small" data-act="op-buang">'
    +(o.buang?"Yakin buang hitungan ini? Ketuk sekali lagi":"Berhenti, buang hitungan ini")+'</button></div>';
  return h;
}
function opBarisSelisih(r, selesai){
  var pill=r.status==="cocok"?'<span class="pill green">Cocok</span>'
    :r.status==="kurang"?'<span class="pill red">Kurang</span>'
    :r.status==="lebih"?'<span class="pill amber">Lebih</span>'
    :'<span class="pill grey">Belum terhitung</span>';
  var nilai=r.status==="cocok"?"":(r.nilai<0?"−":"+")+rp(Math.abs(r.nilai));
  var h='<div class="oprow" id="op-drow-'+r.pid+'">'
    +'<div class="opmain"><div class="nm">'+esc(r.nm)+'</div>'
    +'<div class="un" id="op-ddet-'+r.pid+'">Catatan '+fmtQty(r.catatan)+' '+esc(unitLabel(r.unit))+' · fisik '
    +(isFinite(r.fisik)?fmtQty(r.fisik):"—")+' '+esc(unitLabel(r.unit))
    +(r.status==="kurang"||r.status==="lebih"?' · selisih '+fmtQty(Math.abs(r.selisih))+' '+esc(unitLabel(r.unit)):"")
    +' · modal '+rp(r.modal)+'/'+esc(unitLabel(r.unit))+'</div></div>'
    +'<span id="op-dpill-'+r.pid+'">'+pill+'</span>'
    +'<b id="op-dnilai-'+r.pid+'" style="min-width:96px;text-align:right">'+nilai+'</b>';
  if (!selesai){
    var p=produk(r.pid);
    h+='<div class="opctrl"><span class="note">Hitung ulang</span><span class="opstep">'
      +'<button data-act="op-ulan-dec" data-id="'+r.pid+'" aria-label="Kurangi hitungan ulang '+esc(r.nm)+'">−</button>'
      +'<input class="opinput" id="op-ulan-'+r.pid+'" data-op-id="'+r.pid+'" type="text" inputmode="'+(r.curah?"decimal":"numeric")+'" '
      +'value="'+(isFinite(r.fisik)?esc(fmtQty(r.fisik)):"")+'" aria-label="Hitung ulang '+esc(r.nm)+'">'
      +'<button data-act="op-ulan-inc" data-id="'+r.pid+'" aria-label="Tambah hitungan ulang '+esc(r.nm)+'">+</button></span>'
      +'<span class="opunit">'+esc(unitLabel(r.unit))+'</span></div>';
  }
  return h+'</div>';
}
function vOpnameSelisih(selesai){
  var o=ui.opname;
  var t=selesai&&o.hasil?{rows:o.hasil.items,cocok:o.hasil.cocok,kurang:o.hasil.kurang,lebih:o.hasil.lebih,
      susut:o.hasil.susut,lebihNilai:o.hasil.lebihNilai,bersih:o.hasil.bersih}
    :selisihOpname(o.hitung);
  var h='<p class="lede" style="margin-top:10px">'
    +(selesai?"Opname ini sudah disetujui. Stok Kasir sekarang mengikuti hitungan fisik, dan susutnya tercatat di Laporan."
      :"Catatan lawan hitungan fisik, urut dari selisih rupiah terbesar. Nilai selisihnya dihitung dari harga modal. Yang masih ragu, hitung ulang dulu sebelum disetujui.")
    +'</p>';
  h+='<div class="stats">'
    +'<div class="stat"><div class="k">Cocok</div><div class="v" id="op-st-cocok">'+t.cocok+' barang</div><div class="s">Fisik sama dengan catatan</div></div>'
    +'<div class="stat"><div class="k">Kurang</div><div class="v" id="op-st-kurang" style="color:var(--danger)">'+t.kurang+' barang</div><div class="s">Susut <span id="op-st-susut">'+rp(t.susut)+'</span> dari harga modal</div></div>'
    +'<div class="stat"><div class="k">Lebih</div><div class="v" id="op-st-lebih">'+t.lebih+' barang</div><div class="s">Nilainya <span id="op-st-lebihnilai">'+rp(t.lebihNilai)+'</span></div></div>'
    +'<div class="stat hl"><div class="k">Susut bersih</div><div class="v" id="op-st-bersih">'+(t.bersih<0?"−":"")+rp(Math.abs(t.bersih))+'</div><div class="s">Susut dikurangi yang lebih</div></div></div>';
  h+='<div class="list">'+t.rows.map(function(r){ return opBarisSelisih(r,selesai); }).join("")+'</div>';
  if (o.salin) h+='<div class="okmsg" style="margin-top:12px">'+esc(o.salin)+'</div>';
  if (selesai){
    h+='<div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:14px">'
      +'<button class="btn" data-act="op-salin">Salin ringkasan WhatsApp</button>'
      +'<button class="btn" data-act="op-ke-laporan">Lihat Laporan</button>'
      +'<button class="btn primary" data-act="op-mulai">Opname baru</button></div>'
      +vOpnameRiwayat();
  } else {
    h+='<div class="opbar"><div><div class="t" id="op-bar-t">Susut bersih '+(t.bersih<0?"−":"")+rp(Math.abs(t.bersih))+'</div>'
      +'<div class="s" id="op-bar-s">Disetujui berarti stok Kasir diganti mengikuti fisik.</div></div>'
      +'<button class="btn primary" data-act="op-setujui" id="op-setujui"'+(t.belum?" disabled":"")+'>Setujui, perbarui stok Kasir</button></div>'
      +'<div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:12px">'
      +'<button class="btn small" data-act="op-kembali-hitung">Perbaiki hitungan</button>'
      +'<button class="btn small" data-act="op-salin">Salin ringkasan WhatsApp</button></div>';
  }
  return h;
}
/* Mengetik dan stepper opname memperbarui di tempat, sama seperti
   kolom lain di demo ini: layar tidak digambar ulang, posisi gulir
   dan fokus tidak hilang. */
function perbaruiOpnameHitung(){
  var n=opJumlahTerhitung(), total=DB.produk.length;
  setTeks(document.getElementById("op-progress"), n+" dari "+total+" barang terhitung");
  setTeks(document.getElementById("op-progress-sisa"), n<total?(total-n)+" lagi":"Semua sudah terhitung");
  var bar=document.getElementById("op-progress-bar");
  if (bar) bar.style.width=Math.round(n/total*100)+"%";
  setTeks(document.getElementById("op-bar-t"), n+" dari "+total+" terhitung");
  setTeks(document.getElementById("op-bar-s"), n<total
    ?"Selisihnya baru dibuka setelah semua barang terhitung."
    :"Semua terhitung. Selisihnya siap dibuka.");
  var buka=document.getElementById("op-buka");
  if (buka) buka.disabled=n<total;
}
function tandaiOpnameBaris(p){
  var sudah=opTerhitung(p), row=document.getElementById("op-row-"+p.id),
      pill=document.getElementById("op-pill-"+p.id);
  if (row) row.className="oprow"+(sudah?" sudah":"");
  if (pill){ pill.className="pill "+(sudah?"green":"grey"); pill.textContent=sudah?L("Terhitung","Counted"):L("Belum","Not yet"); }
}
function perbaruiSelisih(){
  var t=selisihOpname(ui.opname.hitung);
  setTeks(document.getElementById("op-st-cocok"), t.cocok+" barang");
  setTeks(document.getElementById("op-st-kurang"), t.kurang+" barang");
  setTeks(document.getElementById("op-st-lebih"), t.lebih+" barang");
  setTeks(document.getElementById("op-st-susut"), rp(t.susut));
  setTeks(document.getElementById("op-st-lebihnilai"), rp(t.lebihNilai));
  setTeks(document.getElementById("op-st-bersih"), (t.bersih<0?"−":"")+rp(Math.abs(t.bersih)));
  setTeks(document.getElementById("op-bar-t"), "Susut bersih "+(t.bersih<0?"−":"")+rp(Math.abs(t.bersih)));
  setTeks(document.getElementById("op-bar-s"), t.belum
    ?t.belum+" barang belum terhitung, persetujuan terkunci."
    :"Disetujui berarti stok Kasir diganti mengikuti fisik.");
  var setujui=document.getElementById("op-setujui");
  if (setujui) setujui.disabled=!!t.belum;
  t.rows.forEach(function(r){
    var det=document.getElementById("op-ddet-"+r.pid),
        pill=document.getElementById("op-dpill-"+r.pid),
        nilai=document.getElementById("op-dnilai-"+r.pid);
    if (det) det.textContent=trText("Catatan "+fmtQty(r.catatan)+" "+unitLabel(r.unit)+" · fisik "
      +(isFinite(r.fisik)?fmtQty(r.fisik):"—")+" "+unitLabel(r.unit)
      +(r.status==="kurang"||r.status==="lebih"?" · selisih "+fmtQty(Math.abs(r.selisih))+" "+unitLabel(r.unit):"")
      +" · modal "+rp(r.modal)+"/"+unitLabel(r.unit));
    if (pill) pill.innerHTML=r.status==="cocok"?'<span class="pill green">'+L("Cocok","Matches")+'</span>'
      :r.status==="kurang"?'<span class="pill red">'+L("Kurang","Short")+'</span>'
      :r.status==="lebih"?'<span class="pill amber">'+L("Lebih","Over")+'</span>'
      :'<span class="pill grey">'+L("Belum terhitung","Not counted yet")+'</span>';
    if (nilai) nilai.textContent=r.status==="cocok"||!isFinite(r.nilai)?"":(r.nilai<0?"−":"+")+rp(Math.abs(r.nilai));
  });
}
function opAturHitungan(p, nilai, kolomId){
  if (nilai===""||nilai==null||!isFinite(+nilai)) delete ui.opname.hitung[p.id];
  else ui.opname.hitung[p.id]=p.curah?bulatkan2(Math.max(0,+nilai)):Math.max(0,Math.round(+nilai));
  var kolom=document.getElementById(kolomId);
  if (kolom) kolom.value=ui.opname.hitung[p.id]===undefined?"":fmtQty(ui.opname.hitung[p.id]);
}
function opLangkah(id, arah, ulang){
  var p=produk(id); if (!p) return;
  var langkah=p.curah?0.5:1, kini=ui.opname.hitung[id];
  var baru=kini===undefined||kini===""?(arah>0?langkah:0):bulatkan2(+kini+arah*langkah);
  opAturHitungan(p, Math.max(0,baru), (ulang?"op-ulan-":"op-in-")+id);
  ui.opname.salin="";
  if (ulang) perbaruiSelisih(); else { tandaiOpnameBaris(p); perbaruiOpnameHitung(); }
}
function salinOpname(){
  var o=ui.opname, selesai=o.fase==="selesai"&&o.hasil;
  var t=selesai?{rows:o.hasil.items,cocok:o.hasil.cocok,kurang:o.hasil.kurang,lebih:o.hasil.lebih,
      susut:o.hasil.susut,lebihNilai:o.hasil.lebihNilai,bersih:o.hasil.bersih}
    :selisihOpname(o.hitung);
  var teks=teksOpnameWA(t, !!selesai, selesai?o.hasil.ts:Date.now());
  var beres=function(){ o.salin=L("Ringkasan opname sudah disalin. Tinggal tempel di WhatsApp.","Stock-count summary copied. Paste it into WhatsApp."); render(); };
  var gagal=function(){ o.salin=L("Browser ini tidak mengizinkan salin otomatis. Ringkasannya belum tersalin.","This browser will not copy automatically. The summary has not been copied."); render(); };
  if (navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(teks).then(beres,gagal);
  else gagal();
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
          +'<div class="un">'+rp(p.price)+' / '+esc(unitLabel(p.unit))+' · '+esc(p.kode)+'</div></div>'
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
      var nama=asciiStruk(namaTampil(p.nm)), maksHuruf=besar?26:17;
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
        "per "+unitLabel(p.unit)+(p.curah?L(" - ditimbang"," - loose"):"")+"  ·  "+p.kode));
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
