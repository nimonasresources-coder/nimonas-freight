(function(){
var d=document,r=d.documentElement;
// theme
try{var t=localStorage.getItem('nt-theme');if(t)r.setAttribute('data-theme',t)}catch(e){}
function setTheme(v){r.setAttribute('data-theme',v);try{localStorage.setItem('nt-theme',v)}catch(e){}}
d.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='theme'){var cur=r.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');setTheme(cur==='dark'?'light':'dark')}
  if(a==='menu'){var n=d.getElementById('nav');n.classList.toggle('open');b.setAttribute('aria-expanded',n.classList.contains('open'))}
  if(a==='search')openS();
});
if(!r.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme:dark)').matches)r.setAttribute('data-theme','dark');
// search
var idx=null,sm=null,inp,ul,sel=0,cur=[];
function load(cb){if(idx)return cb();fetch('/search-index.json').then(function(x){return x.json()}).then(function(j){idx=j;cb()}).catch(function(){idx=[];cb()})}
function build(){
  sm=d.createElement('div');sm.id='sm';sm.setAttribute('role','dialog');sm.setAttribute('aria-label','Search');
  sm.innerHTML='<div class="box"><input type="search" placeholder="Search guides, markets, terms, tools…" aria-label="Search"><ul></ul></div>';
  d.body.appendChild(sm);inp=sm.querySelector('input');ul=sm.querySelector('ul');
  sm.addEventListener('click',function(e){if(e.target===sm)closeS()});
  inp.addEventListener('input',run);
  inp.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){sel=Math.min(sel+1,cur.length-1);paint();e.preventDefault()}
    else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);paint();e.preventDefault()}
    else if(e.key==='Enter'){if(cur[sel])location.href=cur[sel].u;else if((inp.value||'').trim().length>2)location.href='/ask/?q='+encodeURIComponent(inp.value.trim())}
  });
}
function openS(){if(!sm)build();sm.classList.add('open');inp.value='';inp.focus();load(run)}
function closeS(){if(sm)sm.classList.remove('open')}
function score(it,q){var s=0,t=it.t.toLowerCase(),h=(it.h||'').toLowerCase(),x=(it.x||'').toLowerCase();
  q.forEach(function(w){if(t.indexOf(w)>-1)s+=10;if(t.indexOf(w)===0)s+=4;if(h.indexOf(w)>-1)s+=4;if((it.d||'').toLowerCase().indexOf(w)>-1)s+=3;if(x.indexOf(w)>-1)s+=1;else if(!(t.indexOf(w)>-1||h.indexOf(w)>-1))s-=100});
  return s}
function run(){
  var q=(inp.value||'').toLowerCase().split(/\s+/).filter(Boolean);sel=0;
  if(!idx)return;
  if(!q.length){cur=idx.filter(function(i){return i.f}).slice(0,8)}
  else cur=idx.map(function(i){return{i:i,s:score(i,q)}}).filter(function(o){return o.s>0}).sort(function(a,b){return b.s-a.s}).slice(0,10).map(function(o){return o.i});
  paint()}
function esc(s){return s.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function paint(){
  var qv=(inp.value||'').trim(),ai=qv.length>2?'<li><a href="/ask/?q='+encodeURIComponent(qv)+'" class="'+(sel===-1||!cur.length?'sel':'')+'"><b>◆ Ask Atlas AI: “'+esc(qv)+'”</b><small>Get a full answer with steps and sources</small></a></li>':'';
  if(!cur.length){ul.innerHTML=ai||'<div class="empty">No results. Try a broader word, e.g. “letter of credit”.</div>';return}
  ul.innerHTML=cur.map(function(i,n){return'<li><a href="'+i.u+'" class="'+(n===sel?'sel':'')+'"><b>'+esc(i.t)+'</b><small>'+esc(i.s)+' · '+esc(i.d||'').slice(0,90)+'…</small></a></li>'}).join('')+ai}
d.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openS()}
  else if(e.key==='/'&&!/input|textarea|select/i.test((d.activeElement||{}).tagName||'')){e.preventDefault();openS()}
  else if(e.key==='Escape')closeS()});
