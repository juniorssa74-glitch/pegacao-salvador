/*
 * site-template.js — monta as páginas do site (português, inglês e espanhol) a partir do site.json.
 * Usado pelo editor (editor/index.html) no navegador. As páginas publicadas são estáticas:
 * index.html, en/index.html e es/index.html.
 *
 * Os blocos de CSS, bandeiras, ícones e scripts abaixo foram copiados do layout novo.
 */
(function (root) {
  'use strict';

  /* ---- copiado do layout novo ---- */
  var CSS = ":root{--night:#000;--raised:#141414;--smoke:#3a3a3a;--red:#e3121a;--deep:#8c0d13;--redtx:#ff4545;--ink:#fff;--mute:#a6a6a6}\n*{box-sizing:border-box;min-width:0}\nhtml,body{margin:0;background:#000;color:var(--ink);font-family:'Montserrat',system-ui,sans-serif;-webkit-text-size-adjust:100%}\nbody{background:radial-gradient(120% 60% at 50% 18%,#3a0508 0%,#120203 45%,#000 75%) #000 no-repeat;min-height:100vh;overflow-x:hidden}\na{color:var(--redtx)}\n:focus-visible{outline:2px solid #fff;outline-offset:2px}\n.wrap{max-width:480px;margin:0 auto;padding:0 0 40px;padding-bottom:calc(40px + env(safe-area-inset-bottom))}\n.ticker{position:relative;border-bottom:1px solid var(--smoke);padding:8px 0;padding-top:calc(8px + env(safe-area-inset-top));font-size:12px;line-height:16px;font-weight:600;color:var(--mute);white-space:nowrap;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent)}\n.tk{display:flex;width:max-content;animation:tk var(--d,40s) linear infinite}\n.tk span{flex:none;padding-right:.6em}\n@keyframes tk{from{transform:translateX(0)}to{transform:translateX(-50%)}}\n.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n@media (prefers-reduced-motion:reduce){.tk{animation:none}}\n.lang{position:relative;height:0;z-index:30}\n.gear{position:absolute;top:12px;right:14px;width:44px;height:44px;border-radius:50%;border:2px solid var(--smoke);background:var(--raised);overflow:hidden;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}\n.menu{position:absolute;top:62px;right:14px;width:180px;padding:6px;border-radius:14px;background:var(--raised);border:1px solid var(--smoke);box-shadow:0 16px 40px rgba(0,0,0,.7);display:flex;flex-direction:column;gap:2px}\n.menu[hidden]{display:none}\n.menu a{display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:0 12px;border-radius:10px;text-decoration:none;color:#fff;font-size:14px;font-weight:700}\n.menu a em{font-style:normal;display:flex;align-items:center;gap:10px}\n.menu a span{font-size:11px;font-weight:800;color:var(--mute)}\n.menu a[aria-current]{background:#2a0407}.menu a[aria-current] span{color:var(--redtx)}\nheader{display:flex;flex-direction:column;align-items:center;gap:12px;padding:62px 24px 0}\n.brand{display:flex;align-items:center;gap:12px}\n.brand img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid var(--red);box-shadow:0 0 12px rgba(227,18,26,.25)}\n.wm{display:flex;flex-direction:column;align-items:flex-start;gap:3px}\n.wm .p{font-size:40px;line-height:.95;font-weight:900;letter-spacing:-.01em;color:#160204;text-shadow:.8px 0 0 #fff,-.8px 0 0 #fff,0 .8px 0 #fff,0 -.8px 0 #fff,.6px .6px 0 #fff,-.6px -.6px 0 #fff,.6px -.6px 0 #fff,-.6px .6px 0 #fff}\n.wm .s{position:relative;z-index:1;margin-left:1px;font-size:17px;line-height:1;font-weight:900;letter-spacing:.04em;text-transform:uppercase;color:var(--redtx);text-shadow:0 0 6px #000,0 0 2px #000}\n.tag-line{margin:0;max-width:289px;text-align:center;font-size:13px;line-height:19px;font-weight:500;color:var(--mute)}\n.stage{position:relative;height:432px;margin-top:-20px;perspective:1100px;touch-action:pan-y;user-select:none;-webkit-user-select:none;overflow:hidden}\n.card{position:absolute;left:50%;top:50px;width:240px;margin-left:-120px;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .45s,filter .45s;-webkit-tap-highlight-color:transparent}\n.inner{position:relative;display:flex;flex-direction:column;gap:12px;padding:12px 12px 14px;border-radius:24px;background:var(--raised);border:2px solid var(--smoke);box-shadow:0 18px 40px rgba(0,0,0,.6);transition:border-color .3s,box-shadow .3s}\n.card.on .inner{border-color:var(--red);box-shadow:0 0 0 1px rgba(227,18,26,.3),0 0 20px rgba(227,18,26,.26),0 0 46px rgba(227,18,26,.16),0 24px 50px rgba(0,0,0,.6)}\n.cover{position:relative;height:200px;border-radius:16px;overflow:hidden;background:#000}\n.cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none}\n.cover::before{content:\"\";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(140,13,19,0) 40%,rgba(20,0,2,.85) 100%)}\n.cover::after{content:\"\";position:absolute;inset:0;z-index:1;background-image:radial-gradient(rgba(255,255,255,.10) 1px,transparent 1.2px);background-size:6px 6px;mix-blend-mode:overlay}\n.pill{position:absolute;z-index:2;left:10px;top:10px;font-size:11px;line-height:14px;font-weight:800;padding:4px 8px;border-radius:4px}\n.txt{display:flex;flex-direction:column;gap:4px;padding:0 4px}\n.name{display:flex;align-items:center;gap:8px;font-family:'Anton',Impact,sans-serif;font-size:26px;line-height:1.05;text-transform:uppercase}\n.name svg{flex:none}\n.desc{font-size:14px;line-height:20px;font-weight:600;color:var(--mute);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;max-height:40px;transition:max-height .3s ease}\n.card.open .desc{-webkit-line-clamp:unset;max-height:120px}\n.foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px 0;font-size:12px;font-weight:700}\n.foot b{font-weight:800;color:var(--redtx)}\n.hit{position:absolute;inset:0;z-index:3;border-radius:24px;border:0;padding:0;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent}\n.sec{display:flex;flex-direction:column;gap:14px}\n.eye{font-size:12px;font-weight:800;color:var(--redtx)}\nh2{margin:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:36px;line-height:1.02;text-transform:uppercase}\n.rail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 24px 8px;scrollbar-width:none}\n.rail::-webkit-scrollbar{display:none}\n.poster{flex:none;scroll-snap-align:start;width:132px;text-decoration:none;color:#fff;display:flex;flex-direction:column;gap:8px}\n.pbox{position:relative;height:170px;border-radius:16px;border:2px solid var(--smoke);background:#000;overflow:hidden;display:flex;align-items:flex-end;padding:10px}\n.pbox img{position:absolute;inset:-8px;width:calc(100% + 16px);height:calc(100% + 16px);object-fit:cover;filter:saturate(1.1);transition:filter .3s,transform .3s}\n.poster.armed .pbox{border-color:var(--red)}\n.poster.armed .pbox img{filter:blur(6px) brightness(.55) saturate(1.2);transform:scale(1.06)}\n.pgo{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;font-family:'Anton',Impact,sans-serif;font-style:normal;font-size:19px;line-height:1.05;text-transform:uppercase;color:#fff;text-shadow:0 2px 10px #000;opacity:0;transform:scale(.9);transition:opacity .25s,transform .25s;pointer-events:none}\n.poster.armed .pgo{opacity:1;transform:none}\n.pbox::before{content:\"\";position:absolute;inset:0;background:linear-gradient(180deg,rgba(140,13,19,.25) 0%,rgba(20,0,2,.9) 100%)}\n.pbox span{position:relative;font-family:'Anton',Impact,sans-serif;font-size:22px;line-height:1;text-transform:uppercase}\n.poster small{font-size:12px;font-weight:600;color:var(--mute)}\n.rv{flex:none;scroll-snap-align:start;width:264px;margin:0;padding:16px;border-radius:18px;background:var(--raised);border:1px solid var(--smoke);display:flex;flex-direction:column;gap:10px}\n.rv .st{font-size:15px;line-height:1;letter-spacing:2px;color:#ffc53d}.rv .st i{font-style:normal;color:#3a3a3a}\n.rv blockquote{margin:0;font-size:14px;line-height:21px;font-weight:600;color:#e8e8e8}\n.rv figcaption{display:flex;align-items:center;gap:10px;margin-top:auto}\n.rv .av{flex:none;width:34px;height:34px;border-radius:50%;background:#2a0407;border:1px solid var(--deep);color:var(--redtx);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;text-transform:uppercase}\n.rv b{display:block;font-size:13px;line-height:17px}.rv small{display:block;font-size:12px;line-height:16px;color:var(--mute)}\n.rvcta{display:flex;align-items:center;justify-content:center;min-height:52px;padding:0 16px;border-radius:14px;background:var(--red);color:#fff;font-weight:800;font-size:15px;letter-spacing:.02em;text-transform:uppercase;text-decoration:none;box-shadow:0 8px 24px rgba(227,18,26,.25)}\n.soc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n.soc a{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:var(--raised);border:1px solid var(--smoke);text-decoration:none;color:#fff}\n.soc i{flex:none;width:44px;height:44px;border-radius:12px;border:2px solid var(--red);display:flex;align-items:center;justify-content:center}\n.soc b{display:block;font-size:14px;line-height:18px}\n.soc small{display:block;font-size:12px;line-height:16px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\ndetails{border-radius:16px;background:var(--raised);border:1px solid var(--smoke);padding:0 16px}\nsummary{list-style:none;cursor:pointer;min-height:52px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:15px;line-height:20px;font-weight:700}\nsummary::-webkit-details-marker{display:none}\nsummary::after{content:\"+\";color:var(--redtx);font-size:20px;font-weight:800}\ndetails[open] summary::after{content:\"–\"}\ndetails p{margin:0 0 16px;font-size:14px;line-height:21px;font-weight:500;color:var(--mute)}\nfooter{display:flex;flex-direction:column;align-items:center;gap:6px;padding:48px 24px 0;text-align:center}\nfooter strong{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:22px;color:var(--red);text-transform:uppercase}\nfooter small{font-size:12px;line-height:16px;font-weight:600;color:var(--mute)}\n.gate{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.92);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\n.gate[hidden]{display:none}\n.gbox{width:min(360px,100%);display:flex;flex-direction:column;align-items:center;gap:16px;padding:28px 22px;border-radius:24px;background:var(--raised);border:2px solid var(--red);text-align:center}\n.gbox img{width:72px;height:72px;border-radius:50%;object-fit:cover}\n.gbox h1{margin:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:30px;line-height:1.05}\n.gbox p{margin:0;font-size:13px;line-height:19px;color:var(--mute)}\n.gbtns{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}\n.gbtns a,.gbtns button{min-height:50px;border-radius:14px;font:800 16px 'Montserrat',sans-serif;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}\n.gbtns button{border:0;background:var(--red);color:#fff}\n.gbtns a{border:2px solid var(--smoke);color:#fff;background:transparent}\n@media (prefers-reduced-motion:reduce){*{transition:none!important}}";
  var ANALYTICS = "<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script>\n<script defer src=\"/_vercel/insights/script.js\"></script>\n<script defer src=\"/t.js\"></script>\n";
  var CNT_STYLE = "<style>.cnt{margin-top:6px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}.cnt b{color:var(--redtx);font-size:14px}.cnt[hidden]{display:none}</style>\n";
  var FLAGS = {"pt":"<rect width=\"24\" height=\"24\" fill=\"#009c3b\"/><path d=\"M12 4.2 21 12l-9 7.8L3 12z\" fill=\"#ffdf00\"/><circle cx=\"12\" cy=\"12\" r=\"4.3\" fill=\"#002776\"/><path d=\"M7.9 11.1c2.8-.6 5.7-.2 8.2 1.2\" stroke=\"#ffffff\" stroke-width=\".9\" fill=\"none\"/>","en":"<rect width=\"24\" height=\"24\" fill=\"#ffffff\"/><rect y=\"0.000\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect y=\"3.692\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect y=\"7.385\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect y=\"11.077\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect y=\"14.769\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect y=\"18.462\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect y=\"22.154\" width=\"24\" height=\"1.846\" fill=\"#b22234\"/><rect width=\"11\" height=\"12.923\" fill=\"#3c3b6e\"/><circle cx=\"2\" cy=\"2.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"5.5\" cy=\"2.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"9\" cy=\"2.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"2\" cy=\"5.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"5.5\" cy=\"5.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"9\" cy=\"5.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"2\" cy=\"8.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"5.5\" cy=\"8.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"9\" cy=\"8.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"2\" cy=\"11.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"5.5\" cy=\"11.2\" r=\".55\" fill=\"#ffffff\"/><circle cx=\"9\" cy=\"11.2\" r=\".55\" fill=\"#ffffff\"/>","es":"<rect width=\"24\" height=\"24\" fill=\"#aa151b\"/><rect y=\"6\" width=\"24\" height=\"12\" fill=\"#f1bf00\"/>"};
  var CARD_ICONS = {"tg":"<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#ff4545\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21.5 3.5 2.8 10.7c-.9.4-.9 1.6.1 1.9l4.6 1.5 1.8 5.6c.3.8 1.3 1 1.9.4l2.6-2.5 4.6 3.4c.7.5 1.7.1 1.9-.7l3.1-15.2c.2-1-.8-1.8-1.9-1.6z\"/><path d=\"m7.5 14.1 9.6-6.3-7.4 7.6\"/></svg>","pin":"<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#ff4545\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21.5s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z\"/><circle cx=\"12\" cy=\"10.5\" r=\"2.4\"/></svg>","wa":"<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#ff4545\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3.5 20.5 5 16.2A8.5 8.5 0 1 1 8 19.2z\"/><path d=\"M9 8.6c0 3.4 2.8 6.3 6.3 6.3l1.2-1.5-2-1-1 .9c-1-.4-2.2-1.6-2.6-2.6l.9-1-1-2z\"/></svg>"};
  var SOC_ICONS = {"ig":"<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\".6\" fill=\"#fff\"/></svg>","x":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 4l16 16M20 4 4 20\"/></svg>","link":"<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1\"/><path d=\"M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1\"/></svg>"};
  /* ---- código que roda na página (portão de 18 anos, menu de idiomas e carrossel) ---- */
  /* o carrossel lê do <section id="stage">: data-start (card que começa no meio) e data-nudge (1 = mexida leve ao abrir) */
  var RUNTIME = [
    "(function(){",
    "  var gate=document.getElementById('gate');",
    "  try{ if(localStorage.getItem('ps_18')==='1'||localStorage.getItem('ps18')==='1') gate.hidden=true; }catch(e){}",
    "  document.getElementById('gate-yes').addEventListener('click',function(){ try{localStorage.setItem('ps_18','1');localStorage.setItem('ps18','1')}catch(e){} gate.hidden=true; nudgeSoon(); });",
    "",
    "  var gear=document.getElementById('gear'), menu=document.getElementById('menu');",
    "  gear.addEventListener('click',function(ev){ ev.stopPropagation(); var o=menu.hidden; menu.hidden=!o; gear.setAttribute('aria-expanded',String(o)); });",
    "  document.addEventListener('click',function(ev){ if(!menu.hidden && !menu.contains(ev.target)){ menu.hidden=true; gear.setAttribute('aria-expanded','false'); }});",
"  /* imagens do guia: 1º toque desfoca e mostra o aviso; 2º toque abre o link */",
    "  var posters=[].slice.call(document.querySelectorAll('.poster'));",
    "  function disarm(){ posters.forEach(function(p){ p.classList.remove('armed'); }); }",
    "  posters.forEach(function(p){ p.addEventListener('click',function(ev){",
    "    if(!p.classList.contains('armed')){ ev.preventDefault(); disarm(); p.classList.add('armed'); }",
    "    else setTimeout(disarm,600);",
    "  }); });",
    "  document.addEventListener('click',function(ev){ if(!ev.target.closest||!ev.target.closest('.poster')) disarm(); });",
    "  window.addEventListener('pageshow',disarm);",
    "  menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ try{localStorage.setItem('ps_lang',a.dataset.lang)}catch(e){} }); });",
    "",
    "  var stage=document.getElementById('stage'), cards=[].slice.call(stage.querySelectorAll('.card')), n=cards.length;",
    "  if(!n) return;",
    "  var active=parseInt(stage.dataset.start,10); if(!(active>=0&&active<n)) active=Math.min(1,n-1);",
    "  var sx=null, sy=null, swiped=false, touched=false;",
    "  var reduce=false; try{ reduce=matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}",
    "  /* frac: fração de card (ex.: 0.3) para mostrar os cards no meio de um deslize; 0 = parado */",
    "  function lerp(v,a){ return a>=2?v[2]:a>=1?v[1]+(v[2]-v[1])*(a-1):v[0]+(v[1]-v[0])*a; }",
    "  function render(frac){",
    "    frac=frac||0;",
    "    cards.forEach(function(c,i){",
    "      var ad=Math.abs(i-active), x=i-active-frac, a=Math.abs(x), s=x<0?-1:1;",
    "      var tf='translateX('+(s*lerp([0,150,250],a))+'px) translateZ('+lerp([0,-120,-260],a)+'px) rotateY('+(-s*lerp([0,22,30],a))+'deg) scale('+lerp([1,.82,.66],a)+')';",
    "      var op=a<=2?lerp([1,.9,.55],a):Math.max(0,.55*(3-a)), b=lerp([1,.6,.45],a), fl=b>.999?'none':'brightness('+b.toFixed(3)+')';",
    "      c.style.transform=tf; c.style.opacity=op; c.style.filter=fl; c.style.zIndex=10-ad;",
    "      c.classList.toggle('on',ad===0);",
    "      var link=c.querySelector('a.hit'), btn=c.querySelector('button.hit');",
    "      link.hidden=ad!==0; btn.hidden=ad===0;",
    "      c.setAttribute('aria-hidden',ad>1?'true':'false');",
    "      link.tabIndex=ad===0?0:-1; btn.tabIndex=ad===1?0:-1;",
    "      c.querySelector('.pos').textContent= ad===0 ? stage.dataset.tap : (i+1)+'/'+n;",
    "    });",
    "  }",
    "  function go(i){ touched=true; calm(); active=Math.max(0,Math.min(n-1,i)); render(); }",
    "  cards.forEach(function(c,i){",
    "    c.querySelector('button.hit').addEventListener('click',function(){ if(!swiped) go(i); });",
    "    c.querySelector('a.hit').addEventListener('click',function(ev){ if(swiped){ ev.preventDefault(); } });",
    "    c.addEventListener('pointerdown',function(){ c.classList.add('open'); });",
    "  });",
    "  function release(){ cards.forEach(function(c){ c.classList.remove('open'); }); }",
    "  /* arrastar com o dedo (celular) ou clicando e arrastando (computador) */",
    "  stage.addEventListener('pointerdown',function(ev){ touched=true; calm(); render(); sx=ev.clientX; sy=ev.clientY; swiped=false; });",
    "  stage.addEventListener('pointerup',function(ev){",
    "    release(); if(sx==null) return;",
    "    var dx=ev.clientX-sx, dy=ev.clientY-sy; sx=null;",
    "    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){ swiped=true; setTimeout(function(){swiped=false},350); go(active+(dx<0?1:-1)); }",
    "  });",
    "  stage.addEventListener('pointercancel',function(){ release(); sx=null; });",
    "  stage.addEventListener('pointerleave',release);",
    "  /* dois dedos para o lado no mousepad (ou Shift + rodinha do mouse): um card por gesto */",
    "  var acc=0, locked=false, wt=null;",
    "  stage.addEventListener('wheel',function(ev){",
    "    var k=ev.deltaMode===1?16:ev.deltaMode===2?400:1, dx=ev.deltaX*k, dy=ev.deltaY*k;",
    "    if(!dx&&ev.shiftKey){ dx=dy; dy=0; }",
    "    if(Math.abs(dx)<=Math.abs(dy)) return;",
    "    ev.preventDefault(); touched=true;",
    "    clearTimeout(wt); wt=setTimeout(function(){ acc=0; locked=false; },160);",
    "    if(locked) return;",
    "    acc+=dx;",
    "    if(Math.abs(acc)>30){ locked=true; go(active+(acc>0?1:-1)); acc=0; }",
    "  },{passive:false});",
    "  stage.addEventListener('keydown',function(ev){ if(ev.key==='ArrowRight'){go(active+1)} else if(ev.key==='ArrowLeft'){go(active-1)} });",
    "  render();",
    "",
    "  /* ao abrir: o card do meio vai devagar um pouco para o lado (como se fosse trocar), os outros acompanham de leve,",
    "     e tudo volta. Nenhum card muda de verdade. Se a pessoa tocar ou deslizar antes, a animação para. */",
    "  var nudged=false, calmT=null;",
    "  function calm(){ clearTimeout(calmT); cards.forEach(function(c){ c.style.transition=''; }); }",
    "  function nudgeSoon(){",
    "    if(nudged||reduce||stage.dataset.nudge!=='1'||n<2) return; nudged=true;",
    "    var dir=active<n-1?1:-1, slow='transform 1.1s cubic-bezier(.45,0,.25,1),opacity 1.1s,filter 1.1s';",
    "    setTimeout(function(){ if(touched) return; cards.forEach(function(c){ c.style.transition=slow; }); render(dir*.3); },700);",
    "    setTimeout(function(){ if(!touched) render(0); },1900);",
    "    calmT=setTimeout(calm,3100);",
    "  }",
    "  if(gate.hidden) nudgeSoon();",
    "})();"
  ].join('\n');
  var COUNTER = "/* contador de visitas: mesmo serviço e mesma chave do site antigo (%KEY%) */\n(function(){\n  var K='%KEY%',B='https://countapi.mileshilliard.com/api/v1/';\n  var cnt=document.getElementById('cnt'),nn=document.getElementById('n');if(!cnt||!nn)return;\n  var counted=false;try{counted=sessionStorage.getItem('ps_hit')==='1'}catch(e){}\n  fetch(B+(counted?'get/':'hit/')+K).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){\n    var v=[d.value,d.count,d.visit,d.hits].find(function(x){return typeof x==='number'});\n    if(v===undefined)return;\n    try{sessionStorage.setItem('ps_hit','1')}catch(e){}\n    nn.textContent=v.toLocaleString('%LOCALE%');cnt.hidden=false;\n  }).catch(function(){});\n})();";

  /* texto que aparece na imagem do guia depois do 1º toque (se o editor não tiver um) */
  var TAP = { pt: 'Clique para entrar', en: 'Click to enter', es: 'Haz clic para entrar' };

  var LANGS = [
    { code: 'pt', html: 'pt-BR', path: '/', file: 'index.html', name: 'Português', short: 'PT', locale: 'pt-BR' },
    { code: 'en', html: 'en', path: '/en/', file: 'en/index.html', name: 'English', short: 'EN', locale: 'en-US' },
    { code: 'es', html: 'es', path: '/es/', file: 'es/index.html', name: 'Español', short: 'ES', locale: 'es-ES' }
  ];
  var CARD_ICON_NAMES = { tg: 'Telegram', pin: 'Local (pino)', wa: 'WhatsApp', none: 'Sem ícone' };
  var SOC_ICON_NAMES = { ig: 'Instagram', x: 'X / Twitter', link: 'Link' };

  function t(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function a(s) { return t(s).replace(/"/g, '&quot;'); }
  /* links aceitos: http(s), mailto, tel, caminhos do próprio site (/...) e âncoras (#...) */
  function safeUrl(u) {
    u = String(u == null ? '' : u).trim();
    if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
    if (/^\/(?!\/)/.test(u) || /^#/.test(u)) return u;
    return '';
  }
  function isExternal(u) { return /^(https?:)?\/\//i.test(u); }
  /* faixa do alto: o texto repetido passa em loop para o lado (duas metades iguais, a animação anda 50%) */
  function tickerHtml(txt) {
    txt = String(txt || '').trim();
    if (!txt) return '<div class="ticker"></div>';
    var half = [txt, txt, txt].join(' · ') + ' · ';
    var secs = Math.max(12, Math.round(half.length * 6.8 / 40));
    return '<div class="ticker"><span class="vh">' + t(txt) + '</span><div class="tk" aria-hidden="true" style="--d:' + secs + 's"><span>' + t(half) + '</span><span>' + t(half) + '</span></div></div>';
  }

  function linkAttrs(u) {
    u = safeUrl(u) || '#';
    return 'href="' + a(u) + '"' + (isExternal(u) ? ' target="_blank" rel="noopener"' : '');
  }
  function color(c, d) { return /^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? c : d; }
  /* card que aparece no meio quando a página abre (padrão: o 2º, como no layout original) */
  function startOf(p) {
    var n = (p.cards || []).length, s = parseInt(p.startCard, 10);
    if (!(s >= 0 && s < n)) s = Math.min(1, Math.max(0, n - 1));
    return s;
  }
  function langOf(code) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i]; return null; }
  function flag(code, size, suffix) {
    var id = 'fc' + code + suffix;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="' + id +
      '"><circle cx="12" cy="12" r="12"></circle></clipPath></defs><g clip-path="url(#' + id + ')">' + FLAGS[code] + '</g></svg>';
  }

  /* site: conteúdo (site.json); code: 'pt' | 'en' | 'es';
     opts.preview: versão para a prévia do editor (sem portão, sem contadores, links não navegam);
     opts.src(path): troca o caminho de uma imagem (a prévia usa as imagens ainda não publicadas) */
  function render(site, code, opts) {
    opts = opts || {};
    var L = langOf(code), p = site.pages && site.pages[code];
    if (!L || !p) throw new Error('Idioma sem conteúdo: ' + code);
    var src = function (s) { s = String(s || ''); return opts.src ? opts.src(s) : s; };
    var brand = site.brand || {}, full = (brand.p || '') + ' ' + (brand.s || '');
    var logo = site.logo || '/img/m_logo.jpg';
    var counterOn = !!(site.counter && site.counter.on);
    var h = [];

    h.push('<!doctype html>\n<html lang="' + L.html + '">\n<head>\n<meta charset="utf-8">\n',
      '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n',
      site.noindex === false ? '' : '<meta name="robots" content="noindex,nofollow">\n',
      '<meta name="theme-color" content="#000000">\n',
      '<meta name="generator" content="ps-editor-2">\n',
      '<title>' + t(p.title) + '</title>\n',
      '<meta name="description" content="' + a(p.description) + '">\n',
      '<link rel="icon" href="' + a(src(logo)) + '">\n',
      LANGS.map(function (x) { return '<link rel="alternate" hreflang="' + x.html + '" href="' + x.path + '">'; }).join('') + '\n',
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:wght@500;600;700;800;900&display=swap">\n',
      '<style>\n' + CSS + '\n</style>\n',
      (!opts.preview && site.analytics !== false) ? ANALYTICS : '',
      CNT_STYLE,
      '</head>\n<body>\n');

    var g = p.gate || {};
    h.push('<div class="gate" id="gate" role="dialog" aria-modal="true" aria-labelledby="gate-q"' + (opts.preview ? ' hidden' : '') + '>\n',
      '<div class="gbox"><img src="' + a(src(logo)) + '" alt="' + a(full) + '"><h1 id="gate-q">' + t(g.q) + '</h1><p>' + t(g.note) + '</p>\n',
      '<div class="gbtns"><a href="' + a(safeUrl(g.noUrl) || 'https://www.google.com') + '" rel="noopener">' + t(g.no) + '</a><button type="button" id="gate-yes">' + t(g.yes) + '</button></div></div>\n',
      '</div>\n<div class="wrap">\n',
      tickerHtml(p.ticker) + '\n<div class="lang">\n',
      '<button class="gear" id="gear" type="button" aria-label="' + a(p.langLabel) + '" aria-expanded="false" aria-controls="menu">' + flag(code, 40, 'b') + '</button>\n',
      '<nav class="menu" id="menu" aria-label="' + a(p.langLabel) + '" hidden>',
      LANGS.map(function (x) {
        return '<a href="' + x.path + '" data-lang="' + x.code + '" lang="' + x.code + '"' + (x.code === code ? ' aria-current="page"' : '') +
          '><em>' + flag(x.code, 22, 'm') + x.name + '</em><span>' + x.short + '</span></a>';
      }).join(''),
      '</nav>\n</div>\n<header>\n',
      '<div class="brand"><img src="' + a(src(logo)) + '" alt="Logo ' + a(full) + '"><div class="wm"><span class="p">' + t(brand.p) + '</span><span class="s">' + t(brand.s) + '</span></div></div>\n',
      '<p class="tag-line">' + t(p.tagline) + '</p>\n</header>\n',
      '<section class="stage" id="stage" aria-label="' + a(p.stageLabel) + '" data-tap="' + a(p.tapHint) + '" data-start="' + startOf(p) + '"' +
        ' data-nudge="' + ((opts.preview ? opts.nudge : site.nudge !== false) ? '1' : '0') + '" tabindex="0">\n');

    (p.cards || []).forEach(function (c) {
      var icon = CARD_ICONS[c.icon] || '';
      var pill = c.pill ? '<span class="pill" style="background:' + color(c.pillBg, '#e3121a') + ';color:' + color(c.pillFg, '#fff') + '">' + t(c.pill) + '</span>' : '';
      h.push('<div class="card"><div class="inner">\n',
        '<div class="cover"><img src="' + a(src(c.img)) + '" alt="" draggable="false">' + pill + '</div>\n',
        '<div class="txt"><span class="name">' + icon + t(c.name) + '</span><span class="desc">' + t(c.desc) + '</span></div>\n',
        '<div class="foot"><span>' + t(c.foot) + '</span><b class="pos"></b></div>\n',
        '<a class="hit" ' + linkAttrs(c.url) + ' draggable="false" aria-label="' + a(p.enter + ' ' + c.name) + '"></a>\n',
        '<button class="hit" type="button" aria-label="' + a(p.show + ' ' + c.name) + '"></button>\n',
        '</div></div>\n');
    });
    h.push('</section>\n');

    var gd = p.guide || {};
    if (gd.on !== false && (gd.posters || []).length) {
      h.push('<section class="sec" id="guia" style="padding-top:8px">\n',
        '<div style="display:flex;flex-direction:column;gap:6px;padding:0 24px"><span class="eye">' + t(gd.eye) + '</span><h2>' + t(gd.title) + '</h2></div>\n',
        '<div class="rail">',
        gd.posters.map(function (x) {
          return '<a class="poster" ' + linkAttrs(x.url) + '><div class="pbox"><img src="' + a(src(x.img)) + '" alt="" loading="lazy"><em class="pgo">' + t(gd.tap || TAP[code] || TAP.pt) + '</em><span>' + t(x.label) + '</span></div><small>' + t(x.sub) + '</small></a>';
        }).join(''),
        '</div>\n</section>\n');
    }

    var rv = p.reviews || {};
    var rvItems = (rv.items || []).filter(function (x) { return x && String(x.text || '').trim(); });
    if (rv.on !== false && rvItems.length) {
      h.push('<section class="sec" id="depoimentos" style="padding-top:40px">\n',
        '<div style="display:flex;flex-direction:column;gap:6px;padding:0 24px"><span class="eye">' + t(rv.eye) + '</span><h2>' + t(rv.title) + '</h2></div>\n',
        '<div class="rail">',
        rvItems.map(function (x) {
          var n = Math.max(0, Math.min(5, parseInt(x.stars, 10) || 0));
          var stars = n ? '<div class="st" role="img" aria-label="' + n + '/5">' + '★★★★★'.slice(0, n) + (n < 5 ? '<i>' + '★★★★★'.slice(0, 5 - n) + '</i>' : '') + '</div>' : '';
          var name = String(x.name || '').trim();
          return '<figure class="rv">' + stars + '<blockquote>“' + t(String(x.text).trim()) + '”</blockquote>' +
            (name ? '<figcaption><span class="av" aria-hidden="true">' + t(name.charAt(0)) + '</span><span><b>' + t(name) + '</b>' + (x.detail ? '<small>' + t(x.detail) + '</small>' : '') + '</span></figcaption>' : '') + '</figure>';
        }).join(''),
        '</div>\n',
        (rv.cta && safeUrl(rv.ctaUrl) ? '<div style="padding:4px 24px 0"><a class="rvcta" ' + linkAttrs(rv.ctaUrl) + '>' + t(rv.cta) + '</a></div>\n' : ''),
        '</section>\n');
    }

    var so = p.social || {};
    if (so.on !== false && (so.items || []).length) {
      h.push('<section class="sec" id="redes" style="padding:48px 24px 0">\n<span class="eye">' + t(so.eye) + '</span>\n<div class="soc">\n');
      so.items.forEach(function (x) {
        h.push('<a ' + linkAttrs(x.url) + '><i>' + (SOC_ICONS[x.icon] || SOC_ICONS.link) + '</i><span style="min-width:0"><b>' + t(x.name) + '</b><small>' + t(x.handle) + '</small></span></a>\n');
      });
      h.push('</div>\n</section>\n');
    }

    var fq = p.faq || {};
    if (fq.on !== false && (fq.items || []).length) {
      h.push('<section class="sec" id="faq" style="gap:10px;padding:48px 24px 0">\n',
        '<span class="eye">' + t(fq.eye) + '</span><h2 style="margin-bottom:6px">' + t(fq.title) + '</h2>\n',
        fq.items.map(function (x, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + t(x.q) + '</summary><p>' + t(x.a) + '</p></details>'; }).join(''),
        '\n</section>\n');
    }

    h.push('<footer><strong>' + t(full) + '</strong><small>' + t(p.footer) + '</small>',
      counterOn ? '<div class="cnt" id="cnt"' + (opts.preview ? '' : ' hidden') + '>' + t(p.counterLabel) + ': <b id="n">' + (opts.preview ? '1.234' : '0') + '</b></div>' : '',
      '</footer>\n</div>\n',
      '<script>\n' + RUNTIME + '\n</script>\n');
    if (counterOn && !opts.preview) {
      var key = String(site.counter.key || '').replace(/[^A-Za-z0-9_-]/g, '');
      h.push('<script>\n' + COUNTER.split('%KEY%').join(key).split('%LOCALE%').join(L.locale) + '\n</script>\n');
    }
    if (opts.preview) h.push('<script>\n' + PREVIEW_JS + '\n</script>\n');
    h.push('</body>\n</html>\n');
    return h.join('');
  }

  /* na prévia do editor: links não saem da página; o editor mostra para onde iriam */
  var PREVIEW_JS = "document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('a[href]');if(!x)return;e.preventDefault();" +
    "try{parent.postMessage({ps:'link',href:x.getAttribute('href')},'*')}catch(_){}} ,true);";

  var api = { LANGS: LANGS, render: render, startOf: startOf, safeUrl: safeUrl, CARD_ICON_NAMES: CARD_ICON_NAMES, SOC_ICON_NAMES: SOC_ICON_NAMES };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PSTemplate = api;
})(this);
