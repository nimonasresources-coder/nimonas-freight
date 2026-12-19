(function(){
var $=function(i){return document.getElementById(i)};
var kb=null,stage='',role='';
var STOP='a an and are as at be but by for from has have how i if in is it its me my of on or our so that the their them then there this to was we what when where which who will with you your do does did can could should would about get got into than too very just not no any some more most'.split(' ');
function toks(s){return (s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(function(w){return STOP.indexOf(w)<0})}
function stem(w){return w.replace(/(ing|ed|es|s)$/,'')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function score(p,q,qt){
  var s=0,hit=[],qs=qt.map(stem);
  p.k.forEach(function(k){
    var kl=k.toLowerCase();
    if(q.indexOf(kl)>-1){s+=8+kl.length/8;hit.push(k);return}
    var kt=toks(kl).map(stem);
    if(kt.length>1){var all=kt.every(function(t){return qs.indexOf(t)>-1});if(all){s+=5;hit.push(k)}}
    else if(kt.length===1&&kt[0].length>3&&qs.indexOf(kt[0])>-1){s+=3;hit.push(k)}
  });
  toks(p.t).forEach(function(t){if(qs.indexOf(stem(t))>-1)s+=1.5});
  toks(p.m).forEach(function(t){if(qs.indexOf(stem(t))>-1)s+=.6});
  if(stage&&p.st.indexOf(stage)>-1)s+=5;
  if(role&&p.ro.indexOf(role)>-1)s+=2;
  return{p:p,s:s,hit:hit.slice(0,3)}
}
function list(a){return a.map(function(x){return'<li>'+x+'</li>'}).join('')}
function card(r){return'<a class="card" href="/playbooks/'+r.p.s+'/"><span class="tag">Playbook</span><h3>'+esc(r.p.t)+'</h3><p>'+esc(r.p.m)+'</p><span class="more">Open playbook →</span></a>'}
function plain(p){return p.t+'\n\nSteps:\n'+p.steps.map(function(s,i){return(i+1)+'. '+s.replace(/<[^>]+>/g,'')}).join('\n')+'\n\nAvoid:\n'+p.mis.map(function(s){return'- '+s.replace(/<[^>]+>/g,'')}).join('\n')+'\n\nFrom NIMONAS Atlas · atlas.nimonas.net/playbooks/'+p.s+'/'}
function render(q){
  var out=$('aout'),qt=toks(q),ql=q.toLowerCase();
  if(!qt.length&&!stage){out.innerHTML='<div class="callout info"><b>Describe your situation</b><p>Write a sentence or two, or pick a stage above. Example: “My buyer says the LC has discrepancies”.</p></div>';return}
  var rs=kb.map(function(p){return score(p,ql,qt)}).sort(function(a,b){return b.s-a.s});
  var top=rs[0];
  if(!top||top.s<4){
    var sug=rs.slice(0,3);
    out.innerHTML='<div class="callout warn"><b>No close match yet</b><p>Try adding the product, the stage (finding a supplier, paying, shipping, customs) and what went wrong. Or start from one of these playbooks:</p></div><div class="grid g3">'+sug.map(card).join('')+'</div><p style="margin-top:18px">Or browse <a href="/playbooks/">all playbooks</a> and the <a href="/guides/">guides</a>.</p>';
    return}
  var p=top.p,more=rs.slice(1,4).filter(function(r){return r.s>=3});
  var h='<div class="tool" style="border-color:var(--gold)"><span class="tag">Best match</span><h2 style="font:600 28px var(--serif);margin:6px 0 8px">'+esc(p.t)+'</h2>';
  if(top.hit.length)h+='<p style="color:var(--muted);margin:0 0 6px;font-size:14px">Matched on: '+top.hit.map(function(x){return'<em>'+esc(x)+'</em>'}).join(', ')+'</p>';
  h+='<div class="prose" style="max-width:none">'+p.sit+'<h3>Your action plan</h3><p style="font-size:14px;color:var(--muted);margin:0">Tick steps as you complete them.</p><div id="pg" style="height:6px;background:var(--line);border-radius:9px;margin:10px 0 14px;overflow:hidden"><div id="pgb" style="height:100%;width:0;background:var(--gold);transition:width .25s"></div></div>';
  h+=p.steps.map(function(s,i){return'<label style="display:flex;gap:10px;align-items:flex-start;margin:0 0 12px;font:400 16.5px var(--sans);color:var(--ink)"><input type="checkbox" class="st" style="width:20px;height:20px;margin-top:3px;flex:none"><span><b>'+(i+1)+'.</b> '+s+'</span></label>'}).join('');
  h+='<h3>Mistakes to avoid</h3><ul>'+list(p.mis)+'</ul>';
  if(p.sc)h+='<h3>What to say</h3><pre id="scr" style="white-space:pre-wrap;background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:14px;font:15px/1.5 var(--sans)">'+esc(p.sc)+'</pre><button class="pill" id="cpsc">Copy message</button>';
  h+='<h3>Read and use</h3><ul>'+p.l.map(function(l){return'<li><a href="'+l.u+'">'+esc(l.t)+'</a></li>'}).join('')+'</ul></div>';
  h+='<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="pill" id="cpplan">Copy plan</button><button class="pill" onclick="window.print()">Print</button><a class="pill" style="text-decoration:none" href="/playbooks/'+p.s+'/">Open full playbook</a></div></div>';
  if(more.length)h+='<h2 style="font:600 22px var(--serif);margin:26px 0 12px">Also relevant</h2><div class="grid g3">'+more.map(card).join('')+'</div>';
  h+='<p style="color:var(--muted);font-size:14px;margin-top:20px">Atlas matches your description to curated playbooks. It does not store what you type and is not legal or financial advice; for large or unusual deals consult a qualified professional.</p>';
  out.innerHTML=h;
  var sts=out.querySelectorAll('.st');
  sts.forEach(function(c){c.addEventListener('change',function(){var n=0;sts.forEach(function(x){if(x.checked)n++});$('pgb').style.width=(100*n/sts.length)+'%'})});
  function cp(btn,txt){if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){var o=btn.textContent;btn.textContent='Copied ✓';setTimeout(function(){btn.textContent=o},1500)})}
  $('cpplan').onclick=function(){cp(this,plain(p))};
  if($('cpsc'))$('cpsc').onclick=function(){cp(this,p.sc)};
  out.scrollIntoView({behavior:'smooth',block:'start'});
}
function chips(id,cur,set){
  var el=$(id);el.addEventListener('click',function(e){var b=e.target.closest('.pill');if(!b)return;var v=b.dataset.v;var on=b.classList.contains('on');[].forEach.call(el.children,function(x){x.classList.remove('on')});if(!on){b.classList.add('on');set(v)}else set('')})}
function go(){var q=$('aq').value.trim();try{var u=new URL(location.href);if(q)u.searchParams.set('q',q);else u.searchParams.delete('q');history.replaceState(null,'',u)}catch(e){}render(q)}
fetch('/assets/kb.json').then(function(r){return r.json()}).then(function(j){
  kb=j;
  chips('as','',function(v){stage=v});chips('ar','',function(v){role=v});
  $('ago').addEventListener('click',go);
  $('aq').addEventListener('keydown',function(e){if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){go()}});
  $('aex').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$('aq').value=b.textContent;go()});
  var q=new URLSearchParams(location.search).get('q');if(q){$('aq').value=q;render(q)}
});
})();
