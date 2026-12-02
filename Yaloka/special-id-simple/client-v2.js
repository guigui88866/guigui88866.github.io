// Extend the supplied V11 client, preserving its layout and one-level grade selector.
let submitting=false,viewData=null,lastVisibleTab=null;
const effectLabels={Frame:'Avatar Frame',Ride:'Ride'};
function syncClient(){viewData=SpecialDemo.read();data.balance=viewData.ordinary.balance;products={};for(const [type,label] of Object.entries(effectLabels)){const items=viewData.ordinary.products.filter(p=>p.on&&DemoSeed.effects.resources.some(r=>r.id===p.effect&&r.enabled&&r.type===type)).sort((a,b)=>b.sort-a.sort||a.id-b.id);if(items.length)products[label]=items.map(p=>{const r=DemoSeed.effects.resources.find(r=>r.id===p.effect);return {id:String(p.id),catalogId:p.id,name:r.name,icon:r.art,unit:p.dailyPrice,durations:p.durations}})}if(tab!=='Unique ID'&&!products[tab])tab=Object.keys(products)[0]||'Unique ID';for(const label in selected)if(label!=='Unique ID'&&!products[label]?.some(p=>p.id===selected[label]))selected[label]=null;if(selected['Unique ID']&&SpecialDemo.eligible(selected['Unique ID'],{renew:true,origin:'search'}))selected['Unique ID']=null;refreshMatches(viewData);if(!config(minor))minor=viewData.resources[0]?.level||'SS3'}
function config(level){return SpecialDemo.config(level)}
own=function(){const r=SpecialDemo.own();return r?{number:r.id,level:r.level,expires:SpecialDemo.parse(r.expiry),source:r.source}:null};
left=function(){return own()?Math.max(0,Math.ceil((own().expires-SpecialDemo.now())/864e5)):0};
levelOf=function(n){return SpecialDemo.read().pool.find(r=>r.id===n)?.level||null};
price=function(l,d){return (config(l)?.price||0)*d};
purchasable=function(n){return !SpecialDemo.eligible(n,{renew:own()?.number===n,origin:'search'})};
bannerOf=function(n){return config(levelOf(n))?.image||''};
const baseRender=render,baseBind=bind,baseSheet=sheetHTML;
render=function(){const oldTabsScroll=document.querySelector('.tabs')?.scrollLeft||0;syncClient();baseRender();if(lastVisibleTab!==tab){document.querySelector('.tabs button.active')?.scrollIntoView({block:'nearest',inline:'nearest'});lastVisibleTab=tab}else if(document.querySelector('.tabs'))document.querySelector('.tabs').scrollLeft=oldTabsScroll;const status=$('.status');if(status){const label=document.createElement('span');label.className='simple-version';label.textContent='简化版';status.firstElementChild.append(label)}if(status){const b=document.createElement('button');b.textContent='调试';b.className='debug-button';b.onclick=()=>{modal={type:'debug'};render()};status.lastElementChild.replaceWith(b)}if(submitting){document.querySelectorAll('.phone button,.phone input').forEach(e=>e.disabled=true);const btn=$('[data-confirm]')||$('[data-do-replace]');if(btn)btn.textContent='Processing…'}};
function dialogBadge(number){return `<div class="id-medal-art"><img src="${bannerOf(number)}" alt="Special ID ${esc(number)}"><b>${esc(number)}</b></div>`}
function successValidity(){return Number.isFinite(modal?.days)?`<p class="success-validity" style="margin:16px 0;color:#777;font-size:13px;line-height:1.6"><strong style="color:#333;font-weight:600">${esc(modal.days)} Days</strong></p>`:''}
sheetHTML=function(){if(modal?.type==='replace')return `<div class="overlay dialogWrap"><div class="dialog sid-dialog"><h2>Replace Current Special ID?</h2><div class="sid-replace-art">${dialogBadge(own()?.number||'')}<span class="replace-arrow">→</span>${dialogBadge(modal.number)}</div><p class="replace-warning">Your current Special ID has ${left()} days remaining. These days will not be added to your new Special ID.</p><div class="actions"><button data-cancel-replace>Cancel</button><button class="primary" data-do-replace>Confirm</button></div></div></div>`;if(modal?.type==='success'&&modal.number)return `<div class="overlay dialogWrap"><div class="dialog sid-dialog"><h2>Purchase successful!</h2><div class="sid-success-art">${dialogBadge(modal.number)}</div>${successValidity()}<button class="primary sid-ok" data-done>OK</button></div></div>`;if(modal?.type==='debug')return `<div class="overlay dialogWrap"><div class="dialog"><h2>调试</h2><div class="debug-options"><button data-debug="none">模拟当前无靓号</button><button data-debug="active">模拟有生效靓号</button><button data-debug="expiring">模拟临近到期</button></div><button class="primary" data-debug-close>关闭</button></div></div>`;const html=baseSheet();return modal?.type==='success'?html.replace('<div class="actions">',successValidity()+'<div class="actions">'):html};
function debugState(mode){
 if(mode==='none')SpecialDemo.clearOwn();
 else {const v=SpecialDemo.read();const r=SpecialDemo.own(v)||v.pool.find(r=>r.use==='free'&&SpecialDemo.config(r.level,v));if(!r){showToast('No available Special ID.');return}r.use='used';r.uid=SpecialDemo.user;r.source='人工分配';r.bindTime=SpecialDemo.format(SpecialDemo.now());r.expiry=SpecialDemo.format(SpecialDemo.now()+(mode==='expiring'?3:15)*864e5);SpecialDemo.write(v)}
 modal=null;page='store';tab='Unique ID';selected['Unique ID']=null;searchResult=null;searchError='';render();
}
openBuyItem=function(p){if(!p)return;selected[tab]=p.id;modal={type:'buy',p:structuredClone(p),days:Math.min(...p.durations),request:demoUUID()};render()};
openBuyID=function(n){const ownId=own(),origin=ownId?.number===n?'renew':'search',error=SpecialDemo.eligible(n,{renew:origin==='renew',origin});if(error){showToast(error);return}const level=levelOf(n),cfg=config(level);selected['Unique ID']=n;modal={type:'buy',number:n,level,days:Math.min(...cfg.durations),dailyPrice:cfg.price,origin,request:demoUUID()};render()};
confirmBuy=function(){if(submitting||modal?.type!=='buy')return;const snap={...modal};if(snap.number){const current=own();if(current&&current.number!==snap.number){modal={...snap,type:'replace'};render();return}}finishBuy(snap)};
finishBuy=async function(snap){if(submitting)return;submitting=true;render();await new Promise(resolve=>setTimeout(resolve,350));try{if(snap.number){const result=SpecialDemo.purchase(snap);modal={type:'success',number:snap.number,level:result.level||snap.level,days:snap.days}}else{SpecialDemo.buyEffect(snap);modal={type:'success',name:snap.p.name,icon:snap.p.icon,days:snap.days}}}catch(e){if(e.message==='Not enough coins. Top up first.')modal={type:'topup',previous:{...snap,type:'buy'}};else modal=null;submitting=false;render();showToast(e.message);return}submitting=false;render()};
const searchGrades=['SS3','SS2','SS1','S3','S2','S1','A','B','C'];
function seedSearchExamples(){
 const v=SpecialDemo.read();if(v.searchExamplesV1)return;
 for(const [id,level] of [['123456','SS3'],['123321','SS2'],['123333','SS1'],['111234','S1'],['671239','C'],['812359','C']]){
 if(!v.pool.some(r=>r.id===id))v.pool.push({id,level,use:'free',sale:'available',mall:'unlisted',uid:'—',source:'',bindTime:'—',expiry:'—',created:SpecialDemo.format(SpecialDemo.now()),updated:'—'});
 }
 v.searchExamplesV1=true;SpecialDemo.write(v);
}
seedSearchExamples();
let matches=[],activeGrade=null;
function findMatches(q,v){
 if(!/^\d{3,6}$/.test(q))return [];
 return searchGrades.flatMap(level=>{
  const cfg=v.resources.find(c=>c.level===level);if(!cfg)return [];
  const items=v.pool.filter(r=>r.level===level&&r.use==='free'&&r.sale==='available'&&/^\d{6}$/.test(r.id)&&r.id.includes(q)).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,50).map(r=>({number:r.id,level,image:cfg.image,dailyPrice:cfg.price,durations:cfg.durations}));
  return items.length?[{level,items}]:[];
 });
}
function refreshMatches(v){matches=searchResult?findMatches(searchResult,v):[];
 if(!matches.some(g=>g.level===activeGrade))activeGrade=matches[0]?.level||null;
 if(searchResult)searchError=matches.length?'':'No Special ID found.';
 if(!matches.some(g=>g.items.some(r=>r.number===selected['Unique ID'])))selected['Unique ID']=null;
}
runSearch=function(){activeGrade=null;term=($('#idInput')?.value||'').replace(/\D/g,'').slice(0,6);selected['Unique ID']=null;searchResult=null;searchError=!term?'Please enter a Special ID.':term.length<3?'Please enter 3–6 digits.':'';
 if(!searchError){searchResult=term;refreshMatches(SpecialDemo.read());if(matches.some(g=>g.items.some(r=>r.number===term)))selected['Unique ID']=term}render()};
