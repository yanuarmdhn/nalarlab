(function(){
  var menuBtn=document.getElementById('menu-btn');
  var menu=document.getElementById('mobile-menu');
  if(menuBtn&&menu){
    menuBtn.addEventListener('click',function(){
      var open=menu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded',open?'true':'false');
    });
    menu.addEventListener('click',function(e){
      if(e.target.closest('a')){menu.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');}
    });
  }
  // Count-up stats
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-count]').forEach(function(el){
    var target=parseInt(el.getAttribute('data-count'),10);
    if(reduce||!target){el.textContent=target;return;}
    var start=null;
    function step(ts){
      if(!start)start=ts;
      var p=Math.min((ts-start)/900,1);
      el.textContent=Math.round(target*(1-Math.pow(1-p,3)));
      if(p<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
  // Decrypted mono labels
  if(!reduce){
    var chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/';
    document.querySelectorAll('[data-decrypt]').forEach(function(el){
      var final=el.textContent,frame=0;
      var io=new IntersectionObserver(function(entries){
        if(!entries[0].isIntersecting)return;
        io.disconnect();
        var iv=setInterval(function(){
          frame++;
          el.textContent=final.split('').map(function(c,i){
            if(c===' '||c==='—')return c;
            return i<frame*2?c:chars[Math.floor(Math.random()*chars.length)];
          }).join('');
          if(frame*2>=final.length){el.textContent=final;clearInterval(iv);}
        },40);
      },{threshold:.4});
      io.observe(el);
    });
  }
  // Scrollspy square marker
  var links=document.querySelectorAll('[data-spy]');
  var map={};
  links.forEach(function(a){map[a.getAttribute('data-spy')]=a;});
  var spy=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        links.forEach(function(a){a.classList.remove('active');});
        var a=map[en.target.id];
        if(a)a.classList.add('active');
      }
    });
  },{rootMargin:'-30% 0px -60% 0px'});
  ['work','samples','skills','record','contact'].forEach(function(id){
    var s=document.getElementById(id);
    if(s)spy.observe(s);
  });
})();
