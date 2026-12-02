/* HYROXの3ページで共通の動き: スクロールで現れる、ヘッダー、固定ボタン、コースのレール、大会写真 */
(function(){
  var root=document.documentElement,anim=root.classList.contains('js');
  root.classList.add('go');

  /* 会員さまの大会写真（hyrox.html だけ）。RACE_PHOTOS が空のあいだはセクションを出さない */
  var race=document.getElementById('race'),photos=window.RACE_PHOTOS||[];
  if(race&&photos.length){
    var grid=race.querySelector('.race-grid');
    photos.forEach(function(p,i){
      var f=document.createElement('figure');f.className='ph';f.style.setProperty('--d',i%3);
      var im=document.createElement('img');im.src=p.src;im.alt=p.alt||'';im.loading='lazy';if(p.w){im.width=p.w;im.height=p.h}
      f.appendChild(im);
      if(p.cap){var c=document.createElement('figcaption');c.textContent=p.cap;f.appendChild(c)}
      grid.appendChild(f);
    });
    race.hidden=false;
  }

  var hd=document.getElementById('hd'),hero=document.getElementById('top'),sub=!!hero&&hero.classList.contains('subhero'),sticky=document.querySelector('.sticky-cta');
  var course=document.getElementById('course-list'),laps=course?[].slice.call(course.querySelectorAll('.lap')):[];

  if(anim&&'IntersectionObserver' in window){
    var groups=['.sec-head','.lead','.eq>*','.what-body p','.loop-steps li','.total','.note','.more','.col','.club-txt>*','.cap','.slot','.runblock','.sx','.gear-list','.dv>div','.steps li','.jp>div','.nextbig','.nextsub','.faq details','.cta .wrap>*'];
    document.querySelectorAll(groups.join(',')).forEach(function(el){
      el.classList.add('rv');
      var i=0,p=el.previousElementSibling;while(p&&i<6){if(p.classList.contains('rv'))i++;p=p.previousElementSibling}
      el.style.setProperty('--d',i);
    });
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;io.unobserve(el);el.classList.add('in');
      if(el.classList.contains('rv'))el.addEventListener('transitionend',function f(ev){if(ev.target!==el||ev.propertyName!=='transform')return;el.removeEventListener('transitionend',f);el.classList.remove('rv');el.style.removeProperty('--d')});
    })},{rootMargin:'0px 0px -10% 0px',threshold:.1});
    document.querySelectorAll('.rv,.ph,.cycle').forEach(function(el){io.observe(el)});
  }else{
    document.querySelectorAll('.ph').forEach(function(el){el.classList.add('in')});
    laps.forEach(function(l){l.classList.add('pass')});
  }

  var phs=anim?[].slice.call(document.querySelectorAll('.ph')):[],tick=false;
  function onScroll(){
    tick=false;
    var y=window.scrollY,vh=window.innerHeight,hh=hero?hero.offsetHeight:0;
    /* 下層ページは見出しの下にタブがあるので、少しでも動いたらヘッダーを白地にする */
    hd.classList.toggle('top',sub?y<10:y<hh-70);
    var max=document.documentElement.scrollHeight-vh;
    hd.style.setProperty('--p',max>0?Math.min(1,y/max).toFixed(4):1);
    if(sticky)sticky.classList.toggle('show',y>hh*.6);
    phs.forEach(function(el){
      var r=el.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)return;
      var t=((r.top+r.height/2)-vh/2)/vh;
      el.style.setProperty('--py',(t*-r.height*.06).toFixed(1)+'px');
    });
    /* コースのレール: 画面の6割の高さを「いま走っている位置」として満たしていく */
    if(anim&&course){
      var cr=course.getBoundingClientRect(),line=vh*.6;
      course.style.setProperty('--cp',Math.max(0,Math.min(1,(line-cr.top)/cr.height)).toFixed(4));
      laps.forEach(function(l){var s=l.querySelector('.st').getBoundingClientRect();l.classList.toggle('pass',s.top+s.height/2<line)});
    }
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
  window.addEventListener('resize',onScroll);
  onScroll();
})();