searchHTML=function(){return `${ownHTML()}<div class="custom-form"><div class="custom-input-wrap"><input id="idInput" class="${searchError?'invalid':''}" inputmode="numeric" maxlength="6" value="${esc(term)}" placeholder="Enter 3–6 digits."><div class="search-error" ${searchError?'':'hidden'}>${esc(searchError)}</div></div><button class="primary" data-search>Search</button></div><div id="matchedNumbers">${matches.length?`<div aria-label="Special ID levels" role="group" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:10px 0">${matches.map(g=>`<button type="button" data-search-grade="${g.level}" aria-pressed="${activeGrade===g.level}" style="height:36px;border-radius:11px;border:1px solid ${activeGrade===g.level?'#cb99ff':'#eaddf1'};background:${activeGrade===g.level?'#f1e4ff':'#faf8fb'};color:#594a66;font-size:12px;font-weight:${activeGrade===g.level?700:500}">${g.level}</button>`).join('')}</div>`:''}${matches.filter(g=>g.level===activeGrade).map(g=>`<div class="items">${g.items.map(r=>`<div class="item id-card ${selected['Unique ID']===r.number?'selected':''}" data-id="${r.number}"><div class="id-medal-art"><img src="${esc(r.image)}" alt="${g.level} Special ID badge"><b>${r.number}</b></div><div class="id-level-name">${g.level} ${r.number}</div><div class="price"><span class="coin">◆</span>${fmt(r.dailyPrice)} <small>/ day</small></div></div>`).join('')}</div>`).join('')}</div>${gradeDescriptionHTML()}`};
function chooseMatch(id){if(selected['Unique ID']===id){openBuyID(id);return}selected['Unique ID']=id;document.querySelectorAll('#matchedNumbers [data-id]').forEach(b=>b.classList.toggle('selected',b.dataset.id===id));$('[data-purchase]').disabled=false}

bind=function(){baseBind();document.querySelectorAll("[data-search-grade]").forEach(b=>b.onclick=()=>{if(activeGrade===b.dataset.searchGrade)return;activeGrade=b.dataset.searchGrade;selected["Unique ID"]=null;render()});document.querySelectorAll('[data-debug]').forEach(b=>b.onclick=()=>debugState(b.dataset.debug));$('[data-debug-close]')?.addEventListener('click',()=>{modal=null;render()});const topup=$('[data-topup]');if(topup){const replacement=topup.cloneNode(true);topup.replaceWith(replacement);replacement.onclick=()=>{SpecialDemo.topup();modal=modal.previous||null;render();showToast('Demo recharge successful.')}}const input=$('#idInput');document.querySelectorAll('#matchedNumbers [data-id]').forEach(b=>b.onclick=()=>chooseMatch(b.dataset.id));input?.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'').slice(0,6);term=input.value;searchResult=null;searchError='';matches=[];selected['Unique ID']=null;$('#matchedNumbers').replaceChildren();$('[data-purchase]').disabled=true});};
window.addEventListener('storage',()=>{if(!submitting)render()});
setInterval(()=>{if(!submitting&&!modal){SpecialDemo.read();render()}},30000);
$('#phone').addEventListener('click',e=>{if(submitting){e.preventDefault();e.stopImmediatePropagation()}},true);
$('#phone').addEventListener('click',e=>{
 const renew=e.target.closest('[data-renew]');
 if(!renew)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 renewalCurrent();modal={type:'renewal'};render();
},true);
tab='Unique ID';render();

