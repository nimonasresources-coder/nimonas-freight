(function(){
var $=function(i){return document.getElementById(i)};
function n(i){var v=parseFloat(($(i)||{}).value);return isFinite(v)?v:0}
function f(x,dp){if(!isFinite(x))return'—';return x.toLocaleString(undefined,{minimumFractionDigits:dp===undefined?2:dp,maximumFractionDigits:dp===undefined?2:dp})}
function row(k,v,big){return'<div class="k'+(big?' big':'')+'"><span>'+k+'</span><span>'+v+'</span></div>'}
function on(ids,fn){ids.forEach(function(i){var e=$(i);if(e){e.addEventListener('input',fn);e.addEventListener('change',fn)}});fn()}

// 1. Landed cost
if($('lc_goods')){
 var ids=['lc_goods','lc_qty','lc_freight','lc_ins','lc_duty','lc_other','lc_vat','lc_vatrec','lc_local','lc_days','lc_rate','lc_margin','lc_cur'];
 on(ids,function(){
  var G=n('lc_goods'),Q=n('lc_qty')||1,F=n('lc_freight'),ins=n('lc_ins')/100*1.1*(G+F),cif=G+F+ins,
  duty=n('lc_duty')/100*cif,oth=n('lc_other')/100*cif,vat=n('lc_vat')/100*(cif+duty+oth),vr=$('lc_vatrec').value==='1',
  loc=n('lc_local'),fin=G*(n('lc_rate')/100)*(n('lc_days')/365),
  tot=cif+duty+oth+(vr?0:vat)+loc+fin,unit=tot/Q,m=n('lc_margin')/100,sale=m<1?unit/(1-m):NaN,c=($('lc_cur').value||'').trim();
  $('lc_out').innerHTML=row('Goods value',c+' '+f(G))+row('Freight',c+' '+f(F))+row('Insurance (110% of goods + freight)',c+' '+f(ins))+row('<b>CIF value</b>',c+' '+f(cif))+
  row('Customs duty',c+' '+f(duty))+row('Other duties / supplementary',c+' '+f(oth))+row('VAT-type tax '+(vr?'(recoverable, excluded from cost)':'(treated as cost)'),c+' '+f(vat))+
  row('Port, clearing, inland',c+' '+f(loc))+row('Financing cost',c+' '+f(fin))+row('Total landed cost',c+' '+f(tot),1)+row('Landed cost per unit',c+' '+f(unit,4),1)+
  row('Sale price per unit at '+f(n('lc_margin'),1)+'% gross margin',c+' '+f(sale,4),1)+'<small>Planning estimate only. Duty bases, VAT/AIT rules and fees differ by country; confirm with your customs broker.</small>';
 })}

// 2. CBM / container
if($('cb_l')){
 var cids=['cb_l','cb_w','cb_h','cb_kg','cb_qty','cb_util','cb_unitcbm'];
 on(cids,function(){
  var l=n('cb_l'),w=n('cb_w'),h=n('cb_h'),kg=n('cb_kg'),q=n('cb_qty'),u=(n('cb_util')||85)/100,
  cbmc=l*w*h/1e6,cbm=cbmc*q,gw=kg*q,vol=l*w*h/6000,
  C=[['20GP',33.1,21500],['40GP',67.5,26500],['40HC',76.0,26400]],o='';
  o+=row('Volume per carton',f(cbmc,4)+' CBM')+row('Total volume',f(cbm,3)+' CBM',1)+row('Total gross weight',f(gw,1)+' kg',1)+row('Air volumetric weight per carton (÷6000)',f(vol,2)+' kg')+row('Air chargeable weight, total',f(Math.max(vol,kg)*q,1)+' kg');
  C.forEach(function(c){var byV=cbm/(c[1]*u),byW=gw/c[2],nn=Math.max(byV,byW);o+=row(c[0]+' needed',(nn>0?f(nn,2):'—')+' <small>('+(byV>=byW?'volume-limited':'weight-limited')+')</small>')});
  $('cb_out').innerHTML=o+'<small>Internal volumes and payloads are typical approximations (20GP ≈ 33.1, 40GP ≈ 67.5, 40HC ≈ 76.0 CBM). Real limits vary by carrier, equipment and route; utilisation depends on packing.</small>'})}

// 3. Incoterms explorer
if($('ic_pills')){
 var R=[
 ['EXW','Ex Works','Any',['Buyer','Buyer','Buyer','Buyer','Buyer'],'At seller’s premises, goods placed at buyer’s disposal','Maximum buyer obligation. Buyer even loads and clears export.'],
 ['FCA','Free Carrier','Any',['Seller','Buyer','Buyer','Buyer','Buyer'],'When goods are handed to buyer’s carrier (or loaded, if at seller’s premises)','Most versatile for containers; seller clears export.'],
 ['CPT','Carriage Paid To','Any',['Seller','Seller','Buyer','Buyer','Buyer'],'When goods are handed to the first carrier','Seller pays main carriage, but risk passes early.'],
 ['CIP','Carriage & Insurance Paid To','Any',['Seller','Seller','Seller','Buyer','Buyer'],'When goods are handed to the first carrier','As CPT plus seller insures (Institute Cargo Clauses (A) in 2020 rules).'],
 ['DAP','Delivered at Place','Any',['Seller','Seller','Seller*','Buyer','Buyer'],'At the named destination, ready for unloading','Seller bears transport risk to destination; buyer unloads and clears import.'],
 ['DPU','Delivered at Place Unloaded','Any',['Seller','Seller','Seller*','Seller','Buyer'],'At the named destination, once unloaded','Only rule where seller must unload. Replaced “DAT”.'],
 ['DDP','Delivered Duty Paid','Any',['Seller','Seller','Seller*','Buyer','Seller'],'At the named destination, import-cleared','Maximum seller obligation, including import duties and taxes.'],
 ['FAS','Free Alongside Ship','Sea / inland waterway',['Seller','Buyer','Buyer','Buyer','Buyer'],'When goods are placed alongside the vessel at the port','Typical for bulk and break-bulk, not usually containers.'],
 ['FOB','Free On Board','Sea / inland waterway',['Seller','Buyer','Buyer','Buyer','Buyer'],'When goods are on board the vessel at the port of shipment','Classic sea term. Not ideal for containers handed over at a terminal (use FCA).'],
 ['CFR','Cost and Freight','Sea / inland waterway',['Seller','Seller','Buyer','Buyer','Buyer'],'When goods are on board the vessel at the port of shipment','Seller pays freight to destination port; buyer carries transit risk.'],
 ['CIF','Cost, Insurance & Freight','Sea / inland waterway',['Seller','Seller','Seller','Buyer','Buyer'],'When goods are on board the vessel at the port of shipment','As CFR plus seller insures (minimum cover, Institute Cargo Clauses (C)).']];
 var H=['Export clearance','Main carriage','Insurance','Unloading at destination','Import clearance & duty'];
 var pills='';R.forEach(function(r,i){pills+='<button class="pill'+(i===8?' on':'')+'" data-i="'+i+'">'+r[0]+'</button>'});
 $('ic_pills').innerHTML=pills;
 function show(i){var r=R[i],o='<div class="k big"><span>'+r[0]+' — '+r[1]+'</span></div>'+row('Transport mode',r[2])+row('Risk passes',r[4]);
  H.forEach(function(h,j){o+=row(h,r[3][j])});o+='<div class="k"><span>Note</span><span style="text-align:right;max-width:60%">'+r[5]+'</span></div><small>* The rule does not oblige the seller to buy insurance for the buyer, but the seller bears the risk of loss until delivery and will normally insure. Insurance column shows who must insure under the rule itself. Unloading: for C-terms, unloading costs follow the carriage contract. Always name the exact place or port.</small>';$('ic_out').innerHTML=o}
 $('ic_pills').addEventListener('click',function(e){var b=e.target.closest('.pill');if(!b)return;[].forEach.call($('ic_pills').children,function(x){x.classList.remove('on')});b.classList.add('on');show(+b.dataset.i)});show(8)}

// 4. Margin & FX
if($('fx_cost')){
 on(['fx_cost','fx_price','fx_rate','fx_qty'],function(){
  var cost=n('fx_cost'),p=n('fx_price'),r=n('fx_rate'),q=n('fx_qty')||1,rev=p*r,gm=rev?(rev-cost)/rev*100:NaN,mk=cost?(rev-cost)/cost*100:NaN,o='';
  o+=row('Revenue in cost currency (per unit)',f(rev,4))+row('Profit per unit',f(rev-cost,4))+row('Gross margin (on price)',f(gm,2)+'%',1)+row('Markup (on cost)',f(mk,2)+'%',1)+row('Total profit',f((rev-cost)*q,2))+
  row('Break-even rate (cost currency per 1 unit of selling currency)',f(p?cost/p:NaN,4));
  o+='<div class="k"><b>FX scenario</b><b>Margin</b></div>';
  [-10,-5,-2,0,2,5,10].forEach(function(s){var rr=r*(1+s/100),rv=p*rr;o+=row('Selling currency '+(s>0?'+':'')+s+'% ('+f(rr,4)+')',f(rv?(rv-cost)/rv*100:NaN,2)+'%')});
  $('fx_out').innerHTML=o+'<small>Rate = how many units of your cost currency equal 1 unit of the selling currency (e.g. BDT per USD).</small>'})}

// 5. Units
if($('un_val')){
 var U={
  'Crude oil':{u:['barrels','tonnes','litres','US gallons'],c:{'barrels':1,'tonnes':1/7.33,'litres':158.987,'US gallons':42},note:'Barrels per tonne varies with density (≈6.5–8); 7.33 is a common average for crude.'},
  'Precious metals':{u:['troy ounces','grams','kilograms','tonnes'],c:{'troy ounces':1,'grams':31.1034768,'kilograms':0.0311034768,'tonnes':0.0000311034768},note:'1 troy oz = 31.1034768 g (not the same as an avoirdupois ounce).'},
  'Wheat / soybeans (bushel)':{u:['bushels','kilograms','tonnes','pounds'],c:{'bushels':1,'kilograms':27.2155,'tonnes':0.0272155,'pounds':60},note:'60 lb per bushel for wheat and soybeans.'},
  'Corn / maize (bushel)':{u:['bushels','kilograms','tonnes','pounds'],c:{'bushels':1,'kilograms':25.4012,'tonnes':0.0254012,'pounds':56},note:'56 lb per bushel for corn.'},
  'Weight':{u:['kilograms','pounds','metric tonnes','short tons (US)','long tons (UK)'],c:{'kilograms':1,'pounds':2.2046226,'metric tonnes':0.001,'short tons (US)':0.00110231,'long tons (UK)':0.000984207},note:'Metric tonne = 1,000 kg; short ton = 2,000 lb; long ton = 2,240 lb.'},
  'Energy (gas / LNG)':{u:['MMBtu','GJ','MWh','LNG tonnes (approx.)'],c:{'MMBtu':1,'GJ':1.055056,'MWh':0.293071,'LNG tonnes (approx.)':1/52},note:'LNG ≈ 52 MMBtu per tonne is an approximation; actual varies with composition.'},
  'Cotton':{u:['US bales (480 lb)','pounds','kilograms','tonnes'],c:{'US bales (480 lb)':1,'pounds':480,'kilograms':217.72,'tonnes':0.21772},note:'A US cotton bale is nominally 480 lb. Other origins use different bale weights.'}};
 var cat=$('un_cat'),from=$('un_from'),to=$('un_to');
 Object.keys(U).forEach(function(k){var o=document.createElement('option');o.textContent=k;cat.appendChild(o)});
 function fill(){var d=U[cat.value];[from,to].forEach(function(s){s.innerHTML=''});d.u.forEach(function(x,i){[from,to].forEach(function(s,j){var o=document.createElement('option');o.textContent=x;if(i===(j?1:0))o.selected=true;s.appendChild(o)})});calc()}
 function calc(){var d=U[cat.value],v=n('un_val'),b=v/d.c[from.value],r=b*d.c[to.value];$('un_out').innerHTML=row(f(v,4)+' '+from.value,'= '+f(r,6)+' '+to.value,1)+'<small>'+d.note+'</small>'}
 cat.addEventListener('change',fill);[from,to,$('un_val')].forEach(function(e){e.addEventListener('input',calc);e.addEventListener('change',calc)});fill()}

// 6. Trade finance cost
if($('tf_amt')){
 on(['tf_amt','tf_days','tf_rate','tf_comm','tf_conf','tf_flat'],function(){
  var A=n('tf_amt'),d=n('tf_days'),ir=A*n('tf_rate')/100*d/365,cm=A*n('tf_comm')/100,cf=A*n('tf_conf')/100*d/365,fl=n('tf_flat'),tot=ir+cm+cf+fl,pct=A?tot/A*100:NaN,ann=(A&&d)?pct*365/d:NaN;
  $('tf_out').innerHTML=row('Usance / financing interest',f(ir))+row('LC opening / issuance commission',f(cm))+row('Confirmation fee (pro-rated)',f(cf))+row('Flat fees (SWIFT, amendments, handling)',f(fl))+row('Total cost',f(tot),1)+row('As % of invoice value',f(pct,3)+'%',1)+row('Annualised cost of funds',f(ann,2)+'%',1)+'<small>Bank tariffs vary. Use the quoted figures from your bank; this shows the effect on your margin.</small>'})}
})();
