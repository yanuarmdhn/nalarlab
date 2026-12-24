(function(){
  "use strict";

  /* Filter */
  var chips=[].slice.call(document.querySelectorAll(".chip"));
  var cards=[].slice.call(document.querySelectorAll(".card"));
  var grid=document.getElementById("grid");
  var count=document.getElementById("count");
  chips.forEach(function(chip){
    chip.addEventListener("click",function(){
      chips.forEach(function(c){c.setAttribute("aria-pressed","false");});
      chip.setAttribute("aria-pressed","true");
      var f=chip.getAttribute("data-filter");
      var visible=[];
      cards.forEach(function(card){
        var show=(f==="all"||card.getAttribute("data-cat")===f);
        card.hidden=!show;
        card.classList.remove("solo");
        if(show)visible.push(card);
      });
      grid.classList.toggle("filtered",f!=="all");
      if(visible.length===1&&!visible[0].classList.contains("featured")){
        visible[0].classList.add("solo");
      }
      count.textContent="Showing "+visible.length+(visible.length===1?" template":" templates");
    });
  });

  /* Lightbox */
  var DATA={
    kembara:{title:"KEMBARA Supply — Apparel Template",
      demo:"https://yanuarmdhn.github.io/kembara-apparel-template/",
      repo:"https://github.com/yanuarmdhn/kembara-apparel-template",
      views:[
        {label:"Desktop",src:"/img/kembara-apparel-template-preview-desktop-real.webp",alt:"Kembara desktop screenshot"},
        {label:"Mobile",src:"/img/kembara-apparel-template-preview-mobile-real.webp",alt:"Kembara mobile screenshot",mobile:true},
        {label:"Catalog",src:"/img/kembara-apparel-template-catalog-mobile.webp",alt:"Kembara catalog screenshot",mobile:true},
        {label:"Seller Centre",src:"/img/kembara-apparel-template-seller-desktop.webp",alt:"Kembara Seller Centre screenshot",mobile:true},
        {label:"Seller Login",src:"/img/kembara-apparel-template-seller-login.webp",alt:"Kembara seller login screenshot",mobile:true}
      ]},
    wedding:{title:"Nadia & Rizky — Wedding Invitation Template",
      demo:"https://yanuarmdhn.github.io/wedding-invitation-template/",
      repo:"https://github.com/yanuarmdhn/wedding-invitation-template",
      views:[
        {label:"Desktop",src:"/img/wedding-invitation-template-preview-desktop.webp",alt:"Wedding invitation desktop screenshot"},
        {label:"Mobile Cover",src:"/img/wedding-invitation-template-preview-mobile.webp",alt:"Wedding invitation mobile cover screenshot",mobile:true},
        {label:"Earthy Open",src:"/img/wedding-invitation-template-earthy-open.webp",alt:"Wedding invitation Earthy theme opened screenshot",mobile:true},
        {label:"Floral",src:"/img/wedding-invitation-template-floral-mobile.webp",alt:"Wedding invitation Floral theme screenshot",mobile:true}
      ]},
    arus:{title:"Arus — SaaS Startup Template",
      demo:"https://yanuarmdhn.github.io/arus-saas-startup-template/",
      repo:"https://github.com/yanuarmdhn/arus-saas-startup-template",
      views:[
        {label:"Desktop",src:"/img/arus-saas-startup-template-preview-desktop.webp",alt:"Arus desktop screenshot"},
        {label:"Mobile",src:"/img/arus-saas-startup-template-preview-mobile.webp",alt:"Arus mobile screenshot",mobile:true},
        {label:"Pricing",src:"/img/arus-saas-startup-template-pricing-mobile.webp",alt:"Arus pricing screenshot",mobile:true}
      ]},
    kala:{title:"Kala Living — E-Commerce Template",
      demo:"https://yanuarmdhn.github.io/kala-living-e-commerce-template/",
      repo:"https://github.com/yanuarmdhn/kala-living-e-commerce-template",
      views:[
        {label:"Desktop",src:"/img/kala-living-e-commerce-template-preview-desktop-real.webp",alt:"Kala Living desktop screenshot"},
        {label:"Mobile",src:"/img/kala-living-e-commerce-template-preview-mobile-real.webp",alt:"Kala Living mobile screenshot",mobile:true},
        {label:"Seller Centre",src:"/img/kala-living-e-commerce-template-seller-desktop.webp",alt:"Kala Living Seller Centre screenshot"},
        {label:"Seller Login",src:"/img/kala-living-e-commerce-template-seller-login.webp",alt:"Kala Living Seller Centre login screenshot"},
        {label:"Mobile Catalog",src:"/img/kala-living-e-commerce-template-catalog-mobile.webp",alt:"Kala Living mobile catalog screenshot",mobile:true}
      ]},
    company:{title:"Kavira Learning — Company Website",
      demo:"https://yanuarmdhn.github.io/novara-learning-template/",
      repo:"https://github.com/yanuarmdhn/novara-learning-template",
      views:[
        {label:"Desktop",src:"/img/kavira-learning-template-preview-desktop.webp",alt:"Kavira Learning Company Website desktop screenshot"},
        {label:"Mobile",src:"/img/kavira-learning-template-preview-mobile.webp",alt:"Kavira Learning Company Website mobile screenshot",mobile:true}
      ]},
    landing:{title:"Kavira Learning — Landing Page",
      demo:"https://yanuarmdhn.github.io/novara-learning-landing-page/",
      repo:"https://github.com/yanuarmdhn/novara-learning-landing-page",
      views:[
        {label:"Desktop",src:"/img/kavira-learning-landing-page-preview-desktop.webp",alt:"Kavira Learning Landing Page desktop screenshot"},
        {label:"Mobile",src:"/img/kavira-learning-landing-page-preview-mobile.webp",alt:"Kavira Learning Landing Page mobile screenshot",mobile:true}
      ]},
    dashboard:{title:"Kavira Learning — Dashboard & Login",
      demo:"https://yanuarmdhn.github.io/novara-learning-dashboard/",
      repo:"https://github.com/yanuarmdhn/novara-learning-dashboard",
      views:[
        {label:"Dashboard",src:"/img/kavira-learning-dashboard-preview-desktop.webp",alt:"Kavira Learning Dashboard desktop screenshot"},
        {label:"Login",src:"/img/kavira-learning-login-preview-desktop.webp",alt:"Kavira Learning Login desktop screenshot"},
        {label:"Mobile",src:"/img/kavira-learning-dashboard-preview-mobile.webp",alt:"Kavira Learning Dashboard mobile screenshot",mobile:true}
      ]},
    pijak:{title:"Pijak Trip — Open Trip Template",
      demo:"https://yanuarmdhn.github.io/pijak-trip-open-trip-template/",
      repo:"https://github.com/yanuarmdhn/pijak-trip-open-trip-template",
      views:[
        {label:"Desktop",src:"/img/pijak-trip-open-trip-template-preview-desktop.webp",alt:"Pijak Trip desktop screenshot"},
        {label:"Mobile",src:"/img/pijak-trip-open-trip-template-preview-mobile.webp",alt:"Pijak Trip mobile screenshot",mobile:true}
      ]},
    gema:{title:"Gema Ria Fest — Festival Template",
      demo:"https://yanuarmdhn.github.io/gema-ria-fest-template/",
      repo:"https://github.com/yanuarmdhn/gema-ria-fest-template",
      views:[
        {label:"Desktop",src:"/img/gema-ria-fest-template-preview-desktop.webp",alt:"Gema Ria Fest desktop screenshot"},
        {label:"Mobile",src:"/img/gema-ria-fest-template-preview-mobile.webp",alt:"Gema Ria Fest mobile screenshot",mobile:true}
      ]},
    tuntas:{title:"Tuntas Motor — Workshop Booking Template",
      demo:"https://yanuarmdhn.github.io/tuntas-motor-booking-template/",
      repo:"https://github.com/yanuarmdhn/tuntas-motor-booking-template",
      views:[
        {label:"Desktop",src:"/img/tuntas-motor-booking-template-preview-desktop.webp",alt:"Tuntas Motor desktop screenshot"},
        {label:"Mobile",src:"/img/tuntas-motor-booking-template-preview-mobile.webp",alt:"Tuntas Motor mobile screenshot",mobile:true}
      ]}
  };
  var lb=document.getElementById("lightbox"),
      lbTitle=document.getElementById("lbTitle"),
      lbViews=document.getElementById("lbViews"),
      lbImg=document.getElementById("lbImg"),
      lbDemo=document.getElementById("lbDemo"),
      lbRepo=document.getElementById("lbRepo"),
      lbClose=document.getElementById("lbClose"),
      lastFocus=null;

  function setView(item,btn){
    lbImg.src=item.src; lbImg.alt=item.alt;
    lbImg.classList.toggle("mobile",!!item.mobile);
    [].slice.call(lbViews.children).forEach(function(b){b.setAttribute("aria-pressed","false");});
    if(btn)btn.setAttribute("aria-pressed","true");
  }
  function openLb(key){
    var d=DATA[key]; if(!d)return;
    lastFocus=document.activeElement;
    lbTitle.textContent=d.title;
    lbDemo.href=d.demo; lbRepo.href=d.repo;
    lbViews.innerHTML="";
    d.views.forEach(function(v,i){
      var b=document.createElement("button");
      b.type="button"; b.textContent=v.label;
      b.setAttribute("aria-pressed",i===0?"true":"false");
      b.addEventListener("click",function(){setView(v,b);});
      lbViews.appendChild(b);
    });
    setView(d.views[0],lbViews.children[0]);
    lb.classList.add("open");
    document.body.style.overflow="hidden";
    lbClose.focus();
  }
  function closeLb(){
    lb.classList.remove("open");
    document.body.style.overflow="";
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
  document.querySelectorAll("[data-lightbox]").forEach(function(el){
    el.addEventListener("click",function(){openLb(el.getAttribute("data-lightbox"));});
  });
  lbClose.addEventListener("click",closeLb);
  lb.addEventListener("click",function(e){if(e.target===lb)closeLb();});
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&lb.classList.contains("open"))closeLb();
  });
})();