// Special ID free-renewal UI iteration. Keeps the latest grouped fuzzy-search client intact.
let renewalDemoState={number:null,phase:'progress',paid:0,deadline:Date.now()+30*864e5};
function renewalCurrent(){
 const id=own(); if(!id)return null;
 const cfg=config(id.level); const target=Math.max(1,Math.round((cfg?.price||0)*30*0.5));
 if(renewalDemoState.number!==id.number){
  renewalDemoState={number:id.number,phase:'progress',paid:0,deadline:Date.now()+30*864e5};
 }
 return {id,target,paid:Math.min(renewalDemoState.paid,target),phase:renewalDemoState.phase,deadline:renewalDemoState.deadline};
}
(function(){
 const style=document.createElement('style');
 style.textContent=`
 .renewal-sheet{padding:12px 20px 28px}
 .renewal-title{text-align:center;font-size:18px;font-weight:700;margin:2px 0 16px;color:#30273d}
 .renewal-card{border:1px solid #eee5f5;border-radius:15px;background:linear-gradient(145deg,#fff,#fbf8ff);padding:15px 14px;display:flex;flex-direction:column;gap:11px}
 .renewal-line{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .renewal-label{font-size:13px;font-weight:700;color:#51435e}
 .renewal-muted{font-size:11px;color:#91869a}
 .renewal-countdown{display:inline-flex;align-items:center;padding:5px 9px;border-radius:20px;background:#fff3df;color:#a66b17;font-size:10px;font-weight:750;white-space:nowrap}
 .renewal-remaining-callout{padding:10px 11px;border-radius:10px;background:#fff8eb;border-left:3px solid #e2ad50;color:#795b2d;font-size:12px;line-height:1.55}
 .renewal-remaining-callout strong{color:#a66b17;font-weight:800}

 .renewal-validity{font-size:25px;font-weight:750;color:#30273d;letter-spacing:.2px}
 .renewal-progress-value{font-size:19px;font-weight:750;color:#30273d;font-variant-numeric:tabular-nums}
 .renewal-coin-icon{display:inline-flex;align-items:center;justify-content:center;font-size:15px;line-height:1;vertical-align:-1px;margin-right:4px}
 .renewal-track{height:9px;background:#eee9f2;border-radius:20px;overflow:hidden}
 .renewal-track>span{height:100%;display:block;background:linear-gradient(90deg,#f4c46b,#d99a35);border-radius:20px}
 .renewal-copy{font-size:12px;line-height:1.6;color:#756a7d}
 .renewal-complete{display:inline-flex;align-items:center;gap:5px;color:#26865a;font-size:12px;font-weight:700}
 .renewal-next{border-top:1px solid #eee7f2;padding-top:10px;margin-top:1px}
 .renewal-topup{width:100%;border:0;border-radius:22px;padding:12px;background:linear-gradient(105deg,#ba85f3,#9c64df);color:white;font-weight:700}.renewal-debug-complete{width:100%;margin-top:10px;padding:9px 12px;border:1px dashed #b9a6c8;border-radius:10px;background:#fff;color:#8a7898;font-size:11px;font-weight:600}
 .renewal-purchase-info{border:1px solid #eee5f2;background:#fbf8fd;border-radius:12px;padding:12px 13px;margin:0 0 15px;color:#675471;font-size:11px;line-height:1.6}
 .renewal-purchase-info strong{display:block;font-size:13px;color:#513963;margin-bottom:7px}
 .renewal-purchase-info ol{padding-left:17px;margin:0;display:grid;gap:5px}
 .renewal-purchase-info .renewal-excess{border-top:1px solid #eee5f2;padding-top:7px;margin-top:8px;color:#8d7d98;font-size:10px}
 `;
 document.head.appendChild(style);
})();
const renewalBaseSheet=sheetHTML;
sheetHTML=function(){
 if(modal?.type==='renewal'){
  const state=renewalCurrent(); if(!state)return '';
  const completed=state.phase==='completed';
  const waiting=state.phase==='waiting';
  const pct=completed?100:Math.min(100,Math.floor(state.paid/state.target*100));
  const progress=completed?state.target:state.paid;
  const remaining=Math.max(0,state.target-state.paid);
  const ms=Math.max(0,state.deadline-Date.now());
  const days=Math.floor(ms/864e5),hours=Math.floor(ms%864e5/36e5),minutes=Math.floor(ms%36e5/6e4),seconds=Math.floor(ms%6e4/1e3);
  const countdown=`Ends in <strong>${days}d ${hours}h ${minutes}m ${seconds}s</strong>`;
  return `<div class="overlay" data-overlay><div class="sheet renewal-sheet"><div class="handle"></div><div class="renewal-title">Free Renewal</div>
   ${waiting?'<div class="renewal-state-note"><span class="renewal-status-pill">Not Started</span><p>Your free renewal task is not available yet.</p><small>The task will start when your Special ID has 30 days of validity remaining.</small></div>':completed?'<div class="renewal-completed-heading">✓ Renewal Completed</div>':`<div class="renewal-countdown-line">${countdown}</div>`}
   ${!waiting?`<div class="renewal-card ${completed?'is-completed':''}">
    <div class="renewal-progress-value"><span class="renewal-coin-icon" aria-hidden="true">🪙</span>${fmt(progress)} / ${fmt(state.target)}</div>
    <div class="renewal-track"><span style="width:${pct}%"></span></div>
    ${completed?`<div class="renewal-complete-banner">Your Special ID has been extended by <strong>30 days</strong> for free!</div><div class="renewal-copy renewal-next">The next free renewal starts when your Special ID has 30 days left.</div>`:`<div class="renewal-remaining-callout">Recharge <strong><span class="renewal-coin-icon" aria-hidden="true">🪙</span>${fmt(remaining)}</strong> more to get <strong>30</strong> extra days for free!</div><button class="renewal-topup" data-renewal-topup>Recharge</button>`}
   </div>`:''}
  </div></div>`;
 }
 let html=renewalBaseSheet();
 if(modal?.type==='buy'&&modal.number){
  const level=modal.level,target=Math.max(1,Math.round((config(level)?.price||0)*30*0.5));
  const note=`<div class="renewal-purchase-info"><strong>Special ID Validity &amp; Free Renewal</strong><ol><li>Top up <span class="renewal-coin-icon" aria-hidden="true">🪙</span>${fmt(target)} during the renewal period to automatically extend your Special ID for another 30 days for free.</li><li>If the renewal requirement is not met before expiration, your Special ID will expire and be released.</li></ol></div>`;
  html=html.replace('</div><div class="sheet-foot">','</div>'+note+'<div class="sheet-foot">');
 }
 return html;
};
const renewalBaseBind=bind;
bind=function(){
 renewalBaseBind();
 $('[data-debug-renewal-complete]')?.addEventListener('click',()=>{const state=renewalCurrent();if(state){renewalDemoState.phase='completed';renewalDemoState.paid=state.target;}render()});
 // Renew is intercepted at the phone container in capture phase below to override legacy delegated purchase handlers.
 $('[data-renewal-topup]')?.addEventListener('click',()=>{modal={type:'topup',previous:{type:'renewal'}};render()});
 const topup=$('[data-topup]');
 if(topup&&modal?.type==='topup'&&modal.previous?.type==='renewal'){
  const clone=topup.cloneNode(true);topup.replaceWith(clone);
  clone.addEventListener('click',()=>{SpecialDemo.topup();const state=renewalCurrent();if(state){renewalDemoState.paid+=1000000;if(renewalDemoState.paid>=state.target){renewalDemoState.phase='completed';}}modal={type:'renewal'};render();showToast('Demo recharge successful.')});
 }
};
const renewalOriginalFinish=finishBuy;
finishBuy=async function(snap){
 const before=own()?.number;const result=await renewalOriginalFinish(snap);const after=own()?.number;
 if(snap?.number&&after&&after!==before)renewalDemoState={number:after,phase:'progress',paid:0,deadline:Date.now()+30*864e5};
 return result;
};

