/* Squircle-motor: ersätter border-radius med Apple-lika kontinuerliga hörn (corner smoothing .6).
   Klipper varje ruta med clip-path:path() och ritar kantglöden som SVG så att den följer formen. */
(function(){
  if(!(window.CSS&&CSS.supports&&CSS.supports('clip-path','path("M0 0H1V1Z")'))||!window.ResizeObserver)return;
  var SEL='.hero,.card,.mcard,.cost,.cfc,.cfs,.cfr,.inl,.swipe,.habit,.clearbtn,.grp,.tl,.qbox,.ex,.gform,.lad,.pbr,.bwc,.bwch,.bwh,.gadd,.left,.warnbar,.tabs button,.btn,.gchoice button,.gin,.setc,.raise,.gdel,.bwsave,.qnav button,.fx button,.dlg .cap button,input,textarea';
  var SMOOTH=.6, cache=new Map(), seen=new WeakMap();
  var RIM={
    lit:[[0,1.5,.4],[18,1,.34],[42,6,.2],[84,20,.11]],
    glow:[[0,1,.17],[14,1,.18],[34,4,.13],[74,18,.08]],
    bloom:[[0,1,.15],[16,2,.14]],
    hero:[[0,1,.2],[16,2,.17],[44,9,.1]],
    focus:[[0,2,1,'#3E7BFF']]
  };
  document.documentElement.classList.add('sq');
  function rad(d){return d*Math.PI/180}
  function f(n){return Math.round(n*100)/100}
  // Figma-/iOS-algoritmen för utjämnade hörn
  function path(w,h,R,ox,oy){
    ox=ox||0;oy=oy||0;
    var budget=Math.min(w,h)/2;R=Math.min(R,budget);
    if(R<=0)return 'M'+ox+' '+oy+'h'+w+'v'+h+'h'+(-w)+'Z';
    var s=SMOOTH,p=(1+s)*R;
    if(p>budget){s=Math.max(0,Math.min(s,budget/R-1));p=Math.min(p,budget)}
    var arcM=90*(1-s),arc=Math.sin(rad(arcM/2))*R*Math.SQRT2,al=(90-arcM)/2,
        p34=R*Math.tan(rad(al/2)),be=45*s,c=p34*Math.cos(rad(be)),d=c*Math.tan(rad(be)),
        b=(p-arc-c-d)/3,a=2*b;
    a=f(a);b=f(b);c=f(c);d=f(d);arc=f(arc);R=f(R);p=f(p);
    var ab=f(a+b),abc=f(a+b+c),bc=f(b+c);
    return 'M'+f(ox+w-p)+' '+f(oy)+
      'c'+a+' 0 '+ab+' 0 '+abc+' '+d+'a'+R+' '+R+' 0 0 1 '+arc+' '+arc+'c'+d+' '+c+' '+d+' '+bc+' '+d+' '+abc+
      'L'+f(ox+w)+' '+f(oy+h-p)+
      'c0 '+a+' 0 '+ab+' '+(-d)+' '+abc+'a'+R+' '+R+' 0 0 1 '+(-arc)+' '+arc+'c'+(-c)+' '+d+' '+(-bc)+' '+d+' '+(-abc)+' '+d+
      'L'+f(ox+p)+' '+f(oy+h)+
      'c'+(-a)+' 0 '+(-ab)+' 0 '+(-abc)+' '+(-d)+'a'+R+' '+R+' 0 0 1 '+(-arc)+' '+(-arc)+'c'+(-d)+' '+(-c)+' '+(-d)+' '+(-bc)+' '+(-d)+' '+(-abc)+
      'L'+f(ox)+' '+f(oy+p)+
      'c0 '+(-a)+' 0 '+(-ab)+' '+d+' '+(-abc)+'a'+R+' '+R+' 0 0 1 '+arc+' '+(-arc)+'c'+c+' '+(-d)+' '+bc+' '+(-d)+' '+abc+' '+(-d)+'Z';
  }
  window.sqPath=path;
  // Ytan mellan två likadana högerkanter, vid x1 och x2 (svepet). Går utanför elementet uppe och nere, så att bara elementets egen kant syns där.
  window.sqGap=function(h,R,x1,x2){
    var q=path(2*h,h,R).match(/-?[\d.]+/g).map(Number),p=f(2*h-q[0]),a=q[2],ab=q[4],abc=q[6],d=q[7],r=q[8],arc=q[13],c=f(abc-ab),bc=f(abc-a);
    var A=function(s,x,y){return 'a'+r+' '+r+' 0 0 '+s+' '+x+' '+y},C=function(){return 'c'+[].slice.call(arguments).join(' ')};
    return 'path("M'+f(x1-p)+' -9L'+f(x2-p)+' -9L'+f(x2-p)+' 0'+C(a,0,ab,0,abc,d)+A(1,arc,arc)+C(d,c,d,bc,d,abc)+'L'+f(x2)+' '+f(h-p)+C(0,a,0,ab,-d,abc)+A(1,-arc,arc)+C(-c,d,-bc,d,-abc,d)+
      'L'+f(x2-p)+' '+f(h+9)+'L'+f(x1-p)+' '+f(h+9)+'L'+f(x1-p)+' '+f(h)+C(a,0,ab,0,abc,-d)+A(0,arc,-arc)+C(d,-c,d,-bc,d,-abc)+'L'+f(x1)+' '+p+C(0,-a,0,-ab,-d,-abc)+A(0,-arc,-arc)+C(-c,-d,-bc,-d,-abc,-d)+'Z")';
  };
  function svgUrl(w,h,body){
    var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+body+'</svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(s).replace(/'/g,'%27')+'")';
  }
  // Inset-skugga = (stor rektangel minus inkrympt squircle), suddad. Elementets clip-path tar bort allt utanför.
  function rim(w,h,R,layers){
    var defs='',g='';
    layers.forEach(function(L,i){
      var bl=L[0],sp=L[1],al=L[2],col=L[3]||'#fff',m=bl*2+4;
      var inner=path(w-2*sp,h-2*sp,Math.max(0,R-sp),sp,sp);
      var outer='M'+(-m)+' '+(-m)+'H'+(w+m)+'V'+(h+m)+'H'+(-m)+'Z';
      var fl='';
      if(bl>0){defs+='<filter id="b'+i+'" filterUnits="userSpaceOnUse" x="'+(-m)+'" y="'+(-m)+'" width="'+(w+2*m)+'" height="'+(h+2*m)+'"><feGaussianBlur stdDeviation="'+(bl/2)+'"/></filter>';fl=' filter="url(#b'+i+')"'}
      g+='<path fill-rule="evenodd" fill="'+col+'" fill-opacity="'+al+'"'+fl+' d="'+outer+inner+'"/>';
    });
    return svgUrl(w,h,'<defs>'+defs+'</defs>'+g);
  }
  function ring(w,h,R,t){
    return svgUrl(w,h,'<path fill-rule="evenodd" d="'+path(w,h,R)+path(w-2*t,h-2*t,Math.max(0,R-t),t,t)+'"/>');
  }
  function preset(el){
    var k=el.classList;
    if(k.contains('hero'))return 'hero';
    if(k.contains('edgecard')&&k.contains('lit'))return 'lit';
    if(k.contains('edgecard')&&k.contains('glow'))return 'glow';
    if(k.contains('bloom'))return 'bloom';
    if((k.contains('gin')||k.contains('setc'))&&el.matches(':focus-within'))return 'focus';
    return '';
  }
  function apply(el,w,h){
    if(el.classList.contains('del'))return;
    var st=seen.get(el)||{};
    if(w==null){w=st.w;h=st.h}
    if(!w||!h)return;
    var R=st.R;
    if(R==null){
      var cs=getComputedStyle(el);
      R=parseFloat(cs.borderTopLeftRadius)||0;
      if(String(cs.borderTopLeftRadius).indexOf('%')>-1)R=0;
      st.R=R;
    }
    w=Math.round(w*2)/2;h=Math.round(h*2)/2;
    var pr=preset(el),q=el.classList.contains('qbox');
    var key=w+'|'+h+'|'+R+'|'+pr+'|'+q;
    st.w=w;st.h=h;seen.set(el,st);
    if(st.key===key)return;st.key=key;
    // Piller och cirklar (radie ≥ halva kortsidan) lämnas orörda
    if(R<10||R>=Math.min(w,h)/2-.5){el.qrc='';el.style.removeProperty('clip-path');el.style.removeProperty('--sq-rim');el.style.removeProperty('--sq-ring');return}
    var c=cache.get(key);
    if(!c){
      c={clip:'path("'+path(w,h,R)+'")',rim:pr?rim(w,h,R,RIM[pr]):'',ring:q?ring(w,h,R,3):''};
      if(cache.size>400)cache.clear();
      cache.set(key,c);
    }
    el.qrc=c.clip;
    if(!el.qr){el.style.clipPath=c.clip;el.style.webkitClipPath=c.clip}
    if(c.rim)el.style.setProperty('--sq-rim',c.rim);else el.style.removeProperty('--sq-rim');
    if(c.ring)el.style.setProperty('--sq-ring',c.ring);else el.style.removeProperty('--sq-ring');
  }
  var ro=new ResizeObserver(function(es){
    es.forEach(function(e){
      var bb=e.borderBoxSize&&(e.borderBoxSize[0]||e.borderBoxSize);
      var w=bb&&bb.inlineSize!=null?bb.inlineSize:e.target.offsetWidth,h=bb&&bb.blockSize!=null?bb.blockSize:e.target.offsetHeight;
      apply(e.target,w,h);
    });
  });
  function take(root){
    if(root.nodeType!==1)return;
    if(root.matches(SEL)&&!seen.has(root)){seen.set(root,{});ro.observe(root)}
    var l=root.querySelectorAll(SEL);
    for(var i=0;i<l.length;i++)if(!seen.has(l[i])){seen.set(l[i],{});ro.observe(l[i])}
  }
  take(document.body);
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='childList')m.addedNodes.forEach(take);
      else if(m.type==='attributes'&&seen.has(m.target)){var st=seen.get(m.target);st.R=null;apply(m.target)}
    });
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  function foc(e){var t=e.target&&e.target.closest&&e.target.closest('.gin,.setc');if(t)setTimeout(function(){apply(t)},0)}
  document.addEventListener('focusin',foc);document.addEventListener('focusout',foc);
})();
