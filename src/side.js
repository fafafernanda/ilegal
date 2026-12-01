/* ================= MENU LATERAL: categorias recolhíveis + modo compacto ================= */
var IL_SIDE=(()=>{try{return JSON.parse(localStorage.getItem('il-side')||'{}')}catch(_){return{}}})();IL_SIDE.closed=IL_SIDE.closed||{};
function ilSideSave(){try{localStorage.setItem('il-side',JSON.stringify(IL_SIDE))}catch(_){}}
function ilSideKey(t){return ilKey(t)}
var IL_ARROW='<svg class="il-arr" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
function ilSideApplyMini(){document.body.classList.toggle('il-sidemini',!!IL_SIDE.mini);const b=document.getElementById('ilSideTog');if(b){b.title=IL_SIDE.mini?'Expandir menu lateral':'Recolher menu lateral';b.setAttribute('aria-pressed',IL_SIDE.mini?'true':'false')}}
function ilSideEnhance(){
  const el=document.getElementById('sideAreas');if(!el)return;
  const aside=el.closest('.side');
  if(aside&&!document.getElementById('ilSideTog')){const h=aside.querySelector(':scope>h4');const row=document.createElement('div');row.className='il-sidetop';
    row.innerHTML=`<button type="button" id="ilSideTog" class="il-sidetog" aria-label="Recolher menu lateral"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>`;
    if(h){h.parentNode.insertBefore(row,h);row.insertBefore(h,row.firstChild)}else aside.insertBefore(row,aside.firstChild)}
  ilSideApplyMini();
  /* agrupa: cada h4.il-h + itens seguintes */
  const kids=[...el.children];const frag=document.createDocumentFragment();let body=null;const cur=S.view;
  for(const k of kids){
    if(k.tagName==='H4'&&k.classList.contains('il-h')){const title=k.textContent.trim();const key=ilSideKey(title);
      const g=document.createElement('div');g.className='il-grp';g.dataset.g=key;
      g.innerHTML=`<button type="button" class="il-h il-gh" data-ilgrp="${key}" aria-expanded="true"><span>${esc(title)}</span>${IL_ARROW}</button><div class="il-gi"><div class="il-gin"></div></div>`;
      frag.appendChild(g);body=g.querySelector('.il-gin');continue}
    if(k.classList&&k.classList.contains('side-item')&&!k.title){const t=[...k.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(t)k.title=t}
    (body||frag).appendChild(k)}
  el.innerHTML='';el.appendChild(frag);
  /* abre sozinho a categoria da página atual quando a página muda */
  const act=el.querySelector('.il-grp .side-item[aria-pressed="true"]');const ag=act&&act.closest('.il-grp');
  const sig=cur+'|'+(S.area||'');if(ag&&IL_SIDE.last!==sig){if(IL_SIDE.closed[ag.dataset.g]){delete IL_SIDE.closed[ag.dataset.g]}}IL_SIDE.last=sig;ilSideSave();
  el.querySelectorAll('.il-grp').forEach(g=>{const c=!!IL_SIDE.closed[g.dataset.g];g.classList.toggle('closed',c);g.querySelector('.il-gh').setAttribute('aria-expanded',c?'false':'true');
    if(c&&g.querySelector('.side-item[aria-pressed="true"]'))g.classList.add('has-act')});
}
(function(){const orig=ilSide;ilSide=function(){orig.apply(this,arguments);try{ilSideEnhance()}catch(e){console.error(e)}}})();
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-ilgrp]');
  if(g){e.preventDefault();e.stopPropagation();const k=g.dataset.ilgrp;const box=g.closest('.il-grp');const c=!box.classList.contains('closed');
    box.classList.toggle('closed',c);g.setAttribute('aria-expanded',c?'false':'true');if(c)IL_SIDE.closed[k]=true;else delete IL_SIDE.closed[k];ilSideSave();return}
  const t=e.target.closest('#ilSideTog');
  if(t){e.preventDefault();e.stopPropagation();IL_SIDE.mini=!IL_SIDE.mini;ilSideSave();ilSideApplyMini();return}
},true);
