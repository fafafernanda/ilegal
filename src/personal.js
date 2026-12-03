/* ================= Quadros individuais (Minhas Tarefas / Minhas Obrigações) — reaproveitam o quadro Kanban existente ================= */
function ilIsPersonalBoard(b){return String(b||'').startsWith('pessoal:')}
function ilPbKey(){return String(S.ilBoard||'').replace(/^(pessoal|obl):/,'')}
function ilPbPerson(){const k=ilPbKey();return ilPeople().find(x=>x.key===k)||null}
/* tarefa da equipe que cita a pessoa: responsável, equipe ou @nick na descrição/comentários */
function ilMentions(t,p){const ns=[p.nick,p.name].filter(Boolean).map(ilKey);if(ilIsMine(t,p))return true;
  const txt=[t.desc||'',...((t.comments||[]).map(c=>c.text||c.body||''))].join(' ');const at=(txt.match(/@([\wÀ-ú.\-]+)/g)||[]).map(x=>ilKey(x.slice(1)));return at.some(a=>ns.includes(a))}
function ilTaskScope(){const all=S.allTasks||S.tasks||new Map();S.allTasks=all;const B=String(S.ilBoard||'');let f;
  if(B.startsWith('pessoal:'))f=t=>t.board===B;
  else if(B.startsWith('obl:')){const p=ilPbPerson();f=t=>!ilIsPersonalBoard(t.board)&&!!p&&ilMentions(t,p)}
  else f=t=>!ilIsPersonalBoard(t.board);
  S.tasks=new Map([...all].filter(([,t])=>f(t)))}
function ilNewBoardId(){const B=String(S.ilBoard||'');return B.startsWith('obl:')?'geral':(B||'geral')}
function ilCanPersonal(p){if(!p)return false;return p.key===ilMyKey()||ilMyRank()==='clevel'||!!S.isAdmin}
function ilPersonalBoard(mod){const p=ilAsPerson();const v=$('#view');
  if(!p||!ilCanPersonal(p)){S.ilBoard=null;v.innerHTML=`<div class="il-note">Somente o próprio funcionário e o C-Level podem ver este quadro.</div>`;return}
  S.ilBoard=(mod==='mtar'?'pessoal:':'obl:')+p.key;ilTaskScope();document.body.classList.add('il-pboard');document.body.classList.toggle('il-pobl',mod==='mobl');renderBoard();
  const m=IL_MOD[mod];const other=p.key!==ilMyKey();const nick=esc(p.nick||p.name);
  v.insertAdjacentHTML('afterbegin',`${typeof ilAsBanner==='function'?ilAsBanner(p):''}<div class="il-ph"><span class="aic" style="background:${m.c}">${m.ab}</span><div><h2 class="t">${esc(m.name)}${other?' · '+nick:''}</h2><p>${mod==='mtar'?`Quadro individual de ${nick}. Tarefas criadas aqui ficam só neste quadro e não entram nos quadros gerais nem nas métricas.`:`Tarefas gerais em que ${nick} é responsável, está na equipe ou foi marcado com @${nick}. Ficam no quadro de origem — tudo sincronizado.`}</p></div><span class="sp"></span>${mod==='mtar'&&S.canWrite?`<button class="btn primary" data-ilpbnew="1">+ Nova tarefa</button>`:''}</div>`)}
(function(){const orig=render;render=function(){const B=String(S.ilBoard||'');if(/^(pessoal|obl):/.test(B)&&!/^mod:(mtar|mobl)$/.test(S.view))S.ilBoard=null;
  if(!/^mod:(mtar|mobl)$/.test(S.view))document.body.classList.remove('il-pboard','il-pobl');try{ilTaskScope()}catch(_){}return orig.apply(this,arguments)}})();
document.addEventListener('click',e=>{const b=e.target.closest('[data-ilpbnew]');if(!b)return;e.preventDefault();e.stopPropagation();const nb=document.getElementById('newBtn')||[...document.querySelectorAll('button')].find(x=>/Nova tarefa/.test(x.textContent)&&!x.dataset.ilpbnew);if(nb)nb.click()},true);
