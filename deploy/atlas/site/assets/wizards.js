(function(){
var $=function(i){return document.getElementById(i)};
function val(i){return ($(i)||{}).value}
function lst(a){return '<ul>'+a.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul>'}
function res(title,why,backup,watch,tool){
  return '<div class="out" style="padding:22px"><small>RECOMMENDATION</small><div class="k big" style="border:0"><span>'+title+'</span></div>'+
  '<div style="margin:6px 0 12px;color:#c9d4e8"><b style="color:#e6cb7e">Why</b>'+lst(why)+'</div>'+
  (backup?'<div style="margin:6px 0 12px;color:#c9d4e8"><b style="color:#e6cb7e">Fallback</b><p style="margin:.3em 0">'+backup+'</p></div>':'')+
  '<div style="color:#c9d4e8"><b style="color:#e6cb7e">Watch out for</b>'+lst(watch)+'</div>'+(tool||'')+'</div>'}
function on(ids,fn){ids.forEach(function(i){var e=$(i);if(e)e.addEventListener('change',fn)});fn()}

// Payment advisor
if($('pa_role')){
 on(['pa_role','pa_rel','pa_size','pa_risk'],function(){
  var role=val('pa_role'),rel=val('pa_rel'),size=val('pa_size'),risk=val('pa_risk'),t,why=[],b,w=[];
  if(role==='seller'){
   if(rel==='new'){
     if(size==='small'){t='Advance payment (full, or 50% with balance before shipment)';why=['A new buyer with a small order does not justify LC costs.','You hold the goods until the buyer has paid.'];b='Payment by a reputable platform escrow service or a documentary collection if the buyer refuses.';w=['Confirm funds have really cleared before shipping; screenshots are not proof.','Do not release original bills of lading before payment.']}
     else{t=(risk==='low'?'Irrevocable letter of credit':'Confirmed irrevocable letter of credit');why=['Bank-backed payment protects you against an unknown buyer.','Confirmation by your own bank removes issuing-bank and country risk'+(risk==='low'?' (optional in low-risk countries)':'')+'.'];b='Part advance (30%) plus balance by LC or against documents.';w=['Check LC terms against the contract before producing.','Prepare documents exactly; discrepancies delay payment.']}
   }else if(rel==='some'){
     if(size==='large'||risk!=='low'){t='Letter of credit, or part advance plus documentary collection';why=['Some history lowers risk but the order or country risk is still material.','An LC protects against a first large default.'];b='Open account with credit insurance for the buyer.';w=['Credit-check the buyer before offering any open terms.','Set a credit limit and stick to it.']}
     else{t='Documentary collection (D/P) or short open account with credit insurance';why=['A trading history supports lower-cost terms.','Documents against payment keeps control of the goods until payment.'];b='Part advance plus balance on shipment.';w=['A collection is not a bank guarantee; the buyer can refuse documents.','Agree who pays port charges if goods are refused.']}
   }else{
     if(risk==='low'){t='Open account (30–60 days) with credit insurance';why=['A long relationship and a low-risk country allow efficient terms.','Insurance protects against insolvency or protracted default.'];b='Factoring if you need cash early.';w=['Review the buyer\'s financial health yearly.','Keep contracts and delivery proof in order for insurance claims.']}
     else{t='Confirmed LC or insured open account with a country-risk limit';why=['A long relationship does not remove country or banking risk.','Confirmation or insurance covers transfer and political risk.'];b='Forfaiting or supply chain finance for medium-term receivables.';w=['Watch foreign exchange rules that can block payment.','Re-assess limits when the country\'s reserves fall.']}
   }
  }else{
   if(rel==='new'){
     if(size==='small'){t='Pay a small deposit (20–30%) and the balance after independent inspection';why=['You keep leverage until the goods are verified.','Small order: LC costs may outweigh the protection.'];b='Use a reputable escrow platform if the seller accepts it.';w=['Verify the seller\'s identity and bank account first.','Inspect before the balance, not after shipment.']}
     else{t='Irrevocable LC payable against clean documents and an inspection certificate';why=['You pay only when compliant documents prove shipment.','An inspection certificate in the LC protects quality and quantity.'];b='Staged payments with bank guarantee for the advance.';w=['Make the LC workable for a genuine seller, or it will be rejected.','Verify the seller independently; an LC does not check the goods themselves.']}
   }else if(rel==='some'){
     t='Part advance (20–30%) with balance against documents or inspection; LC for large orders';why=['A track record allows lighter terms but you should keep leverage.','Linking the balance to inspection or documents limits quality risk.'];b='Documentary collection (D/P).';w=['Confirm bank details by phone before every payment.','Keep a written specification and claim procedure.']
   }else{
     t='Open account or payment after receipt (30–60 days)';why=['A reliable long-term supplier can give credit; this improves your cash flow.','Pay against delivery and inspection to keep a dispute lever.'];b='Supply chain finance to extend payment terms at low cost.';w=['Verify any bank detail changes by phone.','Keep supplier concentration and country risk under review.']
   }
  }
  var extra='<p style="margin:12px 0 0"><a style="color:#e6cb7e" href="/guides/payment-methods/">Compare all methods</a> · <a style="color:#e6cb7e" href="/guides/letters-of-credit/">LC guide</a> · <a style="color:#e6cb7e" href="/tools/trade-finance-cost-estimator/">Cost estimator</a></p>';
  $('pa_out').innerHTML=res(t,why,b,w,extra)})}

// Offer risk checker
if($('or_list')){
 var F=[
 ['Price is well below market with no clear reason',3],['I was asked to pay a fee first (inspection, licence, bond, procurement)',4],['The seller or buyer will not allow independent inspection',3],
 ['They want “proof of funds”, a bank letter or SBLC instead of an LC or normal payment',3],['The chain has several intermediaries and nobody names the real owner',3],['Payment must go to a personal account or an account in another country',4],
 ['Urgent pressure to decide or pay quickly',2],['The company is not found in its official registry, or details do not match',4],['They use free webmail or a brand-new website',2],
 ['Documents contain inconsistencies (names, dates, stamps, vessel)',3],['They avoid video calls or direct contact with my bank',2],['They changed bank details by email recently',3],
 ['The product or volume does not fit what this company normally does',2],['The deal involves sanctioned or high-risk countries, or dual-use goods',2]];
 var h='';F.forEach(function(f,i){h+='<label style="display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;font-weight:500;color:var(--ink)"><input type="checkbox" data-w="'+f[1]+'" id="or_'+i+'" style="width:20px;height:20px;margin-top:2px;flex:none"><span>'+f[0]+'</span></label>'});
 $('or_list').innerHTML=h;
 function calc(){var s=0,n=0,hits=[];F.forEach(function(f,i){if($('or_'+i).checked){s+=f[1];n++;hits.push(f[0])}});
  var level,col,adv;
  if(s===0){level='No red flags selected';col='#8fd7b0';adv=['Still verify identity, bank and goods independently.','Use a secure payment method.']}
  else if(s<=4){level='Low to moderate risk';col='#e6cb7e';adv=['Resolve each flag in writing before going further.','Use an LC or staged payments tied to inspection.']}
  else if(s<=9){level='High risk';col='#f6b17a';adv=['Pause. Do not send money or documents.','Verify the company in the official registry and via your bank.','Insist on independent inspection and a bank-backed payment method.']}
  else{level='Very high risk: likely fraud';col='#ff8a80';adv=['Stop all contact about payment. Do not pay any fee.','Keep all messages; report to your bank and local authorities.','Read the due diligence guide.']}
  $('or_out').innerHTML='<div class="out" style="padding:22px"><small>RISK SCORE</small><div class="k big" style="border:0"><span style="color:'+col+'">'+level+'</span><span style="color:'+col+'">'+s+'</span></div>'+(hits.length?'<div style="color:#c9d4e8"><b style="color:#e6cb7e">Flags found ('+n+')</b>'+lst(hits)+'</div>':'')+'<div style="color:#c9d4e8"><b style="color:#e6cb7e">What to do</b>'+lst(adv)+'</div><p style="margin:12px 0 0"><a style="color:#e6cb7e" href="/guides/counterparty-due-diligence/">Due diligence guide</a> · <a style="color:#e6cb7e" href="/playbooks/too-good-to-be-true-offer/">Playbook</a></p><small>This is an educational screening aid, not proof of fraud or innocence.</small></div>'}
 $('or_list').addEventListener('change',calc);calc()}

// Incoterm chooser
if($('ic2_role')){
 on(['ic2_role','ic2_mode','ic2_ctrl','ic2_cust'],function(){
  var role=val('ic2_role'),mode=val('ic2_mode'),ctrl=val('ic2_ctrl'),cust=val('ic2_cust'),t,why=[],b,w=[];
  var bulk=mode==='bulk';
  if(role==='buyer'){
   if(ctrl==='yes'){t=bulk?'FOB (named port of loading)':'FCA (named place, e.g. seller\'s city or terminal)';why=['You choose the forwarder, so you control freight cost, routing and timing.','Seller clears export; risk passes to you at a clear, early point.'];b=bulk?'FAS for some bulk and heavy-lift cargoes.':'FOB only if the container is truly loaded on board by the seller at a port.';w=['Arrange cargo insurance yourself from the handover.','Make sure the seller has an export licence and will meet cut-off dates.']}
   else if(cust==='no'){t='DAP (named destination), or CIP with a good clearing agent';why=['The seller arranges and pays carriage to your door; you only clear import.','You avoid managing international freight.'];b='CIF/CIP if you prefer to separate freight from clearance.';w=['Check the seller\'s freight price and insurance cover are fair.','Appoint your own customs broker for import clearance.']}
   else{t=bulk?'CFR or CIF (named destination port)':'CPT or CIP (named destination)';why=['The seller books main carriage; you handle import clearance.','Convenient when you lack freight leverage.'];b='DAP for door delivery.';w=['Risk passes to you early at origin, so insurance matters.','Under CPT you must insure yourself.']}
  }else{
   if(ctrl==='yes'){t=bulk?'CIF or CFR (named port of destination)':'CIP or CPT (named place of destination)';why=['You can offer an all-in price and keep the freight margin.','Standard in many buyer tenders.'];b='DAP if you want to deliver to the buyer\'s premises.';w=['Insure properly (CIP requires broad ICC (A) cover).','Remember risk passes early; the buyer claims against the insurer, not you.']}
   else{t=bulk?'FOB (named loading port)':'FCA (named place)';why=['You hand over at origin and avoid freight and destination risks.','Simple for sellers without freight expertise.'];b='EXW only if the buyer has an agent who can clear export in your country (rarely best).';w=['Make sure the buyer\'s carrier is reliable and documents (B/L) match the LC.','State the place precisely.']}
  }
  if(mode==='air'&&/^(FOB|CFR|CIF)/.test(t)) t=t.replace('FOB','FCA').replace('CFR','CPT').replace('CIF','CIP');
  var ex='<p style="margin:12px 0 0"><a style="color:#e6cb7e" href="/guides/incoterms-2020/">Incoterms guide</a> · <a style="color:#e6cb7e" href="/tools/incoterms-explorer/">Explorer</a></p><small>Always write the rule, place and edition, e.g. “FCA Singapore, Incoterms 2020”. Avoid DDP and EXW unless you can handle clearance abroad.</small>';
  $('ic2_out').innerHTML=res(t,why,b,w,ex)})}
})();
