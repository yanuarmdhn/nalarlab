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
  if (setujui){ setujui.disabled=!!t.belum;
    setTeks(setujui, opnameJanggal(t).length&&!ui.opname.yakinBesar
      ?"Angkanya jauh dari catatan, ketuk lagi kalau yakin":"Setujui, perbarui stok Kasir"); }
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
  else ui.opname.hitung[p.id]=Math.min(OPNAME_MAKS,p.curah?bulatkan2(Math.max(0,+nilai)):Math.max(0,Math.round(+nilai)));
  var kolom=document.getElementById(kolomId);
  if (kolom) kolom.value=ui.opname.hitung[p.id]===undefined?"":fmtQty(ui.opname.hitung[p.id]);
}
function opLangkah(id, arah, ulang){
  var p=produk(id); if (!p) return;
  var langkah=p.curah?0.5:1, kini=ui.opname.hitung[id];
  var baru=kini===undefined||kini===""?(arah>0?langkah:0):bulatkan2(+kini+arah*langkah);
  opAturHitungan(p, Math.max(0,baru), (ulang?"op-ulan-":"op-in-")+id);
  ui.opname.salin=""; ui.opname.yakinBesar=false;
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
function unduhPdfLabel(){
  var url=URL.createObjectURL(new Blob([pdfLabel()],{type:"application/pdf"}));
  var a=document.createElement("a");
  a.href=url; a.download=L("label-harga-","shelf-labels-")+ui.label.ukuran+"-"+totalLabel()+".pdf";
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
          +'<div class="un">Stok sekarang '+fmtQty(p.stock)+' '+esc(unitLabel(p.unit))+(stokMenipis(p)?' · <b style="color:var(--warn)">menipis</b>':"")+'</div></div>'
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
   atas. Animasinya sudah dimatikan total di CSS.
   Gambar ulang mengganti seluruh simpul, jadi semua kotak gulir
   diingat dan dikembalikan: halaman, lembar, dan daftar keranjang
   (.cart-items, kotak gulir bersarang di dalam lembar maupun panel
   samping — yang ini dulu terlewat, dan itulah sebabnya ketukan +/-
   di barang paling bawah mental ke atas). Fokus tombol yang sedang
   diketuk juga dikembalikan ke tombol yang sama selama layarnya
   tidak berganti, tanpa menggeser guliran. */
var modalTerakhir=null;
/* Tinggi panel keranjang samping mengikuti posisi gulir: batasnya
   selalu 16px di atas tepi bawah layar, baik panelnya masih di
   bawah banner (halaman belum digulir) maupun sudah menempel di
   top:128px. Jadi kaki panel berisi Total dan tombol Bayar selalu
   kelihatan, dan daftar barangnya yang menyusut atau memanjang.
   Batas bawah 440px menjaga kepala dan kaki panel tetap utuh di
   layar pendek. Di HP panel ini sembunyi, lembar keranjang yang
   dipakai, jadi penyesuaian ini tidak berpengaruh di sana. */
function sesuaikanTinggiKeranjang(){
  var panel=document.getElementById("cart-desktop");
  if (!panel) return;
  var atas=panel.getBoundingClientRect().top;
  var tinggi=Math.max(440, window.innerHeight-Math.max(128,atas)-16);
  var nilai=Math.round(tinggi)+"px";
  if (panel.style.maxHeight!==nilai) panel.style.maxHeight=nilai;
}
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
  var layarSama=ui.modal===modalTerakhir;
  var gulirHalaman=window.scrollY;
  var gulirKeranjang=[];
  untukSemua(".cart-items", function(el){
    gulirKeranjang.push({kunci:el.closest(".overlay")?"lembar":"samping",atas:el.scrollTop});
  });
  var tombolFokus=null;
  if (layarSama && fokus && fokus.dataset && fokus.dataset.act
      && fokus.closest && fokus.closest("#app"))
    tombolFokus={act:fokus.dataset.act,id:fokus.dataset.id||"",v:fokus.dataset.v||"",
      diLembar:!!fokus.closest(".overlay")};
  var nHutang=hutangBelumLunas().length;
  var tabHutang=hutangDiizinkan()||nHutang>0;
  if (ui.tab==="hutang" && !tabHutang) ui.tab="kasir";
  var tabs=[["kasir","Kasir",I.cart,0]];
  if (tabHutang) tabs.push(["hutang","Hutang",I.book,nHutang]);
  tabs.push(["riwayat","Riwayat",I.clock,0],["produk","Produk",I.box,0],["laporan","Laporan",I.chart,0]);
  var h='<nav class="exitbar" aria-label="Kembali ke situs nalarlab"><div class="exit-in">'
    +'<a class="exitlink" href="https://kasir.nalarlab.loc.cc/">'+I.back+'Kembali ke halaman produk</a>'
    +'<a class="exitlink home" href="https://nalarlab.loc.cc/">Beranda nalarlab</a>'
    +'</div></nav>'
    +'<header class="top"><div class="top-in"><div class="brandrow">'
    +'<span class="logo">'+I.store+'</span>'
    +'<div><h1>Kasir Warung Kelontong</h1><div class="sub">Demo portofolio nalarlab</div></div>'
    +'<span class="demochip">DEMO</span><span class="spacer"></span>'
    +'<div class="seg langseg" role="group" aria-label="Bahasa / Language">'
    +'<button data-act="lang" data-v="id" aria-pressed="'+(LANG==="id")+'">ID</button>'
    +'<button data-act="lang" data-v="en" aria-pressed="'+(LANG==="en")+'">EN</button></div>'
    +'<button class="btn small" data-act="settings-ask">Pengaturan demo</button>'
    +'<button class="btn small" data-act="reset-ask">'+I.reset+' Reset demo</button></div>'
    +'<nav class="tabs" role="tablist">'+tabs.map(function(t){
        return '<button class="tab" role="tab" data-act="tab" data-v="'+t[0]+'" aria-selected="'+(ui.tab===t[0])+'">'+t[2]+t[1]+(t[3]?'<span class="n">'+t[3]+'</span>':"")+'</button>';
      }).join("")+'</nav></div></header>';
  h+='<main class="wrap">';
  if (ui.tab==="kasir")
    h+='<div class="banner">'+I.info+'<div><b>Ini demo, silakan dicoba sebebasnya.</b> Barang, harga, dan nama pelanggan di sini hanya untuk demo. Perubahanmu tersimpan di browser ini saja, tidak dikirim ke mana pun, dan tombol Reset demo mengembalikan semuanya seperti awal. Yang bisa dicoba di demo ini: tombol nominal tunai cepat, pembulatan tunai pilihan pemilik, struk WhatsApp manual, stok minimum per barang, jumlah label harga per barang, beras curah yang ditimbang, dan stok opname hitung buta di menu Produk yang membaca stok demo yang sama. Hutang pelanggan dan pembulatan tunai mati secara bawaan; pemilik bisa menyalakannya di Pengaturan demo.</div></div>';
  h+= ui.tab==="kasir"?vKasir():ui.tab==="hutang"?vHutang():ui.tab==="riwayat"?vRiwayat():ui.tab==="produk"?vProduk():vLaporan();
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
    else if (ui.modal==="cart") isi='<div class="hd"><h2>Keranjang</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div><div class="cart as-sheet" style="margin:6px -20px 0">'+vKeranjang().replace(/<div class="cart-h">.*?<\/div>/,"")+'</div>';
    else if (ui.modal==="reset") isi='<div class="hd"><h2>Reset demo?</h2><button class="x" data-act="close" aria-label="Tutup">'+I.x+'</button></div>'
      +'<p class="note" style="margin:10px 0 0;font-size:14px">Semua transaksi, perubahan stok, dan riwayat opname yang kamu buat di browser ini dihapus, data awalnya dimuat ulang, hutang pelanggan dan pembulatan tunai kembali mati, dan stok minimum kembali '+MIN_STOK_BAWAAN+' untuk semua barang. Tidak ada data orang lain yang tersentuh.</p>'
      +'<div class="two" style="margin-top:18px"><button class="btn" data-act="close">Tidak jadi</button>'
      +'<button class="btn pink" data-act="reset-yes">Ya, reset demo</button></div>';
    h+='<div class="overlay" data-act="overlay"><div class="sheet'+(ui.modal==="cart"?" sheet-cart":"")+'" role="dialog" aria-modal="true">'+isi+'</div></div>';
  }
  var app=document.getElementById("app");
  /* Kelas ini hanya berganti saat lembar dibuka atau ditutup, tidak
     pernah selagi mengetik. Lihat catatan overlay di CSS. */
  app.className=ui.modal?"ada-modal":"";
  app.innerHTML=h;
  document.documentElement.lang=LANG;
  terjemahkanLayar(app);
  modalTerakhir=ui.modal;
  if (gulirLembar!=null){
    var lembarBaru=document.querySelector(".sheet");
    if (lembarBaru) lembarBaru.scrollTop=gulirLembar;
  }
  untukSemua(".cart-items", function(el){
    var kunci=el.closest(".overlay")?"lembar":"samping";
    if (kunci==="lembar" && !lembarSama) return;
    for (var i=0;i<gulirKeranjang.length;i++)
      if (gulirKeranjang[i].kunci===kunci){ el.scrollTop=gulirKeranjang[i].atas; break; }
  });
  if (window.scrollY!==gulirHalaman) window.scrollTo(0,gulirHalaman);
  if (!fid && tombolFokus){
    var pemilih='[data-act="'+tombolFokus.act+'"]'
      +(tombolFokus.id?'[data-id="'+tombolFokus.id+'"]':"")
      +(tombolFokus.v?'[data-v="'+tombolFokus.v+'"]':"");
    var calonT=[], tombol=null, j;
    try{ calonT=document.querySelectorAll(pemilih); }catch(e){ calonT=[]; }
    for (j=0;j<calonT.length;j++)
      if (!!calonT[j].closest(".overlay")===tombolFokus.diLembar && !calonT[j].disabled){ tombol=calonT[j]; break; }
    if (!tombol) for (j=0;j<calonT.length;j++) if (!calonT[j].disabled){ tombol=calonT[j]; break; }
    /* Tombolnya hilang karena barisnya keluar dari keranjang: fokus
       jangan jatuh ke badan halaman, titipkan ke tombol tutup lembar. */
    if (!tombol && ui.modal) tombol=document.querySelector(".sheet .x");
    if (tombol){ try{ tombol.focus({preventScroll:true}); }catch(e){ tombol.focus(); } }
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
  sesuaikanTinggiKeranjang();
}

document.addEventListener("click", function(e){
  var el=e.target.closest("[data-act]"); if (!el) return;
  var act=el.dataset.act, id=+el.dataset.id, v=el.dataset.v;
  if (act==="overlay"){ if (e.target===el){ ui.modal=null; render(); } return; }
  if (act==="lang"){
    if ((v==="id"||v==="en") && v!==LANG){
      var yBahasa=window.scrollY;
      LANG=v; simpanBahasa(); render(); window.scrollTo(0,yBahasa);
    }
  }
  else if (act==="tab"){ ui.tab=v; ui.modal=null; window.scrollTo(0,0); render(); }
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
  else if (act==="mode"){ if (v!=="lunas"&&v!=="hutang") return; if (v==="hutang" && !hutangDiizinkan()) return; ui.pay.mode=v; ui.pay.error=""; ui.pay.cash=""; render(); }
  else if (act==="method"){ if (!metodeValid(v)) return; ui.pay.method=v; ui.pay.error=""; render(); }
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
    var beres=function(){ ui.salin=L("Struknya sudah disalin. Tinggal tempel di mana saja.","Receipt copied. Paste it wherever you need it."); render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(teks).then(beres, function(){ ui.salin=L("Browser ini tidak mengizinkan salin otomatis. Tandai teks struknya lalu salin manual.","This browser will not copy automatically. Select the receipt text and copy it by hand."); render(); });
    else { ui.salin=L("Browser ini tidak mengizinkan salin otomatis. Tandai teks struknya lalu salin manual.","This browser will not copy automatically. Select the receipt text and copy it by hand."); render(); }
  }
  else if (act==="cicil"){ ui.cicil={id:id,amt:"",method:"tunai",error:""}; ui.modal="cicil"; render(); }
  else if (act==="cicil-chip"){
    ui.cicil.amt=v; ui.cicil.error="";
    var kolomCicil=document.getElementById("cicil-amt");
    if (kolomCicil) kolomCicil.value=fmtUang(v);
    perbaruiCicilan();
  }
  else if (act==="cicil-method"){ if (!metodeValid(v)) return; ui.cicil.method=v; render(); }
  else if (act==="confirm-cicil"){
    var r=bayarCicilan(ui.cicil.id, ui.cicil.amt, ui.cicil.method);
    if (r.error){ ui.cicil.error=r.error; render(); }
    else { ui.cicil=null; ui.modal=null; render(); }
  }
  else if (act==="tx"){ ui.openTx = ui.openTx===id?null:id; render(); }
  else if (act==="periode"){ ui.periode=v; render(); }
  else if (act==="produk-tab"){ ui.produkTab=v==="stok"?"stok":"opname"; render(); }
  else if (act==="goto-opname"){ ui.tab="produk"; ui.produkTab="opname"; window.scrollTo(0,0); render(); }
  else if (act==="op-ke-laporan"){ ui.tab="laporan"; window.scrollTo(0,0); render(); }
  else if (act==="op-mulai"){
    ui.opname={fase:"hitung",hitung:{},q:"",cat:"Semua",salin:"",hasil:null,buang:false,yakinBesar:false};
    window.scrollTo(0,0); render();
  }
  else if (act==="op-cat"){ var yCat=window.scrollY; ui.opname.cat=v; render(); window.scrollTo(0,yCat); }
  else if (act==="op-inc"||act==="op-dec") opLangkah(id, act==="op-inc"?1:-1, false);
  else if (act==="op-ulan-inc"||act==="op-ulan-dec") opLangkah(id, act==="op-ulan-inc"?1:-1, true);
  else if (act==="op-kosong"){
    var pKosong=produk(id);
    if (pKosong){ opAturHitungan(pKosong,0,"op-in-"+id); tandaiOpnameBaris(pKosong); perbaruiOpnameHitung();
      el.setAttribute("aria-pressed","true"); }
  }
  else if (act==="op-buka"){
    if (opJumlahTerhitung()>=DB.produk.length){
      ui.opname.fase="selisih"; ui.opname.salin=""; ui.opname.buang=false;
      window.scrollTo(0,0); render();
    }
  }
  else if (act==="op-kembali-hitung"){ ui.opname.fase="hitung"; ui.opname.salin=""; render(); }
  else if (act==="op-buang"){
    if (!ui.opname.buang){ ui.opname.buang=true; render(); }
    else { ui.opname={fase:"mulai",hitung:{},q:"",cat:"Semua",salin:"",hasil:null,buang:false,yakinBesar:false};
      window.scrollTo(0,0); render(); }
  }
  else if (act==="op-setujui"){
    if (opnameJanggal(selisihOpname(ui.opname.hitung)).length&&!ui.opname.yakinBesar){
      ui.opname.yakinBesar=true; render(); return;
    }
    var rOp=setujuiOpname(ui.opname.hitung);
    if (rOp.error){ ui.opname.salin=rOp.error; render(); }
    else {
      /* Keranjang tidak boleh lagi melebihi stok fisik yang baru. */
      for (var pidCart in ui.cart){
        var pCart=produk(+pidCart);
        if (!pCart||ui.cart[pidCart]>pCart.stock){
          if (pCart&&pCart.stock>0) ui.cart[pidCart]=pCart.stock; else delete ui.cart[pidCart];
        }
      }
      ui.opname.fase="selesai"; ui.opname.hasil=rOp.entry; ui.opname.salin="";
      window.scrollTo(0,0); render();
    }
  }
  else if (act==="op-salin") salinOpname();

  else if (act==="settings-ask"){ ui.modal="settings"; render(); }
  else if (act==="toggle-hutang"){ aturHutang(!hutangDiizinkan()); render(); }
  else if (act==="reset-ask"){ ui.modal="reset"; render(); }
  else if (act==="reset-yes"){ resetDemo(); ui.cart={}; ui.disc=""; ui.modal=null; ui.openTx=null; ui.tab="kasir"; ui.cat="Semua"; ui.q=""; ui.label=null; ui.curah=null; ui.wa={buka:false,nomor:""}; ui.produkTab="opname";
    ui.opname={fase:"mulai",hitung:{},q:"",cat:"Semua",salin:"",hasil:null,buang:false,yakinBesar:false}; window.scrollTo(0,0); render(); }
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

  else if (id==="op-q"){
    ui.opname.q=e.target.value;
    var qOp=ui.opname.q.trim().toLowerCase(), adaOp=false;
    untukSemua("#op-list .oprow", function(row){
      var cocok=!qOp||row.dataset.cari.indexOf(qOp)>=0;
      row.style.display=cocok?"":"none"; if (cocok) adaOp=true;
    });
    var kosongOp=document.getElementById("op-empty");
    if (kosongOp) kosongOp.style.display=adaOp?"none":"";
  }
  else if (id.indexOf("op-in-")===0||id.indexOf("op-ulan-")===0){
    var ulang=id.indexOf("op-ulan-")===0;
    var pOp=produk(+e.target.dataset.opId);
    if (pOp){
      var bersihOp;
      if (pOp.curah){
        bersihOp=e.target.value.replace(/[^\d.,]/g,"");
        var pisahOp=bersihOp.search(/[.,]/);
        if (pisahOp>=0) bersihOp=bersihOp.slice(0,pisahOp+1)+bersihOp.slice(pisahOp+1).replace(/[.,]/g,"").slice(0,2);
      } else bersihOp=e.target.value.replace(/\D/g,"").slice(0,6);
      if (e.target.value!==bersihOp) e.target.value=bersihOp;
      if (bersihOp===""||bersihOp===","||bersihOp===".") delete ui.opname.hitung[pOp.id];
      else ui.opname.hitung[pOp.id]=Math.min(OPNAME_MAKS,pOp.curah
        ?bulatkan2(parseFloat(bersihOp.replace(",","."))||0)
        :Math.round(+bersihOp));
      ui.opname.salin=""; ui.opname.yakinBesar=false;
      if (ulang) perbaruiSelisih(); else { tandaiOpnameBaris(pOp); perbaruiOpnameHitung(); }
    }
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
/* Panel keranjang memanjang selagi halaman digulir sampai panelnya
   menempel; sesudah itu tingginya tetap dan penyesuaian ini tidak
   mengubah apa pun. */
window.addEventListener("scroll", sesuaikanTinggiKeranjang, {passive:true});
window.addEventListener("resize", sesuaikanTinggiKeranjang);
render();

/* Dibuka untuk pengujian otomatis: aturan yang sama persis dengan
   yang dipakai tombol-tombol di layar. */
window.KasirDemo={checkout:checkout,bayarCicilan:bayarCicilan,resetDemo:resetDemo,ringkas:ringkas,
  hutangBelumLunas:hutangBelumLunas,hutangDiizinkan:hutangDiizinkan,aturHutang:aturHutang,db:function(){return DB;},render:render,teksStruk:teksStruk,
  pdfStruk:pdfStruk,barisStrukPdf:barisStrukPdf,fmtUang:fmtUang,ui:function(){return ui;},
  langkahPembulatan:langkahPembulatan,aturPembulatan:aturPembulatan,totalDibulatkan:totalDibulatkan,
  nominalCepat:nominalCepat,tautanWhatsApp:tautanWhatsApp,aturMinStok:aturMinStok,stokMenipis:stokMenipis,
  pdfLabel:pdfLabel,totalLabel:function(){ return ui.label?totalLabel():0; },fmtQty:fmtQty,
  selisihOpname:selisihOpname,setujuiOpname:setujuiOpname,opnameRiwayat:opnameRiwayat,
  opnamePeriode:opnamePeriode,totalOpname:totalOpname,teksOpnameWA:teksOpnameWA,bahasa:function(){return LANG;},
  namaMetode:namaMetode,metodeValid:metodeValid,dataBersih:dataBersih,opnameJanggal:opnameJanggal};

