(function(){

  // Mobile menu
  var menuBtn=document.getElementById('menu-btn');
  var menu=document.getElementById('mobile-menu');
  menuBtn.addEventListener('click',function(){
    var open=menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded',open?'true':'false');
    menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu');
  });
  menu.addEventListener('click',function(e){
    if(e.target.closest('a')){menu.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');}
  });

  // Interactive demos chooser
  var demosBtn=document.getElementById('demos-btn');
  var chooser=document.getElementById('demo-chooser');
  var chooserClose=document.getElementById('chooser-close');
  function setChooser(open){
    chooser.classList.toggle('open',open);
    demosBtn.setAttribute('aria-expanded',open?'true':'false');
    demosBtn.firstChild.textContent=open?'Hide demos ':'Choose a demo ';
    if(open){toast.classList.remove('show');chooser.scrollIntoView({behavior:'smooth',block:'start'});}
  }
  demosBtn.addEventListener('click',function(){setChooser(!chooser.classList.contains('open'))});
  chooserClose.addEventListener('click',function(){setChooser(false);demosBtn.focus();});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&chooser.classList.contains('open')){setChooser(false);demosBtn.focus();}
  });
  });
})();