// Renewal completion debug control is exposed in the existing Debug dialog.
const renewalSheetWithDebug=sheetHTML;
sheetHTML=function(){
 let html=renewalSheetWithDebug();
 if(modal?.type==='debug'){
  html=html.replace('<button data-debug="expiring">模拟临近到期</button>','<button data-debug="expiring">模拟临近到期</button><button data-debug="renewal-waiting">模拟续期等待开启</button><button data-debug="renewal-complete">模拟续期已完成</button>');
 }
 if(modal?.type==='renewal'){
  html=html.replace('<button class="renewal-debug-complete" data-debug-renewal-complete>Simulate Renewal Completed</button>','');
  if(renewalCurrent()?.phase==='completed'){
   html=html.replace('class="renewal-card"','class="renewal-card is-completed"');
   html=html.replace('class="renewal-muted">Completed','class="renewal-status-pill">✓ COMPLETED');
   html=html.replace('class="renewal-complete"','class="renewal-complete-banner"');
  }
 }
 return html;
};
const renewalDebugStateBase=debugState;
debugState=function(mode){
 if(mode==='renewal-waiting'){\n  const state=renewalCurrent();if(!state){showToast('请先模拟一个已生效的靓号。');return}\n  renewalDemoState.phase='waiting';modal={type:'renewal'};render();return;\n }\n if(mode==='renewal-complete'){
  const state=renewalCurrent();
  if(!state){showToast('请先模拟一个已生效的靓号。');return}
  renewalDemoState.phase='completed';
  renewalDemoState.paid=state.target;
  modal={type:'renewal'};
  render();
  return;
 }
 renewalDebugStateBase(mode);
};
(function(){const style=document.createElement('style');style.textContent='.renewal-card.is-completed{border:1px solid #eee5f5;background:linear-gradient(145deg,#fff,#fbf8ff);box-shadow:none}.renewal-status-pill{display:inline-flex;align-items:center;border-radius:20px;padding:5px 9px;background:#e1f5e9;color:#247a4b;font-size:10px;font-weight:750;letter-spacing:.2px}.renewal-complete-banner{display:flex;align-items:flex-start;gap:8px;padding:10px;border-radius:10px;background:#e8f7ee;color:#26794b;font-size:12px;line-height:1.5;font-weight:650}';document.head.appendChild(style)})();

