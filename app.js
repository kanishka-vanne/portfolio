(function(){
  /* --- sparkles in the hero --- */
  var host=document.querySelector('.sparkles');
  if(host){
    var chars=['✦','✧','♡','⋆','✿'];
    for(var i=0;i<14;i++){
      var s=document.createElement('span');
      s.className='spark';
      s.textContent=chars[i%chars.length];
      s.style.left=(Math.random()*96+2)+'%';
      s.style.top=(Math.random()*88+4)+'%';
      s.style.fontSize=(10+Math.random()*12)+'px';
      s.style.animationDelay=(Math.random()*4).toFixed(2)+'s';
      s.style.animationDuration=(3+Math.random()*3).toFixed(2)+'s';
      host.appendChild(s);
    }
  }

  /* --- cycling tagline --- */
  var cyc=document.querySelector('.cycle b');
  if(cyc){
    var words=(cyc.getAttribute('data-words')||'').split('|').filter(Boolean);
    if(words.length){
      var w=0,ch=0,del=false;
      (function tick(){
        var word=words[w];
        ch+=del?-1:1;
        cyc.textContent=word.slice(0,ch);
        var wait=del?55:95;
        if(!del&&ch===word.length){del=true;wait=1500;}
        else if(del&&ch===0){del=false;w=(w+1)%words.length;wait=260;}
        setTimeout(tick,wait);
      })();
    }
  }

  /* --- reveal on scroll --- */
  var items=document.querySelectorAll('.reveal, .tile');
  /* anything already on screen is shown immediately */
  items.forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.top < window.innerHeight*0.98) el.classList.add('in');
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
    },{threshold:.12});
    items.forEach(function(el,i){ el.style.transitionDelay=Math.min(i*40,240)+'ms'; io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }
  /* safety: never leave content hidden */
  setTimeout(function(){ items.forEach(function(el){ el.classList.add('in'); }); }, 2500);

  /* --- gentle tilt on the hero photos --- */
  var photos=document.querySelectorAll('.photo-card');
  if(photos.length && window.matchMedia('(hover:hover)').matches){
    document.addEventListener('mousemove',function(ev){
      var cx=(ev.clientX/window.innerWidth-.5), cy=(ev.clientY/window.innerHeight-.5);
      photos.forEach(function(p){
        var dir=p.classList.contains('right')?1:-1;
        p.style.transform='rotate('+(dir*3)+'deg) translate('+(cx*14)+'px,'+(cy*10)+'px)';
      });
    });
  }

  /* --- lightbox --- */
  var lb=document.getElementById('lightbox');
  if(lb){
    var img=lb.querySelector('img');
    document.querySelectorAll('.tile').forEach(function(t){
      t.addEventListener('click',function(){
        var src=t.querySelector('img').getAttribute('src');
        img.setAttribute('src',src);
        lb.classList.add('open');
      });
    });
    lb.addEventListener('click',function(){ lb.classList.remove('open'); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') lb.classList.remove('open'); });
  }

  /* --- music --- */
  var audio=document.getElementById('bgm'), btn=document.getElementById('musicbtn');
  if(audio&&btn){
    audio.volume=.45;
    btn.addEventListener('click',function(){
      if(audio.paused){ audio.play(); btn.classList.add('playing'); btn.textContent='❚❚'; btn.setAttribute('aria-label','Pause music'); }
      else { audio.pause(); btn.classList.remove('playing'); btn.textContent='♪'; btn.setAttribute('aria-label','Play music'); }
    });
  }

  /* --- cookie surprise --- */
  var ck=document.getElementById('cookie');
  if(ck){
    ck.addEventListener('click',function(){
      var notes=['Keep creating, Kanishka! ✨','Small steps are still progress. ♡','Your universe, your rules. 🌙','Stay curious, stay kind. 🍪'];
      alert(notes[Math.floor(Math.random()*notes.length)]);
    });
  }
})();
