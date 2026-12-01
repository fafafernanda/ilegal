/* ================= nomes editáveis das colunas do quadro ================= */
var IL_ST_DEF=STATUS.map(s=>({id:s.id,name:s.name,short:s.short,d:s.d}));
function ilApplySt(){const m=(S.cfg&&S.cfg.stNames)||{};STATUS.forEach(s=>{const d=IL_ST_DEF.find(x=>x.id===s.id);const o=m[s.id]||{};s.name=o.name||d.name;s.d=o.d!=null&&o.d!==''?o.d:d.d;s.short=o.name?(o.name.length>12?o.name.slice(0,12)+'…':o.name):d.short})}
function ilCanEdSt(){return !!(S.isAdmin&&S.canWrite!==false)}
(function(){const orig=render;render=function(){try{ilApplySt()}catch(_){}return orig.apply(this,arguments)}})();
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-coled],[data-colsave],[data-colcancel],[data-colreset]');if(!b)return;e.preventDefault();e.stopPropagation();
  const id=b.dataset.coled||b.dataset.colsave||b.dataset.colcancel||b.dataset.colreset;const h=b.closest('.col-h');
  if(b.dataset.coled){if(!ilCanEdSt())return;const s=ST[id];h.dataset.old=h.innerHTML;
    h.innerHTML=`<div class="col-edf"><input data-colname value="${esc(s.name)}" maxlength="40" placeholder="Nome da coluna"><input data-coldesc value="${esc(s.d)}" maxlength="80" placeholder="Descrição"><div class="col-eda"><button class="btn sm" data-colreset="${id}" title="Voltar ao nome original">Padrão</button><span style="flex:1"></span><button class="btn ghost sm" data-colcancel="${id}">Cancelar</button><button class="btn primary sm" data-colsave="${id}">Salvar</button></div></div>`;
    const i=h.querySelector('[data-colname]');i.focus();i.select();return}
  if(b.dataset.colcancel){render();return}
  if(b.dataset.colreset||b.dataset.colsave){const m={...((S.cfg&&S.cfg.stNames)||{})};
    if(b.dataset.colreset)delete m[id];else{const n=h.querySelector('[data-colname]').value.trim();const d=h.querySelector('[data-coldesc]').value.trim();if(!n){toast('Informe o nome');return}m[id]={name:n,d}}
    S.cfg={...S.cfg,stNames:m};render();
    if(S.db)Promise.resolve(S.db.doc('config/settings').set(S.cfg)).then(()=>toast('Nome da coluna salvo')).catch(er=>toast('Não foi possível salvar: '+(er.message||er)))}
},true);
document.addEventListener('keydown',e=>{const t=e.target;if(!t.matches||!t.matches('[data-colname],[data-coldesc]'))return;const h=t.closest('.col-h');
  if(e.key==='Enter'){e.preventDefault();h.querySelector('[data-colsave]').click()}else if(e.key==='Escape'){e.preventDefault();render()}},true);
