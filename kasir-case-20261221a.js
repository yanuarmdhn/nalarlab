var SHOTS=[
 {src:"/kasir-case-assets/mobile-kasir-20261221a.jpg",cap:"Register — phone",k:"phone",alt:"Register on a phone: product grid with prices and stock"},
 {src:"/kasir-case-assets/mobile-keranjang-20261221a.jpg",cap:"Cart & payment — phone",k:"phone",alt:"Cart on a phone with totals and payment options"},
 {src:"/kasir-case-assets/mobile-hutang-20261221a.jpg",cap:"Hutang book — phone, owner opt-in mode",k:"phone",alt:"Customer credit list on a phone with amounts and due dates"},
 {src:"/kasir-case-assets/mobile-laporan-20261221a.jpg",cap:"Profit report — phone",k:"phone",alt:"Report on a phone showing revenue, cost and profit"},
 {src:"/kasir-case-assets/mobile-stok-belanja-20261221a.jpg",cap:"Stock & restock — phone",k:"phone",alt:"Stock and shopping recommendations on a phone"},
 {src:"/kasir-case-assets/mobile-kasir-buat-pin-20261221a.jpg",cap:"Create owner PIN — phone",k:"phone",alt:"Register prompting the owner to create a PIN"},
 {src:"/kasir-case-assets/mobile-laporan-terkunci-20261221a.jpg",cap:"Report locked — phone",k:"phone",alt:"Report screen locked behind the owner PIN"},
 {src:"/kasir-case-assets/desktop-kasir-20261221a.jpg",cap:"Register — desktop",k:"desktop",wide:true,alt:"Register on desktop with product grid and cart side by side"},
 {src:"/kasir-case-assets/desktop-laporan-20261221a.jpg",cap:"Report — desktop",k:"desktop",wide:true,alt:"Monthly report on desktop with charts and totals"},
 {src:"/kasir-case-assets/desktop-kasir-buat-pin-20261221a.jpg",cap:"Locked by default — desktop",k:"desktop",wide:true,alt:"Desktop register with owner areas locked until a PIN is set"}
];
var gal=document.getElementById("gallery");
function render(f){
  gal.innerHTML="";
  SHOTS.forEach(function(s,i){
    if(f!=="all"&&s.k!==f)return;
    var b=document.createElement("button");
    b.type="button"; b.className="shot"+(s.wide?" wide":"");
    b.setAttribute("aria-label","Enlarge: "+s.cap);
    var fr=document.createElement("span"); fr.className="frame";
    var im=document.createElement("img"); im.src=s.src; im.alt=s.alt; im.loading="lazy";
    fr.appendChild(im);
    var cap=document.createElement("figcaption");
    var a=document.createElement("span"); a.textContent="FIG. "+String(i+2).padStart(2,"0")+" — "+s.cap.toUpperCase();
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
  document.getElementById("lb-img").alt=s.alt;
  document.getElementById("lb-cap").textContent=s.cap.toUpperCase()+" · EXAMPLE DATA";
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
