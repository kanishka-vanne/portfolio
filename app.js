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

  /* --- likes --- */
  var LIKE_KEY='kv-likes';
  var liked={};
  try{ liked=JSON.parse(localStorage.getItem(LIKE_KEY)||'{}')||{}; }catch(e){ liked={}; }
  function saveLikes(){ try{ localStorage.setItem(LIKE_KEY,JSON.stringify(liked)); }catch(e){} }
  document.querySelectorAll('.like').forEach(function(b){
    var i=b.getAttribute('data-i');
    var cnt=b.querySelector('.count');
    var base=parseInt(cnt.textContent,10)||0;
    if(liked[i]){
      b.classList.add('liked');
      b.setAttribute('aria-pressed','true');
      b.querySelector('.heart').textContent='\u2665';
      cnt.textContent=base+1;
    }
    b.addEventListener('click',function(ev){
      ev.stopPropagation();
      ev.preventDefault();
      var on=!liked[i];
      if(on){ liked[i]=1; } else { delete liked[i]; }
      saveLikes();
      b.classList.toggle('liked',on);
      b.setAttribute('aria-pressed',on?'true':'false');
      b.querySelector('.heart').textContent=on?'\u2665':'\u2661';
      cnt.textContent=base+(on?1:0);
      if(on){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    });
  });

  /* --- lightbox + double tap like + swipe --- */
  var lb=document.getElementById('lightbox');
  if(lb){
    var img=lb.querySelector('img');
    var lbCount=lb.querySelector('.lbcount');
    var tiles=[].slice.call(document.querySelectorAll('.tile'));
    var DBL=450, idx=0;
    function show(i){
      if(!tiles.length) return;
      idx=(i%tiles.length+tiles.length)%tiles.length;
      var src=tiles[idx].querySelector('img').getAttribute('src');
      img.setAttribute('src',src);
      if(lbCount) lbCount.textContent=(idx+1)+' / '+tiles.length;
      lb.classList.add('open');
    }
    function closeLb(){ lb.classList.remove('open'); }
    tiles.forEach(function(t,i){
      var lastTap=0, openTimer=null;
      function burst(){
        var b=document.createElement('span');
        b.className='burst';
        b.textContent='\u2665';
        t.appendChild(b);
        requestAnimationFrame(function(){ b.classList.add('go'); });
        setTimeout(function(){ if(b.parentNode) b.remove(); },1050);
      }
      function likeNow(){
        var btn2=t.querySelector('.like');
        if(btn2 && !btn2.classList.contains('liked')) btn2.click();
        burst();
      }
      function tap(){
        var now=Date.now();
        if(now-lastTap<DBL){
          lastTap=0;
          if(openTimer){ clearTimeout(openTimer); openTimer=null; }
          likeNow();
          return;
        }
        lastTap=now;
        if(openTimer) clearTimeout(openTimer);
        openTimer=setTimeout(function(){ openTimer=null; lastTap=0; show(i); },DBL);
      }
      var sx=0, sy=0, moved=false;
      t.addEventListener('touchstart',function(ev){
        var tp=ev.touches[0]; if(!tp) return;
        sx=tp.clientX; sy=tp.clientY; moved=false;
      },{passive:true});
      t.addEventListener('touchmove',function(ev){
        var tp=ev.touches[0]; if(!tp) return;
        if(Math.abs(tp.clientX-sx)>10 || Math.abs(tp.clientY-sy)>10) moved=true;
      },{passive:true});
      t.addEventListener('touchend',function(ev){
        if(moved) return;
        if(ev.target.closest && ev.target.closest('.like')) return;
        ev.preventDefault();
        t.__touched=true;
        setTimeout(function(){ t.__touched=false; },700);
        tap();
      },{passive:false});
      t.addEventListener('click',function(ev){
        if(ev.target.closest && ev.target.closest('.like')) return;
        if(t.__touched){ t.__touched=false; return; }
        tap();
      });
    });

    /* swipe + arrows inside the lightbox */
    var lx=0, ly=0, ldrag=false;
    lb.addEventListener('touchstart',function(ev){
      var tp=ev.touches[0]; if(!tp) return;
      lx=tp.clientX; ly=tp.clientY; ldrag=false;
    },{passive:true});
    lb.addEventListener('touchmove',function(ev){
      var tp=ev.touches[0]; if(!tp) return;
      if(Math.abs(tp.clientX-lx)>10 || Math.abs(tp.clientY-ly)>10) ldrag=true;
    },{passive:true});
    lb.addEventListener('touchend',function(ev){
      var tp=ev.changedTouches[0]; if(!tp) return;
      var dx=tp.clientX-lx, dy=tp.clientY-ly;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)){
        ev.preventDefault();
        lb.__swiped=true;
        setTimeout(function(){ lb.__swiped=false; },400);
        show(dx<0?idx+1:idx-1);
        return;
      }
      if(ldrag){ lb.__swiped=true; setTimeout(function(){ lb.__swiped=false; },400); }
    },{passive:false});

    lb.addEventListener('click',function(ev){
      if(lb.__swiped) return;
      if(ev.target.closest && ev.target.closest('.nav')) return;
      if(ev.target.closest && ev.target.closest('.close')){ closeLb(); return; }
      closeLb();
    });
    var prevBtn=lb.querySelector('.nav.prev'), nextBtn=lb.querySelector('.nav.next');
    if(prevBtn) prevBtn.addEventListener('click',function(ev){ ev.stopPropagation(); show(idx-1); });
    if(nextBtn) nextBtn.addEventListener('click',function(ev){ ev.stopPropagation(); show(idx+1); });
    var closeBtn=lb.querySelector('.close');
    if(closeBtn) closeBtn.addEventListener('click',function(ev){ ev.stopPropagation(); closeLb(); });
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open')) return;
      if(e.key==='Escape') closeLb();
      if(e.key==='ArrowRight') show(idx+1);
      if(e.key==='ArrowLeft') show(idx-1);
    });
  }

  /* --- one button: music on/off + a thought from Kanishka --- */
  var audio=document.getElementById('bgm'), btn=document.getElementById('soundbtn');
  var MUTE_KEY='kv-sound';
  var notes=[
    'I started drawing because I couldn\'t say some things out loud. So I draw them instead.',
    'Everything here is pencil first, confidence later.',
    'Some words change everything. These drawings are mine.',
    'Two years, one notebook, and a lot of erasers.',
    'If one of these feels like you, then it\'s yours too.',
    'I\'m 18 and still figuring it out. That\'s allowed, right?',
    'This is my universe. You\'re welcome in it.',
    'Most of these started as mistakes I decided to keep.',
    'Red is the only colour I trust.',
    'Science in the day, sketchbook at night. Both are the same thing to me.',
    'I don\'t draw to be perfect. I draw to get it out of my head.',
    'Half of these were drawn at 1am when I should have been asleep.',
    'My mother calls it wasting paper. I call it thinking.',
    'I\'m scared of being ordinary, so I keep making things.',
    'Nobody teaches you what to do with a feeling. So I put it on paper.',
    'Zoom in and you\'ll find every wrong line I was too lazy to erase.',
    'I\'d rather be remembered for something I made than something I said.',
    'Some days I can\'t draw at all. Those days I just look at the old ones.',
    'I still can\'t draw hands properly. I do them anyway.',
    'Thank you for walking around my head for a minute.'
  ];
  var bag=[];
  function nextNote(){
    if(!bag.length){
      bag=notes.map(function(_,i){return i;});
      for(var k=bag.length-1;k>0;k--){ var j=Math.floor(Math.random()*(k+1)); var t=bag[k]; bag[k]=bag[j]; bag[j]=t; }
    }
    return bag.pop();
  }
  var pop=null,popTimer=null,lastNote=-1;
  function setIcon(on){
    if(!btn) return;
    btn.textContent = '🍪';
    if(on){ btn.classList.add('playing'); } else { btn.classList.remove('playing'); }
    btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
    btn.title = on ? 'Music on' : 'Music off';
  }
  function showNote(){
    var i=nextNote();
    if(pop){ clearTimeout(popTimer); pop.remove(); }
    pop=document.createElement('div');
    pop.className='cookie-pop';
    pop.innerHTML='<span class="cp-spark">✦</span><p></p><span class="cp-spark">✦</span>';
    pop.querySelector('p').textContent=notes[i];
    document.body.appendChild(pop);
    requestAnimationFrame(function(){ pop.classList.add('in'); });
    popTimer=setTimeout(function(){
      if(!pop) return;
      pop.classList.remove('in');
      var dead=pop; pop=null;
      setTimeout(function(){ dead.remove(); },380);
    },4600);
  }
  function startAudio(){
    if(!audio) return;
    audio.volume=.45;
    var p=audio.play();
    if(p&&p.then){
      p.then(function(){ setIcon(true); }).catch(function(){ setIcon(false); });
    } else {
      setIcon(true);
    }
  }
  function stopAudio(){
    if(!audio) return;
    audio.pause();
    setIcon(false);
  }
  if(audio&&btn){
    audio.volume=.45;
    setIcon(false);
    /* pick the track up where it left off when moving between pages */
    var TIME_KEY='kv-sound-time';
    try{
      var t=parseFloat(sessionStorage.getItem(TIME_KEY)||'0');
      if(t>0 && isFinite(t)){ audio.addEventListener('loadedmetadata',function(){ try{ audio.currentTime=t; }catch(e){} },{once:true}); }
    }catch(e){}
    window.addEventListener('pagehide',function(){
      try{ sessionStorage.setItem(TIME_KEY,String(audio.currentTime||0)); }catch(e){}
    });
    btn.addEventListener('click',function(ev){
      ev.stopPropagation();
      if(audio.paused){ try{ localStorage.setItem(MUTE_KEY,'on'); }catch(e){} startAudio(); }
      else { try{ localStorage.setItem(MUTE_KEY,'off'); }catch(e){} stopAudio(); }
      showNote();
    });
    function armOnce(ev){
      if(ev.target && ev.target.closest && ev.target.closest('#soundbtn')) return;
      document.removeEventListener('pointerdown',armOnce,true);
      document.removeEventListener('keydown',armOnce,true);
      var pref='on';
      try{ pref=localStorage.getItem(MUTE_KEY)||'on'; }catch(e){}
      if(pref==='off') return;
      if(audio.paused) startAudio();
    }
    document.addEventListener('pointerdown',armOnce,true);
    document.addEventListener('keydown',armOnce,true);
    /* never switch itself off: keep playing unless someone muted it */
    var pref0='on';
    try{ pref0=localStorage.getItem(MUTE_KEY)||'on'; }catch(e){}
    if(pref0!=='off'){ startAudio(); }
  }
})();
