(function(){
  var menuBtn=document.getElementById('menu-btn');
  var menu=document.getElementById('mobile-menu');
  if(menuBtn&&menu){
    var setMenu=function(open){
      menu.classList.toggle('open',open);
      menuBtn.setAttribute('aria-expanded',open?'true':'false');
      menuBtn.textContent=open?'Close':'Menu';
    };
    menuBtn.addEventListener('click',function(){
      setMenu(!menu.classList.contains('open'));
    });
    menu.addEventListener('click',function(e){
      if(e.target.closest('a'))setMenu(false);
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false);
    });
    window.addEventListener('resize',function(){
      if(window.innerWidth>860&&menu.classList.contains('open'))setMenu(false);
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
  var ids=['work','samples','skills','record','contact'];
  var sections=ids.map(function(id){return document.getElementById(id);}).filter(Boolean);
  var clickedId=null,clickTimer=null;
  function setActive(id){
    links.forEach(function(a){
      var on=a.getAttribute('data-spy')===id;
      a.classList.toggle('active',on);
      if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    });
  }
  function spyUpdate(){
    if(clickedId){setActive(clickedId);return;}
    var doc=document.documentElement;
    var atBottom=window.scrollY+window.innerHeight>=doc.scrollHeight-4;
    if(atBottom){setActive('contact');return;}
    var line=window.innerHeight*0.4,current=null;
    sections.forEach(function(s){
      if(s.getBoundingClientRect().top<=line)current=s.id;
    });
    setActive(current);
  }
  links.forEach(function(a){
    a.addEventListener('click',function(){
      clickedId=a.getAttribute('data-spy');
      setActive(clickedId);
      clearTimeout(clickTimer);
      // Hold the clicked state while smooth-scroll settles, then hand back to scrollspy.
      clickTimer=setTimeout(function(){clickedId=null;spyUpdate();},1200);
    });
  });
  var ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){ticking=false;spyUpdate();});
  },{passive:true});
  window.addEventListener('resize',spyUpdate);
  spyUpdate();
})();