(function(){const style=document.createElement('style');style.textContent=`
.renewal-title{margin-bottom:8px}
.renewal-countdown-line{text-align:center;color:#89838f;font-size:12px;margin:0 0 14px}
.renewal-countdown-line strong{color:#d69a32;font-weight:800;font-variant-numeric:tabular-nums}
.renewal-card{gap:13px}
.renewal-progress-value{font-size:19px;font-weight:750;color:#30273d;font-variant-numeric:tabular-nums}
.renewal-remaining-callout{border-left:0;text-align:left;background:#fcf5e6;color:#88601f;border-radius:10px;padding:12px}
.renewal-remaining-callout strong{color:#d69a32;font-weight:800}
.renewal-topup{background:linear-gradient(105deg,#ba85f3,#9c64df)}
.renewal-completed-heading{text-align:center;color:#299a68;font-size:13px;font-weight:700;margin:0 0 14px}
.renewal-complete-banner{display:block;background:#eff8f2;color:#52745e;padding:12px;border-radius:10px;font-size:12px;line-height:1.55}
.renewal-complete-banner strong{color:#299a68}
.renewal-next{border-top:1px solid #eee7f2;padding-top:10px}
.renewal-state-note{background:#faf8fc;border-radius:14px;padding:18px 15px;margin-top:6px;text-align:center}
.renewal-state-note p{font-size:14px;font-weight:650;color:#30273d;margin:14px 0 7px}
.renewal-state-note small{display:block;color:#82798d;font-size:12px;line-height:1.6}
`;document.head.appendChild(style)})();
setInterval(()=>{if(modal?.type==='renewal'&&renewalCurrent()?.phase==='progress'){const line=$('.renewal-countdown-line');const state=renewalCurrent();if(line&&state){const ms=Math.max(0,state.deadline-Date.now());line.innerHTML='Ends in <strong>'+Math.floor(ms/864e5)+'d '+Math.floor(ms%864e5/36e5)+'h '+Math.floor(ms%36e5/6e4)+'m '+Math.floor(ms%6e4/1e3)+'s</strong>';}}},1000);