// hero search box
var hs=d.getElementById('hs');if(hs){hs.addEventListener('focus',function(){hs.blur();openS()});}
// toc highlight
var toc=d.querySelectorAll('.toc a');
if(toc.length&&'IntersectionObserver' in window){
  var map={};toc.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){toc.forEach(function(a){a.classList.remove('on')});var a=map[en.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-80px 0px -70% 0px'});
  d.querySelectorAll('.prose h2[id]').forEach(function(h){io.observe(h)})}
// glossary filter
var gi=d.getElementById('gq');
if(gi){var items=[].slice.call(d.querySelectorAll('.gl dt'));
  gi.addEventListener('input',function(){var q=gi.value.toLowerCase();items.forEach(function(dt){var dd=dt.nextElementSibling,m=!q||(dt.textContent+' '+dd.textContent).toLowerCase().indexOf(q)>-1;dt.style.display=dd.style.display=m?'':'none'})})}
})();
(function(){var d=document,fl=d.querySelector('[data-filter]');if(!fl)return;
var chips=fl.querySelectorAll('[data-f]'),cards=d.querySelectorAll('[data-cat]');
function apply(v){chips.forEach(function(c){c.classList.toggle('on',c.dataset.f===v)});cards.forEach(function(c){c.style.display=(!v||c.dataset.cat.split(' ').indexOf(v)>-1)?'':'none'})}
fl.addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b)return;apply(b.dataset.f);try{history.replaceState(null,'',b.dataset.f?'#'+b.dataset.f:location.pathname)}catch(x){}});
var h=location.hash.slice(1);if(h)apply(h)})();

(function(){var f=document.querySelector('[data-askfab]');if(f)f.href='/ask/?from='+encodeURIComponent(location.pathname);})();
/*plus*/
(function(){var d=document;
// Offline reading + install as an app
if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
var dp=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;var n=d.getElementById('nav');if(!n||d.getElementById('instbtn'))return;
  var b=d.createElement('button');b.id='instbtn';b.className='ibtn inst';b.type='button';b.textContent='⤓ Install app';b.setAttribute('aria-label','Install Atlas as an app');
  b.onclick=function(){if(!dp)return;dp.prompt();dp.userChoice.finally(function(){dp=null;b.remove()})};n.appendChild(b)});
// Tools: send the inputs and result to Ask Atlas AI
var tool=d.querySelector('.tool');
if(tool){var btn=d.createElement('a');btn.className='toolai';btn.href='/ask/';btn.innerHTML='<span aria-hidden="true">◆</span> Ask Atlas AI to explain my result';
  tool.parentNode.insertBefore(btn,tool.nextSibling);
  btn.onclick=function(e){e.preventDefault();
    var name=(d.querySelector('h1')||{}).textContent||'calculator',ins=[];
    tool.querySelectorAll('label[for]').forEach(function(l){var f=d.getElementById(l.htmlFor);if(!f||f.type==='checkbox')return;var v=f.tagName==='SELECT'?(f.options[f.selectedIndex]||{}).text:f.value;if(v!=null&&String(v).trim())ins.push(l.textContent.trim()+': '+String(v).trim())});
    tool.querySelectorAll('input[type=checkbox]:checked').forEach(function(c){var l=c.closest('label');if(l)ins.push('✓ '+l.textContent.trim())});
    var on=tool.querySelector('.pill.on,.on[data-k],button.on');if(on)ins.push('Selected: '+on.textContent.trim());
    var out=[].map.call(tool.querySelectorAll('[aria-live]'),function(o){return o.innerText.trim()}).join('\n').replace(/\n{2,}/g,'\n').slice(0,700);
    var q='I used the Atlas "'+name.trim()+'".\nMy inputs: '+(ins.join('; ')||'default values').slice(0,600)+'\nResult: '+(out||'(no result shown)')+'\nPlease explain what this result means for me, check if anything looks wrong or risky, and tell me what to do next.';
    location.href='/ask/?from='+encodeURIComponent(location.pathname)+'&q='+encodeURIComponent(q.slice(0,1450))}}
// Reading progress on long articles
var pr=d.querySelector('.prose h2[id]')&&d.querySelector('.prose');
if(pr&&!tool){var bar=d.createElement('div');bar.className='rprog';d.body.appendChild(bar);var tick=0;
  function upd(){tick=0;var r=pr.getBoundingClientRect(),h=r.height-innerHeight*0.6,p=h>0?Math.min(1,Math.max(0,-r.top/h)):0;bar.style.transform='scaleX('+p+')'}
  addEventListener('scroll',function(){if(!tick){tick=1;requestAnimationFrame(upd)}},{passive:true});upd()}
})();
/*/plus*/
