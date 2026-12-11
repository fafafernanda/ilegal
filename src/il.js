/* ================= ILEGAL: módulos de gestão ================= */
var IL={wa:new Map(),waQ:'',waSt:'',waSeg:'',waSit:'',obligs:new Map(),oblocc:new Map(),boards:new Map(),roles:new Map(),staff:new Map(),notifs:new Map(),vq:'',vAll:false,orgs:new Map(),occ:new Map(),qgs:new Map(),imports:new Map(),audit:new Map(),metrics:new Map(),periods:new Map(),goals:new Map(),loaded:{},mPer:'',mView:'dias',mSeg:'',mQ:'',db:null,attached:false,
  q:'',fSeg:'',fStatus:'',fClass:'',hq:'',hOrg:'',qq:'',qSeg:'',modal:null,imp:null,busy:false};
var IL_MODS=[
 {id:'org',name:'Organizações',ab:'ORG',c:'#5b8def',d:'Facções, vagas, Zero e lideranças'},
 {id:'qg',name:'QGs e CDS',ab:'CDS',c:'#22c55e',d:'QGs, fotos e coordenadas'},
 {id:'itens',name:'Itens e Craft',ab:'ITM',c:'#f2b01e',d:'Catálogo, receitas, materiais e armas'},
 {id:'eco',name:'Economia e Valores',ab:'ECO',c:'#ec4899',d:'Preços, custos e margens'},
 {id:'acoes',name:'Ações Blipadas',ab:'ACT',c:'#f0525b',d:'Roubos e ações: policiais, rádio, cooldown, pagamento e item'},
 {id:'vip',name:'VIPs e Benefícios',ab:'VIP',c:'#fb7a2c',d:'VIP ativo, rádio personalizada, baú, craft, feirão e vencimentos'},
 {id:'wa',name:'Contatos WhatsApp',ab:'WPP',c:'#25d366',d:'Contatos das facções: nome, cargo, número e status'},
 {id:'hist',name:'Histórico (Entradas/Saídas)',ab:'HIS',c:'#8e96bd',d:'Ocupações e trocas de liderança'},
 {id:'metas',name:'Metas e Monitoramento',ab:'MET',c:'#eab308',d:'Jogadores online por facção, dia e horário, mês a mês'},
 {id:'fin',name:'Financeiro e Ranking',ab:'FIN',c:'#14b8a6',d:'Dinheiro no painel e banco, ranking',soon:'DINHEIRO PAINEL, Ranking'},
 {id:'rel',name:'Relatórios',ab:'REL',c:'#a78bfa',d:'Resumos por organização, segmento e período',soon:'todas as anteriores'}];
var IL_MODX=[{id:'minha',name:'Minha Área',ab:'EU',c:'#3cc8ef',d:'Seu perfil, responsabilidades, tarefas e avisos'},{id:'func',name:'Funcionários',ab:'FUN',c:'#22c55e',d:'Equipe do ilegal: cargos, status, perfis e carreira'},{id:'hier',name:'Hierarquia',ab:'HIE',c:'#4f8cff',d:'Organograma do CLEVEL ao HI'},{id:'mobl',name:'Minhas Obrigações',ab:'OBR',c:'#f2b01e',d:'Obrigações do seu cargo e individuais, com comprovação'},{id:'mtar',name:'Minhas Tarefas',ab:'TAR',c:'#4f8cff',d:'Tudo o que está atribuído a você, com prazos'},{id:'cargos',name:'Cargos e Funções',ab:'CRG',c:'#14b8a6',d:'Funções, responsabilidades e obrigações de cada cargo'},{id:'oblig',name:'Controle de Obrigações',ab:'CTL',c:'#fb7a2c',d:'Cumprimento das obrigações da equipe'},{id:'desemp',name:'Desempenho',ab:'DES',c:'#ec4899',d:'Entregas e obrigações por funcionário e período'},{id:'quadros',name:'Quadros de Tarefas',ab:'QDR',c:'#3cc8ef',d:'Vários quadros estilo Trello para as demandas da equipe'},{id:'calendario',name:'Calendário de Entregas',ab:'CAL',c:'#22c55e',d:'Prazos de tarefas e obrigações no mês'},{id:'perm',name:'Cargos e Permissões',ab:'PER',c:'#f0525b',d:'Defina o que cada cargo pode ver e fazer'},{id:'logs',name:'Logs e Auditoria',ab:'LOG',c:'#8e96bd',d:'Registro de todas as alterações importantes'}];
var IL_MOD=Object.fromEntries([...IL_MODS,...IL_MODX].map(m=>[m.id,m]));
var IL_ST=[{id:'ativa',name:'Ativa',c:'#22c55e'},{id:'disponivel',name:'Disponível',c:'#3cc8ef'},{id:'reservada',name:'Reservada',c:'#a78bfa'},{id:'transicao',name:'Em transição',c:'#f2b01e'},{id:'suspensa',name:'Suspensa',c:'#f0525b'}];
var IL_STM=Object.fromEntries(IL_ST.map(s=>[s.id,s]));
var IL_SEGN={armas:'Armas',municao:'Munição',lavagem:'Lavagem',drogas:'Drogas',contrabando:'Contrabando',gueto:'Gueto',desmanche:'Desmanche',mercadooculto:'Mercado Oculto',medicoilegal:'Médico Ilegal'};
var IL_PT=['Local','Craft','Farm','Armazém','Baú','Baú extra','Pneus (Microondas)','Início drogas/desmanche/lavagem','Lavagem +18','Academia','Barbearia','Tattoo','Telão (Hall)','Loja de roupas','Preset','Shopping','Garagem pessoal','Garagem veículos fac','Outro'];

function ilKey(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function ilSegOf(code){const k=ilKey(String(code||'').replace(/\d+$/,''));return IL_SEGN[k]||String(code||'').replace(/\d+$/,'')}
function ilCan(mod){return !!(S.canWrite&&ilCanP(mod,'edit'))}
function ilSee(mod){if(mod==='acoes')return ilCanP('eco','view');if(String(mod).startsWith('wp'))return ilCanP('w_plan','view');if(['minha','mobl','mtar'].includes(mod))return true;if(mod==='cargos'||mod==='oblig')return ilPermEditor()||ilCanP(mod,'view');if(mod==='perm')return ilPermEditor();return ilCanP(mod,'view')}
function ilFmtD(iso){return iso?fmtDate(String(iso).slice(0,10)):'—'}
function ilOrgName(id){const o=IL.orgs.get(id);return o?(o.code+(o.fac?' — '+o.fac:'')):id}
function ilSt(id){const s=IL_STM[id]||{name:id||'—',c:'#8e96bd'};return `<span class="il-st" style="--c:${s.c}">${esc(s.name)}</span>`}
function ilNewId(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function ilClean(v){return JSON.parse(JSON.stringify(v,(k,x)=>x===undefined?null:x))}

/* ---------- banco ---------- */
function ilMemDb(){const data={},ls=[];
  const snap=col=>({docs:Object.entries(data[col]||{}).map(([id,v])=>({id,data:()=>v}))});
  const fire=col=>ls.filter(l=>l.col===col).forEach(l=>l.fn(snap(col)));
  return{mem:true,collection:col=>({onSnapshot:fn=>{ls.push({col,fn});setTimeout(()=>fn(snap(col)),0);return()=>{}}}),
    doc:path=>{const [col,id]=path.split('/');return{get:async()=>{const v=(data[col]||{})[id];return{exists:v!==undefined,data:()=>v}},set:async v=>{(data[col]=data[col]||{})[id]=JSON.parse(JSON.stringify(v));fire(col)},delete:async()=>{if(data[col])delete data[col][id];fire(col)}}}}}
function ilAttach(db){
  if(IL.attached&&db===IL.db)return;IL.attached=true;IL.db=db||ilMemDb();
  const sub=(col,key)=>{try{IL.db.collection(col).onSnapshot(s=>{const m=new Map();for(const d of s.docs){const v=d.data();if(v)m.set(d.id,{...JSON.parse(JSON.stringify(v)),id:d.id})}IL[key]=m;IL.loaded[col]=true;IL.live=true;ilRerender();ilAutoSeed()},()=>{IL.loaded[col]='err'})}catch(e){}};
  sub('orgs','orgs');sub('wacontacts','wa');sub('occ','occ');sub('qgs','qgs');sub('imports','imports');sub('audit','audit');sub('metrics','metrics');sub('metperiods','periods');sub('metgoals','goals');sub('roles','roles');sub('obligs','obligs');sub('oblocc','oblocc');sub('boards','boards');sub('staff','staff');sub('notifs','notifs');sub('wipes','wipes');sub('wpmet','wpmet');sub('wpqgs','wpqgs');sub('wporgs','wporgs');sub('wps4','wps4');sub('iltab','iltab');
}
var ilRT=null;
function ilRerender(){clearTimeout(ilRT);ilRT=setTimeout(()=>{try{if(S.session&&ilMyStaff()?.status==='desligado'){endSession('Seu acesso ao painel foi encerrado.');render();return}}catch(_){}const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#ilModal')&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)){ilSideOnly();return}render();if(IL.modal)ilModalRender()},40)}
async function ilPut(col,id,data){const clean=ilClean(data);delete clean.id;await IL.db.doc(col+'/'+id).set(clean);
  const m=IL[{wacontacts:'wa',orgs:'orgs',occ:'occ',qgs:'qgs',imports:'imports',audit:'audit',metrics:'metrics',metperiods:'periods',metgoals:'goals',roles:'roles',staff:'staff',notifs:'notifs',obligs:'obligs',oblocc:'oblocc',boards:'boards',wipes:'wipes',wpmet:'wpmet',wpqgs:'wpqgs',wporgs:'wporgs',wps4:'wps4',iltab:'iltab'}[col]];if(m&&IL.db.mem!==true){m.set(id,{...clean,id})}}
async function ilDel(col,id){await IL.db.doc(col+'/'+id).delete();const m=IL[{metperiods:'periods',metgoals:'goals'}[col]||col];if(m&&m.delete)m.delete(id)}
function ilDiff(a,b,keys){const ch={};for(const k of keys){const x=JSON.stringify(a?a[k]??null:null),y=JSON.stringify(b?b[k]??null:null);if(x!==y)ch[k]=[a?a[k]??null:null,b?b[k]??null:null]}return ch}
async function ilAudit(col,docId,action,changes,note){try{const id=ilNewId('a');await ilPut('audit',id,{at:Date.now(),by:actor(),col,docId,action,changes:changes||{},note:note||''})}catch(e){}}

/* ---------- menu lateral ---------- */
function ilCount(mod){if(mod==='org')return IL.orgs.size;if(mod==='qg')return IL.qgs.size;if(mod==='hist')return IL.occ.size;if(mod==='wa')return IL.wa.size;if(mod==='metas')return IL.periods.size;if(mod==='vip')return [...IL.orgs.values()].filter(o=>ilHasVip(o.vip)).length;return areaStats(mod).n}
function ilSide(){
  const el=$('#sideAreas');if(!el)return;const all=[...S.tasks.values()].filter(t=>isVis(t.area));
  const cur=S.view.startsWith('mod:')?S.view.slice(4):null;const k=ilMyKey();const unread=[...IL.notifs.values()].filter(n=>n.to===k&&!n.read).length;
  const it=m=>`<button class="side-item" data-ilmod="${m.id}" aria-pressed="${cur===m.id}"><span class="aic" style="background:${m.c}">${m.ab}</span>${esc(m.name)}${m.n!=null?`<span class="n tnum">${m.n}</span>`:''}</button>`;
  const eq=ilCanP('tarefas','view')?AREAS.filter(a=>a.cat==='equipe'&&isVis(a.id)):[];
  const team=['func','hier','cargos','oblig','desemp'].filter(ilSee).map(id=>({...IL_MOD[id],n:id==='func'?ilPeople().filter(p=>p.status!=='desligado').length:null}));
  const me=ilPeople().find(p=>p.key===k);const myOcc=me?ilOccsFor(k,0).filter(o=>!['cumprida','aguardando'].includes(o.st)).length:0;const myT=me?[...S.tasks.values()].filter(t=>t.status!=='feito'&&ilIsMine(t,me)).length:0;
  const dem=['quadros','calendario'].filter(ilSee).map(id=>IL_MOD[id]);
  const adm=['perm','logs'].filter(ilSee).map(id=>IL_MOD[id]);
  el.innerHTML=`<button class="side-item" data-ilhome="1" aria-pressed="${!cur&&S.cat==='all'&&S.area==='all'&&!S.ilBoard}"><span class="aic" style="background:#3cc8ef">ALL</span>Início<span class="n tnum">${all.length}</span></button>`+
   `<h4 class="il-h">Área individual</h4>`+it({...IL_MOD.minha,n:unread||null})+it({...IL_MOD.mobl,n:myOcc||null})+it({...IL_MOD.mtar,n:myT||null})+
   `<h4 class="il-h">Gestão do Ilegal</h4>`+IL_MODS.filter(m=>ilSee(m.id)).map(m=>it({...m,n:ilCount(m.id)})).join('')+
   (typeof WP_MODS!=='undefined'&&ilCanP('w_plan','view')?`<h4 class="il-h">Planejamento de Wipe</h4>`+WP_MODS.map(it).join(''):'')+
   (dem.length||eq.length?`<h4 class="il-h">Gestão de Demandas</h4>`+dem.map(it).join('')+eq.map(a=>`<button class="side-item" data-area="${a.id}" aria-pressed="${!cur&&S.area===a.id}"><span class="aic" style="background:${a.c}">${a.ab}</span>${esc(a.name)}<span class="n tnum">${areaStats(a.id).n}</span></button>`).join(''):'')+
   (team.length?`<h4 class="il-h">Gestão de Equipe</h4>`+team.map(it).join(''):'')+(adm.length?`<h4 class="il-h">Administração</h4>`+adm.map(it).join(''):'');
}
function ilSideOnly(){try{ilSide()}catch(e){}}

/* ---------- visão geral ---------- */
function ilIcon(n){const p={org:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .3 5.5 2.7 5.5 5.8"/>',
  dev:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 12h7M8.5 16h5"/>',test:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',warn:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'}[n];
  return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`}
function renderOverview(){
  const all=[...S.tasks.values()].filter(t=>isVis(t.area));const ts=filtered(true);
  const cnt=id=>all.filter(t=>t.status===id).length;
  const avg=all.length?Math.round(all.reduce((s,t)=>s+progress(t),0)/all.length):0;
  const late=all.filter(t=>t.due&&t.due<todayISO()&&t.status!=='feito').length;
  const orgs=[...IL.orgs.values()],act=orgs.filter(o=>o.status==='ativa'),trans=orgs.filter(o=>o.status==='transicao').length;
  const orgPct=orgs.length?Math.round(act.length/orgs.length*100):0;
  const semDados=act.filter(o=>!o.zero||!o.zero.name||!o.zero.id||!o.zero.discord).length;
  const qgs=[...IL.qgs.values()],pts=qgs.reduce((s,q)=>s+(q.points||[]).length,0);
  const qgOk=qgs.filter(q=>['Local','Craft','Farm','Baú'].every(t=>(q.points||[]).some(p=>p.t===t&&p.c))).length;const qgPct=qgs.length?Math.round(qgOk/qgs.length*100):0;
  const wk=Date.now()-7*864e5,novas=[...IL.occ.values()].filter(o=>(o.createdAt||0)>wk&&!o.src).length;
  const pend=late+semDados+trans;
  const card=(c,t,p,sub,go)=>`<button class="card3" style="--c:${c}" ${go}><div class="row"><b>${t}</b><span class="pct tnum">${p}%</span></div><div class="bar2"><i style="width:${p}%"></i></div><small>${sub}</small></button>`;
  const kpi=(c,ic,t,v,extra,title)=>`<div class="il-kpi" style="--c:${c}" ${title?`title="${esc(title)}"`:''}><div class="ic">${ilIcon(ic)}</div><div><small>${t}</small><b class="tnum">${v}${extra||''}</b></div></div>`;
  const areas=visAreas().map(a=>({a,ts:ts.filter(t=>t.area===a.id)}));
  const row=({a,ts})=>{const n=ts.length,p=n?Math.round(ts.reduce((s,t)=>s+progress(t),0)/n):0;
    return `<button class="il-row" data-area-open="${a.id}" title="${STATUS.map(s=>s.name+': '+ts.filter(t=>t.status===s.id).length).join(' · ')}"><span class="aic" style="background:${a.c}">${esc(a.ab)}</span><b>${esc(a.name)}</b><div class="stk">${n?STATUS.map(s=>{const k=ts.filter(t=>t.status===s.id).length;return k?`<i style="width:${k/n*100}%;background:${s.c}"></i>`:''}).join(''):''}</div><span class="p tnum">${n?p+'%':'—'}</span></button>`};
  const g=areas.filter(x=>x.a.cat==='gestao'),e=areas.filter(x=>x.a.cat!=='gestao');
  const events=all.flatMap(t=>(t.history||[]).map(h=>({...h,t}))).sort((a,b)=>b.at-a.at).slice(0,6);
  $('#view').innerHTML=`
  <div class="il-top">
    ${card('#3cc8ef','Organizações',orgPct,orgs.length?`${act.length} de ${orgs.length} vagas ativas${trans?` • ${trans} em transição`:''}`:'Nenhuma organização cadastrada ainda','data-ilmod="org"')}
    ${card('#6d8bff','Tarefas do Ilegal',avg,`${all.length} tarefas • desenvolvimento, ajustes e implantações`,'data-ilview="board"')}
    ${card('#22c55e','QGs e CDS',qgPct,qgs.length?`${qgs.length} QGs • ${pts} pontos cadastrados • ${qgOk} com CDS completas`:'Nenhum QG cadastrado ainda','data-ilmod="qg"')}
  </div>
  <div class="il-kpis">
    ${kpi('#5b8def','org','Organizações ativas',act.length,novas?` <span style="font-size:13px;color:var(--ok)">↑ +${novas}</span>`:'',novas?`${novas} entrada(s) registrada(s) nos últimos 7 dias`:'')}
    ${kpi('#8b7dff','dev','Tarefas em andamento',cnt('dev'))}
    ${kpi('#f2b01e','test','Em testes',cnt('teste'))}
    ${kpi('#22c55e','ok','Concluídas',cnt('feito'),` <span class="of">/ ${all.length}</span>`)}
    ${kpi('#f0525b','warn','Pendências',pend,'',`${late} tarefa(s) atrasada(s) • ${semDados} organização(ões) ativa(s) sem nome, ID ou Discord do Zero • ${trans} em transição`)}
  </div>
  <div class="il-and">
    <h2>Andamento por área</h2>
    <div class="legend">${STATUS.map(s=>`<span><i style="background:${s.c}"></i>${s.name}</span>`).join('')}</div>
    <div class="cols"><div>${g.map(row).join('')}</div><div>${e.map(row).join('')}</div></div>
  </div>
  <h2 class="sec-t">Últimas movimentações</h2>
  <div class="feed">${events.map(e=>`<div class="it" data-id="${e.t.id}" style="cursor:pointer"><span class="st" style="--c:${(AREA[e.t.area]||AREAS[0]).c}"></span><div><b>${esc(e.t.title)}</b> — ${esc(e.text)}${e.by?` <span style="color:var(--dim)">· por <b style="color:var(--muted)">${esc(whoName(e.by))}</b></span>`:''}</div><time>${fmtWhen(e.at)}</time></div>`).join('')||'<div class="it" style="color:var(--dim)">Sem movimentações ainda.</div>'}</div>`;
}

/* ---------- páginas dos módulos ---------- */
function ilHead(m,extra){const n=areaStats(m.id).n;return `<div class="il-ph"><span class="aic" style="background:${m.c}">${m.ab}</span><div><h2 class="t">${esc(m.name)}</h2><p>${esc(m.d)}</p></div><span class="sp"></span>${extra||''}<button class="btn ghost" data-iltasks="${m.id}">📋 Tarefas desta área <b class="tnum">${n}</b></button></div>`}
function ilRender(mod){if((mod==='qg'||mod==='org')&&typeof ilQgFix1==='function'){setTimeout(ilQgFix1,50);setTimeout(ilQgFix2,1500);0}if((mod==='mtar'||mod==='mobl')&&typeof ilPersonalBoard==='function')return ilPersonalBoard(mod);
  const m=IL_MOD[mod];if(!m){S.view='overview';return renderOverview()}
  if(String(mod).startsWith('wp')&&typeof wpRender==='function')return wpRender(mod);
  if(!ilSee(mod)){$('#view').innerHTML=`<div class="il-note">Você não tem acesso a este módulo.</div>`;return}
  const v=$('#view');
  if(mod==='org')v.innerHTML=ilOrgsPage(m);
  else if(mod==='qg')v.innerHTML=ilQgsPage(m);
  else if(mod==='hist')v.innerHTML=ilHistPage(m);
  else if(mod==='metas')v.innerHTML=ilMetPage(m);
  else if(mod==='vip')v.innerHTML=ilVipPage(m);
  else if(mod==='wa')v.innerHTML=ilWaPage(m);
  else if(typeof IL_TAB_MODS!=='undefined'&&IL_TAB_MODS[mod]){v.innerHTML=ilTbPage(m);ilTbSeed(mod)}
  else if(mod==='perm')v.innerHTML=ilPermPage(m);else if(mod==='func')v.innerHTML=ilFuncPage(m);else if(mod==='hier')v.innerHTML=ilHierPage(m);else if(mod==='logs')v.innerHTML=ilLogsPage(m);else if(mod==='mobl')v.innerHTML=ilMOblPage(m);else if(mod==='mtar')v.innerHTML=ilMTarPage(m);else if(mod==='cargos')v.innerHTML=ilCargosPage(m);else if(mod==='oblig')v.innerHTML=ilOblPage(m);else if(mod==='desemp')v.innerHTML=ilDesempPage(m);else if(mod==='quadros')v.innerHTML=ilQuadrosPage(m);else if(mod==='calendario')v.innerHTML=ilCalPage(m);
  else if(mod==='minha'){v.innerHTML=ilMinhaPage(m);const k=ilMyKey();[...IL.notifs.values()].filter(n=>n.to===k&&!n.read).forEach(n=>{const x={...n};delete x.id;ilPut('notifs',n.id,{...x,read:true}).catch(()=>{})})}
  else v.innerHTML=`<div class="il-page">${ilHead(m)}<div class="il-note"><b style="color:var(--fg)">Este módulo entra numa das próximas etapas.</b><br>Vai usar as abas da planilha: ${esc(m.soon||'')}.${mod==='metas'?'<br>As métricas de jogadores vão cobrir das 14h às 23h, guardadas por organização, dia e hora, sem misturar períodos.':''}<br><br>Enquanto isso, as tarefas desta área já funcionam no Quadro.</div></div>`;
}
function ilImpBtn(){return S.isAdmin&&S.canWrite?'<button class="btn" data-ilimport="1">⬆ Importar planilha</button>':''}

/* Organizações */
function ilOrgList(){const q=ilKey(IL.q);return [...IL.orgs.values()].filter(o=>(!IL.fSeg||ilKey(ilQgF(o,'segx'))===ilKey(IL.fSeg))&&(!IL.fStatus||o.status===IL.fStatus)&&(!IL.fClass||o.cls===IL.fClass)&&
  (!q||ilKey([o.code,ilQgByIdName(o),ilQgF(o,'segx'),o.fac,o.phone,ilQgF(o,'local'),o.zero?.name,o.zero?.id,o.zero?.discord,o.staff,(o.leaders||[]).map(l=>l.name+l.id).join(' ')].join(' ')).includes(q)))
  .sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true}))}
function ilOrgsPage(m){
  const all=[...IL.orgs.values()];const segs=[...new Set(all.map(o=>o.seg).filter(Boolean))].sort();const cls=[...new Set(all.map(o=>o.cls).filter(Boolean))].sort();
  const list=ilOrgList();const c=id=>all.filter(o=>o.status===id).length;
  return `<div class="il-page">${ilHead(m,`${ilImpBtn()}${ilCan('org')?'<button class="btn primary" data-ilneworg="1">+ Nova organização</button>':''}`)}
  <div class="il-mini"><span>Vagas<b class="tnum">${all.length}</b></span>${IL_ST.map(s=>`<span style="cursor:pointer" data-ilfst="${s.id}">${s.name}<b class="tnum" style="color:${s.c}">${c(s.id)}</b></span>`).join('')}</div>
  <div class="il-flt"><input id="ilQ" type="search" placeholder="Buscar por código, facção, QG, Zero, ID ou Discord…" value="${esc(IL.q)}">
    <select id="ilSeg"><option value="">Todos os segmentos</option>${segs.map(s=>`<option ${IL.fSeg===s?'selected':''}>${esc(s)}</option>`).join('')}</select>
    <select id="ilSt"><option value="">Todos os status</option>${IL_ST.map(s=>`<option value="${s.id}" ${IL.fStatus===s.id?'selected':''}>${s.name}</option>`).join('')}</select>
    <select id="ilCls"><option value="">Free e Donate</option>${cls.map(s=>`<option ${IL.fClass===s?'selected':''}>${esc(s)}</option>`).join('')}</select>
    ${IL.q||IL.fSeg||IL.fStatus||IL.fClass?'<button class="btn ghost" data-ilclear="1">Limpar</button>':''}</div>
  ${all.length?`<div class="il-tw"><table class="il-tbl"><thead><tr><th>Código</th><th>Segmento</th><th>Facção</th><th>QG</th><th>Local</th><th>Classe</th><th>Status</th><th>VIP</th><th>Zero</th><th>ID</th><th>Contingente</th><th>Entrada</th><th>Responsável</th></tr></thead><tbody>
  ${list.map(o=>`<tr data-il="org:${esc(o.id)}"><td class="il-code">${esc(o.code)}</td><td>${esc(ilQgF(o,'segx')||'—')}</td><td><b>${esc(o.fac||'')}</b>${o.fac?'':'<span class="il-muted">—</span>'}</td><td>${esc(ilQgByIdName(o)||'—')}</td><td>${esc(ilQgF(o,'local')||'—')}</td><td>${esc(o.cls||'—')}</td><td>${ilSt(o.status)}</td><td>${ilHasVip(o.vip)?esc(o.vip.main.replace(/^vip\s*/i,'')):'<span class="il-muted">—</span>'}</td><td>${esc(o.zero?.name||'—')}</td><td class="tnum">${esc(o.zero?.id||'—')}</td><td class="tnum">${o.contingent??'—'}</td><td>${ilFmtD(o.since)}</td><td>${esc(o.staff||'—')}</td></tr>`).join('')||'<tr><td colspan="13" class="il-muted">Nenhuma organização com esses filtros.</td></tr>'}
  </tbody></table></div>`:`<div class="il-note"><b style="color:var(--fg)">Nenhuma organização cadastrada ainda.</b><br>${S.isAdmin?'Use “Importar planilha” para trazer as abas Facs em Geral, QGs Geral, Vips, Geral e Entregas, com prévia antes de gravar.':'Peça a um administrador para importar a planilha.'}</div>`}</div>`}

/* QGs */
function ilQgsPage(m){
  const all=[...IL.qgs.values()];const segs=[...new Set(all.map(ilQgSeg).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));if(IL.qSeg&&!segs.includes(IL.qSeg))IL.qSeg='';const q=ilKey(IL.qq);
  const list=all.filter(x=>(!IL.qSeg||ilQgSeg(x)===IL.qSeg)&&(!q||ilKey([x.name,x.vaga,ilQgSeg(x),x.local,ilQgOrg(x)?.fac].join(' ')).includes(q))).sort((a,b)=>{const n=x=>/^[-—\s]*$/.test(x.name||'')?'\uffff':x.name;return n(a).localeCompare(n(b),'pt',{numeric:true,sensitivity:'base'})});
  return `<div class="il-page">${ilHead(m,`${ilImpBtn()}${S.isAdmin?'<button class="btn" data-ilclean="1">🧹 Limpeza de dados antigos</button>':''}${ilCan('qg')?'<button class="btn primary" data-ilnewqg="1">+ Novo QG</button>':''}`)}
  <div class="il-flt"><input id="ilQQ" type="search" placeholder="Buscar QG, vaga, segmento, local ou facção…" value="${esc(IL.qq)}"><select id="ilQSeg"><option value="">Todos os segmentos</option>${segs.map(s=>`<option ${IL.qSeg===s?'selected':''}>${esc(s)}</option>`).join('')}</select></div>
  ${all.length?`<div class="il-tw"><table class="il-tbl"><thead><tr><th>Nome do QG</th><th>Vaga</th><th>Segmento</th><th>Local (CDS)</th><th>Organização ocupante</th><th>Disponibilidade</th><th>Pontos</th><th>Foto</th></tr></thead><tbody>
  ${list.map(x=>{const o=ilQgOrg(x);return `<tr data-il="qg:${esc(x.id)}">${(()=>{const ed=ilCan('qg');const nm=/^[-—\s]*$/.test(x.name||'')?'':x.name;const cds=((x.points||[]).find(p=>p.t==='Local')||{}).c||'';return ed?`<td><input class="il-qgin" data-ilqgin="${esc(x.id)}|name" value="${esc(nm)}" placeholder="Nome do QG"></td><td><input class="il-qgin" data-ilqgin="${esc(x.id)}|vaga" value="${esc(x.vaga||'')}" placeholder="—"></td><td><input class="il-qgin" data-ilqgin="${esc(x.id)}|segx" value="${esc(x.segx||'')}" placeholder="—"></td><td><input class="il-qgin mono" style="min-width:280px" data-ilqgin="${esc(x.id)}|cds" value="${esc(cds)}" placeholder="x, y, z"></td>`:`<td><b>${esc(nm||'—')}</b></td><td class="il-code">${esc(x.vaga||'—')}</td><td>${esc(x.segx||'—')}</td><td class="mono">${esc(cds||'—')}</td>`})()}<td>${o&&o.fac?`<b>${esc(o.fac)}</b>${o.zero?.name?`<br><small class="il-muted">Zero: ${esc(o.zero.name)}${o.zero.id?' · '+esc(o.zero.id):''}</small>`:''}`:'<span class="il-muted">—</span>'}</td><td>${ilQgDisp(x)==='ocupado'?'<span class="il-st" style="--c:#22c55e">Ocupado</span>':'<span class="il-st" style="--c:#8e96bd">Disponível</span>'}</td><td class="tnum">${(x.points||[]).length}${(x.points||[]).some(p=>p.bad)?' <span style="color:var(--bad)" title="Coordenada com formato inválido">⚠</span>':''}</td><td>${x.img?'🖼':'<span class="il-muted">—</span>'}</td></tr>`}).join('')}
  </tbody></table></div>`:`<div class="il-note"><b style="color:var(--fg)">Nenhum QG cadastrado ainda.</b><br>Os QGs vêm da aba QGs Geral (e os pontos extras da aba Vips) pela importação da planilha.</div>`}</div>`}

/* Histórico */
function ilHistPage(m){
  const q=ilKey(IL.hq);const list=[...IL.occ.values()].filter(o=>(!IL.hOrg||o.org===IL.hOrg)&&(!q||ilKey([o.org,o.fac,o.zeroName,o.zeroId,o.zeroDiscord,o.reason].join(' ')).includes(q))).sort((a,b)=>(b.start||'').localeCompare(a.start||'')||(b.createdAt||0)-(a.createdAt||0));
  const orgs=[...IL.orgs.values()].sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true}));
  const hdel=ilCanP('hist','del')&&S.canWrite!==false;
  return `<div class="il-page">${ilHead(m,hdel&&list.length?`<button class="btn danger" data-ilhclear="${esc(IL.hOrg||'')}">🗑 Limpar histórico${IL.hOrg?' de '+esc(IL.orgs.get(IL.hOrg)?.code||IL.hOrg):''}${q?' (filtrado)':''}</button>`:'')}
  <div class="il-flt"><input id="ilHQ" type="search" placeholder="Buscar facção, Zero, ID, Discord ou motivo…" value="${esc(IL.hq)}"><select id="ilHOrg"><option value="">Todas as vagas</option>${orgs.map(o=>`<option value="${esc(o.id)}" ${IL.hOrg===o.id?'selected':''}>${esc(o.code)}</option>`).join('')}</select></div>
  ${list.length?`<div class="il-tw"><table class="il-tbl"><thead><tr><th>Vaga</th><th>Facção</th><th>Zero</th><th>ID</th><th>Discord</th><th>Entrada</th><th>Saída</th><th>Situação</th><th>Motivo / origem</th><th>Registrado por</th>${hdel?'<th></th>':''}</tr></thead><tbody>
  ${list.map(o=>`<tr data-il="org:${esc(o.org)}"><td class="il-code">${esc(o.org)}</td><td><b>${esc(o.fac||'—')}</b></td><td>${esc(o.zeroName||'—')}</td><td class="tnum">${esc(o.zeroId||'—')}</td><td class="tnum">${esc(o.zeroDiscord||'—')}</td><td>${o.start?ilFmtD(o.start):'<span class="il-muted">desconhecida</span>'}</td><td>${o.end?ilFmtD(o.end):o.closed?'<span class="il-muted">desconhecida</span>':'—'}</td><td>${o.closed?'<span class="il-st" style="--c:#8e96bd">Encerrada</span>':'<span class="il-st" style="--c:#22c55e">Atual</span>'}</td><td>${esc(o.reason||o.endReason||'')}</td><td>${esc(o.by?.nick||o.by||'—')}</td>${hdel?`<td><button class="btn sm ghost il-hx" data-ilhdel="${esc(o.id)}" title="Excluir este registro">✕</button></td>`:''}</tr>`).join('')}
  </tbody></table></div>`:'<div class="il-note">Nenhum registro de ocupação ainda.</div>'}</div>`}

/* ---------- modal (ficha, edição, troca, importação) ---------- */
function ilOpen(md){IL.modal=md;ilModalRender()}
function ilClose(){IL.modal=null;const el=$('#ilModal');if(el)el.remove()}
function ilModalRender(){
  let el=$('#ilModal');const md=IL.modal;if(!md){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='ilModal';el.className='il-modal';document.body.appendChild(el)}
  const scroll=el.scrollTop;
  el.innerHTML=md.k==='clean'?ilCleanView():md.k==='waEdit'?ilWaForm(md):md.k==='metpaste'&&typeof ilMpView==='function'?ilMpView():String(md.k).startsWith('wp')&&typeof wpModal==='function'?wpModal(md):md.k==='org'?ilOrgCard(md.id):md.k==='orgEdit'?ilOrgForm(md):md.k==='swap'?ilSwapForm(md):md.k==='qg'?ilQgCard(md.id):md.k==='qgEdit'?ilQgForm(md):md.k==='import'?ilImportView():md.k==='metday'?ilMetDayForm(md):md.k==='metdet'?ilMetDetail(md.code):md.k==='person'?ilPersonModal(md.key):md.k==='persEdit'?ilPersonForm(md.key):md.k==='career'?ilCareerForm(md):'';el.classList.toggle('il-sidebox',md.k==='metdet'||md.k==='person'||md.k==='wpficha');
  el.scrollTop=scroll;
}
function ilCopyBtn(c){return `<button class="btn sm" data-ilcopy="${esc(c)}" title="Copiar coordenada">⧉ Copiar</button>`}
function ilTasksOf(type,id){return [...S.tasks.values()].filter(t=>t.link&&t.link.type===type&&t.link.id===id&&isVis(t.area))}
function ilOrgCard(id){
  const o=IL.orgs.get(id);if(!o)return `<div class="il-box sm"><div class="il-bh"><h2>Organização não encontrada</h2><span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div></div>`;
  const qg=ilQgRecOf(o);const occ=[...IL.occ.values()].filter(x=>x.org===o.id).sort((a,b)=>(b.closed?0:1)-(a.closed?0:1)||(b.start||'').localeCompare(a.start||''));
  const aud=[...IL.audit.values()].filter(a=>a.col==='orgs'&&a.docId===o.id).sort((a,b)=>b.at-a.at).slice(0,12);
  const tasks=ilTasksOf('org',o.id);const w=ilCan('org');
    const FL={'zero.name':'Nome do Zero','zero.id':'ID do Zero','zero.discord':'Discord do Zero',missions:'Missões',outfit:'Uniformes',code:'Código',seg:'Segmento',fac:'Facção',phone:'Telefone in-game',qg:'QG',local:'Localidade',cls:'Classificação',status:'Status',zero:'Zero',leaders:'Lideranças adicionais',contingent:'Contingente',uniform:'Uniforme',backpack:'Mochila',color:'Cor',carColor:'Cor do veículo',since:'Data de entrada',staff:'Responsável da equipe',notes:'Observações',streamer:'Streamer'};
  return `<div class="il-box"><div class="il-bh"><span class="il-code" style="font-size:15px">${esc(o.code)}</span><h2>${esc(o.fac||'Vaga sem facção')}</h2>${ilSt(o.status)}<span class="sp"></span><button class="btn ghost" data-ilclose="1" aria-label="Fechar">✕</button></div>
  <div class="il-bb">
   ${w?'<p class="il-muted" style="margin:0 0 12px;font-size:12.5px">✎ Clique em qualquer informação para corrigir na hora.</p>':''}
   <div class="il-sec"><h3>Dados da organização</h3><div class="il-grid">${ilField(o,'fac')}${ilWaCell(o)}${ilField(o,'status')}${ilField(o,'seg')}${ilField(o,'cls')}${ilField(o,'local')}${ilField(o,'qg')}${ilField(o,'contingent')}${ilField(o,'since')}${ilField(o,'staff')}${ilField(o,'streamer')}${ilField(o,'missions','w2')}</div></div>
   ${ilWaCardHtml(o)}
   <div class="il-sec"><h3>Liderança</h3><div class="il-grid">${ilField(o,'zero.name')}${ilField(o,'zero.id')}${ilField(o,'zero.discord')}${ilField(o,'leaders','w3')}</div></div>
   <div class="il-sec"><h3>Uniformes</h3><div class="il-grid">${ilField(o,'uniform')}${ilField(o,'backpack')}${ilField(o,'color')}${ilField(o,'carColor')}${ilField(o,'notes','w2')}</div>${ilOutfitHtml(o)}</div>
   ${ilVipHtml(o)}
   <div class="il-sec"><h3>QG e coordenadas</h3>${qg?`${qg.img?`<img class="il-img" src="${esc(qg.img)}" alt="Foto do QG ${esc(qg.name)}" style="margin-bottom:10px">`:''}<div style="margin-bottom:8px"><b>${esc(qg.name)}</b> <span class="il-muted">· ${esc([ilQgSeg(qg),qg.local].filter(Boolean).join(' · '))}</span> <button class="btn sm ghost" data-il="qg:${esc(qg.id)}">Abrir QG</button></div>${ilPointsHtml(qg)}`:`<div class="il-muted">${ilQgsOfVaga(o).length>1?'⚠ Mais de um QG em QGs e CDS com a vaga '+esc(o.code)+': '+ilQgsOfVaga(o).map(q=>esc(q.name)).join(', '):'Nenhum QG em QGs e CDS com a vaga '+esc(o.code)+'.'}</div>${ilCan('qg')?`<button class="btn sm" data-ilmkqg="${esc(o.id)}" style="margin-top:8px">+ Cadastrar QG e coordenadas</button>`:''}`}</div>
   <div class="il-sec"><h3>Histórico de ocupação${occ.length&&ilCanP('hist','del')&&S.canWrite!==false?` <button class="btn sm danger" style="float:right" data-ilhclear="${esc(o.id)}">🗑 Limpar histórico</button>`:''}</h3><div class="il-tl">${occ.map(x=>`<div class="it" style="--c:${x.closed?'#8e96bd':'#22c55e'}">${ilCanP('hist','del')&&S.canWrite!==false?`<button class="btn sm ghost il-hx" style="float:right" data-ilhdel="${esc(x.id)}" title="Excluir este registro">✕</button>`:''}<b>${esc(x.fac||'—')}</b> · Zero ${esc(x.zeroName||'—')}${x.zeroId?` (ID ${esc(x.zeroId)})`:''}${x.zeroDiscord?` · Discord ${esc(x.zeroDiscord)}`:''}<br><small>${x.start?'Entrada '+ilFmtD(x.start):'Entrada desconhecida'} · ${x.closed?(x.end?'Saída '+ilFmtD(x.end):'Saída desconhecida'):'atual'}${x.reason?' · '+esc(x.reason):''}${x.endReason?' · Saída: '+esc(x.endReason):''}${x.by?.nick?' · registrado por '+esc(x.by.nick):''}${x.src?` · origem: aba ${esc(x.src.sheet)}${x.src.row?' linha '+x.src.row:''}`:''}</small>${(x.files||[]).length?`<br><small>Anexos: ${x.files.map(u=>/^https?:/.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a>`:esc(u)).join(' · ')}</small>`:''}</div>`).join('')||'<div class="il-muted">Sem registros.</div>'}</div></div>
   <div class="il-sec"><h3>Tarefas vinculadas</h3>${tasks.map(t=>`<button class="il-link" data-iltask="${t.id}"><span class="il-st" style="--c:${ST[t.status].c}">${ST[t.status].short}</span>#${t.num} ${esc(t.title)}</button>`).join(' ')||'<div class="il-muted">Nenhuma tarefa vinculada.</div>'}</div>
   ${aud.length?`<div class="il-sec"><h3>Alterações recentes</h3><div class="il-tl">${aud.map(a=>`<div class="it" style="--c:#4f8cff"><small>${new Date(a.at).toLocaleString('pt-BR')} · ${esc(a.by?.nick||'Alguém')}</small><br>${esc(a.note||'')}${Object.keys(a.changes||{}).length?' — '+Object.keys(a.changes).map(k=>FL[k]||k).join(', '):''}</div>`).join('')}</div></div>`:''}
  </div>
  <div class="il-acts">${S.canWrite?`<button class="btn" data-ilnewtask="${esc(o.id)}">+ Tarefa vinculada</button>`:''}${w?`<button class="btn" data-ilswap="${esc(o.id)}">🔁 Entrada / saída / troca de Zero</button><button class="btn primary" data-iledit="${esc(o.id)}">✎ Editar tudo</button>`:''}</div></div>`}
function ilOrgForm(md){
  const o=md.id?IL.orgs.get(md.id):{status:'disponivel',zero:{},leaders:[]};const v=(k)=>esc(o?.[k]??'');
  const segs=Object.values(IL_SEGN);
  return `<form class="il-box" id="ilOrgF"><div class="il-bh"><h2>${md.id?'Editar '+esc(o.code):'Nova organização'}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><div class="il-form">
   <label>Código do segmento<input name="code" required value="${v('code')}" placeholder="Ex.: Armas01" ${md.id?'readonly':''}></label>
   <label>Segmento<select name="seg">${segs.map(s=>`<option ${o.seg===s?'selected':''}>${s}</option>`).join('')}</select></label>
   <label>Status<select name="status">${IL_ST.map(s=>`<option value="${s.id}" ${o.status===s.id?'selected':''}>${s.name}</option>`).join('')}</select></label>
   <label>Nome da facção<input name="fac" value="${v('fac')}"></label>
   <label>QG vinculado<input name="qg" value="${v('qg')}"></label>
   <label>Localidade<input name="local" value="${v('local')}" list="ilLocs"><datalist id="ilLocs"><option>Sul</option><option>Norte</option></datalist></label>
   <label>Classificação<select name="cls"><option value="">—</option>${['Free','Donate'].map(s=>`<option ${o.cls===s?'selected':''}>${s}</option>`).join('')}</select></label>
   <label>Contingente<input name="contingent" type="number" min="0" value="${v('contingent')}"></label>
   <label>Data de entrada<input name="since" type="date" value="${esc((o.since||'').slice(0,10))}"></label>
   ${md.id?`<div class="w3 il-note" style="padding:10px 12px">O Zero atual é <b>${esc(o.zero?.name||'—')}</b>. Para trocar o Zero ou registrar entrada/saída, use “Entrada / saída / troca de Zero”: assim o histórico fica guardado.</div>`:`
   <label>Nome do Zero<input name="zname"></label><label>ID do Zero<input name="zid"></label><label>Discord do Zero<input name="zdc"></label>`}
   <label class="w3">Lideranças adicionais<textarea name="leaders" placeholder="Uma por linha: Nome; ID; Discord">${esc((o.leaders||[]).map(l=>[l.name,l.id,l.discord].join('; ')).join('\n'))}</textarea></label>
   <label>Uniforme<input name="uniform" value="${v('uniform')}"></label><label>Mochila<input name="backpack" value="${v('backpack')}"></label><label>Cor<input name="color" value="${v('color')}"></label>
   <label>Cor do veículo<input name="carColor" value="${v('carColor')}"></label><label>Responsável da equipe<input name="staff" value="${v('staff')}"></label>
   <label>Streamer<select name="streamer"><option value="0">Não</option><option value="1" ${o.streamer?'selected':''}>Sim</option></select></label>
   <label class="w3">Observações<textarea name="notes">${v('notes')}</textarea></label>
  </div></div><div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary" ${IL.busy?'disabled':''}>Salvar</button></div></form>`}
function ilSwapForm(md){
  const o=IL.orgs.get(md.id);const k=md.kind||'troca';
  return `<form class="il-box sm" id="ilSwapF"><div class="il-bh"><h2>${esc(o.code)} — entrada, saída ou troca</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><div class="il-tabs">${[['troca','Trocar o Zero'],['entrada','Entrada de nova facção'],['saida','Saída (vaga fica disponível)']].map(([id,n])=>`<button type="button" data-ilkind="${id}" aria-pressed="${k===id}">${n}</button>`).join('')}</div>
  <div class="il-note" style="margin-bottom:12px;padding:10px 12px">Ocupação atual: <b>${esc(o.fac||'—')}</b> · Zero ${esc(o.zero?.name||'—')}${o.zero?.id?' (ID '+esc(o.zero.id)+')':''}. ${k==='saida'?'Ela será encerrada e a vaga ficará disponível.':'Ela será encerrada e guardada no histórico, com nome, ID, Discord e datas.'}</div>
  <div class="il-form">
   ${k!=='saida'?`<label class="w3">Facção${k==='troca'?' (mesma facção, pode ajustar o nome)':''}<input name="fac" value="${k==='troca'?esc(o.fac||''):''}" ${k==='entrada'?'required':''}></label>
   <label>Novo Zero<input name="zname" required></label><label>ID<input name="zid"></label><label>Discord<input name="zdc"></label>`:''}
   <label>Data<input name="date" type="date" value="${todayISO()}" required></label>
   <label class="w2">Motivo<input name="reason" placeholder="Ex.: Zero pediu para sair"></label>
   <label class="w3">Anexos<textarea name="files" placeholder="Links de prints, tickets ou vídeos — um por linha"></textarea></label>
   <label class="w3 switch" style="flex-direction:row;color:var(--fg)"><input type="checkbox" name="task" ${k!=='saida'?'checked':''}> Criar tarefa de transição em Administração (com checklist)</label>
  </div></div><div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary" ${IL.busy?'disabled':''}>Registrar</button></div></form>`}
function ilQgCard(id){
  const q=IL.qgs.get(id);if(!q)return '';const o=ilQgOrg(q);const w=ilCan('qg');
  return `<div class="il-box"><div class="il-bh">${q.vaga?`<span class="il-code" style="font-size:15px">${esc(q.vaga)}</span>`:''}<h2>${esc(q.name)}</h2><span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><div class="il-sec"><div class="il-grid"><div><small>Vaga</small>${esc(q.vaga||'—')}</div><div><small>Segmento</small>${esc(ilQgSeg(q)||'—')}</div><div><small>Localidade</small>${esc(q.local||'—')}</div><div><small>Organização ocupante</small>${o?`<a href="#" data-il="org:${esc(o.id)}">${esc(o.fac||o.code)}</a>`:'—'}</div><div><small>Líder (Zero)</small>${esc(o?.zero?.name||'—')}${o?.zero?.id?' · ID '+esc(o.zero.id):''}</div><div><small>Disponibilidade</small>${ilQgDisp(q)==='ocupado'?'Ocupado':'Disponível'}</div></div></div>
  ${q.img?`<div class="il-sec"><h3>Foto</h3><img class="il-img" src="${esc(q.img)}" alt="Foto do QG"></div>`:''}
  <div class="il-sec"><h3>Coordenadas (CDS)</h3>${ilPointsHtml(q)}</div>
  ${q.notes?`<div class="il-sec"><h3>Observações</h3>${esc(q.notes)}</div>`:''}</div>
  <div class="il-acts">${w?`<button class="btn primary" data-ilqedit="${esc(q.id)}">✎ Editar QG e pontos</button>`:''}</div></div>`}
function ilQgForm(md){
  const q=md.draft;
  return `<form class="il-box" id="ilQgF"><div class="il-bh"><h2>${md.id?'Editar QG':'Novo QG'}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><div class="il-form">
   <label>Nome do QG<input name="name" required value="${esc(q.name||'')}"></label>
   <label>Vaga<select name="vaga"><option value="">—</option>${[...IL.orgs.values()].sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true})).map(o=>`<option value="${esc(o.code)}" ${ilKey(q.vaga)===ilKey(o.code)?'selected':''}>${esc(o.code)}${o.fac?' — '+esc(o.fac):''}</option>`).join('')}</select></label>
   <label>Segmento<input name="segx" value="${esc(q.segx||'')}"></label>
   <label>Localidade<input name="local" value="${esc(q.local||'')}"></label>
   <label class="w2">Foto do QG<input type="file" accept="image/*" id="ilQgImg"></label>
   ${q.img?`<div class="w3"><img class="il-img" src="${esc(q.img)}" alt=""><button type="button" class="btn sm danger" data-ilrmimg="1" style="margin-top:6px">Remover foto</button></div>`:''}
   <div class="w3"><b style="font-size:13px">Pontos</b> <span class="il-muted" style="font-size:12px">— formato x, y, z (direção opcional). Pode repetir o mesmo tipo quantas vezes precisar.</span></div>
   ${(q.points||[]).map((p,i)=>`<div class="w3" style="display:grid;grid-template-columns:200px 1fr 1.3fr auto;gap:8px"><select data-ilp="${i}" data-f="t">${IL_PT.map(t=>`<option ${p.t===t?'selected':''}>${t}</option>`).join('')}${IL_PT.includes(p.t)?'':`<option selected>${esc(p.t)}</option>`}</select><input data-ilp="${i}" data-f="label" placeholder="Rótulo (opcional)" value="${esc(p.label||'')}"><input data-ilp="${i}" data-f="c" placeholder="-847.13, -748.31, 23.19, 240.95" value="${esc(p.c||'')}"><button type="button" class="btn sm danger" data-ilrmp="${i}">✕</button></div>`).join('')}
   <div class="w3"><button type="button" class="btn sm" data-iladdp="1">+ Adicionar ponto</button></div>
   <label class="w3">Observações<textarea name="notes">${esc(q.notes||'')}</textarea></label>
  </div></div><div class="il-acts">${md.id&&S.isAdmin?`<button type="button" class="btn danger" data-ilqdel="${esc(md.id)}">Excluir QG</button><span style="flex:1"></span>`:''}<button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary" ${IL.busy?'disabled':''}>Salvar</button></div></form>`}

/* ---------- coordenadas ---------- */
function ilCoord(v){if(v==null)return null;let s=String(v).trim();if(!s||/^-+$/.test(s))return null;let label='';
  const m=s.match(/^(.*?)\s*\(([^)]*)\)\s*$/);if(m){s=m[1].trim();label=m[2].trim()}
  const n=s.replace(/[;|]/g,',').split(',').map(x=>x.trim()).filter(Boolean);
  if(n.length>=3&&n.length<=4&&n.every(x=>/^-?\d+(\.\d+)?$/.test(x)))return{c:n.join(', '),bad:false,label};
  return{c:String(v).trim(),bad:true,label:''}}

/* ---------- salvar ---------- */
async function ilSaveOrg(form){
  const fd=Object.fromEntries(new FormData(form).entries());const md=IL.modal;const old=md.id?IL.orgs.get(md.id):null;
  const code=(fd.code||'').trim();if(!code)return;const id=old?old.id:code.replace(/[^\w-]/g,'');
  if(!old&&IL.orgs.has(id)){toast('Já existe uma organização com esse código');return}
  const phone=fd.phone===undefined?((old&&old.phone)||''):ilTelFmt(fd.phone);if(phone===null){toast('Telefone deve ter 6 dígitos, ex.: 666-666');return}
  const leaders=(fd.leaders||'').split('\n').map(l=>l.split(';').map(x=>x.trim())).filter(a=>a[0]).map(([name,id,discord])=>({name,id:id||'',discord:discord||''}));
  const o={...(old||{}),code,seg:fd.seg,status:fd.status,fac:fd.fac.trim(),phone,qg:fd.qg.trim(),local:fd.local.trim(),cls:fd.cls,contingent:fd.contingent===''?null:+fd.contingent,since:fd.since||null,
    leaders,uniform:fd.uniform.trim(),backpack:fd.backpack.trim(),color:fd.color.trim(),carColor:fd.carColor.trim(),staff:fd.staff.trim(),streamer:fd.streamer==='1',notes:fd.notes.trim(),updatedAt:Date.now(),editedAt:Date.now()};
  if(!old){o.zero={name:(fd.zname||'').trim(),id:(fd.zid||'').trim(),discord:(fd.zdc||'').trim()};o.createdAt=Date.now()}
  IL.busy=true;try{await ilPut('orgs',id,o);
    if(!old&&o.zero.name){await ilPut('occ',ilNewId('o'),{org:id,fac:o.fac,zeroName:o.zero.name,zeroId:o.zero.id,zeroDiscord:o.zero.discord,start:o.since||todayISO(),closed:false,by:actor(),reason:'Cadastro da organização',createdAt:Date.now()})}
    await ilAudit('orgs',id,old?'editar':'criar',ilDiff(old,o,['seg','status','fac','phone','qg','local','cls','contingent','since','leaders','uniform','backpack','color','carColor','staff','streamer','notes']),old?'Dados editados':'Organização criada');
    toast('Organização salva');IL.modal={k:'org',id}}catch(e){toast('Não foi possível salvar: '+(e.message||e))}IL.busy=false;ilModalRender();render()}
function ilTransitionTask(o,zname,kind){
  const t={id:newId(),num:nextNum(),createdAt:Date.now(),comments:[],history:[],title:(kind==='saida'?'Registrar saída da ':kind==='entrada'?'Implantar nova facção na ':'Atualizar liderança da ')+o.code,area:AREA.adm?'adm':AREAS[0].id,sub:'',status:'backlog',priority:'alta',due:'',owner:'',team:[],
    desc:`Vaga ${o.code}${o.fac?' — '+o.fac:''}.${zname?' Novo Zero: '+zname+'.':''}`,checklist:(kind==='saida'?['Confirmar saída do Zero','Recolher acessos e cargos no painel','Revisar baú, craft e benefícios','Liberar o QG','Finalizar registro']:['Confirmar saída do Zero anterior','Registrar novo Zero e ID','Atualizar Discord','Revisar permissões','Conferir benefícios','Finalizar registro']).map(text=>({text,done:false})),
    progress:0,related:[],discord:false,testNotes:'',createdBy:actor(),link:{type:'org',id:o.id}};
  applyStatusActors(t,null);save(t,'Tarefa criada pela troca de liderança da '+o.code,ST.backlog.c)}
async function ilSaveSwap(form){
  const fd=Object.fromEntries(new FormData(form).entries());const md=IL.modal;const o=IL.orgs.get(md.id);const kind=md.kind||'troca';
  const files=(fd.files||'').split('\n').map(s=>s.trim()).filter(Boolean);const date=fd.date||todayISO();const reason=(fd.reason||'').trim();
  IL.busy=true;ilModalRender();
  try{
    const open=[...IL.occ.values()].filter(x=>x.org===o.id&&!x.closed);
    for(const x of open){await ilPut('occ',x.id,{...x,closed:true,end:date,endReason:reason||(kind==='saida'?'Saída':'Troca de liderança'),endBy:actor(),endFiles:files})}
    if(!open.length&&o.zero&&o.zero.name){await ilPut('occ',ilNewId('o'),{org:o.id,fac:o.fac,zeroName:o.zero.name,zeroId:o.zero.id||'',zeroDiscord:o.zero.discord||'',start:o.since||null,closed:true,end:date,endReason:reason||'Troca',endBy:actor(),by:actor(),createdAt:Date.now()})}
    const before={...o};let next;
    if(kind==='saida'){next={...o,status:'disponivel',fac:'',phone:'',zero:{name:'',id:'',discord:''},leaders:[],since:null,contingent:null,updatedAt:Date.now(),editedAt:Date.now()}}
    else{const z={name:fd.zname.trim(),id:(fd.zid||'').trim(),discord:(fd.zdc||'').trim()};const fac=(fd.fac||'').trim();const phone=fd.phone===undefined?(kind==='troca'?(o.phone||''):''):ilTelFmt(fd.phone);if(phone===null)throw new Error('telefone deve ter 6 dígitos, ex.: 666-666');
      next={...o,status:'ativa',fac,phone,zero:z,since:kind==='entrada'?date:(o.since||date),...(kind==='entrada'?{leaders:[],contingent:null}:{}),updatedAt:Date.now(),editedAt:Date.now()};
      await ilPut('occ',ilNewId('o'),{org:o.id,fac,zeroName:z.name,zeroId:z.id,zeroDiscord:z.discord,start:date,closed:false,by:actor(),reason:reason||(kind==='entrada'?'Entrada de nova facção':'Troca de Zero'),files,createdAt:Date.now()})}
    await ilPut('orgs',o.id,next);
    await ilAudit('orgs',o.id,kind,ilDiff(before,next,['status','fac','phone','zero','since']),{troca:'Troca de Zero',entrada:'Entrada de nova facção',saida:'Saída da facção'}[kind]+(reason?': '+reason:''));
    if(fd.task)ilTransitionTask(next,kind==='saida'?'':fd.zname.trim(),kind);
    toast('Registrado no histórico');IL.modal={k:'org',id:o.id}}catch(e){toast('Não foi possível registrar: '+(e.message||e))}
  IL.busy=false;ilModalRender();render()}
async function ilSaveQg(form){
  const fd=Object.fromEntries(new FormData(form).entries());const md=IL.modal;const q=md.draft;const old=md.id?IL.qgs.get(md.id):null;
  const pts=(q.points||[]).filter(p=>(p.c||'').trim()).map(p=>{const k=ilCoord(p.c)||{c:p.c,bad:true};return{t:p.t,label:(p.label||'').trim()||k.label||'',c:k.c,bad:k.bad}});
  if(fd.vaga){const dup=[...IL.qgs.values()].find(x=>x.id!==md.id&&ilKey(x.vaga)===ilKey(fd.vaga));if(dup){toast('A vaga '+fd.vaga+' já está no QG "'+dup.name+'".');return}}
  const id=md.id||ilNewId('qg');
  const next={...(old||{}),name:fd.name.trim(),vaga:fd.vaga||'',segx:(fd.segx||'').trim(),local:fd.local.trim(),notes:fd.notes.trim(),img:q.img||'',points:pts,updatedAt:Date.now(),editedAt:Date.now()};
  if(!md.id&&IL.qgs.has(id)){toast('Essa vaga já tem um QG. Edite o existente.');return}
  IL.busy=true;try{await ilPut('qgs',id,next);await ilAudit('qgs',id,old?'editar':'criar',ilDiff(old,next,['name','org','local','status','points','img','notes']),old?'QG editado':'QG criado');toast('QG salvo');IL.modal={k:'qg',id}}catch(e){toast('Não foi possível salvar: '+(e.message||e))}
  IL.busy=false;ilModalRender();render()}
function ilShrinkImg(file,max){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,(max||900)/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}

/* ---------- vínculo das tarefas ---------- */
function ilFillLink(t){const sel=$('#f-link');if(!sel)return;const cur=t?.link?t.link.type+':'+t.link.id:(IL.prefLink||'');
  const orgs=[...IL.orgs.values()].sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true})),qgs=[...IL.qgs.values()].sort((a,b)=>(a.code||'').localeCompare(b.code||'','pt',{numeric:true}));
  sel.innerHTML='<option value="">Nenhum</option>'+(orgs.length?`<optgroup label="Organizações">${orgs.map(o=>`<option value="org:${esc(o.id)}">${esc(ilOrgName(o.id))}</option>`).join('')}</optgroup>`:'')+(qgs.length?`<optgroup label="QGs">${qgs.map(q=>`<option value="qg:${esc(q.id)}">${esc((q.code?q.code+' — ':'')+q.name)}</option>`).join('')}</optgroup>`:'');
  sel.value=cur;if(sel.value!==cur&&cur){const [tp,id]=cur.split(':');sel.insertAdjacentHTML('beforeend',`<option value="${esc(cur)}">${esc(id)}</option>`);sel.value=cur}IL.prefLink=null}
function ilLinkVal(){const v=$('#f-link')?.value||'';if(!v)return null;const i=v.indexOf(':');return{type:v.slice(0,i),id:v.slice(i+1)}}
function ilLinkLabel(l){if(!l)return '';if(l.type==='org')return '🏴 '+ilOrgName(l.id);if(l.type==='qg'){const q=IL.qgs.get(l.id);return '📍 '+(q?(q.code?q.code+' — ':'')+q.name:l.id)}return l.id}
function ilLinkHtml(t){return ilApprovalHtml(t)+(t&&t.link?`<button class="il-link" data-il="${esc(t.link.type)}:${esc(t.link.id)}">${esc(ilLinkLabel(t.link))} <span class="il-muted">· abrir ficha</span></button>`:'')}
function ilCardTag(t){return t&&t.link?`<span class="tag il-tag">${esc(t.link.type==='org'?(IL.orgs.get(t.link.id)?.code||t.link.id):ilLinkLabel(t.link).replace(/^📍 /,''))}</span>`:''}

/* ---------- importação da planilha ---------- */
async function ilUnzip(buf){const dv=new DataView(buf);let e=buf.byteLength-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('O arquivo não é um .xlsx válido');
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};const td=new TextDecoder();
  for(let i=0;i<n;i++){const method=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);files[td.decode(new Uint8Array(buf,p+46,nl))]={method,cs,lo};p+=46+nl+xl+cl}
  return async name=>{const f=files[name];if(!f)return null;const a=dv.getUint16(f.lo+26,true),b=dv.getUint16(f.lo+28,true);const data=new Uint8Array(buf,f.lo+30+a+b,f.cs);
    if(f.method===0)return td.decode(data);const out=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();return td.decode(out)}}
function ilCol(ref){let n=0;for(const ch of ref.replace(/\d+/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1}
async function ilReadXlsx(buf){
  const get=await ilUnzip(buf);const P=s=>new DOMParser().parseFromString(s,'application/xml');
  const wb=P(await get('xl/workbook.xml')),rels=P(await get('xl/_rels/workbook.xml.rels'));
  const rmap={};for(const r of rels.getElementsByTagName('Relationship'))rmap[r.getAttribute('Id')]=r.getAttribute('Target');
  const ss=[];const sst=await get('xl/sharedStrings.xml');if(sst){for(const si of P(sst).getElementsByTagName('si')){let s='';for(const t of si.getElementsByTagName('t'))s+=t.textContent;ss.push(s)}}
  const out={};
  for(const sh of wb.getElementsByTagName('sheet')){const name=sh.getAttribute('name');let tg=rmap[sh.getAttribute('r:id')]||'';tg=tg.replace(/^\/?xl\//,'');const xml=await get('xl/'+tg.replace(/^\//,''));if(!xml)continue;
    const rows=[];for(const r of P(xml).getElementsByTagName('row')){const ri=+r.getAttribute('r')-1;const row=[];
      for(const c of r.getElementsByTagName('c')){const ci=ilCol(c.getAttribute('r')||'A1');const t=c.getAttribute('t');const vEl=c.getElementsByTagName('v')[0];let v=vEl?vEl.textContent:null;
        if(t==='s')v=ss[+v];else if(t==='inlineStr'){v=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('')}else if(t==='b')v=v==='1';else if(t==='e'||t==='str'){}else if(v!=null&&v!==''&&!isNaN(v))v=+v;row[ci]=v}
      rows[ri]=row}
    out[name.trim()]=rows}
  return out}
function ilXDate(v){if(v==null||v==='')return null;if(typeof v==='number'&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}
  const m=String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}return null}
function ilTable(rows,first){let h=-1;for(let i=0;i<Math.min(rows.length,8);i++){const r=rows[i]||[];if(r.some(x=>typeof x==='string'&&ilKey(x)===ilKey(first))){h=i;break}}
  if(h<0)return[];const head=(rows[h]||[]).map(x=>typeof x==='string'?x.trim():x);const out=[];
  for(let i=h+1;i<rows.length;i++){const r=rows[i];if(!r||!r.some(x=>x!=null&&x!==''&&x!==false))continue;const o={_row:i+1};head.forEach((k,j)=>{if(k)o[k]=r[j]});out.push(o)}return out}
function ilS(v){if(v==null||v===false)return '';if(typeof v==='number')return Number.isInteger(v)?String(v):String(v);return String(v).trim()}
function ilBadV(v){return typeof v==='string'&&/^#(REF!|N\/A|VALUE!|DIV\/0!|NAME\?)/.test(v.trim())}
function ilBuildPlan(wb,fileName){
  const issues=[],plan={file:fileName,orgs:[],occ:[],qgs:[],issues,sheets:Object.keys(wb)};const add=(sheet,row,msg)=>issues.push({sheet,row,msg});
  for(const [name,rows] of Object.entries(wb)){let n=0;rows.forEach((r,i)=>(r||[]).forEach(v=>{if(ilBadV(v))n++}));if(n)add(name,'',`${n} célula(s) com erro de fórmula (#REF!/#N/A). Esses valores não são importados.`)}
  const g=n=>wb[n]||wb[Object.keys(wb).find(k=>ilKey(k)===ilKey(n))]||null;
  plan.metrics=ilBuildMetrics(wb,plan);
  const facs=g('Facs em Geral');if(!facs){if(!Object.keys(plan.metrics.docs).length)add('Facs em Geral','','Aba não encontrada: nenhuma organização será importada.');return plan}
  const entregas=ilTable(g('Entregas')||[],'Streamer');
  const byDc={};for(const e of entregas){const dc=ilS(e['ID DISCORD']);if(!dc||ilBadV(dc))continue;const d=ilXDate(e['Data']);if(!byDc[dc]||(d&&d>(byDc[dc].d||'')))byDc[dc]={d,cont:typeof e['contingente']==='number'?e['contingente']:null,staff:ilS(e['ATENDIMENTO']),row:e._row}}
  const seen=new Set();
  for(const r of ilTable(facs,'Segmento')){const code=ilS(r['Segmento']);if(!code||ilBadV(code)||!/\d/.test(code))continue;const id=code.replace(/[^\w-]/g,'');
    if(seen.has(id)){add('Facs em Geral',r._row,`Código ${code} repetido — mantida a primeira linha.`);continue}seen.add(id);
    const v=k=>{const x=r[k];if(ilBadV(x)){add('Facs em Geral',r._row,`${code}: “${k}” com ${x}`);return ''}return ilS(x)};
    const act=ilKey(v('Assumida'))==='sim';const zero={name:v('Líder'),id:v('ID'),discord:v('ID Discord 01')};const ent=zero.discord&&byDc[zero.discord];
    if(act&&!zero.name)add('Facs em Geral',r._row,`${code}: vaga assumida sem nome do Zero.`);
    if(act&&zero.name&&!zero.discord)add('Facs em Geral',r._row,`${code}: Zero ${zero.name} sem Discord.`);
    const qgName=v('Qgs');
    const o={code,seg:ilSegOf(code),cls:v('Classificação'),qg:/^sem qg$/i.test(qgName)?'':qgName,local:/^sem qg$/i.test(v('Localidade'))?'':v('Localidade'),status:act?'ativa':'disponivel',
      fac:act?v('Nome Fac'):'',backpack:act?v('Mochila'):'',uniform:act?v('Cor Uniforme'):'',color:'',carColor:act?v('Cor de carro'):'',zero:act?zero:{name:'',id:'',discord:''},leaders:[],
      contingent:act&&ent&&ent.cont!=null?ent.cont:null,since:act&&ent?ent.d:null,staff:act&&ent?ent.staff:'',streamer:ilKey(v('Streamers'))==='sim',missions:v('Adicionar (Missões)'),notes:'',src:{sheet:'Facs em Geral',row:r._row}};
    if(!act&&v('Nome Fac'))add('Facs em Geral',r._row,`${code}: marcada como não assumida, mas tem facção “${v('Nome Fac')}”. Importada como disponível.`);
    plan.orgs.push({id,doc:o});
    if(act&&(o.fac||zero.name))plan.occ.push({doc:{org:id,fac:o.fac,zeroName:zero.name,zeroId:zero.id,zeroDiscord:zero.discord,start:o.since,closed:false,reason:'Situação atual da planilha'+(ent?' (entrada pela aba Entregas)':''),src:{sheet:'Facs em Geral',row:r._row}}});
  }
  ilBuildVips(wb,plan);
  const geral=g('Geral');if(geral){for(const r of ilTable(geral,'Segmento')){const code=ilS(r['Segmento']);const id=code.replace(/[^\w-]/g,'');const fac=ilS(r['Nome Fac']),lid=ilS(r['Lider01']);
    if(!seen.has(id)||(!fac&&!lid)||ilBadV(fac)||ilBadV(lid))continue;const cur=plan.orgs.find(x=>x.id===id).doc;if(ilKey(cur.fac)===ilKey(fac)&&ilKey(cur.zero.name)===ilKey(lid))continue;
    plan.occ.push({doc:{org:id,fac,zeroName:lid,zeroId:ilS(r['ID']),zeroDiscord:ilS(r['ID Discord01']),start:null,end:null,closed:true,reason:'Ocupação anterior (aba Geral)',src:{sheet:'Geral',row:r._row}}})}}
  const PTS=[['Cds Local','Local'],['Craft','Craft'],['Cds Farm','Farm'],['Cds Armazem','Armazém'],['Baú','Baú'],['Pneus (Microondas)','Pneus (Microondas)'],['Baú Extra','Baú extra'],['Iniciar Drogas/ Desmanche/ Lavagem','Início drogas/desmanche/lavagem'],['Lavagem de +18(apenas boate)','Lavagem +18']];
  const VPTS=[['Cds Academia','Academia'],['Cds Barbearia','Barbearia'],['Cds Tattoo','Tattoo'],['Telão (Hall)','Telão (Hall)'],['Cds Loja de Roupas','Loja de roupas'],['Cds Preset','Preset'],['Cds Shopping','Shopping'],['Cds Garagem Pessoal Priv','Garagem pessoal'],['Cds Garagem Veículos Fac','Garagem veículos fac']];
  const qgsSheet=g('QGs Geral');const vips={};for(const r of ilTable(g('Vips')||[],'Segmento')){const c=ilS(r['Segmento']);if(c)vips[c.replace(/[^\w-]/g,'')]=r}
  if(qgsSheet){for(const r of ilTable(qgsSheet,'Segmento')){const code=ilS(r['Segmento']);const id=code.replace(/[^\w-]/g,'');if(!seen.has(id))continue;const name=ilS(r['Qgs']);
    if(!name||/^sem qg$/i.test(name)){add('QGs Geral',r._row,`${code}: sem QG definido — não criado.`);continue}
    const points=[];const push=(t,val,sheet,row)=>{if(ilBadV(val)){add(sheet,row,`${code}: ponto “${t}” com ${val}`);return}const k=ilCoord(val);if(!k)return;if(k.bad)add(sheet,row,`${code}: coordenada de “${t}” fora do formato x, y, z (${String(val).slice(0,40)})`);points.push({t,label:k.label||'',c:k.c,bad:k.bad})};
    for(const [col,t] of PTS)push(t,r[col],'QGs Geral',r._row);
    const vr=vips[id];if(vr)for(const [col,t] of VPTS)push(t,vr[col],'Vips',vr._row);
    plan.qgs.push({id:'qg_'+id,doc:{name,code,org:id,seg:ilSegOf(code),local:ilS(r['Localidade']),status:ilKey(ilS(r['Assumido']))==='sim'?'ocupado':'disponivel',img:'',notes:'',points,src:{sheet:'QGs Geral',row:r._row}}})}}
  else add('QGs Geral','','Aba não encontrada: nenhum QG será importado.');
  const disp=g('QGs Disponiveis');if(disp&&ilTable(disp,'Segmento').length===0)add('QGs Disponiveis','','Aba sem dados abaixo do título — nada a importar.');
  {const nm=entregas.filter(e=>{const dc=ilS(e['ID DISCORD']);return dc&&!plan.orgs.some(o=>o.doc.zero.discord===dc)});if(nm.length)add('Entregas','',`${nm.length} entrega(s) antiga(s) não batem com nenhum Zero atual e não foram importadas (devem ser facções que já saíram): ${nm.map(e=>ilS(e['Nome Fac'])||ilS(e['Nome'])).join(', ')}.`)}
  return plan}
function ilImportView(){
  const st=IL.imp||{};const p=st.plan;const tab=st.tab||'orgs';
  const hist=[...IL.imports.values()].sort((a,b)=>b.at-a.at);
  let body='';
  if(st.running){body=`<div><b>Gravando…</b> ${st.done||0} de ${st.total||0}</div><div class="il-prog"><i style="width:${st.total?Math.round(st.done/st.total*100):0}%"></i></div><div class="il-muted">Não feche esta janela.</div>`}
  else if(!p){body=`<p style="margin-top:0">Escolha a planilha do Ilegal ou uma planilha de métricas do mês (ex.: Métrica Mensal Dezembro). Nada é gravado antes de você conferir a prévia.</p>
    <div class="il-form"><label class="w3">Planilha (.xlsx)<input type="file" id="ilXlsx" accept=".xlsx"></label></div>${st.err?`<p style="color:var(--bad)">${esc(st.err)}</p>`:''}${st.reading?'<p>Lendo a planilha…</p>':''}
    <div class="il-note" style="margin-top:14px">Nesta etapa entram: <b>Facs em Geral</b> (organizações), <b>Entregas</b> (data de entrada, contingente e quem atendeu), <b>Geral</b> (ocupações antigas, como histórico), <b>QGs Geral</b> e os pontos extras da <b>Vips</b>, além de todas as abas de <b>métricas</b> (separadas por mês) e as metas da aba <b>Resumo Semanal</b>. As outras abas entram nas próximas etapas.</div>
    ${!HOSTED&&S.claudeAdmin&&S.db?`<div class="il-note" style="margin-top:14px"><b style="color:var(--fg)">Levar o painel para o seu servidor</b><br>Baixa um arquivo com tudo: organizações, métricas, tarefas, equipe, cargos, imagens e usuários (senhas só em formato criptografado). Envie esse arquivo no instalador do servidor.<br><button class="btn primary" data-ilexport="1" style="margin-top:10px">${IL.exporting?'Exportando…':'⬇ Exportar backup completo'}</button></div>`:''}
    ${hist.length?`<div class="il-sec" style="margin-top:16px"><h3>Importações anteriores</h3>${hist.map(h=>`<div class="il-pt" style="grid-template-columns:1fr auto"><span>${new Date(h.at).toLocaleString('pt-BR')} · ${esc(h.by?.nick||'')} · ${esc(h.file||'')} · ${h.counts?`${h.counts.orgs} org., ${h.counts.qgs} QGs, ${h.counts.occ} históricos${h.counts.metrics?`, ${h.counts.metrics} fichas de métricas`:''}`:''}${h.undone?' · <b>desfeita</b>':''}</span>${h.undone?'':`<button class="btn sm danger" data-ilundo="${esc(h.id)}">Desfazer</button>`}</div>`).join('')}</div>`:''}`}
  else{const ex=id=>IL.orgs.has(id),exq=id=>IL.qgs.has(id);const no=p.orgs.filter(o=>!ex(o.id)).length,nq=p.qgs.filter(q=>!exq(q.id)).length;const skipOcc=p.occ.filter(x=>ex(x.doc.org)).length;
    const M=p.metrics||{docs:{},periods:{}};const mper=Object.keys(M.periods).sort();const nread=Object.values(M.docs).reduce((s,d)=>s+Object.values(d.days).reduce((a,h)=>a+Object.keys(h).length,0),0);
    const tb=(id,n,c)=>`<button type="button" data-iltab="${id}" aria-pressed="${tab===id}">${n} <b>${c}</b></button>`;
    let tbl='';
    if(tab==='orgs')tbl=`<table class="il-tbl"><thead><tr><th></th><th>Código</th><th>Facção</th><th>Status</th><th>Zero</th><th>ID</th><th>Discord</th><th>Entrada</th><th>Contingente</th><th>Origem</th></tr></thead><tbody>${p.orgs.map((o,i)=>`<tr><td><input type="checkbox" data-ilinc="orgs:${i}" ${o.skip?'':'checked'} ${ex(o.id)&&!st.upd?'disabled':''}></td><td class="il-code">${esc(o.doc.code)}${ex(o.id)?' <span class="il-muted">(já existe)</span>':''}</td><td>${esc(o.doc.fac||'—')}</td><td>${ilSt(o.doc.status)}</td><td>${esc(o.doc.zero.name||'—')}</td><td>${esc(o.doc.zero.id||'—')}</td><td>${esc(o.doc.zero.discord||'—')}</td><td>${ilFmtD(o.doc.since)}</td><td>${o.doc.contingent??'—'}</td><td class="il-muted">linha ${o.doc.src.row}</td></tr>`).join('')}</tbody></table>`;
    if(tab==='qgs')tbl=`<table class="il-tbl"><thead><tr><th></th><th>Vaga</th><th>QG</th><th>Local</th><th>Pontos</th><th>Com erro</th></tr></thead><tbody>${p.qgs.map((q,i)=>`<tr><td><input type="checkbox" data-ilinc="qgs:${i}" ${q.skip?'':'checked'} ${exq(q.id)&&!st.upd?'disabled':''}></td><td class="il-code">${esc(q.doc.code)}${exq(q.id)?' <span class="il-muted">(já existe)</span>':''}</td><td>${esc(q.doc.name)}</td><td>${esc(q.doc.local)}</td><td>${q.doc.points.length}</td><td>${q.doc.points.filter(x=>x.bad).length||'—'}</td></tr>`).join('')}</tbody></table>`;
    if(tab==='occ')tbl=`<table class="il-tbl"><thead><tr><th>Vaga</th><th>Facção</th><th>Zero</th><th>Situação</th><th>Origem</th></tr></thead><tbody>${p.occ.map(x=>`<tr><td class="il-code">${esc(x.doc.org)}</td><td>${esc(x.doc.fac)}</td><td>${esc(x.doc.zeroName)}</td><td>${x.doc.closed?'Anterior':'Atual'}</td><td class="il-muted">${esc(x.doc.src.sheet)} linha ${x.doc.src.row}</td></tr>`).join('')}</tbody></table>`;
    if(tab==='met')tbl=`<div style="padding:10px 0"><label class="switch" style="color:var(--fg)"><input type="checkbox" data-ilmet="1" ${p.skipMet?'':'checked'}> Importar as métricas</label></div><table class="il-tbl"><thead><tr><th>Mês</th><th>Facções</th><th>Dias</th><th>Leituras</th><th>Horários</th></tr></thead><tbody>${mper.map(ym=>{const ds=Object.values(M.docs).filter(d=>d.period===ym);const days=new Set(ds.flatMap(d=>Object.keys(d.days)));const n=ds.reduce((s,d)=>s+Object.values(d.days).reduce((a,h)=>a+Object.keys(h).length,0),0);return `<tr><td><b>${ilPerLabel(ym)}</b>${IL.periods.has(ym)?' <span class="il-muted">(já existe: só entram leituras novas)</span>':''}</td><td class="tnum">${ds.length}</td><td class="tnum">${days.size}</td><td class="tnum">${n}</td><td>${M.periods[ym].hours.join(' · ')}</td></tr>`}).join('')||'<tr><td colspan="5" class="il-muted">Nenhuma aba de métricas encontrada.</td></tr>'}</tbody></table>`;
    if(tab==='issues')tbl=`<div style="border:1px solid var(--line-2);border-radius:12px;background:var(--bg)">${p.issues.map(x=>`<div class="il-issue"><b>${esc(x.sheet)}</b><span class="il-muted">${x.row?'linha '+x.row:''}</span><span>${esc(x.msg)}</span></div>`).join('')||'<div class="il-issue">Nenhum problema encontrado.</div>'}</div>`;
    body=`<p style="margin-top:0">Prévia de <b>${esc(p.file)}</b>. Confira antes de gravar. Registros que já existem no painel não são alterados.</p>
    <div class="il-tabs">${tb('orgs','Organizações',p.orgs.length)}${tb('qgs','QGs',p.qgs.length)}${tb('occ','Histórico',p.occ.length)}${tb('met','Métricas',nread)}${tb('issues','Problemas',p.issues.length)}</div>
    <div class="il-tw" style="max-height:52vh">${tbl}</div>
    <p class="il-muted" style="margin-bottom:0">Serão criadas ${p.orgs.filter(o=>!o.skip&&!ex(o.id)).length} organizações novas, ${p.qgs.filter(q=>!q.skip&&!exq(q.id)).length} QGs novos e ${p.skipMet?0:nread} leituras de métricas${skipOcc&&!st.upd?`; ${skipOcc} registro(s) de histórico de vagas que já existem ficam de fora`:''}. Corrija os problemas na ficha de cada organização depois de importar. Cada registro guarda a aba e a linha de origem, e a importação pode ser desfeita.</p>`}
  return `<div class="il-box"><div class="il-bh"><h2>Importar planilha</h2><span class="sp"></span>${st.running?'':'<button class="btn ghost" data-ilclose="1">✕</button>'}</div><div class="il-bb">${body}</div>
  ${p&&!st.running?`<div class="il-acts"><button type="button" class="btn ghost" data-ilimpreset="1">Escolher outro arquivo</button><button type="button" class="btn primary" data-ilimpgo="1">Importar</button></div>`:''}</div>`}
/* ---------- métricas: leitura das planilhas ---------- */
var IL_PREF={armas:'Armas',municao:'Municao',lavagem:'Lavagem',drogas:'Drogas',contrabando:'Contrabando',gueto:'Gueto',desmanche:'Desmanche',mercadooculto:'MercadoOculto',mercado:'MercadoOculto',medicoilegal:'MedicoIlegal',ilmedico:'MedicoIlegal'};
var IL_MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
function ilPerLabel(ym){const [y,m]=ym.split('-');return IL_MES[+m-1]+' '+y}
function ilIsHour(v){return typeof v==='string'&&/^\s*\d{1,2}(h|:\d{2})\s*$/i.test(v)}
function ilHourNorm(v){v=String(v).trim();const m=v.match(/^(\d{1,2})(?:h|:(\d{2}))$/i);return m?m[1].padStart(2,'0')+':'+(m[2]||'00'):v}
function ilHourOrd(h){const n=+h.slice(0,2);return (n<6?n+24:n)*60+(+h.slice(3)||0)}
function ilHeadDate(v,year){if(typeof v==='number'&&v>40000&&v<60000)return ilXDate(v);
  if(typeof v==='string'){const m=v.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);if(m){const y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):year;return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}}return null}
function ilCodeNorm(c){c=String(c||'').trim();const m=c.match(/^(.*?)[\s_-]*0*(\d+)$/);if(!m)return null;const k=ilKey(m[1]);const p=IL_PREF[k];if(!p)return null;return p+String(+m[2]).padStart(2,'0')}
function ilBuildMetrics(wb,plan){
  const out={docs:{},periods:{},goals:{},conflicts:0,sheets:[]};const year=String(new Date().getFullYear());
  const add=(sheet,row,msg)=>plan.issues.push({sheet,row,msg});
  for(const [name,rows] of Object.entries(wb)){const k=ilKey(name);if(!/metric/.test(k)||/strem/.test(k))continue;
    let dr=-1;for(let i=0;i<4;i++){const r=rows[i]||[];if(r.filter(v=>ilHeadDate(v,year)).length>=2){dr=i;break}}if(dr<0)continue;
    let hr=-1,best=1;for(let i=dr+1;i<dr+4;i++){const c=(rows[i]||[]).filter(ilIsHour).length;if(c>best){best=c;hr=i}}if(hr<0)continue;
    const D=rows[dr]||[],H=rows[hr]||[];const map=[];let cur=null;const maxc=Math.max(D.length,H.length);
    for(let j=1;j<maxc;j++){const d=ilHeadDate(D[j],year);if(d)cur=d;else if(typeof D[j]==='string'&&D[j].trim())cur=null;map[j]=cur&&ilIsHour(H[j])?{d:cur,h:ilHourNorm(H[j])}:null}
    let n=0,bad=0;
    for(let i=hr+1;i<rows.length;i++){const r=rows[i];if(!r||typeof r[0]!=='string')continue;const raw=r[0].trim();if(/^total/i.test(raw))continue;const code=ilCodeNorm(raw);if(!code){if(/\d/.test(raw)){bad++}continue}
      for(let j=1;j<r.length;j++){const c=map[j];const v=r[j];if(!c||typeof v!=='number')continue;const ym=c.d.slice(0,7);const id=ym+'__'+code;
        const doc=out.docs[id]||(out.docs[id]={period:ym,code,days:{},src:{sheet:name}});const day=doc.days[c.d]||(doc.days[c.d]={});
        if(day[c.h]!=null){if(day[c.h]!==v)out.conflicts++;continue}day[c.h]=v;n++;
        const p=out.periods[ym]||(out.periods[ym]={hours:[]});if(!p.hours.includes(c.h))p.hours.push(c.h)}}
    if(n)out.sheets.push({name,n});if(bad)add(name,'',`${bad} linha(s) com nome de facção que não reconheci — não importadas.`)}
  for(const p of Object.values(out.periods))p.hours.sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));
  if(out.conflicts)plan.issues.push({sheet:'Métricas',row:'',msg:`${out.conflicts} leitura(s) do mesmo dia e horário aparecem em duas abas com valores diferentes. Ficou o valor da primeira aba.`});
  const rs=wb['Resumo Semanal'];if(rs){for(const r of rs){if(!r||typeof r[1]!=='string'||typeof r[2]!=='number'||typeof r[3]!=='number'||r[0]==='Facção')continue;const seg=IL_SEGN[ilKey(r[1])]||r[1];out.goals[seg]={min:r[2],ideal:r[3]}}}
  return out}

/* ---------- métricas: página ---------- */
function ilGoal(seg){const g=IL.goals.get('segmentos');return g&&g.list?g.list[seg]:null}
function ilTone(v,seg){const g=ilGoal(seg);if(v==null||!g)return '';return v<g.min?'var(--bad)':v<g.ideal?'var(--warn)':'var(--ok)'}
function ilAvg(a){return a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length*10)/10:null}
function ilMetRows(ym){
  const docs=[...IL.metrics.values()].filter(d=>d.period===ym);const by=new Map(docs.map(d=>[d.code,d]));
  const codes=new Set([...by.keys(),...[...IL.orgs.values()].filter(o=>o.status==='ativa').map(o=>o.id)]);
  const q=ilKey(IL.mQ);
  return [...codes].map(code=>{const o=IL.orgs.get(code);return{code,seg:o?.seg||ilSegOf(code),fac:o?.fac||'',doc:by.get(code)}})
    .filter(r=>(!IL.mSeg||r.seg===IL.mSeg)&&(!q||ilKey(r.code+' '+r.fac).includes(q))).sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true}))}
function ilMonthDays(ym){const [y,m]=ym.split('-').map(Number);const n=new Date(y,m,0).getDate();return Array.from({length:n},(_,i)=>`${ym}-${String(i+1).padStart(2,'0')}`)}
function ilMetFull(m,embed){
  const pers=[...IL.periods.keys()].sort();if(!IL.mPer||!IL.periods.has(IL.mPer))IL.mPer=pers[pers.length-1]||'';
  const ym=IL.mPer,w=ilCan('metas');
  const tabs=`<div class="il-tabs">${pers.map(p=>`<button data-ilper="${p}" aria-pressed="${p===ym}">${ilPerLabel(p)}</button>`).join('')}${w?'<button data-ilnewper="1">+ Novo mês</button>':''}</div>`;
  if(!ym)return `<div class="il-page">${ilHead(m,ilImpBtn())}${tabs}<div class="il-note">Nenhum mês de métricas ainda. ${w?'Use “+ Novo mês” para começar a lançar, ou importe a planilha de métricas.':''}</div>${IL.newPer?ilNewPerForm():''}</div>`;
  const per=IL.periods.get(ym)||{hours:[]};const hours=(per.hours||[]).slice().sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));const rows=ilMetRows(ym);const days=ilMonthDays(ym);
  const all=rows.flatMap(r=>Object.values(r.doc?.days||{}).flatMap(d=>Object.values(d)));
  const daysWith=new Set(rows.flatMap(r=>Object.keys(r.doc?.days||{})));
  const segs=[...new Set([...IL.orgs.values()].map(o=>o.seg).filter(Boolean))].sort();
  const views=[['dias','Por dia'],['horas','Por horário'],['semanas','Semanas e metas'],...(w?[['lancar','Lançar leituras']]:[]),['metas','Metas por segmento']];
  let body='';
  if(IL.mView==='dias'){const shown=days;
    body=`<div class="il-tw"><table class="il-tbl il-met"><thead><tr><th>Facção</th><th>Média</th><th>Pico</th>${shown.map(d=>`<th class="tnum">${d.slice(8)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>{const vals=Object.values(r.doc?.days||{}).flatMap(d=>Object.values(d));const a=ilAvg(vals),pk=vals.length?Math.max(...vals):null;
      return `<tr><td><span class="il-code">${esc(r.code)}</span> <span class="il-muted">${esc(r.fac)}</span></td><td class="tnum" style="color:${ilTone(a,r.seg)};font-weight:700">${a??'—'}</td><td class="tnum">${pk??'—'}</td>${shown.map(d=>{const x=r.doc?.days?.[d];const v=x?ilAvg(Object.values(x)):null;return `<td class="tnum ${w?'il-cell':''}" ${w?`data-ilmday="${esc(r.code)}|${d}"`:''} style="color:${ilTone(v,r.seg)}" title="${x?esc(Object.entries(x).sort((a,b)=>ilHourOrd(a[0])-ilHourOrd(b[0])).map(([h,n])=>h+': '+n).join(' · ')):''}">${v==null?'<span class="il-muted">·</span>':Math.round(v)}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>
    <p class="il-muted" style="font-size:12.5px">Cada dia mostra a média das leituras daquele dia. Passe o mouse para ver hora a hora${w?' e clique no dia para corrigir as leituras':''}. Cores: <span style="color:var(--bad)">abaixo da meta mínima</span>, <span style="color:var(--warn)">entre a mínima e a ideal</span>, <span style="color:var(--ok)">meta ideal</span>.</p>`}
  else if(IL.mView==='horas'){
    body=`<div class="il-tw"><table class="il-tbl il-met"><thead><tr><th>Facção</th>${hours.map(h=>`<th class="tnum">${h}</th>`).join('')}<th>Média</th></tr></thead><tbody>${rows.map(r=>{const vals=[];
      const cells=hours.map(h=>{const v=Object.values(r.doc?.days||{}).map(d=>d[h]).filter(x=>typeof x==='number');vals.push(...v);const a=ilAvg(v);return `<td class="tnum" style="color:${ilTone(a,r.seg)}">${a??'<span class="il-muted">·</span>'}</td>`}).join('');
      const a=ilAvg(vals);return `<tr><td><span class="il-code">${esc(r.code)}</span> <span class="il-muted">${esc(r.fac)}</span></td>${cells}<td class="tnum" style="font-weight:700;color:${ilTone(a,r.seg)}">${a??'—'}</td></tr>`}).join('')}</tbody></table></div>
    <p class="il-muted" style="font-size:12.5px">Média de jogadores em cada horário de verificação, considerando todos os dias do mês com leitura.</p>`}
  else if(IL.mView==='semanas'){const wk=[];for(let i=0;i<days.length;i+=7)wk.push(days.slice(i,i+7));
    body=`${wk.map((ds,k)=>{const from=ds[0],to=ds[ds.length-1];return `<div class="il-sec"><h3>Semana ${k+1} — ${ilFmtD(from)} a ${ilFmtD(to)}</h3><div class="il-tw"><table class="il-tbl"><thead><tr><th>Facção</th><th>Segmento</th><th>Meta mín. / ideal</th><th>Leituras</th><th>Média</th><th>Pico</th><th>Situação</th><th>Abaixo de 15 online</th></tr></thead><tbody>${rows.map(r=>{const v=ds.flatMap(d=>Object.values(r.doc?.days?.[d]||{}));const a=ilAvg(v),pk=v.length?Math.max(...v):null;const g=ilGoal(r.seg);
      const st=!v.length?['Sem dados','#8e96bd']:!g?['Sem meta','#8e96bd']:a<g.min?['Abaixo da meta','#f0525b']:a<g.ideal?['Na meta mínima','#f2b01e']:['Meta ideal','#22c55e'];
      return `<tr><td><span class="il-code">${esc(r.code)}</span> <span class="il-muted">${esc(r.fac)}</span></td><td>${esc(r.seg)}</td><td class="tnum">${g?g.min+' / '+g.ideal:'—'}</td><td class="tnum">${v.length}</td><td class="tnum" style="font-weight:700">${a??'—'}</td><td class="tnum">${pk??'—'}</td><td><span class="il-st" style="--c:${st[1]}">${st[0]}</span></td><td>${v.length&&pk<15?'<span class="il-st" style="--c:#f0525b">Sim</span>':'—'}</td></tr>`}).join('')}</tbody></table></div></div>`}).join('')}
    <p class="il-muted" style="font-size:12.5px">Semanas em blocos de 7 dias a partir do dia 1. A situação compara a média da semana com a meta do segmento. “Abaixo de 15 online” usa o pico da semana.</p>`}
  else if(IL.mView==='lancar'){const d=IL.mDay&&IL.mDay.startsWith(ym)?IL.mDay:(days.find(x=>x===todayISO())||days[0]);IL.mDay=d;
    body=`<form id="ilMetF"><div class="il-flt"><label class="il-muted" style="display:flex;align-items:center;gap:8px">Dia <input type="date" id="ilMDay" value="${d}" min="${days[0]}" max="${days[days.length-1]}"></label><span class="il-muted" style="align-self:center">Deixe em branco onde não houve leitura.</span><span style="flex:1"></span><button type="button" class="btn" data-ilmpaste="1" title="Cole o relatório do servidor e lance todas as leituras de uma vez">📋 Colar relatório</button></div>
    <div class="il-tw"><table class="il-tbl il-met"><thead><tr><th>Facção</th>${hours.map(h=>`<th class="tnum">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td><span class="il-code">${esc(r.code)}</span> <span class="il-muted">${esc(r.fac)}</span></td>${hours.map(h=>{const v=r.doc?.days?.[d]?.[h];return `<td><input class="il-num" type="number" min="0" step="1" data-ilmc="${esc(r.code)}" data-ilmh="${h}" value="${v??''}"></td>`}).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="il-acts" style="border:0;padding:12px 0"><button class="btn primary" ${IL.busy?'disabled':''}>Salvar leituras de ${ilFmtD(d)}</button></div></form>`}
  else if(IL.mView==='metas'){const g=IL.goals.get('segmentos')?.list||{};const segAll=[...new Set([...Object.values(IL_SEGN),...Object.keys(g)])];
    body=`<form id="ilGoalF"><div class="il-tw" style="max-width:640px"><table class="il-tbl"><thead><tr><th>Segmento</th><th>Meta mínima</th><th>Meta ideal</th></tr></thead><tbody>${segAll.map(sg=>`<tr><td>${esc(sg)}</td><td><input class="il-num" type="number" min="0" name="min:${esc(sg)}" value="${g[sg]?.min??''}" ${S.isAdmin?'':'disabled'}></td><td><input class="il-num" type="number" min="0" name="ideal:${esc(sg)}" value="${g[sg]?.ideal??''}" ${S.isAdmin?'':'disabled'}></td></tr>`).join('')}</tbody></table></div>
    ${S.isAdmin?`<div class="il-acts" style="border:0;padding:12px 0;justify-content:flex-start"><button class="btn primary">Salvar metas</button></div>`:'<p class="il-muted">Só administradores alteram as metas.</p>'}</form>`}
  return `<div class="${embed?'':'il-page'}">${embed?'':ilHead(m,ilImpBtn())+tabs}${IL.newPer?ilNewPerForm():''}
  <div class="il-mini"><span>Mês<b>${ilPerLabel(ym)}</b></span><span>Facções<b class="tnum">${rows.length}</b></span><span>Dias com leitura<b class="tnum">${daysWith.size}</b></span><span>Leituras<b class="tnum">${all.length}</b></span><span>Média geral<b class="tnum">${ilAvg(all)??'—'}</b></span><span>Horários<b>${hours.join(' · ')||'—'}</b></span></div>
  <div class="il-flt"><div class="il-tabs" style="margin:0">${views.map(([id,n])=>`<button data-ilmview="${id}" aria-pressed="${IL.mView===id}">${n}</button>`).join('')}</div>
    ${IL.mView!=='metas'?`<input id="ilMQ" type="search" list="ilMList" placeholder="🔍 Pesquisar facção (nome ou código)…" value="${esc(IL.mQ)}" style="max-width:340px"><datalist id="ilMList">${[...IL.orgs.values()].sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true})).map(o=>`<option value="${esc(o.fac?o.fac:o.code)}">${esc(o.code)}</option>`).join('')}</datalist>${IL.mQ?'<button class="btn ghost sm" data-ilmclear="1">Limpar</button>':''}<select id="ilMSeg"><option value="">Todos os segmentos</option>${segs.map(sg=>`<option ${IL.mSeg===sg?'selected':''}>${esc(sg)}</option>`).join('')}</select>`:''}</div>
  ${IL.mQ&&rows.length===1&&IL.mView!=='metas'?ilFacSummary(rows[0].code):''}${IL.mQ&&!rows.length?'<div class="il-note">Nenhuma facção encontrada com essa pesquisa.</div>':''}
  ${body}</div>`}
function ilNewPerForm(){const pers=[...IL.periods.keys()].sort();const last=pers[pers.length-1];let nx=todayISO().slice(0,7);
  if(last){let [y,m]=last.split('-').map(Number);m++;if(m>12){m=1;y++}nx=y+'-'+String(m).padStart(2,'0');if(IL.periods.has(todayISO().slice(0,7))===false&&todayISO().slice(0,7)>last)nx=todayISO().slice(0,7)}
  const hrs=last?(IL.periods.get(last).hours||[]):['14:10','15:10','18:10','19:10','20:10','21:10','22:10','23:10'];
  return `<form class="il-note" id="ilPerF" style="margin-bottom:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end"><label class="il-form" style="display:flex;flex-direction:column;gap:5px">Mês<input type="month" name="ym" value="${nx}" required></label><label class="il-form" style="display:flex;flex-direction:column;gap:5px;flex:1;min-width:280px">Horários de verificação (separados por vírgula)<input name="hours" value="${esc(hrs.join(', '))}"></label><button class="btn primary">Criar mês</button><button type="button" class="btn ghost" data-ilnewper="0">Cancelar</button></form>`}
async function ilSaveDay(form){
  const d=IL.mDay;const ym=d.slice(0,7);const per=IL.periods.get(ym);if(!per)return;const by=new Map();let ch=0;
  form.querySelectorAll('[data-ilmc]').forEach(i=>{const code=i.dataset.ilmc,h=i.dataset.ilmh;const v=i.value===''?null:Math.max(0,Math.round(+i.value));const id=ym+'__'+code;
    const doc=by.get(id)||JSON.parse(JSON.stringify(IL.metrics.get(id)||{period:ym,code,days:{}}));const day=doc.days[d]||{};const old=day[h]??null;if(old===v)return;
    if(v==null)delete day[h];else day[h]=v;if(Object.keys(day).length)doc.days[d]=day;else delete doc.days[d];by.set(id,doc);ch++});
  if(!ch){toast('Nada mudou');return}
  IL.busy=true;render();
  try{for(const [id,doc] of by){doc.editedAt=Date.now();await ilPut('metrics',id,doc)}await ilAudit('metrics',ym,'lancar',{},`Leituras de ${ilFmtD(d)}: ${ch} valor(es)`);toast(`${ch} leitura(s) salva(s)`)}catch(e){toast('Não foi possível salvar: '+(e.message||e))}
  IL.busy=false;render()}

/* ---------- importação (planilha e dados iniciais) ---------- */
async function ilPool(items,n,fn){let i=0;const run=async()=>{while(i<items.length){const k=i++;await fn(items[k],k)}};await Promise.all(Array.from({length:Math.min(n,items.length)},run))}
async function ilImportGo(plan,batch,quiet){
  const st=IL.imp||(IL.imp={});const p=plan||st.plan;batch=batch||ilNewId('imp');const by=quiet?{nick:'Carga inicial da planilha'}:actor();const created={orgs:[],qgs:[],occ:[],metrics:[],metperiods:[],metgoals:[]};const merged={};
  const orgs=p.orgs.filter(o=>!o.skip&&!IL.orgs.has(o.id)),qgs=p.qgs.filter(q=>!q.skip&&!IL.qgs.has(q.id));const okOrg=new Set(orgs.map(o=>o.id));
  const occ=p.occ.filter(x=>okOrg.has(x.doc.org));const M=p.metrics||{docs:{},periods:{},goals:{}};const mdocs=p.skipMet?[]:Object.entries(M.docs);const pers=p.skipMet?[]:Object.entries(M.periods);
  st.running=true;st.total=orgs.length+qgs.length+occ.length+mdocs.length+pers.length+2;st.done=0;ilModalRender();ilSeedBar();
  const step=()=>{st.done++;if(st.done%4===0||st.done===st.total){ilModalRender();ilSeedBar()}};
  const counts=()=>({orgs:created.orgs.length,qgs:created.qgs.length,occ:created.occ.length,metrics:created.metrics.length+Object.keys(merged).length});
  try{
    await ilPut('imports',batch,{at:Date.now(),by,file:p.file,running:true,created,counts:counts(),issues:p.issues.length});
    await ilPool(orgs,4,async o=>{await ilPut('orgs',o.id,{...o.doc,src:{...o.doc.src,batch,file:p.file},createdAt:Date.now(),updatedAt:Date.now()});created.orgs.push(o.id);step()});
    await ilPool(qgs,4,async q=>{await ilPut('qgs',q.id,{...q.doc,src:{...q.doc.src,batch,file:p.file},createdAt:Date.now(),updatedAt:Date.now()});created.qgs.push(q.id);step()});
    await ilPool(occ,4,async x=>{const id=ilNewId('o');await ilPut('occ',id,{...x.doc,by:{nick:'Importação da planilha'},src:{...x.doc.src,batch,file:p.file},createdAt:Date.now()});created.occ.push(id);step()});
    await ilPool(pers,2,async ([ym,pp])=>{const cur=IL.periods.get(ym);if(!cur){await ilPut('metperiods',ym,{label:ilPerLabel(ym),hours:pp.hours,createdAt:Date.now(),src:{batch,file:p.file}});created.metperiods.push(ym)}
      else{const hrs=[...new Set([...(cur.hours||[]),...pp.hours])].sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));if(hrs.length!==(cur.hours||[]).length)await ilPut('metperiods',ym,{...cur,hours:hrs})}step()});
    await ilPool(mdocs,4,async ([id,doc])=>{const cur=IL.metrics.get(id);
      if(!cur){await ilPut('metrics',id,{...doc,src:{...doc.src,batch,file:p.file},createdAt:Date.now()});created.metrics.push(id)}
      else{const nx=JSON.parse(JSON.stringify(cur));const add=[];for(const [d,hs] of Object.entries(doc.days))for(const [h,v] of Object.entries(hs)){if(nx.days?.[d]?.[h]!=null)continue;(nx.days[d]=nx.days[d]||{})[h]=v;add.push(d+'|'+h)}
        if(add.length){await ilPut('metrics',id,nx);merged[id]=add}}step()});
    if(M.goals&&Object.keys(M.goals).length&&!IL.goals.has('segmentos')){await ilPut('metgoals','segmentos',{list:M.goals,src:{batch,file:p.file}});created.metgoals.push('segmentos')}step();
    await ilPut('imports',batch,{at:Date.now(),by,file:p.file,running:false,created,merged,counts:counts(),issues:p.issues.length});step();
    if(!quiet){toast('Importação concluída');IL.imp=null;IL.modal=null;ilClose();S.view='mod:org';render()}else{IL.imp=null;ilSeedBar();toast('Dados da planilha carregados');render()}}
  catch(e){st.running=false;st.err='A importação parou: '+(e.message||e)+'. O que já foi gravado pode ser desfeito na lista de importações.';st.plan=null;
    try{await ilPut('imports',batch,{at:Date.now(),by,file:p.file,running:false,partial:true,created,merged,counts:counts()})}catch(_){}ilModalRender();if(quiet){IL.imp=null;ilSeedBar();toast('A carga inicial parou: '+(e.message||e))}}}
async function ilUndo(id){
  const h=IL.imports.get(id);if(!h)return;let kept=0,del=0;const MAPK={orgs:'orgs',qgs:'qgs',occ:'occ',metrics:'metrics',metperiods:'periods',metgoals:'goals'};
  try{for(const [col,ids] of Object.entries(h.created||{}))for(const d of ids){const cur=IL[MAPK[col]]?.get(d);if(!cur)continue;if(cur.editedAt||(cur.src&&cur.src.batch&&cur.src.batch!==id)){kept++;continue}await ilDel(col,d);del++}
    for(const [d,keys] of Object.entries(h.merged||{})){const cur=IL.metrics.get(d);if(!cur)continue;const nx=JSON.parse(JSON.stringify(cur));for(const k of keys){const [day,hr]=k.split('|');if(nx.days[day]){delete nx.days[day][hr];if(!Object.keys(nx.days[day]).length)delete nx.days[day]}}await ilPut('metrics',d,nx);del++}
    await ilPut('imports',id,{...h,undone:true,undoneAt:Date.now(),undoneBy:actor()});toast(`Importação desfeita: ${del} registro(s) removido(s)${kept?`, ${kept} editado(s) depois foram mantidos`:''}`)}catch(e){toast('Não foi possível desfazer: '+(e.message||e))}
  ilModalRender();render()}
async function ilSeedVip(seed){if(IL.seedingVip)return;IL.seedingVip=true;let n=0;
  try{for(const o of seed.orgs||[]){const cur=IL.orgs.get(o.id);if(!cur||cur.vip||!o.doc.vip)continue;const next={...cur,vip:o.doc.vip,updatedAt:Date.now()};delete next.id;await ilPut('orgs',o.id,next);n++}
    await ilPut('imports','carga-vip-v1',{at:Date.now(),by:{nick:'Carga inicial da planilha'},file:'Ilegal Oasis 3.0 Oficial.xlsx (VIPs)',running:false,created:{},counts:{orgs:0,qgs:0,occ:0},note:n+' fichas receberam VIP, rádio, Baú/Craft e Feirão'});if(n)toast('VIPs e rádios carregados em '+n+' fichas');render()}catch(e){IL.seedingVip=false}}
/* carga inicial: dados das planilhas embutidos na página, gravados uma única vez por um administrador */
var IL_SEED_ID='carga-inicial-v1';
function ilSeed(){if(ilSeed.v!==undefined)return ilSeed.v;const el=document.getElementById('ilSeed');if(!el)return null;try{ilSeed.v=JSON.parse(el.textContent)}catch(e){ilSeed.v=null}return ilSeed.v}
document.addEventListener('DOMContentLoaded',()=>setTimeout(ilAutoSeed,50));
var IL_USERS=[{key:'u-fabi',user:'Fabi',nick:'Fabi',role:'admin',areas:[],salt:'183b567621b5f2aee2f00fd4',hash:'1dd2973622edbcd6214dbd753beb149de12a7099ccbad6919e053235c5b745ef'},
 {key:'u-savio',user:'Savio',nick:'Savio',role:'func',areas:'all',salt:'96d5aa19693abfae57fa910d',hash:'c4b717718db60c04aac6b932bdf4fb1919a30dacde7353017c9e8ee989b17cb4'}];
async function ilSeedUsers(){if(HOSTED||IL.seedingUsers||!S.db||IL.db.mem||!S.claudeAdmin||!S.loginsReady||!IL.loaded.imports||IL.imports.has('carga-usuarios-v1'))return;IL.seedingUsers=true;
  try{for(const u of IL_USERS){const cur=(S.logins||[]).find(x=>x.id===u.key);const base=cur?(({id,...r})=>r)(cur):{at:Date.now()};
      await S.db.doc('logins/'+u.key).set({...base,user:u.user,nick:base.nick||u.nick,role:u.role,areas:u.areas==='all'?AREAS.map(a=>a.id):(base.areas||u.areas),salt:u.salt,hash:u.hash,active:true})}
    await ilPut('imports','carga-usuarios-v1',{at:Date.now(),by:{nick:'Configuração inicial'},file:'Usuários Fabi e Savio',running:false,created:{},counts:{orgs:0,qgs:0,occ:0}});toast('Usuários Fabi e Savio prontos')}catch(e){IL.seedingUsers=false}}
function ilAutoSeed(){
  try{ilSeedUsers()}catch(e){}try{ilSeedRoles()}catch(e){}
  if(IL.seeding||!IL.db)return;const need=['orgs','imports','qgs','metrics','metperiods','metgoals'];if(!need.every(c=>IL.loaded[c]===true))return;
  if(!(IL.db.mem||S.claudeAdmin)||!S.canWrite)return;const seed=ilSeed();if(!seed)return;
  if(IL.imports.has(IL_SEED_ID)){const hv=IL.imports.get(IL_SEED_ID);if(!hv.running&&!IL.imports.has('carga-vip-v1'))ilSeedVip(seed);return}
  IL.seeding=true;IL.imp={};ilImportGo(JSON.parse(JSON.stringify(seed)),IL_SEED_ID,true)}
function ilSeedBar(){let el=$('#ilSeedBar');const st=IL.imp;if(!IL.seeding||!st||!st.running||IL.modal){if(el&&(!st||!st.running))el.remove();return}
  if(!el){el=document.createElement('div');el.id='ilSeedBar';el.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:90;background:var(--panel);border:1px solid var(--accent);border-radius:12px;padding:12px 16px;min-width:340px;box-shadow:0 20px 50px -10px rgba(0,0,0,.6)';document.body.appendChild(el)}
  el.innerHTML=`<b>Carregando os dados da planilha…</b> <span class="il-muted tnum">${st.done||0} de ${st.total||0}</span><div class="il-prog"><i style="width:${st.total?Math.round(st.done/st.total*100):0}%"></i></div><small class="il-muted">Só acontece uma vez. Pode continuar usando o painel.</small>`}

/* ---------- edição direta (ficha, coordenadas, roupas, métricas) ---------- */
var IL_OF={fac:{l:'Nome da facção'},phone:{l:'Telefone in-game',t:'tel'},status:{l:'Status',t:'st'},seg:{l:'Segmento / produto',t:'seg',ro:1},cls:{l:'Classificação',t:'sel',o:['','Free','Donate']},local:{l:'Localidade',ro:1},qg:{l:'QG vinculado',ro:1},
  contingent:{l:'Contingente',t:'num'},since:{l:'Data de entrada',t:'date'},staff:{l:'Responsável da equipe'},streamer:{l:'Streamer',t:'bool'},missions:{l:'Missões'},
  'zero.name':{l:'Nome do Zero'},'zero.id':{l:'ID do Zero'},'zero.discord':{l:'Discord do Zero'},leaders:{l:'Lideranças adicionais',t:'leaders'},
  uniform:{l:'Uniforme'},backpack:{l:'Mochila'},color:{l:'Cor'},carColor:{l:'Cor do veículo'},notes:{l:'Observações',t:'area'},
  'vip.main':{l:'VIP principal',t:'vip1'},'vip.second':{l:'VIP secundário',t:'vipn'},'vip.radios':{l:'Rádio personalizada (frequências)'},'vip.notes':{l:'Observações do VIP',t:'area'}};
function ilGet(o,k){return k.split('.').reduce((x,p)=>x==null?x:x[p],o)}
function ilShow(o,k){const v=ilGet(o,k);const d=IL_OF[k];
  if(d.t==='st')return ilSt(v);if(d.t==='bool')return v?'Sim':'Não';if(d.t==='date')return v?ilFmtD(v):'';
  if(d.t==='leaders')return esc((v||[]).map(l=>[l.name,l.id&&('ID '+l.id),l.discord].filter(Boolean).join(' · ')).join(' | '));return v==null?'':esc(v)}
function ilField(o,k,cls){const d=IL_OF[k];const md=IL.modal;const w=ilCan('org');
  if(md&&md.ed===k){const v=ilGet(o,k);let inp;
    if(d.t==='st')inp=`<select id="ilEdIn">${IL_ST.map(s=>`<option value="${s.id}" ${v===s.id?'selected':''}>${s.name}</option>`).join('')}</select>`;
    else if(d.t==='seg')inp=`<select id="ilEdIn">${Object.values(IL_SEGN).map(s=>`<option ${v===s?'selected':''}>${s}</option>`).join('')}</select>`;
    else if(d.t==='sel')inp=`<select id="ilEdIn">${d.o.map(s=>`<option value="${s}" ${v===s?'selected':''}>${s||'—'}</option>`).join('')}</select>`;
    else if(d.t==='vipn')inp=ilVipPicker(v);
    else if(d.t==='vip1'){const cur=String(v||'').trim();const none=!cur||/^sem vip$/i.test(cur);const {sel,extra}=ilVipParse(cur);const one=sel.size===1&&!extra.length?[...sel][0]:null;const exact=IL_VIPN.find(n=>ilKey(n)===ilKey(cur));const pick=none?'Sem VIP':exact||one||cur;
      inp=`<select id="ilEdIn">${pick!=='Sem VIP'&&!IL_VIPN.includes(pick)?`<option value="${esc(pick)}" selected>${esc(pick)} (atual)</option>`:''}${IL_VIPN.map(n=>`<option value="${esc(n)}" ${pick===n?'selected':''}>${esc(n)}</option>`).join('')}<option value="Sem VIP" ${pick==='Sem VIP'?'selected':''}>Nenhum VIP</option></select>`}
    else if(d.t==='tel')inp=`<input id="ilEdIn" class="il-tel" inputmode="numeric" maxlength="7" placeholder="666-666" value="${esc(v||'')}">`;
    else if(d.t==='bool')inp=`<select id="ilEdIn"><option value="0">Não</option><option value="1" ${v?'selected':''}>Sim</option></select>`;
    else if(d.t==='area'||d.t==='leaders')inp=`<textarea id="ilEdIn" rows="3" placeholder="${d.t==='leaders'?'Uma por linha: Nome; ID; Discord':''}">${esc(d.t==='leaders'?(v||[]).map(l=>[l.name,l.id,l.discord].join('; ')).join('\n'):(v||''))}</textarea>`;
    else inp=`<input id="ilEdIn" type="${d.t==='num'?'number':d.t==='date'?'date':'text'}" value="${esc(d.t==='date'?String(v||'').slice(0,10):v??'')}">`;
    return `<div class="${cls||''} il-editing"><small>${d.l}</small>${inp}<div class="il-edb"><button class="btn sm primary" data-ilsavef="1">Salvar</button><button class="btn sm ghost" data-ilcancelf="1">Cancelar</button>${/^zero\./.test(k)?'<span class="il-muted" style="font-size:11.5px">Correção de dados. Para trocar o Zero use “Entrada / saída / troca”.</span>':''}</div></div>`}
  const show=k==='qg'?esc(ilQgByIdName(o)||'—'):k==='local'?esc(ilQgF(o,'local')||'—'):k==='seg'?esc(ilQgF(o,'segx')||'—'):ilShow(o,k);
  if(d.ro)return `<div class="${cls||''}" title="Vem de QGs e CDS. Edite lá."><small>${d.l} <span class="il-muted" style="font-size:10.5px">· de QGs e CDS</span></small>${show||'<span class="il-muted">—</span>'}</div>`;
  return `<div class="${cls||''} ${w?'il-ed':''}" ${w?`data-iled="${k}" title="Clique para editar"`:''}><small>${d.l}${w?' <span class="il-pen">✎</span>':''}</small>${show||'<span class="il-muted">—</span>'}</div>`}
async function ilSaveField(){
  const md=IL.modal;const o=IL.orgs.get(md.id);const k=md.ed;const d=IL_OF[k];const vb=d&&d.t==='vipn'?$('#ilEdVip'):null;const el=vb?{value:[...vb.querySelectorAll('[data-ilvip]:checked')].map(i=>i.dataset.ilvip).join(', ')}:$('#ilEdIn');if(!o||!el)return;let v=el.value;
  if(d.t==='tel'){v=ilTelFmt(v);if(v===null){toast('Telefone deve ter 6 dígitos, ex.: 666-666');return}}
  else if(d.t==='num')v=v===''?null:+v;else if(d.t==='bool')v=v==='1';else if(d.t==='date')v=v||null;
  else if(d.t==='leaders')v=v.split('\n').map(l=>l.split(';').map(x=>x.trim())).filter(a=>a[0]).map(([name,id,discord])=>({name,id:id||'',discord:discord||''}));else v=String(v).trim();
  const next=JSON.parse(JSON.stringify(o));delete next.id;
  const parts=k.split('.');if(parts.length===2){next[parts[0]]={...(next[parts[0]]||{}),[parts[1]]:v}}else next[k]=v;
  if(JSON.stringify(ilGet(o,k)??null)===JSON.stringify(v??null)){md.ed=null;ilModalRender();return}
  next.updatedAt=next.editedAt=Date.now();
  try{await ilPut('orgs',o.id,next);
    if(/^zero\.|^fac$/.test(k)){const open=[...IL.occ.values()].filter(x=>x.org===o.id&&!x.closed);const f={'zero.name':'zeroName','zero.id':'zeroId','zero.discord':'zeroDiscord',fac:'fac'}[k];for(const x of open)await ilPut('occ',x.id,{...x,[f]:v,editedAt:Date.now()})}
    await ilAudit('orgs',o.id,'corrigir',{[k]:[ilGet(o,k)??null,v]},(IL_OF[k].l)+' alterado');toast('Salvo')}catch(e){toast('Não foi possível salvar: '+(e.message||e))}
  md.ed=null;ilModalRender();render()}

/* coordenadas editáveis */
function ilPtRow(q,p,i,w){const md=IL.modal;const ed=md&&md.pt&&md.pt.qg===q.id&&md.pt.i===i;
  if(ed){const x=i==='new'?{t:'Outro',label:'',c:''}:p;return `<div class="il-pt il-pted"><select id="ilPtT">${IL_PT.map(t=>`<option ${x.t===t?'selected':''}>${t}</option>`).join('')}${IL_PT.includes(x.t)?'':`<option selected>${esc(x.t)}</option>`}</select><div style="display:flex;gap:6px;min-width:0"><input id="ilPtL" placeholder="Rótulo (opcional)" value="${esc(x.label||'')}" style="width:150px"><input id="ilPtC" placeholder="x, y, z, direção" value="${esc(x.c||'')}" style="flex:1;min-width:0"></div><div style="display:flex;gap:6px"><button class="btn sm primary" data-ilptsave="1">Salvar</button><button class="btn sm ghost" data-ilptcancel="1">✕</button></div></div>`}
  return `<div class="il-pt ${p.bad?'bad':''}"><b>${esc(p.t)}${p.label?` <span class="il-muted">· ${esc(p.label)}</span>`:''}</b><span class="mono" title="${esc(p.c)}">${esc(p.c)}</span><div style="display:flex;gap:6px">${ilCopyBtn(p.c)}${w?`<button class="btn sm ghost" data-ilpted="${esc(q.id)}|${i}" title="Editar">✎</button><button class="btn sm ghost danger" data-ilptdel="${esc(q.id)}|${i}" title="Excluir">${md&&md.ptDel===q.id+'|'+i?'Excluir?':'🗑'}</button>`:''}</div></div>`}
function ilPointsHtml(q){const w=ilCan('qg');const md=IL.modal;const pts=q.points||[];
  return `<div class="il-pts">${pts.map((p,i)=>ilPtRow(q,p,i,w)).join('')}${md&&md.pt&&md.pt.qg===q.id&&md.pt.i==='new'?ilPtRow(q,null,'new',w):''}${!pts.length&&!(md&&md.pt&&md.pt.i==='new')?'<div class="il-muted">Nenhuma coordenada cadastrada.</div>':''}</div>${w?`<button class="btn sm" data-ilptadd="${esc(q.id)}" style="margin-top:8px">+ Adicionar coordenada</button>`:''}`}
async function ilSavePt(){
  const md=IL.modal;const q=IL.qgs.get(md.pt.qg);if(!q)return;const t=$('#ilPtT').value,label=$('#ilPtL').value.trim(),raw=$('#ilPtC').value.trim();
  if(!raw){toast('Informe a coordenada');return}const k=ilCoord(raw)||{c:raw,bad:true};const pt={t,label:label||k.label||'',c:k.c,bad:k.bad};
  const pts=JSON.parse(JSON.stringify(q.points||[]));const before=md.pt.i==='new'?null:pts[md.pt.i];if(md.pt.i==='new')pts.push(pt);else pts[md.pt.i]=pt;
  const next={...q,points:pts,updatedAt:Date.now(),editedAt:Date.now()};delete next.id;
  try{await ilPut('qgs',q.id,next);await ilAudit('qgs',q.id,'ponto',{[t]:[before?before.c:null,pt.c]},before?'Coordenada alterada: '+t:'Coordenada adicionada: '+t);toast(k.bad?'Salvo — confira o formato (x, y, z)':'Coordenada salva')}catch(e){toast('Não foi possível salvar: '+(e.message||e))}
  md.pt=null;ilModalRender();render()}
async function ilDelPt(qid,i){const q=IL.qgs.get(qid);if(!q)return;const pts=JSON.parse(JSON.stringify(q.points||[]));const [rm]=pts.splice(i,1);const next={...q,points:pts,updatedAt:Date.now(),editedAt:Date.now()};delete next.id;
  try{await ilPut('qgs',qid,next);await ilAudit('qgs',qid,'ponto',{[rm.t]:[rm.c,null]},'Coordenada excluída: '+rm.t);toast('Coordenada excluída')}catch(e){toast('Não foi possível excluir')}IL.modal.ptDel=null;ilModalRender();render()}
async function ilMakeQg(orgId){const o=IL.orgs.get(orgId);if(!o)return;if(ilQgsOfVaga(o).length){toast('Já existe QG com a vaga '+o.code+' em QGs e CDS.');return}const id=ilNewId('qg');
  await ilPut('qgs',id,{name:'QG '+o.code,vaga:o.code,segx:o.seg||'',local:'',img:'',notes:'',points:[],createdAt:Date.now(),updatedAt:Date.now()});
  await ilAudit('qgs',id,'criar',{},'QG criado pela ficha da '+o.code);IL.modal.pt={qg:id,i:'new'};ilModalRender();render()}

/* roupas: imagens coladas e links */
var IL_IMG={};
async function ilImg(id){if(IL_IMG[id]!==undefined)return IL_IMG[id];IL_IMG[id]=null;
  try{const s=await IL.db.doc('ilimgs/'+id).get();const v=s&&s.exists!==false&&s.data?s.data():null;IL_IMG[id]=v&&v.data?v.data:'';}catch(e){IL_IMG[id]=''}if(IL.modal)ilModalRender();return IL_IMG[id]}
function ilImgSrc(id){const v=IL_IMG[id];if(v===undefined){ilImg(id);return null}return v}
function ilOutfitHtml(o){const w=ilCan('org');const items=o.outfit||[];const md=IL.modal;
  const big=md&&md.big;const bigSrc=big?ilImgSrc(big):null;
  return `<div class="il-unif"><small class="il-muted">Fotos e links dos uniformes</small>
   ${big?`<div class="il-big"><img src="${bigSrc||''}" alt="Uniforme da ${esc(o.code)}">${bigSrc===''?'<div class="il-muted">Imagem não encontrada.</div>':''}<button class="btn sm" data-ilbig="">Fechar</button></div>`:''}
   <div class="il-outs">${items.map((it,i)=>it.k==='img'?(()=>{const s=ilImgSrc(it.id);return `<div class="il-out"><button class="il-th" data-ilbig="${esc(it.id)}" title="Ampliar">${s?`<img src="${s}" alt="">`:'<span class="il-muted">carregando…</span>'}</button>${it.note?`<small>${esc(it.note)}</small>`:''}${w?`<button class="il-x" data-iloutrm="${i}" title="Remover">✕</button>`:''}</div>`})()
     :`<div class="il-out il-outl"><a href="${esc(it.url)}" target="_blank" rel="noopener">🔗 ${esc(it.url.replace(/^https?:\/\//,'').slice(0,60))}</a>${w?`<button class="il-x" data-iloutrm="${i}" title="Remover">✕</button>`:''}</div>`).join('')||'<div class="il-muted">Nenhuma foto ou link de uniforme ainda.</div>'}</div>
   ${w?`<div class="il-paste" data-ilpaste="1" tabindex="0">📋 Clique aqui e cole (Ctrl+V) a foto do uniforme ou um link — ou <label class="il-lnk">escolha arquivos<input type="file" id="ilOutFile" accept="image/*" multiple hidden></label></div>
   <div style="display:flex;gap:8px;margin-top:8px"><input id="ilOutLink" placeholder="https://… (link do print, Imgur, Drive, Discord…)" style="flex:1"><button class="btn sm" data-iloutadd="1">Adicionar link</button></div>`:''}</div>`}
async function ilAddOutfit(orgId,files,urls){const o=IL.orgs.get(orgId);if(!o)return;const items=JSON.parse(JSON.stringify(o.outfit||[]));let n=0;
  try{for(const f of files||[]){if(!/^image\//.test(f.type))continue;const data=await ilShrinkImg(f,1100);const id=ilNewId('img');await IL.db.doc('ilimgs/'+id).set({data,org:orgId,at:Date.now(),by:actor()});IL_IMG[id]=data;items.push({k:'img',id,at:Date.now()});n++}
    for(const u of urls||[]){if(!/^https?:\/\/\S+$/i.test(u)){toast('Isso não parece um link (precisa começar com http)');continue}items.push({k:'link',url:u,at:Date.now()});n++}
    if(!n)return;const next={...o,outfit:items,updatedAt:Date.now(),editedAt:Date.now()};delete next.id;await ilPut('orgs',orgId,next);await ilAudit('orgs',orgId,'roupas',{},`${n} foto(s)/link(s) de uniforme adicionado(s)`);toast(n>1?n+' itens adicionados':'Adicionado')}
  catch(e){toast('Não foi possível adicionar: '+(e.message||e))}ilModalRender()}
async function ilRmOutfit(orgId,i){const o=IL.orgs.get(orgId);const items=JSON.parse(JSON.stringify(o.outfit||[]));const [rm]=items.splice(i,1);const next={...o,outfit:items,updatedAt:Date.now(),editedAt:Date.now()};delete next.id;
  try{await ilPut('orgs',orgId,next);if(rm&&rm.k==='img'){try{await IL.db.doc('ilimgs/'+rm.id).delete()}catch(_){}}await ilAudit('orgs',orgId,'roupas',{},'Foto/link de uniforme removido');toast('Removido')}catch(e){toast('Não foi possível remover')}ilModalRender()}

/* métricas: editar um dia de uma facção */
function ilMetDayForm(md){const per=IL.periods.get(md.date.slice(0,7))||{hours:[]};const hrs=(per.hours||[]).slice().sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));const doc=IL.metrics.get(md.date.slice(0,7)+'__'+md.code);const day=doc?.days?.[md.date]||{};const o=IL.orgs.get(md.code);
  return `<form class="il-box sm" id="ilMDF"><div class="il-bh"><span class="il-code" style="font-size:15px">${esc(md.code)}</span><h2>${esc(o?.fac||'')} · ${ilFmtD(md.date)}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><p class="il-muted" style="margin-top:0">Jogadores online em cada horário. Deixe em branco onde não houve leitura.</p><div class="il-form">${hrs.map(h=>`<label>${h}<input type="number" min="0" step="1" name="${h}" value="${day[h]??''}"></label>`).join('')}</div></div>
  <div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary">Salvar</button></div></form>`}
async function ilSaveMetDay(form){const md=IL.modal;const ym=md.date.slice(0,7);const id=ym+'__'+md.code;const doc=JSON.parse(JSON.stringify(IL.metrics.get(id)||{period:ym,code:md.code,days:{}}));delete doc.id;
  const before=JSON.stringify(doc.days[md.date]||{});const day={};for(const [h,v] of new FormData(form).entries()){if(v!=='')day[h]=Math.max(0,Math.round(+v))}
  if(JSON.stringify(day)===before){ilClose();return}if(Object.keys(day).length)doc.days[md.date]=day;else delete doc.days[md.date];doc.editedAt=Date.now();
  try{await ilPut('metrics',id,doc);await ilAudit('metrics',id,'editar',{[md.date]:[JSON.parse(before),day]},`Leituras de ${md.code} em ${ilFmtD(md.date)} corrigidas`);toast('Leituras salvas')}catch(e){toast('Não foi possível salvar: '+(e.message||e))}
  if(md.back){IL.modal={k:'metdet',code:md.back};ilModalRender()}else ilClose();render()}
function ilFacSummary(code){const o=IL.orgs.get(code);const docs=[...IL.metrics.values()].filter(d=>d.code===code).sort((a,b)=>a.period.localeCompare(b.period));const seg=o?.seg||ilSegOf(code);const g=ilGoal(seg);
  return `<div class="il-sum"><div class="il-ph" style="margin:0 0 10px"><div><span class="il-code" style="font-size:15px">${esc(code)}</span> <b style="font-size:17px">${esc(o?.fac||'')}</b> <span class="il-muted">· ${esc(seg)}${g?` · meta ${g.min} / ${g.ideal}`:''}${o?.zero?.name?' · Zero '+esc(o.zero.name):''}</span></div><span class="sp"></span>${o?`<button class="btn sm" data-il="org:${esc(o.id)}">Abrir ficha</button>`:''}</div>
  <div class="il-tw"><table class="il-tbl"><thead><tr><th>Mês</th><th>Dias</th><th>Leituras</th><th>Média</th><th>Pico</th><th>Situação</th></tr></thead><tbody>${docs.map(d=>{const v=Object.values(d.days||{}).flatMap(x=>Object.values(x));const a=ilAvg(v),pk=v.length?Math.max(...v):null;
    const st=!v.length?['Sem dados','#8e96bd']:!g?['Sem meta','#8e96bd']:a<g.min?['Abaixo da meta','#f0525b']:a<g.ideal?['Na meta mínima','#f2b01e']:['Meta ideal','#22c55e'];
    return `<tr data-ilgoper="${d.period}" style="cursor:pointer"><td><b>${ilPerLabel(d.period)}</b></td><td class="tnum">${Object.keys(d.days||{}).length}</td><td class="tnum">${v.length}</td><td class="tnum" style="font-weight:700;color:${ilTone(a,seg)}">${a??'—'}</td><td class="tnum">${pk??'—'}</td><td><span class="il-st" style="--c:${st[1]}">${st[0]}</span></td></tr>`}).join('')||'<tr><td colspan="6" class="il-muted">Sem métricas registradas.</td></tr>'}</tbody></table></div></div>`}

/* ---------- VIP e benefícios ---------- */
var IL_VIPB=[['chest','Aumento de baú'],['panelRoles','Cargos no painel'],['armored','Blindado do líder'],['salary','Salário'],['chat','Chat'],['route','Rota exclusiva']];
var IL_VIPN=['VIP Inicial','VIP Oasis Deserto','VIP Oasis Deslumbrante','VIP Oasis Lendário','VIP Oasis Supremo','VIP Oasis Suprime','VIP Streamer'];
var IL_VIPK={'VIP Inicial':['inicial'],'VIP Oasis Deserto':['deserto'],'VIP Oasis Deslumbrante':['deslumbrante'],'VIP Oasis Lendário':['lendario'],'VIP Oasis Supremo':['supremo'],'VIP Oasis Suprime':['suprime'],'VIP Streamer':['streamer','stremer']};
/* lê o texto salvo (ex.: "Vip Stremer/Lendario") e devolve os VIPs individuais marcados + textos que não batem com a lista */
function ilVipParse(txt){const sel=new Set(),extra=[];const t=String(txt||'').trim();if(!t||/^sem vip$/i.test(t))return{sel,extra};
  if(/^todos/i.test(ilKey(t))){IL_VIPN.forEach(n=>sel.add(n));return{sel,extra}}
  for(const part of t.split(/\s*[,;+]\s*/)){const k=ilKey(part);let hit=false;for(const n of IL_VIPN){if(IL_VIPK[n].some(w=>k.includes(w))){sel.add(n);hit=true}}if(!hit&&part.trim()&&!/^sem vip$/i.test(part.trim()))extra.push(part.trim())}
  return{sel,extra}}
function ilVipPicker(v){const {sel,extra}=ilVipParse(v);const all=IL_VIPN.every(n=>sel.has(n));
  return `<div id="ilEdVip" class="il-vipms"><div class="il-vipms-top"><label class="il-vipck il-vipall"><input type="checkbox" data-ilvipall="1" ${all?'checked':''}>Todos os VIPs</label><span style="flex:1"></span><button type="button" class="btn sm ghost" data-ilvipset="1">Selecionar todos</button><button type="button" class="btn sm ghost" data-ilvipset="0">Limpar seleção</button></div>
  <div class="il-vipms-list">${IL_VIPN.map(n=>`<label class="il-vipck"><input type="checkbox" data-ilvip="${esc(n)}" ${sel.has(n)?'checked':''}>${esc(n)}</label>`).join('')}${extra.map(x=>`<label class="il-vipck" title="Valor antigo que não está na lista; desmarque para remover"><input type="checkbox" data-ilvip="${esc(x)}" checked>${esc(x)} <small class="il-muted">(antigo)</small></label>`).join('')}</div></div>`}
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#ilEdVip'))return;const box=t.closest('#ilEdVip');
  if(t.dataset.ilvipall)box.querySelectorAll('[data-ilvip]').forEach(i=>{if(IL_VIPN.includes(i.dataset.ilvip))i.checked=t.checked});
  const a=box.querySelector('[data-ilvipall]');a.checked=IL_VIPN.every(n=>box.querySelector(`[data-ilvip="${n}"]`)?.checked)},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ilvipset]');if(!b)return;e.preventDefault();e.stopPropagation();const box=b.closest('#ilEdVip');const on=b.dataset.ilvipset==='1';
  box.querySelectorAll('[data-ilvip]').forEach(i=>{if(IL_VIPN.includes(i.dataset.ilvip))i.checked=on;else if(!on)i.checked=false});box.querySelector('[data-ilvipall]').checked=on},true);
function ilHasVip(v){return !!(v&&v.main&&!/^sem vip$/i.test(v.main))}
function ilDaysTo(iso){if(!iso)return null;const a=new Date(todayISO()+'T00:00:00'),b=new Date(String(iso).slice(0,10)+'T00:00:00');return Math.round((b-a)/864e5)}
function ilDue(iso){const n=ilDaysTo(iso);if(n==null)return '';const c=n<0?'#f0525b':n<=3?'#f2b01e':'#22c55e';return `<span class="il-st" style="--c:${c}">${n<0?`venceu há ${-n} dia${n===-1?'':'s'}`:n===0?'vence hoje':`vence em ${n} dia${n===1?'':'s'}`}</span>`}
function ilMoney(v){return v==null||v===''?'—':'$ '+Number(v).toLocaleString('pt-BR')}
function ilBuildVips(wb,plan){
  const g=n=>wb[n]||wb[Object.keys(wb).find(k=>ilKey(k)===ilKey(n))]||null;const add=(sheet,row,msg)=>plan.issues.push({sheet,row,msg});
  const byId=Object.fromEntries(plan.orgs.map(o=>[o.id,o.doc]));const idOf=c=>{const n=ilCodeNorm(c);return n&&byId[n]?n:(byId[String(c||'').replace(/[^\w-]/g,'')]?String(c).replace(/[^\w-]/g,''):null)};
  const V=id=>{const d=byId[id];return d.vip||(d.vip={main:'',second:'',radios:'',notes:'',chestCraft:[],fair:[]})};
  for(const r of ilTable(g('Vips')||[],'Segmento')){const id=idOf(r['Segmento']);if(!id)continue;const v=V(id);
    v.main=ilS(r['VIP Principal']);v.second=ilS(r['VIP Secundário']);v.radios=ilS(r['Rádios Privadas']);
    v.chest=r['Aumento Baú']===true;v.panelRoles=r['Cargos Painel']===true;v.armored=r['Blindado Líder']===true;v.salary=r['Salário']===true;v.chat=r['Chat']===true;v.route=r['Rota Exclusiva']===true;v.src={sheet:'Vips',row:r._row}}
  for(const r of ilTable(g('Vip Inicial')||[],'Segmento')){const id=idOf(r['Segmento']);if(!id)continue;const v=V(id);
    v.initial={start:ilXDate(r['Data Inicio']),end:ilXDate(r['Data Fim']),panel1kk:r['1kk Painel']===true,kit:r['Kit Inicial Baú']===true,salary:r['Salário ($2.190)']===true,chest1500:r['Baú (1500kg)']===true}}
  for(const r of ilTable(g('Logs Fac BaúCraft')||[],'Segmento')){const id=idOf(r['Segmento']);if(!id){if(ilS(r['Segmento']))add('Logs Fac BaúCraft',r._row,`Vaga ${ilS(r['Segmento'])} não encontrada.`);continue}
    V(id).chestCraft.push({start:ilXDate(r['Data Início']),end:ilXDate(r['Data Final']),chest:ilS(r['Período | Baú']),craft:ilS(r['Período | Craft']),value:typeof r['Valor']==='number'?r['Valor']:null,leader:ilS(r['Líder'])})}
  for(const r of ilTable(g('FEIRÃO')||[],'Facção')){let id=idOf(r['Segmento']);if(!id){const f=ilKey(r['Facção']);id=Object.keys(byId).find(k=>f&&ilKey(byId[k].fac)===f)||null}
    if(!id){add('FEIRÃO',r._row,`Compra de ${ilS(r['Produto Adquirido'])} da facção “${ilS(r['Facção'])}” sem vaga correspondente — não importada.`);continue}
    V(id).fair.push({product:ilS(r['Produto Adquirido']),start:ilXDate(r['Data Inicio']),end:ilXDate(r['Data Fim']),value:typeof r['Valor Pago']==='number'?r['Valor Pago']:null})}
}
function ilVipHtml(o){const v=o.vip||{};const w=ilCan('vip')||ilCan('org');const md=IL.modal;const has=ilHasVip(v);
  const toggles=IL_VIPB.map(([k,n])=>`<button class="il-chip ${v[k]?'on':''}" ${w?`data-ilvb="${k}"`:'disabled'} title="${w?'Clique para ligar/desligar':''}">${v[k]?'✓':'✕'} ${n}</button>`).join('');
  const cc=(v.chestCraft||[]).slice().sort((a,b)=>(b.end||'').localeCompare(a.end||''));const fr=(v.fair||[]).slice().sort((a,b)=>(b.end||'').localeCompare(a.end||''));const ini=v.initial;
  const addF=md&&md.vipAdd;
  return `<div class="il-sec"><h3>VIP e benefícios</h3>
   <div class="il-vip"><div><small>VIP ativo</small><b style="font-size:17px">${has?esc(v.main):'<span class="il-muted">Sem VIP</span>'}</b>${v.second&&!/^sem vip$/i.test(v.second)?`<span class="il-muted"> + ${esc(v.second)}</span>`:''}</div>
     <div><small>Rádio personalizada</small>${v.radios?`<b class="mono" style="font-size:17px;color:var(--accent-2)">${esc(v.radios)}</b> ${ilCopyBtn(v.radios)}`:'<span class="il-muted">—</span>'}</div></div>
   <div class="il-grid" style="margin-top:10px">${ilField(o,'vip.main')}${ilField(o,'vip.second')}${ilField(o,'vip.radios')}${ilField(o,'vip.notes','w3')}</div>
   <div class="il-chips">${toggles}</div>
   ${ini&&(ini.start||ini.end)?`<div class="il-sub"><b>VIP inicial</b> ${ilFmtD(ini.start)} a ${ilFmtD(ini.end)} ${ilDue(ini.end)} <span class="il-muted">· ${[ini.panel1kk&&'1kk no painel',ini.kit&&'kit inicial no baú',ini.salary&&'salário',ini.chest1500&&'baú 1500kg'].filter(Boolean).join(' · ')||'sem itens marcados'}</span></div>`:''}
   <div class="il-sub"><b>Baú / Craft</b>${cc.length?cc.map((x,i)=>`<div class="il-li"><span>${ilFmtD(x.start)} a ${ilFmtD(x.end)}</span> ${ilDue(x.end)} <span class="il-muted">· ${[x.chest&&'Baú '+x.chest,x.craft&&'Craft '+x.craft].filter(Boolean).join(' · ')} · ${ilMoney(x.value)}${x.leader?' · '+esc(x.leader):''}</span>${w?` <button class="btn sm ghost danger" data-ilvrm="chestCraft|${(v.chestCraft||[]).indexOf(x)}">${md&&md.vrm==='chestCraft|'+(v.chestCraft||[]).indexOf(x)?'Excluir?':'🗑'}</button>`:''}</div>`).join(''):' <span class="il-muted">nenhum registro</span>'}
     ${w?(addF==='chestCraft'?`<div class="il-addrow"><input type="date" id="ilVa1" value="${todayISO()}"><input type="date" id="ilVa2" value="${isoPlus(30)}"><label><input type="checkbox" id="ilVa3" checked> Baú</label><label><input type="checkbox" id="ilVa4"> Craft</label><input type="number" id="ilVa5" placeholder="Valor"><button class="btn sm primary" data-ilvsave="chestCraft">Salvar</button><button class="btn sm ghost" data-ilvadd="">✕</button></div>`:`<button class="btn sm" data-ilvadd="chestCraft">+ Registrar Baú/Craft</button>`):''}</div>
   <div class="il-sub"><b>Feirão</b>${fr.length?fr.map(x=>`<div class="il-li"><span>${esc(x.product)}</span> <span class="il-muted">${ilFmtD(x.start)} a ${ilFmtD(x.end)}</span> ${ilDue(x.end)} <span class="il-muted">· ${ilMoney(x.value)}</span>${w?` <button class="btn sm ghost danger" data-ilvrm="fair|${(v.fair||[]).indexOf(x)}">${md&&md.vrm==='fair|'+(v.fair||[]).indexOf(x)?'Excluir?':'🗑'}</button>`:''}</div>`).join(''):' <span class="il-muted">nenhuma compra</span>'}
     ${w?(addF==='fair'?`<div class="il-addrow"><input id="ilVa0" placeholder="Produto (ex.: Morfina)"><input type="date" id="ilVa1" value="${todayISO()}"><input type="date" id="ilVa2" value="${isoPlus(30)}"><input type="number" id="ilVa5" placeholder="Valor pago"><button class="btn sm primary" data-ilvsave="fair">Salvar</button><button class="btn sm ghost" data-ilvadd="">✕</button></div>`:`<button class="btn sm" data-ilvadd="fair">+ Registrar compra do Feirão</button>`):''}</div>
  </div>`}
async function ilVipWrite(o,vip,note){const next={...o,vip,updatedAt:Date.now(),editedAt:Date.now()};delete next.id;
  try{await ilPut('orgs',o.id,next);await ilAudit('orgs',o.id,'vip',{vip:[o.vip||null,vip]},note);toast('Salvo')}catch(e){toast('Não foi possível salvar: '+(e.message||e))}ilModalRender();render()}
function ilVipCur(o){return JSON.parse(JSON.stringify(o.vip||{main:'',second:'',radios:'',notes:'',chestCraft:[],fair:[]}))}
var IL_VSOON=3; /* dias para "próximo do vencimento" (mesma regra dos alertas existentes) */
/* benefícios com vencimento: usa o registro mais recente de cada benefício (renovação substitui o anterior) */
function ilBenefits(o){const v=o.vip||{};const by=new Map();
  const add=(key,label,x,type,idx)=>{if(!x||!x.end)return;const cur=by.get(key);if(!cur||String(x.end)>String(cur.end))by.set(key,{org:o.id,code:o.code,fac:o.fac||'',label,end:String(x.end).slice(0,10),type,idx,resolved:!!x.resolved})};
  (v.chestCraft||[]).forEach((x,i)=>add('cc','Baú/Craft',x,'chestCraft',i));
  (v.fair||[]).forEach((x,i)=>add('fair:'+ilKey(x.product),'Feirão: '+(x.product||'—'),x,'fair',i));
  if(v.initial&&v.initial.end)add('ini','VIP Inicial',v.initial,'initial',-1);
  return [...by.values()].map(b=>{const d=ilDaysTo(b.end);b.days=d;b.st=b.resolved?'ok':d<0?'vencido':d<=IL_VSOON?'proximo':'ativo';return b}).filter(b=>b.st!=='ok')}
function ilVipAlert(b){const venc=b.st==='vencido';const c=venc?'#f0525b':'#f2b01e';
  return `<div class="il-valert" style="--c:${c}" data-il="org:${esc(b.org)}" title="Abrir a ficha da organização"><span class="il-code">${esc(b.code)}</span><b>${esc(b.fac||'—')}</b><span class="il-muted">${esc(b.label)}</span><span class="sp"></span><span>${ilFmtD(b.end)}</span><span class="il-st" style="--c:${c}">${venc?`vencido há ${-b.days} dia${b.days===-1?'':'s'}`:b.days===0?'vence hoje':`vence em ${b.days} dia${b.days===1?'':'s'}`}</span>${venc&&ilCan('org')?`<button class="btn sm ghost" data-ilvreg="${esc(b.org)}|${b.type}|${b.idx}" title="Marcar como regularizado (some dos alertas)">✓ Regularizado</button>`:''}</div>`}
function ilVipPage(m){
  const q=ilKey(IL.vq);const flt=IL.vFlt||'todos';const ben=new Map([...IL.orgs.values()].map(o=>[o.id,ilBenefits(o)]));
  const list=[...IL.orgs.values()].filter(o=>(o.vip&&(ilHasVip(o.vip)||o.vip.radios||(o.vip.chestCraft||[]).length||(o.vip.fair||[]).length||o.vip.initial))||(IL.vAll&&o.status==='ativa'))
    .filter(o=>!q||ilKey([o.code,o.fac,o.vip?.main,o.vip?.second,o.vip?.radios].join(' ')).includes(q))
    .filter(o=>{if(flt==='todos')return true;const b=ben.get(o.id)||[];return b.some(x=>x.st===flt)})
    .sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true}));
  const all=[...ben.values()].flat();const venc=all.filter(b=>b.st==='vencido').sort((a,b)=>a.days-b.days);const soon=all.filter(b=>b.st==='proximo').sort((a,b)=>a.days-b.days);
  const cnt=k=>k==='todos'?null:new Set(all.filter(b=>b.st===k).map(b=>b.org)).size;
  const next=o=>{const b=(ben.get(o.id)||[]).sort((x,y)=>x.end.localeCompare(y.end));return b[0]?[b[0].label,b[0].end]:null};
  return `<div class="il-page">${ilHead(m)}
  ${venc.length?`<div class="il-valerts" style="--c:#f0525b"><h4>⛔ Benefícios vencidos <span class="tnum">${venc.length}</span></h4>${venc.map(ilVipAlert).join('')}</div>`:''}
  ${soon.length?`<div class="il-valerts" style="--c:#f2b01e"><h4>⏳ Vencendo nos próximos dias <span class="tnum">${soon.length}</span></h4>${soon.map(ilVipAlert).join('')}</div>`:''}
  <div class="il-flt"><div class="il-tabs" style="margin:0">${[['todos','Todos'],['ativo','Ativos'],['proximo','Próximos do vencimento'],['vencido','Vencidos']].map(([k,n])=>`<button data-ilvflt="${k}" aria-pressed="${flt===k}">${n}${cnt(k)!=null?` <span class="tnum il-muted">${cnt(k)}</span>`:''}</button>`).join('')}</div>
   <input id="ilVQ" type="search" placeholder="Buscar facção, VIP ou rádio…" value="${esc(IL.vq)}"><label class="switch sm" style="align-self:center"><input type="checkbox" id="ilVAll" ${IL.vAll?'checked':''}> Mostrar também ativas sem VIP</label></div>
  <div class="il-tw"><table class="il-tbl"><thead><tr><th>Vaga</th><th>Facção</th><th>VIP principal</th><th>VIP secundário</th><th>Rádio personalizada</th><th>Benefícios</th><th>Próximo vencimento</th></tr></thead><tbody>
  ${list.map(o=>{const v=o.vip||{};const n=next(o);return `<tr data-il="org:${esc(o.id)}"><td class="il-code">${esc(o.code)}</td><td><b>${esc(o.fac||'—')}</b></td><td>${ilHasVip(v)?esc(v.main):'<span class="il-muted">Sem VIP</span>'}</td><td>${v.second&&!/^sem vip$/i.test(v.second)?esc(v.second):'—'}</td><td class="mono" style="color:var(--accent-2)">${esc(v.radios||'—')}</td><td>${IL_VIPB.filter(([k])=>v[k]).map(([,n])=>n).join(', ')||'—'}</td><td>${n?`${esc(n[0])} ${ilDue(n[1])}`:'—'}</td></tr>`}).join('')||'<tr><td colspan="7" class="il-muted">Nenhuma facção neste filtro.</td></tr>'}
  </tbody></table></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ilvflt],[data-ilvreg]');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.ilvflt){IL.vFlt=b.dataset.ilvflt;render();return}
  const [id,type,idx]=b.dataset.ilvreg.split('|');const o=IL.orgs.get(id);if(!o||!ilCan('org'))return;const it=type==='initial'?o.vip.initial:(o.vip[type]||[])[+idx];if(!it)return;
  if(!confirm(`Marcar ${type==='initial'?'o VIP Inicial':type==='fair'?'o Feirão':'o Baú/Craft'} de ${o.code} como regularizado? Ele sai dos alertas de vencidos.`))return;
  const next=JSON.parse(JSON.stringify(o));delete next.id;const t=type==='initial'?next.vip.initial:next.vip[type][+idx];t.resolved=true;t.resolvedAt=Date.now();t.resolvedBy=actor();next.updatedAt=next.editedAt=Date.now();
  ilPut('orgs',id,next).then(()=>ilAudit('orgs',id,'vip',{},`Benefício vencido marcado como regularizado (${type})`)).then(()=>{toast('Marcado como regularizado');render()}).catch(er=>toast('Não foi possível salvar: '+(er.message||er)))},true);

/* ---------- Metas e Monitoramento: novo layout ---------- */
var IL_SEGC={'Armas':'#4f8cff','Munição':'#3cc8ef','Contrabando':'#a78bfa','Drogas':'#f0527e','Desmanche':'#22c55e','Lavagem':'#f2b01e','Mercado Oculto':'#fb7a2c','Médico Ilegal':'#14b8a6','Gueto':'#8e96bd'};
var IL_NEAR=0.8; /* "próxima da meta": média a partir de 80% da meta mínima */
function ilPrevPer(ym){const pers=[...IL.periods.keys()].sort();const i=pers.indexOf(ym);return i>0?pers[i-1]:null}
function ilVals(doc,days){if(!doc)return[];const out=[];for(const [d,h] of Object.entries(doc.days||{})){if(days&&!days.has(d))continue;for(const v of Object.values(h))if(typeof v==='number')out.push(v)}return out}
function ilSit(a,seg,n){const g=ilGoal(seg);if(!n)return{k:'nodata',n:'Sem dados',c:'#8e96bd'};if(!g)return{k:'nogoal',n:'Sem meta definida',c:'#8e96bd'};
  if(a>=g.ideal)return{k:'ideal',n:'Meta ideal',c:'#22c55e'};if(a>=g.min)return{k:'ok',n:'Na meta',c:'#22c55e'};if(a>=g.min*IL_NEAR)return{k:'near',n:'Próxima da meta',c:'#f2b01e'};return{k:'below',n:'Abaixo da meta',c:'#f0525b'}}
function ilOrgStats(ym){
  const docs=new Map([...IL.metrics.values()].filter(d=>d.period===ym).map(d=>[d.code,d]));const prev=ilPrevPer(ym);const pdocs=prev?new Map([...IL.metrics.values()].filter(d=>d.period===prev).map(d=>[d.code,d])):new Map();
  const codes=new Set([...docs.keys(),...[...IL.orgs.values()].filter(o=>o.status==='ativa').map(o=>o.id)]);
  return [...codes].map(code=>{const o=IL.orgs.get(code);const seg=o?.seg||ilSegOf(code);const v=ilVals(docs.get(code));const pv=ilVals(pdocs.get(code));const a=ilAvg(v),pa=ilAvg(pv);const g=ilGoal(seg);
    return{code,fac:o?.fac||'',seg,n:v.length,avg:a,peak:v.length?Math.max(...v):null,goal:g,pct:g&&v.length?Math.round(a/g.min*100):null,sit:ilSit(a,seg,v.length),trend:v.length&&pv.length&&pa>0?Math.round((a-pa)/pa*100):null,doc:docs.get(code)}})}
function ilKpis(ym){const st=ilOrgStats(ym).filter(r=>r.n);const all=st.flatMap(r=>ilVals(r.doc));return{mon:st.length,avg:ilAvg(all),below:st.filter(r=>r.goal&&r.avg<r.goal.min).length,reads:all.length}}
function ilDelta(cur,prev,kind,goodUp){if(prev==null||cur==null)return'';let d,txt;if(kind==='pct'){if(!prev)return'';d=(cur-prev)/prev*100;txt=(d>0?'+':'')+Math.round(d)+'%'}else{d=Math.round((cur-prev)*10)/10;txt=(d>0?'+':'')+d}
  if(!d)return `<span class="il-dl" title="Igual ao mês anterior">= 0</span>`;const good=goodUp?d>0:d<0;return `<span class="il-dl" style="--c:${good?'#22c55e':'#f0525b'}" title="Comparado com ${ilPerLabel(ilPrevPer(IL.mPer))}">${d>0?'↑':'↓'} ${txt}</span>`}
function ilSeries(ym,mode){
  if(mode==='mes'){return [...IL.periods.keys()].sort().map(p=>{const v=[...IL.metrics.values()].filter(d=>d.period===p).flatMap(d=>ilVals(d));return{l:ilPerLabel(p).replace(/ \d{4}$/,'').slice(0,3)+'/'+p.slice(2,4),v:ilAvg(v),n:v.length,t:ilPerLabel(p)}}).filter(x=>x.n)}
  const docs=[...IL.metrics.values()].filter(d=>d.period===ym);const days=ilMonthDays(ym);
  const dayV=d=>docs.flatMap(x=>Object.values(x.days?.[d]||{})).filter(v=>typeof v==='number');
  if(mode==='dia')return days.map(d=>{const v=dayV(d);return{l:d.slice(8),v:ilAvg(v),n:v.length,t:ilFmtD(d)}}).filter(x=>x.n);
  const out=[];for(let i=0;i<days.length;i+=7){const ds=days.slice(i,i+7);const v=ds.flatMap(dayV);if(v.length)out.push({l:'Sem '+(i/7+1),v:ilAvg(v),n:v.length,t:`Semana ${i/7+1}: ${ilFmtD(ds[0])} a ${ilFmtD(ds[ds.length-1])}`})}return out}
function ilLineChart(pts){if(!pts.length)return '<div class="il-muted" style="padding:40px 0;text-align:center">Sem leituras neste período.</div>';
  const W=640,H=210,L=38,R=14,T=12,B=28;const vs=pts.map(p=>p.v);let lo=Math.min(...vs),hi=Math.max(...vs);if(hi===lo){hi+=1;lo=Math.max(0,lo-1)}const pad=(hi-lo)*.15;lo=Math.max(0,lo-pad);hi+=pad;
  const x=i=>pts.length===1?(L+W-R)/2:L+i*(W-L-R)/(pts.length-1),y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));const ticks=[0,1,2,3,4].map(k=>lo+(hi-lo)*k/4);
  const line=pts.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');const step=Math.ceil(pts.length/12);
  return `<svg viewBox="0 0 ${W} ${H}" class="il-chart" role="img" aria-label="Evolução da média geral">
   ${ticks.map(t=>`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" class="g"/><text x="${L-6}" y="${y(t)+4}" text-anchor="end">${t.toLocaleString('pt-BR',{maximumFractionDigits:hi-lo<2?2:1})}</text>`).join('')}
   <path d="${line}L${x(pts.length-1)},${H-B}L${x(0)},${H-B}Z" class="a"/><path d="${line}" class="l"/>
   ${pts.map((p,i)=>`<g class="pt"><circle cx="${x(i)}" cy="${y(p.v)}" r="${pts.length>20?2.5:4}"/><circle cx="${x(i)}" cy="${y(p.v)}" r="12" class="hit"><title>${p.t}: média ${p.v.toLocaleString('pt-BR')} (${p.n} leituras)</title></circle>${i%step===0||i===pts.length-1?`<text x="${x(i)}" y="${H-8}" text-anchor="middle">${p.l}</text>`:''}</g>`).join('')}</svg>`}
function ilDonut(ym){const st=ilOrgStats(ym).filter(r=>r.n);const by={};st.forEach(r=>by[r.seg]=(by[r.seg]||0)+1);const arr=Object.entries(by).sort((a,b)=>b[1]-a[1]);const tot=st.length;
  if(!tot)return '<div class="il-muted" style="padding:40px 0;text-align:center">Sem facções monitoradas.</div>';
  let acc=0;const R=60,C=2*Math.PI*R;const arcs=arr.map(([sg,n])=>{const len=n/tot*C;const el=`<circle r="${R}" cx="80" cy="80" fill="none" stroke="${IL_SEGC[sg]||'#64748b'}" stroke-width="26" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-acc}" transform="rotate(-90 80 80)"><title>${sg}: ${n} (${Math.round(n/tot*100)}%)</title></circle>`;acc+=len;return el}).join('');
  return `<div class="il-donut"><svg viewBox="0 0 160 160" width="170" height="170">${arcs}<text x="80" y="80" text-anchor="middle" class="big">${tot}</text><text x="80" y="100" text-anchor="middle" class="sm">facções</text></svg>
  <div class="il-leg">${arr.map(([sg,n])=>`<button data-ilmseg2="${esc(sg)}" class="${IL.mSeg===sg?'on':''}"><i style="background:${IL_SEGC[sg]||'#64748b'}"></i>${esc(sg)}<span>${Math.round(n/tot*100)}%</span><b>${n}</b></button>`).join('')}</div></div>`}
function ilMetPage(m){
  const pers=[...IL.periods.keys()].sort();if(!IL.mPer||!IL.periods.has(IL.mPer))IL.mPer=pers[pers.length-1]||'';const ym=IL.mPer,w=ilCan('metas');const tab=IL.mTab||'resumo';
  const sel=`<div class="il-persel"><span>📅 Mês</span><select id="ilPerSel">${pers.slice().reverse().map(p=>`<option value="${p}" ${p===ym?'selected':''}>${ilPerLabel(p)}</option>`).join('')}</select>${w?'<button class="btn sm ghost" data-ilnewper="1" title="Criar um mês novo">+ Novo mês</button>':''}</div>`;
  const head=`<div class="il-ph"><span class="aic" style="background:${m.c}">${m.ab}</span><div><h2 class="t"><span style="color:var(--accent-2)">Ilegal</span> — Metas e Monitoramento</h2><p>Acompanhe a presença, desempenho e metas das organizações.</p></div><span class="sp"></span>${w?`<button class="btn primary" data-ilmlaunch="1">✎ Lançar leituras</button>`:''}${ilImpBtn()}${sel}</div>`;
  if(!ym)return `<div class="il-page">${head}${IL.newPer?ilNewPerForm():''}<div class="il-note">Nenhum mês de métricas ainda.</div></div>`;
  const k=ilKpis(ym),prev=ilPrevPer(ym),pk=prev?ilKpis(prev):null;
  const kc=(c,ic,t,v,d,extra)=>`<div class="il-kpi" style="--c:${c}"><div class="ic">${ic}</div><div style="flex:1"><small>${t}</small><b class="tnum">${v}</b></div>${d||''}${extra||''}</div>`;
  const I=p=>`<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const kp=`<div class="il-kpis il-k4">${kc('#5b8def',I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .3 5.5 2.7 5.5 5.8"/>'),'Facções monitoradas',k.mon,pk&&pk.mon?ilDelta(k.mon,pk.mon,'n',true):'')}
   ${kc('#3cc8ef',I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),'Média geral',k.avg==null?'—':k.avg.toLocaleString('pt-BR'),pk&&pk.avg!=null?ilDelta(k.avg,pk.avg,'n',true):'')}
   ${kc('#f0525b',I('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'),'Abaixo da meta',k.below,pk&&pk.mon?ilDelta(k.below,pk.below,'n',false):'')}
   ${kc('#14b8a6',I('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),'Leituras realizadas',k.reads.toLocaleString('pt-BR'),pk&&pk.reads?ilDelta(k.reads,pk.reads,'pct',true):'')}</div>`;
  const mode=IL.mChart||'semana';
  const charts=`<div class="il-charts"><div class="il-card"><div class="il-ch"><h3>Evolução da média geral</h3><div class="il-seg">${[['dia','Dia'],['semana','Semana'],['mes','Mês']].map(([id,n])=>`<button data-ilmchart="${id}" aria-pressed="${mode===id}">${n}</button>`).join('')}</div></div>${ilLineChart(ilSeries(ym,mode))}<small class="il-muted">${mode==='mes'?'Média de cada mês com leituras (histórico completo).':'Média das leituras de '+ilPerLabel(ym)+'. Dias sem leitura não contam como zero.'}</small></div>
   <div class="il-card"><div class="il-ch"><h3>Distribuição por segmento</h3>${IL.mSeg?'<button class="btn sm ghost" data-ilmseg2="">Limpar filtro</button>':''}</div>${ilDonut(ym)}<small class="il-muted">Facções com leitura no mês. Clique num segmento para filtrar.</small></div></div>`;
  const tabs=`<div class="il-vtabs">${[['resumo','☰ Resumo por organização'],['horario','🕒 Por horário'],['metas','◎ Metas'],['tabela','▦ Tabela completa']].map(([id,n])=>`<button data-ilmtab="${id}" aria-pressed="${tab===id}">${n}</button>`).join('')}</div>`;
  let body='';
  if(tab==='resumo')body=ilResumo(ym);else if(tab==='horario')body=ilHorario(ym);else if(tab==='metas')body=ilMetasTab(ym);else body=ilMetFull(m,true);
  return `<div class="il-page">${head}${IL.newPer?ilNewPerForm():''}${kp}${charts}${tabs}${body}</div>`}
function ilFiltRows(ym){const q=ilKey(IL.mQ);return ilOrgStats(ym).filter(r=>(!IL.mSeg||r.seg===IL.mSeg)&&(!q||ilKey(r.code+' '+r.fac).includes(q))&&(!IL.mSit||(IL.mSit==='nogoal'?r.sit.k==='nogoal':IL.mSit==='hit'?['ok','ideal'].includes(r.sit.k):r.sit.k===IL.mSit)))}
function ilFilters(extra){const segs=[...new Set([...IL.orgs.values()].map(o=>o.seg).filter(Boolean))].sort();
  return `<div class="il-flt"><input id="ilMQ" type="search" placeholder="🔍 Buscar facção (nome ou código)…" value="${esc(IL.mQ)}" style="max-width:320px">
   <select id="ilMSeg"><option value="">Todos os segmentos</option>${segs.map(s=>`<option ${IL.mSeg===s?'selected':''}>${esc(s)}</option>`).join('')}</select>
   <select id="ilMSit"><option value="">Todas as situações</option>${[['hit','Meta atingida'],['near','Próximas da meta'],['below','Abaixo da meta'],['nogoal','Sem meta configurada'],['nodata','Sem dados']].map(([v,n])=>`<option value="${v}" ${IL.mSit===v?'selected':''}>${n}</option>`).join('')}</select>${extra||''}</div>`}
function ilSortRows(rows){const s=IL.mSort||{k:'name',d:1};const ord={below:0,near:1,ok:2,ideal:3,nogoal:4,nodata:5};
  const val=r=>s.k==='avg'?r.avg??-1:s.k==='peak'?r.peak??-1:s.k==='pct'?r.pct??-1:s.k==='sit'?ord[r.sit.k]:s.k==='trend'?r.trend??-999:r.code;
  return rows.slice().sort((a,b)=>{const x=val(a),y=val(b);return (typeof x==='string'?x.localeCompare(y,'pt',{numeric:true}):x-y)*s.d})}
function ilTh(k,n){const s=IL.mSort||{k:'name',d:1};return `<th data-ilmsort="${k}" class="il-sortable">${n}${s.k===k?(s.d>0?' ▲':' ▼'):''}</th>`}
function ilResumo(ym){const rows=ilSortRows(ilFiltRows(ym));const per=40;const pages=Math.max(1,Math.ceil(rows.length/per));IL.mPage=Math.min(IL.mPage||1,pages);const pg=rows.slice((IL.mPage-1)*per,IL.mPage*per);
  return `${ilFilters('<span style="flex:1"></span><button class="btn" data-ilmexport="1">⬇ Exportar</button>')}
  <div class="il-tw"><table class="il-tbl il-res"><thead><tr>${ilTh('name','Organização')}<th>Segmento</th>${ilTh('avg','Média')}${ilTh('peak','Pico')}${ilTh('pct','Desempenho (meta)')}${ilTh('sit','Situação')}${ilTh('trend','Tendência')}<th></th></tr></thead><tbody>
  ${pg.map(r=>`<tr><td><button class="il-orgbtn" data-ilmdet="${esc(r.code)}"><span class="il-code">${esc(r.code)}</span> ${r.fac?'– '+esc(r.fac):''}</button></td><td><span class="il-sb" style="--c:${IL_SEGC[r.seg]||'#64748b'}">${esc(r.seg)}</span></td>
   <td class="tnum" style="font-weight:700;color:${r.n?ilTone(r.avg,r.seg)||'var(--fg)':'var(--dim)'}">${r.n?r.avg.toLocaleString('pt-BR'):'—'}</td><td class="tnum">${r.peak??'—'}</td>
   <td>${!r.n?'<span class="il-muted">Sem dados</span>':!r.goal?'<span class="il-muted">Sem meta definida</span>':`<div class="il-perf"><span>${r.pct}% <span class="il-muted">(meta: ${r.goal.min})</span></span><div class="il-pb"><i style="width:${Math.min(100,r.pct)}%;background:${r.sit.c}"></i></div></div>`}</td>
   <td><span class="il-st" style="--c:${r.sit.c}">${r.sit.n}</span></td><td class="tnum">${r.trend==null?'<span class="il-muted" title="Sem base de comparação no mês anterior">—</span>':`<span style="color:${r.trend>=0?'var(--ok)':'var(--bad)'}">${r.trend>0?'↑ +':r.trend<0?'↓ ':'= '}${r.trend}%</span>`}</td>
   <td><button class="btn sm ghost" data-ilmdet="${esc(r.code)}" title="Detalhes">⋯</button></td></tr>`).join('')||'<tr><td colspan="8" class="il-muted">Nenhuma organização com esses filtros.</td></tr>'}</tbody></table></div>
  ${pages>1?`<div class="il-pager">${Array.from({length:pages},(_,i)=>`<button data-ilmpage="${i+1}" aria-pressed="${IL.mPage===i+1}">${i+1}</button>`).join('')}</div>`:''}
  <p class="il-muted" style="font-size:12.5px">Desempenho = média do mês ÷ meta mínima do segmento. “Próxima da meta” = a partir de ${IL_NEAR*100}% da meta. Tendência compara com ${ilPrevPer(ym)?ilPerLabel(ilPrevPer(ym)):'o mês anterior (sem dados)'}.</p>`}
function ilHorario(ym){const per=IL.periods.get(ym)||{hours:[]};const hours=(per.hours||[]).slice().sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));const rows=ilFiltRows(ym).filter(r=>r.n);
  const hv=hours.map(h=>{const v=rows.flatMap(r=>Object.values(r.doc?.days||{}).map(d=>d[h]).filter(x=>typeof x==='number'));return{h,avg:ilAvg(v),n:v.length}}).filter(x=>x.n);
  if(!hv.length)return ilFilters()+'<div class="il-note">Sem leituras neste mês com esses filtros.</div>';
  const mx=Math.max(...hv.map(x=>x.avg)),best=hv.reduce((a,b)=>b.avg>a.avg?b:a),worst=hv.reduce((a,b)=>b.avg<a.avg?b:a);
  return `${ilFilters()}
  <div class="il-mini"><span>Maior presença<b style="color:var(--ok)">${best.h} · ${best.avg.toLocaleString('pt-BR')}</b></span><span>Menor presença<b style="color:var(--bad)">${worst.h} · ${worst.avg.toLocaleString('pt-BR')}</b></span><span>Facções no cálculo<b>${rows.length}</b></span></div>
  <div class="il-card"><div class="il-bars">${hv.map(x=>`<div class="il-bar" title="${x.h}: média ${x.avg.toLocaleString('pt-BR')} (${x.n} leituras)"><b>${x.avg.toLocaleString('pt-BR')}</b><div><i style="height:${Math.max(3,x.avg/mx*100)}%;${x===best?'background:var(--ok)':x===worst?'background:var(--bad)':''}"></i></div><span>${x.h}</span></div>`).join('')}</div></div>
  <h3 class="sec-t" style="margin-top:18px">Por organização</h3>
  <div class="il-tw"><table class="il-tbl il-met"><thead><tr><th>Facção</th>${hours.map(h=>`<th class="tnum">${h}</th>`).join('')}<th>Média</th></tr></thead><tbody>${ilSortRows(rows).map(r=>`<tr><td><button class="il-orgbtn" data-ilmdet="${esc(r.code)}"><span class="il-code">${esc(r.code)}</span> <span class="il-muted">${esc(r.fac)}</span></button></td>${hours.map(h=>{const a=ilAvg(Object.values(r.doc?.days||{}).map(d=>d[h]).filter(x=>typeof x==='number'));return `<td class="tnum" style="color:${ilTone(a,r.seg)}">${a??'<span class="il-muted">·</span>'}</td>`}).join('')}<td class="tnum" style="font-weight:700">${r.avg}</td></tr>`).join('')}</tbody></table></div>`}
function ilMetasTab(ym){const rows=ilSortRows(ilFiltRows(ym));const days=ilMonthDays(ym);const wk=[];for(let i=0;i<days.length;i+=7)wk.push(new Set(days.slice(i,i+7)));
  return `${ilFilters(S.isAdmin?'<span style="flex:1"></span><button class="btn ghost" data-ilmtab="tabela" data-ilmview2="metas">⚙ Editar metas por segmento</button>':'')}
  <div class="il-tw"><table class="il-tbl il-res"><thead><tr>${ilTh('name','Organização')}<th>Segmento</th><th>Meta (mín. / ideal)</th>${ilTh('avg','Resultado')}${ilTh('pct','% atingido')}${ilTh('sit','Situação')}<th>Semanas do mês</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td><button class="il-orgbtn" data-ilmdet="${esc(r.code)}"><span class="il-code">${esc(r.code)}</span> ${r.fac?'– '+esc(r.fac):''}</button></td><td><span class="il-sb" style="--c:${IL_SEGC[r.seg]||'#64748b'}">${esc(r.seg)}</span></td><td class="tnum">${r.goal?r.goal.min+' / '+r.goal.ideal:'<span class="il-muted">Sem meta definida</span>'}</td><td class="tnum" style="font-weight:700">${r.n?r.avg.toLocaleString('pt-BR'):'—'}</td><td class="tnum">${r.pct!=null?r.pct+'%':'—'}</td><td><span class="il-st" style="--c:${r.sit.c}">${r.sit.n}</span></td>
   <td><div class="il-wks">${wk.map((ds,i)=>{const v=ilVals(r.doc,ds);const a=ilAvg(v);const s=ilSit(a,r.seg,v.length);return `<i style="background:${v.length?s.c:'transparent'};border-color:${s.c}" title="Semana ${i+1}: ${v.length?'média '+a.toLocaleString('pt-BR')+' — '+s.n:'sem leituras'}"></i>`}).join('')}</div></td></tr>`).join('')||'<tr><td colspan="7" class="il-muted">Nenhuma organização com esses filtros.</td></tr>'}</tbody></table></div>
  <p class="il-muted" style="font-size:12.5px">Cada quadradinho é uma semana do mês (blocos de 7 dias): verde = meta, amarelo = próxima, vermelho = abaixo, vazio = sem leituras.</p>`}
/* detalhamento da facção (painel lateral) */
function ilMetDetail(code){const ym=IL.mPer;const r=ilOrgStats(ym).find(x=>x.code===code)||{code,seg:ilSegOf(code),n:0,sit:ilSit(null,ilSegOf(code),0)};const o=IL.orgs.get(code);const per=IL.periods.get(ym)||{hours:[]};const hours=(per.hours||[]).slice().sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));
  const days=ilMonthDays(ym);const doc=r.doc;const prev=ilPrevPer(ym);const pv=prev?ilVals(IL.metrics.get(prev+'__'+code)):[];
  const last=days.filter(d=>d<=todayISO());const missing=last.filter(d=>!doc?.days?.[d]||!Object.keys(doc.days[d]).length);
  const dpts=days.map(d=>{const v=Object.values(doc?.days?.[d]||{});return{l:d.slice(8),v:ilAvg(v),n:v.length,t:ilFmtD(d)}}).filter(x=>x.n);
  const hist=[...IL.metrics.values()].filter(d=>d.code===code).sort((a,b)=>a.period.localeCompare(b.period)).map(d=>{const v=ilVals(d);const a=ilAvg(v);return{p:d.period,a,s:ilSit(a,r.seg,v.length)}});
  const notes=[...IL.audit.values()].filter(a=>a.col==='metnote'&&a.docId===code).sort((a,b)=>b.at-a.at);
  return `<div class="il-side"><div class="il-bh"><span class="il-code" style="font-size:15px">${esc(code)}</span><h2>${esc(o?.fac||'')}</h2><span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb">
   <div class="il-grid"><div><small>Segmento</small>${esc(r.seg)}</div><div><small>Meta atual (mín. / ideal)</small>${r.goal?r.goal.min+' / '+r.goal.ideal:'Sem meta definida'}</div><div><small>Situação</small><span class="il-st" style="--c:${r.sit.c}">${r.sit.n}</span></div>
   <div><small>Média em ${ilPerLabel(ym)}</small><b>${r.n?r.avg.toLocaleString('pt-BR'):'—'}</b></div><div><small>Pico</small><b>${r.peak??'—'}</b></div><div><small>% da meta</small><b>${r.pct!=null?r.pct+'%':'—'}</b></div>
   <div class="w3"><small>Comparação com ${prev?ilPerLabel(prev):'mês anterior'}</small>${pv.length&&r.n?`média ${ilAvg(pv).toLocaleString('pt-BR')} → ${r.avg.toLocaleString('pt-BR')} (${r.trend>0?'+':''}${r.trend}%)`:'<span class="il-muted">Sem base de comparação</span>'}</div></div>
   <div class="il-sec" style="margin-top:14px"><h3>Evolução diária</h3>${ilLineChart(dpts)}</div>
   <div class="il-sec"><h3>Leituras por horário</h3><div class="il-tw"><table class="il-tbl il-met"><thead><tr><th>Dia</th>${hours.map(h=>`<th class="tnum">${h}</th>`).join('')}<th>Média</th></tr></thead><tbody>${days.filter(d=>doc?.days?.[d]).map(d=>{const x=doc.days[d];return `<tr><td>${ilFmtD(d)}${ilCan('metas')?` <button class="btn sm ghost" data-ilmday="${esc(code)}|${d}" title="Corrigir">✎</button>`:''}</td>${hours.map(h=>`<td class="tnum">${x[h]??'<span class="il-muted" title="Sem leitura">·</span>'}</td>`).join('')}<td class="tnum" style="font-weight:700">${ilAvg(Object.values(x))}</td></tr>`}).join('')||`<tr><td colspan="${hours.length+2}" class="il-muted">Sem leituras neste mês.</td></tr>`}</tbody></table></div>
   ${missing.length?`<p class="il-muted" style="font-size:12.5px">Dias sem leitura até hoje: ${missing.map(d=>d.slice(8)).join(', ')}.</p>`:''}</div>
   <div class="il-sec"><h3>Metas — histórico de cumprimento</h3><div class="il-tl">${hist.map(h=>`<div class="it" style="--c:${h.s.c}"><b>${ilPerLabel(h.p)}</b> · média ${h.a??'—'} · ${h.s.n}</div>`).join('')||'<span class="il-muted">Sem histórico.</span>'}</div></div>
   <div class="il-sec"><h3>Observações da fiscalização</h3><div class="il-tl">${notes.map(n=>`<div class="it" style="--c:#3cc8ef">${esc(n.note)}<br><small>${new Date(n.at).toLocaleString('pt-BR')} · ${esc(n.by?.nick||'—')}</small></div>`).join('')||'<span class="il-muted">Nenhuma observação.</span>'}</div>
   ${S.canWrite?`<div style="display:flex;gap:8px;margin-top:8px"><input id="ilMNote" placeholder="Nova observação…" style="flex:1;background:var(--bg);border:1px solid var(--line-2);border-radius:8px;padding:8px;color:var(--fg);font:inherit"><button class="btn sm primary" data-ilmnote="${esc(code)}">Registrar</button></div>`:''}</div>
   ${o?`<button class="btn" data-il="org:${esc(o.id)}">Abrir ficha da organização</button>`:''}</div></div>`}
async function ilExportMet(){const ym=IL.mPer;const rows=ilSortRows(ilFiltRows(ym));
  const csv=[['Organização','Facção','Segmento','Média','Pico','Leituras','Meta mínima','Meta ideal','% da meta','Situação','Tendência %'].join(';'),...rows.map(r=>[r.code,r.fac,r.seg,r.n?String(r.avg).replace('.',','):'',r.peak??'',r.n,r.goal?.min??'',r.goal?.ideal??'',r.pct??'',r.sit.n,r.trend??''].map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';'))].join('\r\n');
  const name=`metricas-${ym}.csv`;const bytes=new TextEncoder().encode('﻿'+csv);
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(dl){await dl.save({filename:name,data:bytes});toast('Planilha exportada');return}}catch(e){if(e&&e.code==='declined')return}
  try{const u=URL.createObjectURL(new Blob([bytes],{type:'text/csv'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Planilha exportada')}catch(e){try{await navigator.clipboard.writeText(csv);toast('Copiado para a área de transferência')}catch(_){toast('Não foi possível exportar aqui')}}}

/* ================= Hierarquia, permissões, equipe e Minha Área ================= */
var IL_STAFFG=['creator','dir','tl','manager']; /* staff geral da Oasis: acesso de consulta */
var IL_ROLES_DEF=[
 {id:'creator',lvl:12,tag:'CREATOR',name:'Creator',color:'#94A3B8',group:'Convidados',desc:'Staff geral da Oasis. Acesso de consulta ao painel do ilegal.',resp:['Consultar qualquer área do painel','Conferir informações, métricas e registros','Acompanhar a operação do ilegal']},
 {id:'dir',lvl:11,tag:'DIR',name:'DIR',color:'#94A3B8',group:'Convidados',desc:'Staff geral da Oasis. Acesso de consulta ao painel do ilegal.',resp:['Consultar qualquer área do painel','Conferir informações, métricas e registros','Acompanhar a operação do ilegal']},
 {id:'tl',lvl:10,tag:'TL',name:'TL',color:'#94A3B8',group:'Convidados',desc:'Staff geral da Oasis. Acesso de consulta ao painel do ilegal.',resp:['Consultar qualquer área do painel','Conferir informações, métricas e registros','Acompanhar a operação do ilegal']},
 {id:'manager',lvl:9,tag:'MANAGER',name:'Manager',color:'#94A3B8',group:'Convidados',desc:'Staff geral da Oasis. Acesso de consulta ao painel do ilegal.',resp:['Consultar qualquer área do painel','Conferir informações, métricas e registros','Acompanhar a operação do ilegal']},
 {id:'clevel',lvl:8,tag:'CLEVEL',name:'CLEVEL',color:'#3cc8ef',desc:'Diretoria da Oasis. Autoridade administrativa máxima.',resp:['Acesso a todas as áreas do painel','Gerenciamento completo da equipe, da hierarquia e das permissões','Aprovação de mudanças estruturais','Promoções, rebaixamentos e desligamentos','Supervisão de toda a operação']},
 {id:'ig',lvl:7,tag:'IG',name:'Responsavel Geral',color:'#22c55e',desc:'Gerenciamento geral do ilegal.',resp:['Gerenciamento geral do ilegal','Definição de estratégias e diretrizes','Gerenciamento da equipe operacional','Gerenciamento das permissões dos cargos inferiores','Distribuição de responsabilidades','Acompanhamento da economia do ilegal','Avaliação dos membros da equipe','Supervisão de projetos e demandas','Apresentação de resultados ao CLEVEL']},
 {id:'im',lvl:6,tag:'IM',name:'Ilegal Manager',color:'#4f8cff',desc:'Gerenciamento operacional do ilegal.',resp:['Gerenciamento operacional do ilegal','Acompanhamento dos responsáveis','Distribuição de demandas','Monitoramento de metas e resultados','Organização de reuniões e alinhamentos','Acompanhamento dos projetos','Apresentação de resultados ao IG']},
 {id:'ri',lvl:5,tag:'RI',name:'Resp Ilegal',color:'#14b8a6',desc:'Acompanhamento das organizações.',resp:['Acompanhamento das organizações','Monitoramento das atividades do ilegal','Identificação de problemas operacionais','Acompanhamento das demandas das organizações','Supervisão dos moderadores e assistentes','Monitoramento das metas']},
 {id:'mi',lvl:4,tag:'MI',name:'Ilegal Moderator',color:'#f2b01e',desc:'Fiscalização das atividades do ilegal.',resp:['Fiscalização das atividades do ilegal','Acompanhamento do cumprimento das regras','Análise de ocorrências e denúncias','Registro de irregularidades','Auxílio aos responsáveis pelo ilegal']},
 {id:'ai',lvl:3,tag:'AI',name:'Assistente ilegal',color:'#fb7a2c',desc:'Auxílio nas demandas operacionais.',resp:['Auxílio nas demandas operacionais','Atualização das informações das organizações','Acompanhamento de atividades e solicitações','Apoio aos moderadores e responsáveis']},
 {id:'si',lvl:2,tag:'SI',name:'Suport ilegal',color:'#ec4899',desc:'Atendimento às solicitações do ilegal.',resp:['Atendimento às solicitações relacionadas ao ilegal','Esclarecimento de dúvidas','Identificação e encaminhamento de problemas','Suporte às organizações e jogadores']},
 {id:'hi',lvl:1,tag:'HI',name:'Helper Ilegal',color:'#8e96bd',desc:'Auxílio nas atividades básicas da equipe.',resp:['Auxílio nas atividades básicas da equipe','Orientação aos jogadores','Encaminhamento de solicitações','Aprendizado dos processos internos do ilegal']}];
var IL_ACTS=[['view','Visualizar'],['create','Criar'],['edit','Editar'],['del','Excluir'],['approve','Aprovar'],['manage','Gerenciar'],['import','Importar'],['prio','Prioridade manual'],['reserve','Reservar'],['cancel','Cancelar reserva'],['publish','Publicar']];
var IL_PAREAS=[
 {id:'inicio',n:'Página inicial',g:'Geral',a:['view']},
 {id:'org',n:'Organizações',g:'Operação do Ilegal',a:['view','create','edit','del']},{id:'qg',n:'QGs e Coordenadas (CDS)',g:'Operação do Ilegal',a:['view','create','edit','del']},
 {id:'itens',n:'Itens e Craft',g:'Operação do Ilegal',a:['view','create','edit','del']},{id:'eco',n:'Economia e Valores',g:'Operação do Ilegal',a:['view','create','edit','del']},
 {id:'vip',n:'VIPs e Benefícios',g:'Operação do Ilegal',a:['view','edit']},{id:'wa',n:'Contatos WhatsApp',g:'Operação do Ilegal',a:['view','create','edit','del']},{id:'hist',n:'Histórico (Entradas/Saídas)',g:'Operação do Ilegal',a:['view','edit','del']},
 {id:'metas',n:'Metas e Monitoramento',g:'Operação do Ilegal',a:['view','create','edit','manage']},{id:'fin',n:'Financeiro e Ranking',g:'Operação do Ilegal',a:['view','edit']},{id:'rel',n:'Relatórios',g:'Operação do Ilegal',a:['view']},
 {id:'tarefas',n:'Quadro e Tarefas',g:'Planejamento',a:['view','create','edit','del','approve']},
 {id:'func',n:'Funcionários',g:'Gestão de Equipe',a:['view','create','edit','manage']},{id:'hier',n:'Hierarquia',g:'Gestão de Equipe',a:['view']},
 {id:'aval',n:'Avaliações e observações privadas',g:'Gestão de Equipe',a:['view','create']},
 {id:'cargos',n:'Cargos e Funções',g:'Gestão de Equipe',a:['view','edit']},{id:'oblig',n:'Controle de Obrigações',g:'Gestão de Equipe',a:['view','create','edit','approve']},{id:'desemp',n:'Desempenho',g:'Gestão de Equipe',a:['view']},
 {id:'quadros',n:'Quadros de Tarefas',g:'Gestão de Demandas',a:['view','create','edit','del']},{id:'calendario',n:'Calendário de Entregas',g:'Gestão de Demandas',a:['view']},
 {id:'w_plan',n:'Planejamento (ver · finalizar · publicar)',g:'Planejamento de Wipe',a:['view','approve','publish']},{id:'w_met',n:'Métricas do wipe',g:'Planejamento de Wipe',a:['view','create','edit','import']},
 {id:'w_rank',n:'Ranking de prioridade',g:'Planejamento de Wipe',a:['view','prio']},{id:'w_pesos',n:'Pesos, períodos e temporadas',g:'Planejamento de Wipe',a:['manage']},
 {id:'w_qg',n:'Catálogo de QGs do wipe',g:'Planejamento de Wipe',a:['create','edit']},{id:'w_prod',n:'Vagas de produtos',g:'Planejamento de Wipe',a:['manage']},
 {id:'w_org',n:'Organizações do wipe (preferências · reservas · aprovação)',g:'Planejamento de Wipe',a:['edit','reserve','cancel','approve']},
 {id:'logs',n:'Logs e Auditoria',g:'Administração',a:['view']},{id:'config',n:'Configurações e importação',g:'Administração',a:['view','manage']}];
function ilAllPerms(){const p={};IL_PAREAS.forEach(a=>{p[a.id]={};a.a.forEach(x=>p[a.id][x]=true)});return p}
function ilDefPerms(id){const p={};const set=(ids,acts)=>ids.forEach(i=>{const ar=IL_PAREAS.find(a=>a.id===i);p[i]=p[i]||{};acts.forEach(x=>{if(ar.a.includes(x))p[i][x]=true})});
  const ops=['org','qg','itens','eco','vip','wa','hist','metas','fin','rel'];
  if(id==='clevel'||id==='ig')return ilAllPerms();
  if(IL_STAFFG.includes(id)){IL_PAREAS.forEach(a=>{if(a.a.includes('view')){p[a.id]={view:true}}});return p}
  set(['inicio','tarefas','hier','quadros','calendario'],['view']);set(['quadros'],['create']);
  if(id==='im'){set(['w_plan','w_met','w_rank'],['view']);set(['w_met'],['create','edit','import']);set(['w_qg'],['create','edit']);set(['w_org'],['edit','reserve','cancel'])}
  else if(id==='ri'){set(['w_plan','w_met','w_rank'],['view']);set(['w_met'],['create','edit']);set(['w_org'],['edit','reserve'])}
  else if(id==='mi'||id==='ai'){set(['w_plan','w_met','w_rank'],['view']);set(['w_org'],['edit'])}
  if(id==='im'){set(ops,['view','create','edit']);set(['tarefas'],['create','edit','approve']);set(['func','aval'],['view','create','edit']);set(['logs'],['view'])}
  else if(id==='ri'){set(ops,['view']);set(['org','hist','metas','vip','wa'],['create','edit']);set(['tarefas'],['create','edit','approve']);set(['func'],['view'])}
  else if(id==='mi'){set(['org','qg','hist','metas','vip'],['view']);set(['metas'],['create','edit']);set(['tarefas'],['create','edit'])}
  else if(id==='ai'){set(['org','qg','hist','metas'],['view']);set(['org','metas'],['edit']);set(['tarefas'],['create','edit'])}
  else{set(['org','metas'],['view']);set(['tarefas'],['create'])}
  return p}
var IL_STF=[['ativo','Ativo','#22c55e'],['exp','Em experiência','#3cc8ef'],['afastado','Afastado','#f2b01e'],['inativo','Inativo','#8e96bd'],['desligado','Desligado','#f0525b']];
function ilStfSt(k){const s=IL_STF.find(x=>x[0]===k)||IL_STF[0];return `<span class="il-st" style="--c:${s[2]}">${s[1]}</span>`}
function ilRole(id){return IL.roles.get(id)||IL_ROLES_DEF.find(r=>r.id===id)||null}
function ilIsGuestRole(r){return !!r&&(IL_STAFFG.includes(r.id)||r.group==='Convidados')}
function ilRolesSorted(){const ids=new Set([...IL_ROLES_DEF.map(r=>r.id),...IL.roles.keys()]);return [...ids].map(ilRole).filter(Boolean).sort((a,b)=>(ilIsGuestRole(a)-ilIsGuestRole(b))||(b.lvl-a.lvl))}
function ilRoleSep(list,i){return ilIsGuestRole(list[i])&&!list.slice(0,i).some(ilIsGuestRole)?'<div class="il-rsep">Convidados</div>':''}
function ilMyKey(){return S.session||(IL.db&&IL.db.mem?'local':null)}
function ilMyStaff(){const k=ilMyKey();return k?IL.staff.get(k):null}
function ilMyRank(){if(IL.db&&IL.db.mem)return 'clevel';const s=ilMyStaff();if(s&&s.rank)return s.rank;if(S.isAdmin)return 'clevel';return null}
function ilMyLvl(){const r=ilRole(ilMyRank());return r?r.lvl:0}
function ilPerm(area,act){const rk=ilMyRank();if(rk==='clevel')return true;if(!rk)return null;const r=ilRole(rk);const p=(r&&r.perms)||ilDefPerms(rk);if(area==='wa'&&p.wa===undefined){const po=p.org||{};return !!(act==='view'?po.view:po.edit)}if(String(area).startsWith('w_')&&p[area]===undefined){const dp=ilDefPerms(rk);return !!(dp[area]&&dp[area][act])}return !!(p[area]&&p[area][act])}
function ilCanP(area,act){const v=ilPerm(area,act);if(v===null&&String(area).startsWith('w_'))return !!S.isAdmin;if(v===null)return act==='view'?(S.isAdmin||!S.myAreas||S.myAreas.includes(area)||['org','qg','hist','wa','inicio','tarefas','hier'].includes(area)):!!(S.isAdmin||!S.myAreas||S.myAreas.includes(area));return v}
function ilPermEditor(){const r=ilMyRank();return r==='clevel'||r==='ig'}
function ilCanEditRole(roleId){const me=ilMyRank();const r=ilRole(roleId);if(!r)return false;if(me==='clevel')return roleId!=='clevel';if(me==='ig')return r.lvl<7;return false}
function ilDur(iso){if(!iso)return '—';const d=Math.max(0,Math.floor((Date.now()-new Date(String(iso).slice(0,10)+'T00:00:00'))/864e5));if(d<31)return d+' dia'+(d===1?'':'s');const m=Math.floor(d/30.44);if(m<12)return m+' '+(m===1?'mês':'meses');const y=Math.floor(m/12),mm=m%12;return y+' ano'+(y>1?'s':'')+(mm?' e '+mm+' '+(mm===1?'mês':'meses'):'')}
function ilPeople(){const keys=new Set([...(S.logins||[]).map(l=>l.id),...IL.staff.keys()]);if(IL.db&&IL.db.mem)keys.add('local');
  return [...keys].map(k=>{const l=(S.logins||[]).find(x=>x.id===k)||{};const s=IL.staff.get(k)||{};const p=S.people&&S.people[k]||{};
    return{key:k,name:s.name||l.user||(k==='local'?'Você (cópia local)':k.replace(/^u-/,'')),nick:s.nick||l.nick||p.nick||'',avatar:s.avatar||p.avatar||null,rank:s.rank||(l.role==='admin'?'clevel':''),dept:s.dept||'',status:s.status||(l.active===false?'inativo':'ativo'),
      joined:s.joined||(l.at?new Date(l.at).toISOString().slice(0,10):null),rankSince:s.rankSince||s.joined||(l.at?new Date(l.at).toISOString().slice(0,10):null),superior:s.superior||'',discord:s.discord||'',discordId:s.discordId||'',s,l,hasLogin:!!l.id}})}
function ilPersonName(k){const p=ilPeople().find(x=>x.key===k);return p?(p.nick||p.name):k}
function ilAv(p,sz){sz=sz||34;const r=ilRole(p.rank);return p.avatar?`<img class="il-av" src="${esc(p.avatar)}" style="width:${sz}px;height:${sz}px" alt="">`:`<span class="il-av" style="width:${sz}px;height:${sz}px;background:${r?r.color:'#3a5560'}">${esc((p.nick||p.name||'?').slice(0,1).toUpperCase())}</span>`}
function ilTagB(rank){const r=ilRole(rank);return r?`<span class="il-tagb" style="--c:${r.color}">${esc(r.tag)}</span>`:'<span class="il-muted">Sem cargo</span>'}
/* carga inicial dos cargos e do CLEVEL */
async function ilSeedRoles(){if(IL.seedingRoles||!IL.db||!IL.loaded.roles||!IL.loaded.staff||!(IL.db.mem||S.claudeAdmin)||!S.canWrite)return;
  const miss=IL_ROLES_DEF.filter(r=>!IL.roles.has(r.id));const fabi=IL.db.mem?null:(!IL.staff.has('u-fabi')&&(S.logins||[]).some(l=>l.id==='u-fabi'));if(!miss.length&&!fabi)return;IL.seedingRoles=true;
  try{for(const r of miss)await ilPut('roles',r.id,{...r,perms:ilDefPerms(r.id),obPerm:[],obRec:[],discordRoleId:'',createdAt:Date.now()});
    if(fabi)await ilPut('staff','u-fabi',{rank:'clevel',status:'ativo',joined:todayISO(),rankSince:todayISO(),career:[{at:Date.now(),type:'entrada',to:'clevel',reason:'Cargo inicial (administradora do painel)',by:{nick:'Configuração inicial'}}],createdAt:Date.now()});
    if(miss.length)await ilAudit('roles','*','criar',{},'Hierarquia oficial cadastrada (8 cargos)')}catch(e){}IL.seedingRoles=false}

/* ---------- Cargos e Permissões ---------- */
function ilPermPage(m){
  if(!ilPermEditor())return `<div class="il-page">${ilHead(m)}<div class="il-note">A central de Cargos e Permissões é exclusiva do CLEVEL e do IG.</div></div>`;
  const roles=ilRolesSorted();if(!IL.prRole||!ilRole(IL.prRole))IL.prRole=(roles.find(r=>ilCanEditRole(r.id))||roles[0]).id;const r=ilRole(IL.prRole);const ed=ilCanEditRole(r.id);
  const d=IL.prDraft&&IL.prDraft.id===r.id?IL.prDraft:(IL.prDraft={id:r.id,perms:JSON.parse(JSON.stringify(r.perms||ilDefPerms(r.id))),dirty:false});
  const myP=ilRole(ilMyRank());const mine=ilMyRank()==='clevel'?ilAllPerms():(myP&&myP.perms)||{};
  const q=ilKey(IL.prQ);const groups=[...new Set(IL_PAREAS.map(a=>a.g))];
  const tab=IL.prTab||'perms';
  const rows=g=>IL_PAREAS.filter(a=>a.g===g&&(!q||ilKey(a.n).includes(q))).map(a=>{const cur=d.perms[a.id]||{};const all=a.a.every(x=>cur[x]);
    return `<tr><td><b>${a.n}</b></td>${IL_ACTS.map(([x])=>a.a.includes(x)?`<td class="c"><label class="il-sw"><input type="checkbox" data-ilpr="${a.id}|${x}" ${cur[x]?'checked':''} ${!ed||r.id==='clevel'||(!mine[a.id]?.[x]&&!cur[x])?'disabled':''}><i></i></label></td>`:'<td class="c il-muted">·</td>').join('')}
     <td class="c">${ed&&r.id!=='clevel'?`<div class="il-mini2"><button data-ilprall="${a.id}|1" title="Liberar tudo">Tudo</button><button data-ilprall="${a.id}|v" title="Só visualizar">Ver</button><button data-ilprall="${a.id}|0" title="Bloquear">✕</button></div>`:''}</td></tr>`}).join('');
  const hist=[...IL.audit.values()].filter(a=>a.col==='roles').sort((a,b)=>b.at-a.at).slice(0,30);
  return `<div class="il-page">${ilHead(m)}
  <div class="il-permwrap"><div class="il-rolelist">${roles.map((x,i)=>`${ilRoleSep(roles,i)}<button data-ilprole="${x.id}" aria-pressed="${x.id===r.id}" style="--c:${x.color}"><span class="il-tagb" style="--c:${x.color}">${esc(x.tag)}</span><span>${esc(x.name)}<small>Nível ${x.lvl}${ilCanEditRole(x.id)?'':' · somente leitura'}</small></span></button>`).join('')}</div>
  <div class="il-permmain"><div class="il-ph" style="margin-bottom:8px"><div><h2 class="t" style="font-size:19px"><span class="il-tagb" style="--c:${r.color}">${esc(r.tag)}</span> ${esc(r.name)}</h2><p>${esc(r.desc||'')}</p></div><span class="sp"></span>
   <div class="il-tabs" style="margin:0"><button data-ilprtab="perms" aria-pressed="${tab==='perms'}">Permissões</button><button data-ilprtab="cargo" aria-pressed="${tab==='cargo'}">Dados do cargo</button><button data-ilprtab="hist" aria-pressed="${tab==='hist'}">Histórico</button></div></div>
  ${r.id==='clevel'?'<div class="il-note" style="margin-bottom:10px">O CLEVEL é protegido: tem acesso total e ninguém pode alterar suas permissões.</div>':!ed?'<div class="il-note" style="margin-bottom:10px">Você pode consultar, mas não alterar este cargo (mesmo nível ou acima do seu).</div>':''}
  ${tab==='perms'?`<div class="il-flt"><input id="ilPrQ" type="search" placeholder="Pesquisar área…" value="${esc(IL.prQ||'')}" style="max-width:280px">${ed&&r.id!=='clevel'?`<select id="ilPrCopy"><option value="">Copiar permissões de…</option>${roles.filter(x=>x.id!==r.id&&ilCanEditRole(x.id)).map(x=>`<option value="${x.id}">${esc(x.tag+' — '+x.name)}</option>`).join('')}</select><button class="btn ghost" data-ilprdef="1">Restaurar padrão</button><span style="flex:1"></span><button class="btn primary" data-ilprsave="1" ${d.dirty?'':'disabled'}>${d.dirty?'Salvar alterações':'Sem alterações'}</button>`:''}</div>
   <div class="il-tw"><table class="il-tbl il-perm"><thead><tr><th>Área</th>${IL_ACTS.map(([,n])=>`<th class="c">${n}</th>`).join('')}<th class="c">Atalhos</th></tr></thead><tbody>${groups.map(g=>{const rr=rows(g);return rr?`<tr class="il-grp"><td colspan="${IL_ACTS.length+2}">${g}</td></tr>${rr}`:''}).join('')}
    <tr class="il-grp"><td colspan="${IL_ACTS.length+2}">Administração (fixo)</td></tr><tr><td><b>Cargos e Permissões</b></td><td colspan="${IL_ACTS.length+1}" class="il-muted">Somente CLEVEL e IG. Não pode ser liberado para outros cargos.</td></tr></tbody></table></div>
   <p class="il-muted" style="font-size:12.5px">Áreas novas entram bloqueadas para os cargos operacionais até serem liberadas aqui. As mudanças valem na hora para quem está conectado.</p>`
  :tab==='cargo'?ilRoleForm(r,ed):`<div class="il-tl">${hist.map(h=>`<div class="it" style="--c:#3cc8ef"><small>${new Date(h.at).toLocaleString('pt-BR')} · ${esc(h.by?.nick||'—')}</small><br>${esc(h.note||'')}</div>`).join('')||'<div class="il-muted">Sem alterações registradas.</div>'}</div>`}
  </div></div></div>`}
function ilRoleForm(r,ed){const dis=ed||ilMyRank()==='clevel'?'':'disabled';const lines=a=>esc((a||[]).join('\n'));
  return `<form id="ilRoleF" class="il-form" data-role="${r.id}"><label>Nome<input name="name" value="${esc(r.name)}" ${dis}></label><label>Tag<input name="tag" value="${esc(r.tag)}" ${r.id==='clevel'?'disabled':dis}></label><label>Cor<input name="color" type="color" value="${esc(r.color)}" ${dis}></label>
  <label class="w2">Descrição<input name="desc" value="${esc(r.desc||'')}" ${dis}></label><label>Discord Role ID (integração futura)<input name="discordRoleId" value="${esc(r.discordRoleId||'')}" ${dis}></label>
  <label class="w3">Responsabilidades (uma por linha)<textarea name="resp" rows="5" ${dis}>${lines(r.resp)}</textarea></label>
  <label class="w3">Obrigações permanentes (uma por linha)<textarea name="obPerm" rows="3" ${dis}>${lines(r.obPerm)}</textarea></label>
  <label class="w3">Obrigações recorrentes (uma por linha, ex.: “Segunda — Verificar metas das organizações”)<textarea name="obRec" rows="3" ${dis}>${lines(r.obRec)}</textarea></label>
  ${dis?'':'<div class="w3"><button class="btn primary">Salvar dados do cargo</button></div>'}</form>`}
async function ilSavePerms(){const d=IL.prDraft;const r=ilRole(d.id);if(!ilCanEditRole(d.id)){toast('Sem permissão para alterar este cargo');return}
  const me=ilMyRank();if(me!=='clevel'){const mine=(ilRole(me)||{}).perms||{};for(const [a,acts] of Object.entries(d.perms))for(const [x,v] of Object.entries(acts))if(v&&!(mine[a]&&mine[a][x])&&!(r.perms?.[a]?.[x])){toast('Você não pode conceder uma permissão que não tem');return}}
  const before=r.perms||ilDefPerms(r.id);const ch={};for(const a of IL_PAREAS)for(const [x] of IL_ACTS){const o=!!before[a.id]?.[x],n=!!d.perms[a.id]?.[x];if(o!==n)ch[a.n+' / '+IL_ACTS.find(y=>y[0]===x)[1]]=[o,n]}
  try{await ilPut('roles',r.id,{...r,perms:d.perms,updatedAt:Date.now()});await ilAudit('roles',r.id,'permissoes',ch,`Permissões de ${r.tag} alteradas: `+Object.entries(ch).map(([k,[,n]])=>(n?'+':'−')+k).join(', '));d.dirty=false;toast('Permissões salvas');
    ilPeople().filter(p=>p.rank===r.id&&p.key!==ilMyKey()).forEach(p=>ilNotify(p.key,'perm',`As permissões do seu cargo (${r.tag}) foram atualizadas`,'minha'))}catch(e){toast('Não foi possível salvar: '+(e.message||e))}render()}

/* ---------- Funcionários ---------- */
function ilFuncPage(m){
  const all=ilPeople();const q=ilKey(IL.fq);const list=all.filter(p=>(!IL.fRank||p.rank===IL.fRank)&&(!IL.fSt||p.status===IL.fSt)&&(!IL.fDept||p.dept===IL.fDept)&&(!q||ilKey([p.name,p.nick,p.discord,p.dept].join(' ')).includes(q))).sort((a,b)=>(ilRole(b.rank)?.lvl||0)-(ilRole(a.rank)?.lvl||0)||a.name.localeCompare(b.name));
  const c=k=>all.filter(p=>p.status===k).length;const depts=[...new Set(all.map(p=>p.dept).filter(Boolean))].sort();const view=IL.fView||'cards';
  const pend=[...S.tasks.values()].filter(t=>t.status!=='feito'&&t.owner).length,late=[...S.tasks.values()].filter(t=>t.status!=='feito'&&t.due&&t.due<todayISO()).length;
  return `<div class="il-page">${ilHead(m,ilCanP('func','create')&&S.isAdmin?'<button class="btn" id="ilTeamUsers" data-ilteamusers="1">👤 Usuários e acessos</button>':'')}
  <div class="il-mini"><span>Total<b>${all.length}</b></span><span>Ativos<b style="color:var(--ok)">${c('ativo')}</b></span><span>Em experiência<b>${c('exp')}</b></span><span>Afastados<b style="color:var(--warn)">${c('afastado')}</b></span><span>Tarefas em aberto<b>${pend}</b></span><span>Atrasadas<b style="color:${late?'var(--bad)':'inherit'}">${late}</b></span></div>
  <div class="il-flt"><input id="ilFQ" type="search" placeholder="Buscar nome, nickname ou Discord…" value="${esc(IL.fq||'')}" style="max-width:300px">
   <select id="ilFRank"><option value="">Todos os cargos</option>${ilRolesSorted().map(r=>`<option value="${r.id}" ${IL.fRank===r.id?'selected':''}>${esc(r.tag+' — '+r.name)}</option>`).join('')}</select>
   <select id="ilFSt"><option value="">Todos os status</option>${IL_STF.map(([k,n])=>`<option value="${k}" ${IL.fSt===k?'selected':''}>${n}</option>`).join('')}</select>
   ${depts.length?`<select id="ilFDept"><option value="">Todos os departamentos</option>${depts.map(d=>`<option ${IL.fDept===d?'selected':''}>${esc(d)}</option>`).join('')}</select>`:''}
   <span style="flex:1"></span><div class="il-seg"><button data-ilfview="cards" aria-pressed="${view==='cards'}">Cards</button><button data-ilfview="tabela" aria-pressed="${view==='tabela'}">Tabela</button></div></div>
  ${view==='cards'?`<div class="il-pcards">${list.map(p=>`<button class="il-pcard" data-ilperson="${esc(p.key)}">${ilAv(p,46)}<div><b>${esc(p.nick||p.name)}</b>${p.nick&&p.name!==p.nick?`<small>${esc(p.name)}</small>`:''}<div style="margin-top:4px">${ilTagB(p.rank)} ${ilStfSt(p.status)}</div><small>${p.joined?'Na equipe há '+ilDur(p.joined):''}</small></div></button>`).join('')||'<div class="il-muted">Ninguém com esses filtros.</div>'}</div>`
  :`<div class="il-tw"><table class="il-tbl"><thead><tr><th>Funcionário</th><th>Cargo</th><th>Departamento</th><th>Status</th><th>Tempo de equipe</th><th>Tempo no cargo</th><th>Superior</th></tr></thead><tbody>${list.map(p=>`<tr data-ilperson="${esc(p.key)}" style="cursor:pointer"><td>${ilAv(p,26)} <b>${esc(p.nick||p.name)}</b></td><td>${ilTagB(p.rank)} ${esc(ilRole(p.rank)?.name||'')}</td><td>${esc(p.dept||'—')}</td><td>${ilStfSt(p.status)}</td><td>${ilDur(p.joined)}</td><td>${ilDur(p.rankSince)}</td><td>${p.superior?esc(ilPersonName(p.superior)):'—'}</td></tr>`).join('')}</tbody></table></div>`}
  <p class="il-muted" style="font-size:12.5px">Cada usuário do painel é um funcionário. Para dar acesso a alguém novo, crie o usuário em “Usuários e acessos” e depois defina o cargo no perfil.</p></div>`}
function ilCanManage(p){if(p.key===ilMyKey())return false;if(!ilCanP('func','edit'))return false;const me=ilMyLvl();const r=ilRole(p.rank);if(ilMyRank()==='clevel')return p.rank!=='clevel'||ilPeople().filter(x=>x.rank==='clevel'&&x.status!=='desligado').length>1;return !r||r.lvl<me}
function ilPersonModal(k){const p=ilPeople().find(x=>x.key===k);if(!p)return '';const r=ilRole(p.rank);const tab=IL.modal.tab||'geral';const mg=ilCanManage(p);const self=k===ilMyKey();
  const canPriv=ilCanP('aval','view')&&!self;
  const tabs=[['geral','Visão geral'],['resp','Responsabilidades'],['tarefas','Tarefas'],['desemp','Desempenho'],['hist','Histórico'],...(canPriv?[['aval','Avaliações'],['obs','Observações']]:[])];
  const tasks=[...S.tasks.values()].filter(t=>ilIsMine(t,p));
  let body='';
  if(tab==='geral')body=`<div class="il-grid"><div><small>Nome</small>${esc(p.name)}</div><div><small>Nickname</small>${esc(p.nick||'—')}</div><div><small>Status</small>${ilStfSt(p.status)}</div>
    <div><small>Cargo</small>${ilTagB(p.rank)} ${esc(r?.name||'')}</div><div><small>Departamento</small>${esc(p.dept||'—')}</div><div><small>Superior responsável</small>${p.superior?esc(ilPersonName(p.superior)):'—'}</div>
    <div><small>Entrada na equipe</small>${ilFmtD(p.joined)} <span class="il-muted">(${ilDur(p.joined)})</span></div><div><small>No cargo atual desde</small>${ilFmtD(p.rankSince)} <span class="il-muted">(${ilDur(p.rankSince)})</span></div><div><small>Discord</small>${esc(p.discord||'—')}${p.discordId?` <span class="il-muted">· ID ${esc(p.discordId)}</span>`:''}</div>
    <div class="w3"><small>Descrição do cargo</small>${esc(r?.desc||'—')}</div></div>
    ${ilCanSeePerson(p)?`<div style="margin-top:14px"><button class="btn primary" data-ilasgo="${esc(k)}">🗂 Área do Funcionário</button></div>`:''}${mg?`<div class="il-acts" style="border:0;padding:14px 0 0;justify-content:flex-start"><button class="btn" data-ilpedit="${esc(k)}">✎ Editar dados</button><button class="btn" data-ilcareer="${esc(k)}|promo">⬆ Promover</button><button class="btn" data-ilcareer="${esc(k)}|rebaix">⬇ Rebaixar</button><button class="btn" data-ilcareer="${esc(k)}|status">Alterar status</button><button class="btn danger" data-ilcareer="${esc(k)}|deslig">Desligar</button></div>`:''}`;
  else if(tab==='resp'){const s=p.s||{};body=`<div class="il-sec"><h3>Do cargo (${esc(r?.tag||'—')})</h3>${(r?.resp||[]).length?`<ul class="il-ul">${r.resp.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<div class="il-muted">Nenhuma.</div>'}${(r?.obPerm||[]).length?`<h3 style="margin-top:12px">Obrigações permanentes</h3><ul class="il-ul">${r.obPerm.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${(r?.obRec||[]).length?`<h3 style="margin-top:12px">Obrigações recorrentes</h3><ul class="il-ul">${r.obRec.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>
    <div class="il-sec"><h3>Individuais</h3>${(s.indResp||[]).map((x,i)=>`<div class="il-li"><span>${esc(x.text)}</span>${x.org?` <span class="il-code">${esc(x.org)}</span>`:''}${mg?` <button class="btn sm ghost danger" data-ilrmind="${esc(k)}|${i}">🗑</button>`:''}</div>`).join('')||'<div class="il-muted">Nenhuma responsabilidade individual.</div>'}
    ${mg?`<div class="il-addrow"><input id="ilIndT" placeholder="Ex.: Responsável pelas organizações de armas" style="flex:1;min-width:220px"><select id="ilIndO"><option value="">Sem vínculo</option>${[...new Set([...IL.orgs.values()].map(o=>o.seg))].sort().map(sg=>`<option value="seg:${esc(sg)}">Segmento: ${esc(sg)}</option>`).join('')}${[...IL.orgs.values()].sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true})).map(o=>`<option value="${esc(o.id)}">${esc(ilOrgName(o.id))}</option>`).join('')}</select><button class="btn sm primary" data-iladdind="${esc(k)}">Adicionar</button></div>`:''}</div>`}
  else if(tab==='tarefas')body=tasks.length?tasks.map(t=>`<button class="il-link" data-iltask="${t.id}"><span class="il-st" style="--c:${ST[t.status].c}">${ST[t.status].short}</span>#${t.num} ${esc(t.title)}${t.due?` <span class="il-muted">· prazo ${ilFmtD(t.due)}</span>`:''}</button>`).join(' '):'<div class="il-muted">Nenhuma tarefa atribuída.</div>';
  else if(tab==='desemp'){const n=s=>tasks.filter(t=>t.status===s).length;const done=tasks.filter(t=>t.status==='feito');const late=tasks.filter(t=>t.status!=='feito'&&t.due&&t.due<todayISO());
    body=`<div class="il-mini"><span>Atribuídas<b>${tasks.length}</b></span><span>Concluídas<b style="color:var(--ok)">${done.length}</b></span><span>Em andamento<b>${n('dev')}</b></span><span>Em testes<b>${n('teste')}</b></span><span>Pendentes<b>${n('backlog')}</b></span><span>Atrasadas<b style="color:${late.length?'var(--bad)':'inherit'}">${late.length}</b></span></div><p class="il-muted" style="font-size:12.5px">Indicadores de apoio — não substituem a avaliação da gestão.</p>`}
  else if(tab==='hist'){const c=(p.s.career||[]).slice().sort((a,b)=>b.at-a.at);body=`<div class="il-tl">${c.map(x=>`<div class="it" style="--c:${x.type==='promo'?'#22c55e':x.type==='rebaix'||x.type==='deslig'?'#f0525b':'#3cc8ef'}"><b>${{entrada:'Entrada',promo:'Promoção',rebaix:'Rebaixamento',status:'Mudança de status',deslig:'Desligamento',dept:'Mudança de departamento',cargo:'Cargo definido'}[x.type]||x.type}</b>${x.from||x.to?` · ${x.from?esc(ilRole(x.from)?.tag||x.from)+' → ':''}${esc(ilRole(x.to)?.tag||x.to||'')}`:''}${x.st?` · ${esc((IL_STF.find(s=>s[0]===x.st)||[])[1]||x.st)}`:''}<br><small>${new Date(x.at).toLocaleString('pt-BR')} · ${esc(x.by?.nick||'—')}${x.reason?' · '+esc(x.reason):''}</small></div>`).join('')||'<div class="il-muted">Sem registros.</div>'}</div>`}
  else if(tab==='aval'){const ev=(p.s.evals||[]).slice().sort((a,b)=>b.at-a.at);body=`${ev.map(e=>`<div class="il-sub"><b>${new Date(e.at).toLocaleDateString('pt-BR')}</b> · ${esc(e.by?.nick||'')} ${e.shared?'<span class="il-st" style="--c:#22c55e">compartilhada</span>':'<span class="il-st" style="--c:#8e96bd">privada</span>'}${e.pos?`<div><small class="il-muted">Pontos positivos</small><br>${esc(e.pos)}</div>`:''}${e.neg?`<div><small class="il-muted">Pontos de melhoria</small><br>${esc(e.neg)}</div>`:''}${e.goals?`<div><small class="il-muted">Metas / orientações</small><br>${esc(e.goals)}</div>`:''}${e.next?`<small class="il-muted">Próxima avaliação: ${ilFmtD(e.next)}</small>`:''}</div>`).join('')||'<div class="il-muted">Nenhuma avaliação.</div>'}
    ${ilCanP('aval','create')?`<form id="ilEvalF" class="il-form" data-k="${esc(k)}" style="margin-top:12px"><label class="w3">Pontos positivos<textarea name="pos"></textarea></label><label class="w3">Pontos de melhoria<textarea name="neg"></textarea></label><label class="w3">Orientações e metas individuais<textarea name="goals"></textarea></label><label>Próxima avaliação<input type="date" name="next"></label><label class="switch" style="flex-direction:row;align-self:end"><input type="checkbox" name="shared"> Compartilhar com o funcionário</label><div class="w3"><button class="btn primary">Registrar avaliação</button></div></form>`:''}`}
  else if(tab==='obs'){const ob=(p.s.notes||[]).slice().sort((a,b)=>b.at-a.at);body=`<div class="il-tl">${ob.map(n=>`<div class="it" style="--c:#f2b01e">${esc(n.text)}<br><small>${new Date(n.at).toLocaleString('pt-BR')} · ${esc(n.by?.nick||'')}</small></div>`).join('')||'<div class="il-muted">Nenhuma observação privada.</div>'}</div>${ilCanP('aval','create')?`<div class="il-addrow"><input id="ilPNote" placeholder="Observação administrativa privada…" style="flex:1"><button class="btn sm primary" data-ilpnote="${esc(k)}">Registrar</button></div>`:''}`}
  return `<div class="il-side"><div class="il-bh">${ilAv(p,44)}<div><h2>${esc(p.nick||p.name)}</h2><div>${ilTagB(p.rank)} <span class="il-muted">${esc(r?.name||'')}</span> ${ilStfSt(p.status)}</div></div><span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div>
   <div class="il-bb"><div class="il-tabs">${tabs.map(([id,n])=>`<button data-ilptab="${id}" aria-pressed="${tab===id}">${n}</button>`).join('')}</div>${body}</div></div>`}
function ilPersonForm(k){const p=ilPeople().find(x=>x.key===k);const sups=ilPeople().filter(x=>x.key!==k);
  return `<form class="il-box sm" id="ilPersF" data-k="${esc(k)}"><div class="il-bh"><h2>Dados de ${esc(p.nick||p.name)}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb"><div class="il-form">
   <label>Nome<input name="name" value="${esc(p.name)}"></label><label>Nickname<input name="nick" value="${esc(p.nick)}"></label><label>Departamento<input name="dept" value="${esc(p.dept)}" list="ilDepts"><datalist id="ilDepts">${[...new Set(ilPeople().map(x=>x.dept).filter(Boolean))].map(d=>`<option>${esc(d)}</option>`).join('')}</datalist></label>
   <label>Entrada na equipe<input type="date" name="joined" value="${esc(p.joined||'')}"></label><label>Superior responsável<select name="superior"><option value="">—</option>${sups.map(x=>`<option value="${esc(x.key)}" ${p.superior===x.key?'selected':''}>${esc(x.nick||x.name)}</option>`).join('')}</select></label>
   <label>Discord (usuário)<input name="discord" value="${esc(p.discord)}"></label><label>Discord ID<input name="discordId" value="${esc(p.discordId)}"></label>
   ${(()=>{const can=!p.rank||ilCanManage(p);const opts=ilRolesSorted().filter(r=>ilMyRank()==='clevel'||r.lvl<ilMyLvl());const cur=ilRole(p.rank);
     if(!can)return `<label>Cargo<input value="${esc(cur?cur.tag+' — '+cur.name:'—')}" disabled></label>`;
     return `<label>Cargo<select name="rank">${!p.rank?'':''}${cur&&!opts.some(r=>r.id===cur.id)?`<option value="${cur.id}" selected>${esc(cur.tag+' — '+cur.name)}</option>`:''}${opts.map((r,i)=>`${ilRoleSep(opts,i)?'<option disabled>── Convidados ──</option>':''}<option value="${r.id}" ${p.rank===r.id?'selected':''}>${esc(r.tag+' — '+r.name)}</option>`).join('')}</select></label>`})()}
  </div></div><div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary">Salvar</button></div></form>`}
function ilCareerForm(md){const p=ilPeople().find(x=>x.key===md.key);const r=ilRole(p.rank);const myL=ilMyLvl();const isC=ilMyRank()==='clevel';
  const opts=ilRolesSorted().filter(x=>md.kind==='promo'?(x.lvl>(r?.lvl||0)&&(isC||x.lvl<myL)):x.lvl<(r?.lvl||9));
  return `<form class="il-box sm" id="ilCarF"><div class="il-bh"><h2>${{promo:'Promover',rebaix:'Rebaixar',status:'Alterar status',deslig:'Desligar'}[md.kind]} ${esc(p.nick||p.name)}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb"><div class="il-form">
   ${md.kind==='promo'||md.kind==='rebaix'?`<label class="w3">Novo cargo<select name="to" required>${opts.map(x=>`<option value="${x.id}">${esc(x.tag+' — '+x.name)}</option>`).join('')||'<option value="">Nenhum cargo disponível</option>'}</select></label>`:''}
   ${md.kind==='status'?`<label class="w3">Novo status<select name="st">${IL_STF.filter(s=>s[0]!=='desligado').map(([k2,n])=>`<option value="${k2}" ${p.status===k2?'selected':''}>${n}</option>`).join('')}</select></label>`:''}
   ${md.kind==='deslig'?'<div class="w3 il-note">O acesso ao painel é bloqueado na hora. Histórico, tarefas e carreira ficam preservados.</div>':''}
   <label class="w3">Motivo<textarea name="reason" ${md.kind==='deslig'?'required':''}></textarea></label></div></div>
   <div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn ${md.kind==='deslig'?'danger':'primary'}">Confirmar</button></div></form>`}
async function ilStaffWrite(k,patch,career,note){const cur=JSON.parse(JSON.stringify(IL.staff.get(k)||{}));delete cur.id;const p=ilPeople().find(x=>x.key===k);
  if(!cur.joined&&p.joined)cur.joined=p.joined;if(!cur.rankSince&&p.rankSince)cur.rankSince=p.rankSince;if(!cur.rank&&p.rank)cur.rank=p.rank;
  const next={...cur,...patch,updatedAt:Date.now()};if(career)next.career=[...(cur.career||[]),{...career,at:Date.now(),by:actor()}];
  await ilPut('staff',k,next);await ilAudit('staff',k,career?career.type:'editar',ilDiff(cur,next,['name','nick','dept','joined','superior','discord','discordId','rank','status']),note);return next}
async function ilSaveCareer(form){const md=IL.modal;const fd=Object.fromEntries(new FormData(form).entries());const p=ilPeople().find(x=>x.key===md.key);if(!ilCanManage(p)){toast('Sem permissão');return}
  try{if(md.kind==='promo'||md.kind==='rebaix'){if(!fd.to)return;const to=ilRole(fd.to);if(ilMyRank()!=='clevel'&&to.lvl>=ilMyLvl()){toast('Você não pode atribuir um cargo igual ou superior ao seu');return}
      await ilStaffWrite(md.key,{rank:fd.to,rankSince:todayISO()},{type:md.kind,from:p.rank,to:fd.to,reason:fd.reason},`${md.kind==='promo'?'Promoção':'Rebaixamento'} de ${p.nick||p.name}: ${ilRole(p.rank)?.tag||'—'} → ${to.tag}`);
      ilNotify(md.key,'carreira',`Você foi ${md.kind==='promo'?'promovido(a)':'rebaixado(a)'} para ${to.tag} — ${to.name}`,'minha')}
    else if(md.kind==='status'){await ilStaffWrite(md.key,{status:fd.st},{type:'status',st:fd.st,reason:fd.reason},`Status de ${p.nick||p.name}: ${fd.st}`)}
    else{await ilStaffWrite(md.key,{status:'desligado',leftAt:todayISO()},{type:'deslig',from:p.rank,reason:fd.reason},`Desligamento de ${p.nick||p.name}`);
      const l=(S.logins||[]).find(x=>x.id===md.key);if(l&&HOSTED&&S.claudeAdmin){try{await apiCall('user_save',{id:l.id,role:l.role,areas:l.areas,active:false})}catch(_){}}else if(l&&S.claudeAdmin&&S.db){const {id,...rest}=l;try{await S.db.doc('logins/'+id).set({...rest,active:false})}catch(_){}}}
    toast('Registrado');IL.modal={k:'person',key:md.key,tab:'hist'};ilModalRender();render()}catch(e){toast('Não foi possível salvar: '+(e.message||e))}}

/* ---------- Hierarquia (organograma) ---------- */
function ilHierPage(m){const ppl=ilPeople().filter(p=>p.status!=='desligado');
  return `<div class="il-page">${ilHead(m)}<div class="il-org">${ilRolesSorted().map((r,i,L)=>{const ps=ppl.filter(p=>p.rank===r.id);return `${ilRoleSep(L,i)}<div class="il-lvl" style="--c:${r.color}"><div class="il-lvlh"><span class="il-tagb" style="--c:${r.color}">${esc(r.tag)}</span><b>${esc(r.name)}</b><span class="il-muted">Nível ${r.lvl} · ${ps.length} pessoa${ps.length===1?'':'s'}</span></div>
   <div class="il-lvlp">${ps.map(p=>`<button class="il-pcard sm" data-ilperson="${esc(p.key)}">${ilAv(p,38)}<div><b>${esc(p.nick||p.name)}</b><small>Equipe: ${ilDur(p.joined)} · cargo: ${ilDur(p.rankSince)}</small>${p.status!=='ativo'?ilStfSt(p.status):''}</div></button>`).join('')||'<span class="il-muted" style="font-size:13px">Vago</span>'}</div></div>`}).join('')}
   ${ppl.filter(p=>!p.rank).length?`<div class="il-lvl" style="--c:#64748b"><div class="il-lvlh"><b>Sem cargo definido</b></div><div class="il-lvlp">${ppl.filter(p=>!p.rank).map(p=>`<button class="il-pcard sm" data-ilperson="${esc(p.key)}">${ilAv(p,38)}<div><b>${esc(p.nick||p.name)}</b></div></button>`).join('')}</div></div>`:''}</div></div>`}

/* ---------- Minha Área ---------- */
function ilMinhaPage(m){const p=ilAsPerson();const k=p?.key;const adm=!!(p&&IL.asKey&&IL.asKey!==ilMyKey());if(!p)return `<div class="il-page">${ilHead(m)}<div class="il-note">Entre com seu usuário do painel para ver sua área.</div></div>`;const r=ilRole(p.rank);
  const tasks=[...S.tasks.values()].filter(t=>ilIsMine(t,p));const occ=ilOccsFor(k,0);const late=tasks.filter(t=>t.status!=='feito'&&t.due&&t.due<todayISO());
  const notes=[...IL.notifs.values()].filter(n=>n.to===k).sort((a,b)=>b.at-a.at).slice(0,8);const career=(p.s.career||[]).slice().sort((a,b)=>b.at-a.at);const evs=(p.s.evals||[]).filter(e=>e.shared);
  const grp=[['backlog','Pendentes'],['dev','Em andamento'],['teste','Em testes'],['feito','Concluídas']];
  return `<div class="il-page">${ilAsBanner(p)}${adm?`<div class="il-flt"><button class="btn" data-ilperson="${esc(k)}">👤 Perfil, cargo, avaliações e observações</button><button class="btn" data-ilnewtaskfor="${esc(p.nick||p.name)}">+ Atribuir tarefa</button><button class="btn" data-ilmod="mobl">◎ Obrigações e comprovações</button><button class="btn" data-ilmod="mtar">📋 Tarefas e entregas</button></div>`:''}<div class="il-me">${ilAv(p,64)}<div><h2 class="t">${esc(p.nick||p.name)}</h2><div>${ilTagB(p.rank)} <b>${esc(r?.name||'Sem cargo')}</b> ${ilStfSt(p.status)}</div><small class="il-muted">${p.dept?esc(p.dept)+' · ':''}Na equipe há ${ilDur(p.joined)} · no cargo há ${ilDur(p.rankSince)}${p.superior?' · superior: '+esc(ilPersonName(p.superior)):''}</small></div></div>
   <div class="il-two"><div class="il-card"><h3 class="il-h3">Minhas responsabilidades</h3><p class="il-muted" style="margin-top:0">${esc(r?.desc||'')}</p>${(r?.resp||[]).length?`<ul class="il-ul">${r.resp.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
    ${(p.s.indResp||[]).length?`<h3 class="il-h3">Individuais</h3><ul class="il-ul">${p.s.indResp.map(x=>`<li>${esc(x.text)}${x.org?` <span class="il-code">${esc(x.org)}</span>`:''}</li>`).join('')}</ul>`:''}
    ${(r?.obRec||[]).length?`<h3 class="il-h3">Obrigações recorrentes</h3><ul class="il-ul">${r.obRec.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>
    <div class="il-card"><h3 class="il-h3">Obrigações deste período <button class="btn sm ghost" data-ilmod="mobl">ver todas</button></h3>${occ.map(o=>`<div class="il-li"><span>${esc(o.ob.title)}</span> <small class="il-muted">prazo ${ilFmtD(o.per.end)}</small> ${ilOSt(o.st)}</div>`).join('')||'<div class="il-muted">Nenhuma obrigação.</div>'}
    <h3 class="il-h3" style="margin-top:14px">Avisos e notificações</h3>${notes.map(n=>`<div class="il-li"><span>${n.read?'':'● '}${esc(n.text)}</span> <small class="il-muted">${fmtWhen(n.at)}</small></div>`).join('')||'<div class="il-muted">Nada novo.</div>'}</div></div>
   <div class="il-card" style="margin-top:14px"><h3 class="il-h3">Minhas tarefas ${late.length?`<span class="il-st" style="--c:#f0525b">${late.length} atrasada${late.length>1?'s':''}</span>`:''}</h3><div class="il-kan">${grp.map(([s,n])=>{const ts=tasks.filter(t=>t.status===s);return `<div><h4>${n} <span class="il-muted">${ts.length}</span></h4>${ts.map(t=>`<button class="il-link" data-iltask="${t.id}" style="display:flex;width:100%">#${t.num} ${esc(t.title)}${t.due?` <span class="il-muted" style="margin-left:auto">${ilFmtD(t.due)}</span>`:''}</button>`).join('')||'<span class="il-muted" style="font-size:13px">—</span>'}</div>`}).join('')}</div><small class="il-muted">As tarefas são as mesmas do Quadro — qualquer mudança aparece nos dois lugares.</small></div>
   <div class="il-two" style="margin-top:14px"><div class="il-card"><h3 class="il-h3">Meu histórico</h3><div class="il-tl">${career.map(x=>`<div class="it" style="--c:#3cc8ef">${esc({entrada:'Entrada',promo:'Promoção',rebaix:'Rebaixamento',status:'Mudança de status',deslig:'Desligamento',cargo:'Cargo definido'}[x.type]||x.type)} ${x.to?'· '+esc(ilRole(x.to)?.tag||''):''}<br><small>${new Date(x.at).toLocaleDateString('pt-BR')}</small></div>`).join('')||'<span class="il-muted">Sem registros.</span>'}</div></div>
    <div class="il-card"><h3 class="il-h3">Feedbacks da gestão</h3>${evs.map(e=>`<div class="il-sub"><b>${new Date(e.at).toLocaleDateString('pt-BR')}</b>${e.pos?`<div>✓ ${esc(e.pos)}</div>`:''}${e.neg?`<div>→ ${esc(e.neg)}</div>`:''}${e.goals?`<div>◎ ${esc(e.goals)}</div>`:''}</div>`).join('')||'<span class="il-muted">Nenhum feedback compartilhado.</span>'}</div></div></div>`}

/* ---------- Logs ---------- */
function ilLogsPage(m){const q=ilKey(IL.lq);const COL={orgs:'Organizações',qgs:'QGs',metrics:'Métricas',metgoals:'Metas',roles:'Cargos e permissões',staff:'Funcionários',metnote:'Observações de métricas',imports:'Importações'};
  const list=[...IL.audit.values()].filter(a=>(!IL.lCol||a.col===IL.lCol)&&(!q||ilKey([a.note,a.by?.nick,a.docId].join(' ')).includes(q))).sort((a,b)=>b.at-a.at);const pg=list.slice(0,200);
  return `<div class="il-page">${ilHead(m)}<div class="il-flt"><input id="ilLQ" type="search" placeholder="Buscar por funcionário, registro ou descrição…" value="${esc(IL.lq||'')}" style="max-width:340px"><select id="ilLCol"><option value="">Todas as áreas</option>${Object.entries(COL).map(([k2,n])=>`<option value="${k2}" ${IL.lCol===k2?'selected':''}>${n}</option>`).join('')}</select></div>
  <div class="il-tw"><table class="il-tbl"><thead><tr><th>Data</th><th>Funcionário</th><th>Cargo</th><th>Área</th><th>Ação</th><th>Registro</th><th>Descrição</th></tr></thead><tbody>${pg.map(a=>{const pk=ilPeople().find(p=>p.nick===a.by?.nick||p.key===a.by?.user);return `<tr><td>${new Date(a.at).toLocaleString('pt-BR')}</td><td>${esc(a.by?.nick||'—')}</td><td>${pk?ilTagB(pk.rank):''}</td><td>${esc(COL[a.col]||a.col)}</td><td>${esc(a.action||'')}</td><td class="il-code">${esc(a.docId||'')}</td><td style="white-space:normal;max-width:520px" title="${esc(JSON.stringify(a.changes||{}))}">${esc(a.note||'')}</td></tr>`}).join('')||'<tr><td colspan="7" class="il-muted">Sem registros.</td></tr>'}</tbody></table></div>
  <p class="il-muted" style="font-size:12.5px">${list.length} registro(s)${list.length>200?' — mostrando os 200 mais recentes':''}. Passe o mouse na descrição para ver o valor anterior e o novo. Registros de auditoria não podem ser editados pela equipe.</p></div>`}

/* ---------- notificações internas ---------- */
async function ilNotify(to,kind,text,go){try{await ilPut('notifs',ilNewId('n'),{to,kind,text,go:go||'',at:Date.now(),read:false,by:actor()})}catch(e){}}

/* ================= Obrigações, área do funcionário, quadros, calendário, desempenho ================= */
var IL_FREQ=[['diaria','Diária'],['semanal','Semanal'],['quinzenal','Quinzenal'],['mensal','Mensal'],['custom','Personalizada']];
var IL_OST={pendente:['Pendente','#8e96bd'],andamento:['Em andamento','#3cc8ef'],aguardando:['Aguardando aprovação','#a78bfa'],cumprida:['Cumprida','#22c55e'],atrasada:['Atrasada','#f0525b'],correcao:['Correção solicitada','#f2b01e'],nao:['Não cumprida','#f0525b']};
function ilOSt(k){const s=IL_OST[k]||IL_OST.pendente;return `<span class="il-st" style="--c:${s[1]}">${s[0]}</span>`}
function ilAddD(iso,n){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function ilDiffD(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function ilPeriod(ob,date){const f=ob.freq;const anchor=ob.start||'2026-01-05';
  if(f==='diaria')return{key:date,start:date,end:date};
  if(f==='semanal'){const d=new Date(date+'T12:00:00');const wd=(d.getDay()+6)%7;const s=ilAddD(date,-wd);return{key:'w'+s,start:s,end:ilAddD(s,6)}}
  if(f==='mensal'){const ym=date.slice(0,7);const days=ilMonthDays(ym);return{key:ym,start:days[0],end:days[days.length-1]}}
  const len=f==='quinzenal'?14:Math.max(1,+ob.days||7);const n=Math.floor(ilDiffD(anchor,date)/len);const s=ilAddD(anchor,n*len);return{key:'p'+s,start:s,end:ilAddD(s,len-1)}}
function ilObTargets(ob){const ppl=ilPeople().filter(p=>p.status!=='desligado'&&p.status!=='inativo');if(ob.target?.type==='person')return ppl.filter(p=>p.key===ob.target.id);if(ob.target?.type==='role')return ppl.filter(p=>p.rank===ob.target.id);return []}
function ilOcc(ob,pk,per){const id=ob.id+'__'+pk+'__'+per.key;const d=IL.oblocc.get(id);let st=d?.status||'pendente';const t=todayISO();
  if(st!=='cumprida'&&st!=='aguardando'&&t>per.end)st=ilDiffD(per.end,t)>(ob.freq==='diaria'?1:3)?'nao':'atrasada';return{id,ob,pk,per,doc:d,st}}
function ilOccsFor(pk,back){const out=[];const p=ilPeople().find(x=>x.key===pk);if(!p)return out;
  for(const ob of IL.obligs.values()){if(ob.active===false)continue;if(!ilObTargets(ob).some(x=>x.key===pk))continue;let per=ilPeriod(ob,todayISO());
    for(let i=0;i<=(back||0);i++){if(ob.start&&per.end<ob.start)break;out.push(ilOcc(ob,pk,per));per=ilPeriod(ob,ilAddD(per.start,-1))}}return out}
function ilFreqTxt(ob){return ob.freq==='custom'?`A cada ${ob.days||7} dias`:(IL_FREQ.find(f=>f[0]===ob.freq)||[,''])[1]}
async function ilOccWrite(o,patch,note){const cur=o.doc?JSON.parse(JSON.stringify(o.doc)):{ob:o.ob.id,person:o.pk,period:o.per.key,start:o.per.start,end:o.per.end,history:[]};delete cur.id;
  const next={...cur,...patch,updatedAt:Date.now(),history:[...(cur.history||[]),{at:Date.now(),by:actor(),st:patch.status,note:note||''}]};await ilPut('oblocc',o.id,next);
  await ilAudit('oblocc',o.id,'obrigacao',{status:[cur.status||'pendente',patch.status]},`${o.ob.title} (${ilPersonName(o.pk)}, ${ilFmtD(o.per.start)}${o.per.end!==o.per.start?' a '+ilFmtD(o.per.end):''}): ${IL_OST[patch.status]?.[0]||patch.status}${note?' — '+note:''}`)}
function ilCanSeePerson(p){if(!p)return false;const me=ilMyKey();if(p.key===me)return true;const rk=ilMyRank();if(rk==='clevel')return true;const r=ilRole(p.rank);if(rk==='ig')return !r||r.lvl<7;return ilCanP('func','manage')&&(!r||r.lvl<ilMyLvl())}
function ilIsMine(t,p){const ns=[p.nick,p.name].filter(Boolean).map(ilKey);return [t.owner,...(t.team||[])].filter(Boolean).some(x=>ns.includes(ilKey(x)))}
function ilOccRow(o,mode){const ob=o.ob;const d=o.doc||{};const self=o.pk===ilMyKey();const mg=!self&&ilCanSeePerson(ilPeople().find(x=>x.key===o.pk))&&(ilMyRank()==='clevel'||ilMyRank()==='ig'||ilCanP('oblig','approve'));
  const proofs=(d.proofs||[]).map((pf,i)=>pf.k==='img'?`<button class="il-th sm" data-ilproof="${esc(pf.id)}">${ilImgSrc(pf.id)?`<img src="${ilImgSrc(pf.id)}" alt="">`:'🖼'}</button>`:pf.k==='link'?`<a href="${esc(pf.url)}" target="_blank" rel="noopener">🔗 link ${i+1}</a>`:`<span class="il-muted">📝 ${esc(pf.text)}</span>`).join(' ');
  const open=IL.occOpen===o.id;
  return `<div class="il-occ"><div class="il-occh"><div><b>${esc(ob.title)}</b>${mode==='admin'?` · <span class="il-muted">${esc(ilPersonName(o.pk))}</span>`:''}<br><small class="il-muted">${ilFreqTxt(ob)} · ${ilFmtD(o.per.start)}${o.per.end!==o.per.start?' a '+ilFmtD(o.per.end):''} · prazo ${ilFmtD(o.per.end)}${ob.proof?' · exige comprovação':''}${ob.approval?' · exige aprovação':''}</small></div><span class="sp"></span>${ilOSt(o.st)}
   ${(self||mg)&&!['cumprida'].includes(o.st)&&o.st!=='nao'||mg?`<button class="btn sm ghost" data-ilocc="${esc(o.id)}">${open?'Fechar':'Ações'}</button>`:''}</div>
   ${ob.desc?`<small class="il-muted">${esc(ob.desc)}</small>`:''}${proofs?`<div class="il-proofs">${proofs}</div>`:''}${d.review?`<div><small style="color:var(--warn)">Gestão: ${esc(d.review)}</small></div>`:''}
   ${open?`<div class="il-occa">${self&&o.st!=='cumprida'&&o.st!=='aguardando'?`${o.st==='pendente'||o.st==='atrasada'?`<button class="btn sm" data-iloccst="${esc(o.id)}|andamento">Iniciar</button>`:''}
     <div class="il-addrow"><input id="ilPfLink" placeholder="Link de comprovação (opcional)" style="flex:1"><input id="ilPfText" placeholder="Relatório curto (opcional)" style="flex:1"><label class="btn sm ghost">🖼 Imagem<input type="file" id="ilPfImg" accept="image/*" hidden data-occ="${esc(o.id)}"></label></div>
     <button class="btn sm primary" data-iloccsend="${esc(o.id)}">${ob.approval?'Enviar para aprovação':'Marcar como cumprida'}</button>`:''}
    ${mg?`<div class="il-addrow"><input id="ilRevNote" placeholder="Comentário da gestão" style="flex:1"><button class="btn sm primary" data-iloccst="${esc(o.id)}|cumprida">Aprovar / cumprida</button><button class="btn sm" data-iloccst="${esc(o.id)}|correcao">Solicitar correção</button><button class="btn sm danger" data-iloccst="${esc(o.id)}|nao">Não cumprida</button></div>`:''}
    ${(d.history||[]).length?`<div class="il-tl" style="margin-top:6px">${d.history.slice().reverse().map(h=>`<div class="it" style="--c:${(IL_OST[h.st]||[])[1]||'#8e96bd'}"><small>${new Date(h.at).toLocaleString('pt-BR')} · ${esc(h.by?.nick||'')} · ${esc((IL_OST[h.st]||[h.st])[0])}${h.note?' — '+esc(h.note):''}</small></div>`).join('')}</div>`:''}</div>`:''}</div>`}
function ilObForm(target){const roles=ilRolesSorted();const ppl=ilPeople().filter(p=>p.status!=='desligado');
  return `<form id="ilObF" class="il-form il-card" style="margin:10px 0"><label class="w2">Título<input name="title" required placeholder="Ex.: Verificar as metas das organizações"></label>
   <label>Frequência<select name="freq">${IL_FREQ.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
   <label class="w3">Descrição<textarea name="desc" rows="2"></textarea></label>
   <label>Responsável<select name="target">${target?`<option value="${esc(target)}">${esc(target.startsWith('role:')?'Cargo '+(ilRole(target.slice(5))?.tag||''):ilPersonName(target.slice(7)))}</option>`:`<optgroup label="Cargo">${roles.map(r=>`<option value="role:${r.id}">${esc(r.tag+' — '+r.name)}</option>`).join('')}</optgroup><optgroup label="Funcionário">${ppl.map(p=>`<option value="person:${esc(p.key)}">${esc(p.nick||p.name)}</option>`).join('')}</optgroup>`}</select></label>
   <label>Começa em<input type="date" name="start" value="${todayISO()}"></label><label>Dias (só personalizada)<input type="number" name="days" min="1" value="7"></label>
   <label class="switch" style="flex-direction:row"><input type="checkbox" name="proof"> Exige comprovação</label><label class="switch" style="flex-direction:row"><input type="checkbox" name="approval"> Exige aprovação</label>
   <div class="w3"><button class="btn primary">Cadastrar obrigação</button> <button type="button" class="btn ghost" data-ilobnew="">Cancelar</button></div></form>`}
function ilObList(filter){const obs=[...IL.obligs.values()].filter(filter).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));const can=ilMyRank()==='clevel'||ilMyRank()==='ig'||ilCanP('oblig','edit');
  return obs.map(ob=>`<div class="il-li"><b>${esc(ob.title)}</b> <span class="il-muted">· ${ilFreqTxt(ob)} · ${ob.target?.type==='role'?'cargo '+esc(ilRole(ob.target.id)?.tag||''):esc(ilPersonName(ob.target?.id))}${ob.proof?' · comprovação':''}${ob.approval?' · aprovação':''}</span>${ob.active===false?' <span class="il-st" style="--c:#8e96bd">pausada</span>':''}${can?` <span style="margin-left:auto"></span><button class="btn sm ghost" data-ilobtog="${esc(ob.id)}">${ob.active===false?'Reativar':'Pausar'}</button>`:''}</div>`).join('')||'<div class="il-muted">Nenhuma obrigação cadastrada.</div>'}

/* ---- Minhas Obrigações / Minhas Tarefas (com visão administrativa) ---- */
function ilAsPerson(){const k=IL.asKey||ilMyKey();const p=ilPeople().find(x=>x.key===k);if(!p||!ilCanSeePerson(p))return null;return p}
function ilAsBanner(p){return IL.asKey&&IL.asKey!==ilMyKey()?`<div class="il-asb">👁 Você está vendo a área de <b>${esc(p.nick||p.name)}</b> com ferramentas de gestão. <button class="btn sm ghost" data-ilasexit="1">Voltar para a minha área</button></div>`:''}
function ilMOblPage(m){const p=ilAsPerson();if(!p)return `<div class="il-page">${ilHead(m)}<div class="il-note">Entre com seu usuário do painel.</div></div>`;const adm=IL.asKey&&IL.asKey!==ilMyKey();
  const occ=ilOccsFor(p.key,2);const cur=occ.filter(o=>o.per.end>=todayISO()||['atrasada'].includes(o.st));const past=occ.filter(o=>!cur.includes(o));
  return `<div class="il-page">${ilAsBanner(p)}${ilHead(m)}${adm?`<div style="margin-bottom:10px">${IL.obNew?ilObForm('person:'+p.key):'<button class="btn" data-ilobnew="1">+ Nova obrigação para '+esc(p.nick||p.name)+'</button>'}</div>`:''}
   <div class="il-card"><h3 class="il-h3">Período atual</h3>${cur.map(o=>ilOccRow(o)).join('')||'<div class="il-muted">Nenhuma obrigação neste período.</div>'}</div>
   <div class="il-card" style="margin-top:14px"><h3 class="il-h3">Períodos anteriores</h3>${past.map(o=>ilOccRow(o)).join('')||'<div class="il-muted">Sem histórico.</div>'}</div></div>`}
function ilMTarPage(m){const p=ilAsPerson();if(!p)return `<div class="il-page">${ilHead(m)}<div class="il-note">Entre com seu usuário do painel.</div></div>`;const adm=IL.asKey&&IL.asKey!==ilMyKey();
  const ts=[...S.tasks.values()].filter(t=>ilIsMine(t,p));const f=IL.mtF||'abertas';const late=t=>t.status!=='feito'&&t.due&&t.due<todayISO();
  const list=ts.filter(t=>f==='todas'||(f==='abertas'?t.status!=='feito':f==='atrasadas'?late(t):f==='aprov'?t.approval?.state==='pending':t.status===f)).sort((a,b)=>(a.due||'9')>(b.due||'9')?1:-1);
  const cnt=k=>ts.filter(t=>k==='abertas'?t.status!=='feito':k==='atrasadas'?late(t):k==='aprov'?t.approval?.state==='pending':k==='todas'||t.status===k).length;
  return `<div class="il-page">${ilAsBanner(p)}${ilHead(m,`${S.canWrite?`<button class="btn primary" data-ilnewtaskfor="${esc(p.nick||p.name)}">+ ${adm?'Atribuir tarefa':'Nova tarefa'}</button>`:''}`)}
   <div class="il-tabs">${[['abertas','Em aberto'],['backlog','Pendentes'],['dev','Em andamento'],['teste','Em testes'],['aprov','Aguardando aprovação'],['atrasadas','Atrasadas'],['feito','Concluídas'],['todas','Todas']].map(([k,n])=>`<button data-ilmtf="${k}" aria-pressed="${f===k}">${n} <b>${cnt(k)}</b></button>`).join('')}</div>
   <div class="il-tw"><table class="il-tbl"><thead><tr><th>#</th><th>Tarefa</th><th>Área</th><th>Prioridade</th><th>Prazo</th><th>Status</th><th></th></tr></thead><tbody>${list.map(t=>`<tr><td class="tnum">${t.num}</td><td><button class="il-orgbtn" data-iltask="${t.id}">${esc(t.title)}</button>${t.approval?.state==='pending'?' <span class="il-st" style="--c:#a78bfa">aguardando aprovação</span>':t.approval?.state==='fix'?' <span class="il-st" style="--c:#f2b01e">correção pedida</span>':''}</td><td>${esc(AREA[t.area]?.name||'')}</td><td>${esc((PRIOS.find(x=>x.id===t.priority)||{}).name||'')}</td><td style="color:${late(t)?'var(--bad)':'inherit'}">${t.due?ilFmtD(t.due):'—'}</td>
    <td>${S.canWrite?`<select data-iltst="${t.id}">${STATUS.map(s=>`<option value="${s.id}" ${t.status===s.id?'selected':''}>${s.name}</option>`).join('')}</select>`:esc(ST[t.status]?.name)}</td><td><button class="btn sm ghost" data-iltask="${t.id}">Abrir</button></td></tr>`).join('')||'<tr><td colspan="7" class="il-muted">Nenhuma tarefa aqui.</td></tr>'}</tbody></table></div>
   <p class="il-muted" style="font-size:12.5px">Uma tarefa é de alguém quando o nick dele está em “Responsável” ou em “Equipe”. É a mesma tarefa do Quadro — mudar aqui muda lá.</p></div>`}

/* ---- Cargos e Funções ---- */
function ilCargosPage(m){const roles=ilRolesSorted();if(!IL.cgRole||!ilRole(IL.cgRole))IL.cgRole=roles[1]?.id||roles[0].id;const r=ilRole(IL.cgRole);const ed=ilCanEditRole(r.id)||ilMyRank()==='clevel';const n=ilPeople().filter(p=>p.rank===r.id&&p.status!=='desligado').length;
  return `<div class="il-page">${ilHead(m)}<div class="il-permwrap"><div class="il-rolelist">${roles.map((x,i)=>`${ilRoleSep(roles,i)}<button data-ilcgrole="${x.id}" aria-pressed="${x.id===r.id}" style="--c:${x.color}"><span class="il-tagb" style="--c:${x.color}">${esc(x.tag)}</span><span>${esc(x.name)}<small>${ilPeople().filter(p=>p.rank===x.id&&p.status!=='desligado').length} pessoa(s)</small></span></button>`).join('')}</div>
   <div class="il-permmain"><div class="il-card"><h3 class="il-h3"><span class="il-tagb" style="--c:${r.color}">${esc(r.tag)}</span> ${esc(r.name)} <span class="il-muted" style="font-size:13px">· aparece no perfil de ${n} funcionário(s)</span></h3>${ilRoleForm(r,ed)}</div>
   <div class="il-card" style="margin-top:14px"><div class="il-ch"><h3 class="il-h3" style="margin:0">Obrigações recorrentes do cargo</h3>${ed?`<button class="btn sm" data-ilobnew="${IL.obNew?'':'1'}">${IL.obNew?'Cancelar':'+ Nova obrigação'}</button>`:''}</div>${IL.obNew&&ed?ilObForm('role:'+r.id):''}${ilObList(o=>o.target?.type==='role'&&o.target.id===r.id)}
   <small class="il-muted">Cada obrigação gera automaticamente um registro por funcionário do cargo em cada período, sem duplicar.</small></div></div></div></div>`}

/* ---- Controle de Obrigações ---- */
function ilOblPage(m){const can=ilMyRank()==='clevel'||ilMyRank()==='ig'||ilCanP('oblig','view');if(!can)return `<div class="il-page">${ilHead(m)}<div class="il-note">Sem acesso.</div></div>`;
  const ppl=ilPeople().filter(p=>p.status!=='desligado'&&ilCanSeePerson(p)&&(!IL.ocP||p.key===IL.ocP)&&(!IL.ocR||p.rank===IL.ocR));const back=IL.ocPer==='ant'?1:IL.ocPer==='3'?3:0;
  let occ=ppl.flatMap(p=>ilOccsFor(p.key,back));if(IL.ocPer==='ant')occ=occ.filter(o=>o.per.end<todayISO());else if(!IL.ocPer)occ=occ.filter(o=>o.per.end>=todayISO()||o.st==='atrasada');
  if(IL.ocS)occ=occ.filter(o=>o.st===IL.ocS);const cnt=k=>occ.filter(o=>o.st===k).length;const all=ilPeople().filter(p=>p.status!=='desligado'&&ilCanSeePerson(p));
  return `<div class="il-page">${ilHead(m,`<button class="btn primary" data-ilobnew="${IL.obNew?'':'1'}">${IL.obNew?'Cancelar':'+ Nova obrigação'}</button>`)}${IL.obNew?ilObForm():''}
   <div class="il-mini">${Object.entries(IL_OST).map(([k,[n,c]])=>`<span style="cursor:pointer" data-ilocs="${k}">${n}<b style="color:${c}">${cnt(k)}</b></span>`).join('')}</div>
   <div class="il-flt"><select id="ilOcP"><option value="">Todos os funcionários</option>${all.map(p=>`<option value="${esc(p.key)}" ${IL.ocP===p.key?'selected':''}>${esc(p.nick||p.name)}</option>`).join('')}</select>
    <select id="ilOcR"><option value="">Todos os cargos</option>${ilRolesSorted().map(r=>`<option value="${r.id}" ${IL.ocR===r.id?'selected':''}>${esc(r.tag)}</option>`).join('')}</select>
    <select id="ilOcPer"><option value="">Período atual</option><option value="ant" ${IL.ocPer==='ant'?'selected':''}>Período anterior</option><option value="3" ${IL.ocPer==='3'?'selected':''}>Últimos 4 períodos</option></select>
    <select id="ilOcS"><option value="">Todos os status</option>${Object.entries(IL_OST).map(([k,[n]])=>`<option value="${k}" ${IL.ocS===k?'selected':''}>${n}</option>`).join('')}</select></div>
   <div class="il-card">${occ.sort((a,b)=>a.per.end.localeCompare(b.per.end)).map(o=>ilOccRow(o,'admin')).join('')||'<div class="il-muted">Nada com esses filtros.</div>'}</div>
   <div class="il-card" style="margin-top:14px"><h3 class="il-h3">Obrigações cadastradas</h3>${ilObList(()=>true)}</div></div>`}

/* ---- Desempenho ---- */
function ilRange(k){const t=todayISO();const d=new Date(t+'T12:00:00');const wd=(d.getDay()+6)%7;const mon=ilAddD(t,-wd);
  if(k==='semana')return[mon,t];if(k==='semant')return[ilAddD(mon,-7),ilAddD(mon,-1)];if(k==='mesant'){const f=new Date(d.getFullYear(),d.getMonth()-1,1);const l=new Date(d.getFullYear(),d.getMonth(),0);return[f.toISOString().slice(0,10),l.toISOString().slice(0,10)]}if(k==='90')return[ilAddD(t,-90),t];if(k==='custom')return[IL.dpA||ilAddD(t,-30),IL.dpB||t];return[t.slice(0,8)+'01',t]}
function ilDesempPage(m){const k=IL.dpK||'mes';const [a,b]=ilRange(k);const ppl=ilPeople().filter(p=>p.status!=='desligado'&&ilCanSeePerson(p));
  const rows=ppl.map(p=>{const ts=[...S.tasks.values()].filter(t=>ilIsMine(t,p));const inR=t=>{const c=new Date(t.createdAt||0).toISOString().slice(0,10);return (c<=b)&&(!t.due||t.due>=a||t.status!=='feito')};const tr=ts.filter(inR);
    const doneT=tr.filter(t=>t.status==='feito');const doneDate=t=>{const h=(t.history||[]).filter(x=>/conclu|feito/i.test(x.text||'')).pop();return h?new Date(h.at).toISOString().slice(0,10):null};
    const onTime=doneT.filter(t=>t.due&&doneDate(t)&&doneDate(t)<=t.due).length;const late=tr.filter(t=>t.status!=='feito'&&t.due&&t.due<todayISO()).length;
    const occ=ilOccsFor(p.key,6).filter(o=>o.per.end>=a&&o.per.start<=b);return{p,n:tr.length,done:doneT.length,dev:tr.filter(t=>t.status==='dev').length,pend:tr.filter(t=>t.status==='backlog').length,late,onTime,aprov:tr.filter(t=>t.approval?.state==='pending').length,oc:occ.filter(o=>o.st==='cumprida').length,op:occ.filter(o=>o.st!=='cumprida').length}});
  return `<div class="il-page">${ilHead(m)}<div class="il-flt"><div class="il-seg">${[['semana','Esta semana'],['semant','Semana anterior'],['mes','Este mês'],['mesant','Mês anterior'],['90','Últimos 90 dias'],['custom','Personalizado']].map(([x,n])=>`<button data-ildpk="${x}" aria-pressed="${k===x}">${n}</button>`).join('')}</div>${k==='custom'?`<input type="date" id="ilDpA" value="${a}"><input type="date" id="ilDpB" value="${b}">`:''}<span class="il-muted" style="align-self:center">${ilFmtD(a)} a ${ilFmtD(b)}</span></div>
   <div class="il-tw"><table class="il-tbl"><thead><tr><th>Funcionário</th><th>Atribuídas</th><th>Concluídas</th><th>No prazo</th><th>Em andamento</th><th>Pendentes</th><th>Atrasadas</th><th>Aguard. aprovação</th><th>Obrigações cumpridas</th><th>Obrigações pendentes</th></tr></thead><tbody>
   ${rows.map(r=>`<tr data-ilperson="${esc(r.p.key)}" style="cursor:pointer"><td>${ilAv(r.p,24)} <b>${esc(r.p.nick||r.p.name)}</b> ${ilTagB(r.p.rank)}</td><td class="tnum">${r.n}</td><td class="tnum" style="color:var(--ok)">${r.done}</td><td class="tnum">${r.onTime}</td><td class="tnum">${r.dev}</td><td class="tnum">${r.pend}</td><td class="tnum" style="color:${r.late?'var(--bad)':'inherit'}">${r.late}</td><td class="tnum">${r.aprov}</td><td class="tnum" style="color:var(--ok)">${r.oc}</td><td class="tnum">${r.op}</td></tr>`).join('')}</tbody></table></div>
   <p class="il-muted" style="font-size:12.5px">Indicadores de apoio para a gestão, sem ranking. As avaliações ficam no perfil de cada funcionário.</p></div>`}

/* ---- Quadros (vários) ---- */
function ilBoardOk(bd){if(!bd)return false;const rk=ilMyRank();if(rk==='clevel'||rk==='ig')return true;if(!bd.private)return !(bd.roles||[]).length||(bd.roles||[]).includes(rk);const me=ilMyKey();return bd.owner===me||(bd.members||[]).includes(me)||(bd.roles||[]).includes(rk)}
function ilBoards(){const g={id:'geral',name:'Gestão Geral do Ilegal',desc:'Todas as tarefas que não estão em outro quadro',color:'#3cc8ef',fixed:true};return [g,...[...IL.boards.values()].filter(b=>b.status!=='arquivado'&&ilBoardOk(b))]}
function ilQuadrosPage(m){const bs=ilBoards();const arch=[...IL.boards.values()].filter(b=>b.status==='arquivado');const can=ilCanP('quadros','create');
  return `<div class="il-page">${ilHead(m,can?`<button class="btn primary" data-ilbdnew="1">+ Novo quadro</button>`:'')}${IL.bdEdit!==undefined&&IL.bdEdit!==null?ilBoardForm():''}
   <div class="il-pcards">${bs.map(b=>{const ts=[...S.tasks.values()].filter(t=>(t.board||'geral')===b.id&&isVis(t.area));const open=ts.filter(t=>t.status!=='feito').length;
    return `<div class="il-bcard" style="--c:${b.color}"><button class="il-bopen" data-ilbdopen="${b.id}"><b>${esc(b.name)}</b><small>${esc(b.desc||'')}</small><span class="il-muted" style="font-size:12.5px">${ts.length} tarefas · ${open} em aberto${b.private?' · 🔒 privado':''}</span></button>${!b.fixed&&ilCanP('quadros','edit')?`<div class="il-mini2"><button data-ilbdedit="${b.id}">Editar</button><button data-ilbdarch="${b.id}">Arquivar</button></div>`:''}</div>`}).join('')}</div>
   ${arch.length?`<h3 class="sec-t" style="margin-top:18px">Arquivados</h3>${arch.map(b=>`<div class="il-li">${esc(b.name)} <button class="btn sm ghost" data-ilbdarch="${b.id}">Restaurar</button></div>`).join('')}`:''}
   <p class="il-muted" style="font-size:12.5px">Ao abrir um quadro, o Quadro mostra só as tarefas dele, com arrastar e soltar, checklist, comentários, anexos e histórico. Toda tarefa atribuída aparece em “Minhas Tarefas” da pessoa.</p></div>`}
function ilBoardForm(){const b=IL.bdEdit?IL.boards.get(IL.bdEdit)||{}:{color:'#4f8cff'};const ppl=ilPeople().filter(p=>p.status!=='desligado');
  return `<form id="ilBdF" class="il-form il-card" style="margin-bottom:14px"><label class="w2">Nome<input name="name" required value="${esc(b.name||'')}"></label><label>Cor<input type="color" name="color" value="${esc(b.color||'#4f8cff')}"></label>
   <label class="w3">Descrição<input name="desc" value="${esc(b.desc||'')}"></label>
   <label>Responsável<select name="owner">${ppl.map(p=>`<option value="${esc(p.key)}" ${(b.owner||ilMyKey())===p.key?'selected':''}>${esc(p.nick||p.name)}</option>`).join('')}</select></label>
   <label class="switch" style="flex-direction:row;align-self:end"><input type="checkbox" name="private" ${b.private?'checked':''}> Quadro privado</label><span></span>
   <div class="w3"><small class="il-muted">Cargos autorizados (vazio = todos)</small><div class="il-chips">${ilRolesSorted().map(r=>`<label class="il-chip ${(b.roles||[]).includes(r.id)?'on':''}"><input type="checkbox" name="role" value="${r.id}" ${(b.roles||[]).includes(r.id)?'checked':''} hidden>${esc(r.tag)}</label>`).join('')}</div></div>
   <div class="w3"><small class="il-muted">Participantes</small><div class="il-chips">${ppl.map(p=>`<label class="il-chip ${(b.members||[]).includes(p.key)?'on':''}"><input type="checkbox" name="member" value="${esc(p.key)}" ${(b.members||[]).includes(p.key)?'checked':''} hidden>${esc(p.nick||p.name)}</label>`).join('')}</div></div>
   <div class="w3"><button class="btn primary">Salvar quadro</button> <button type="button" class="btn ghost" data-ilbdnew="0">Cancelar</button></div></form>`}

/* ---- Calendário de Entregas ---- */
function ilCalPage(m){const ym=IL.calM||todayISO().slice(0,7);const days=ilMonthDays(ym);const first=(new Date(days[0]+'T12:00:00').getDay()+6)%7;const me=ilAsPerson();const mine=IL.calMine;
  const ts=[...S.tasks.values()].filter(t=>t.due&&t.due.startsWith(ym)&&isVis(t.area)&&(!S.ilBoard||(t.board||'geral')===S.ilBoard)&&(!mine||(me&&ilIsMine(t,me))));
  const ppl=mine&&me?[me]:ilPeople().filter(p=>p.status!=='desligado'&&ilCanSeePerson(p));const occ=ppl.flatMap(p=>{const out=[];for(const ob of IL.obligs.values()){if(ob.active===false||!ilObTargets(ob).some(x=>x.key===p.key))continue;let d=days[0];let guard=0;while(d<=days[days.length-1]&&guard++<40){const per=ilPeriod(ob,d);if(per.end>=days[0]&&per.end<=days[days.length-1]&&(!ob.start||per.end>=ob.start))out.push(ilOcc(ob,p.key,per));d=ilAddD(per.end,1)}}return out});
  const [y,mo]=ym.split('-').map(Number);const prev=mo===1?`${y-1}-12`:`${y}-${String(mo-1).padStart(2,'0')}`,next=mo===12?`${y+1}-01`:`${y}-${String(mo+1).padStart(2,'0')}`;
  return `<div class="il-page">${ilHead(m)}<div class="il-flt"><button class="btn ghost" data-ilcal="${prev}">‹</button><b style="align-self:center;font-size:17px;min-width:150px;text-align:center">${ilPerLabel(ym)}</b><button class="btn ghost" data-ilcal="${next}">›</button><button class="btn ghost" data-ilcal="${todayISO().slice(0,7)}">Hoje</button><label class="switch" style="align-self:center"><input type="checkbox" id="ilCalMine" ${mine?'checked':''}> Só as minhas</label></div>
   <div class="il-cal">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d=>`<div class="il-calh">${d}</div>`).join('')}${'<div></div>'.repeat(first)}${days.map(d=>{const dt=ts.filter(t=>t.due===d);const do_=occ.filter(o=>o.per.end===d);
    return `<div class="il-cald ${d===todayISO()?'today':''}"><span class="n">${+d.slice(8)}</span>${dt.map(t=>`<button class="il-ce" data-iltask="${t.id}" style="--c:${t.status==='feito'?'#22c55e':t.due<todayISO()?'#f0525b':(AREA[t.area]||{}).c||'#3cc8ef'}" title="${esc(t.title)}">#${t.num} ${esc(t.title)}</button>`).join('')}${do_.slice(0,4).map(o=>`<div class="il-ce ob" style="--c:${(IL_OST[o.st]||[])[1]}" title="${esc(o.ob.title+' — '+ilPersonName(o.pk))}">◎ ${esc(o.ob.title)}${ppl.length>1?' · '+esc(ilPersonName(o.pk)):''}</div>`).join('')}${do_.length>4?`<small class="il-muted">+${do_.length-4} obrigações</small>`:''}</div>`}).join('')}</div>
   <p class="il-muted" style="font-size:12.5px">Tarefas pelo prazo de entrega (vermelho = atrasada, verde = concluída) e obrigações pelo prazo de cada período (◎).</p></div>`}

/* ---- aprovação de tarefas (no detalhe da tarefa) ---- */
function ilApprovalHtml(t){if(!t)return '';const a=t.approval;const canA=ilMyRank()==='clevel'||ilMyRank()==='ig'||ilCanP('tarefas','approve');
  const me=ilPeople().find(x=>x.key===ilMyKey());const mine=me&&ilIsMine(t,me);
  let h='';if(a&&a.state==='pending')h=`<div class="il-appr" style="--c:#a78bfa"><b>Aguardando aprovação</b> <small class="il-muted">enviada por ${esc(a.by?.nick||'')} em ${new Date(a.at).toLocaleString('pt-BR')}</small>${canA?`<div class="il-addrow"><input id="ilApNote" placeholder="Comentário (obrigatório para correção ou reprovação)" style="flex:1"><button class="btn sm primary" data-ilap="${t.id}|ok">Aprovar</button><button class="btn sm" data-ilap="${t.id}|fix">Solicitar correção</button><button class="btn sm" data-ilap="${t.id}|test">Enviar para testes</button><button class="btn sm" data-ilap="${t.id}|back">Voltar para andamento</button><button class="btn sm danger" data-ilap="${t.id}|no">Reprovar</button></div>`:''}</div>`;
  else if(a&&a.state==='fix')h=`<div class="il-appr" style="--c:#f2b01e"><b>Correção solicitada</b>${a.note?': '+esc(a.note):''}</div>`;
  else if(a&&a.state==='ok')h=`<div class="il-appr" style="--c:#22c55e"><b>Aprovada</b> por ${esc(a.rev?.nick||'')}</div>`;
  else if(a&&a.state==='no')h=`<div class="il-appr" style="--c:#f0525b"><b>Reprovada</b>${a.note?': '+esc(a.note):''}</div>`;
  const can=S.canWrite&&(mine||canA)&&t.status!=='feito'&&(!a||a.state!=='pending');
  return h+(can?`<button class="btn sm" data-ilap="${t.id}|send" style="margin-bottom:12px">📨 Enviar para aprovação</button>`:'')}
async function ilApprove(id,act){const t=S.tasks.get(id);if(!t)return;const note=($('#ilApNote')?.value||'').trim();if((act==='fix'||act==='no')&&!note){toast('Escreva o motivo no comentário');return}
  const n=JSON.parse(JSON.stringify(t));const msgs={send:'Enviada para aprovação',ok:'Entrega aprovada',fix:'Correção solicitada'+(note?': '+note:''),no:'Entrega reprovada: '+note,test:'Enviada para testes',back:'Voltou para andamento'};
  if(act==='send')n.approval={state:'pending',by:actor(),at:Date.now()};else{n.approval={...(t.approval||{}),state:act==='ok'?'ok':act==='fix'?'fix':act==='no'?'no':'',note,rev:actor(),revAt:Date.now()};if(act==='ok')n.status='feito';if(act==='test')n.status='teste';if(act==='back'||act==='fix')n.status='dev';if(!n.approval.state)delete n.approval}
  applyStatusActors(n,t);save(n,msgs[act]);await ilAudit('tasks',t.id,'aprovacao',{status:[t.status,n.status]},`#${t.num} ${t.title}: ${msgs[act]}`);
  if(act!=='send'){const ow=ilPeople().find(p=>ilIsMine(t,p));if(ow)ilNotify(ow.key,'aprov',`#${t.num} ${t.title}: ${msgs[act]}`,'mtar')}}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-ilmod],[data-ilhome],[data-ilview],[data-il],[data-iltasks],[data-ilclose],[data-ilneworg],[data-iledit],[data-ilswap],[data-ilkind],[data-ilnewtask],[data-iltask],[data-ilcopy],[data-ilqedit],[data-ilnewqg],[data-iladdp],[data-ilrmp],[data-ilrmimg],[data-ilqdel],[data-ilimport],[data-iltab],[data-ilimpgo],[data-ilimpreset],[data-ilundo],[data-ilclear],[data-ilfst],[data-ilper],[data-ilnewper],[data-ilmview],[data-iled],[data-ilsavef],[data-ilcancelf],[data-ilpted],[data-ilptsave],[data-ilptcancel],[data-ilptdel],[data-ilptadd],[data-ilmkqg],[data-ilbig],[data-iloutrm],[data-iloutadd],[data-ilmday],[data-ilgoper],[data-ilmclear],[data-ilvb],[data-ilvadd],[data-ilvsave],[data-ilvrm],[data-ilmtab],[data-ilmchart],[data-ilmsort],[data-ilmpage],[data-ilmdet],[data-ilmexport],[data-ilmlaunch],[data-ilmseg2],[data-ilmnote],[data-ilprole],[data-ilprtab],[data-ilprall],[data-ilprdef],[data-ilprsave],[data-ilfview],[data-ilperson],[data-ilptab],[data-ilpedit],[data-ilcareer],[data-iladdind],[data-ilrmind],[data-ilpnote],[data-ilteamusers],[data-ilasgo],[data-ilasexit],[data-ilobnew],[data-ilobtog],[data-ilocc],[data-iloccst],[data-iloccsend],[data-ilproof],[data-ilmtf],[data-ilnewtaskfor],[data-ilcgrole],[data-ilocs],[data-ildpk],[data-ilbdnew],[data-ilbdedit],[data-ilbdarch],[data-ilbdopen],[data-ilcal],[data-ilap],[data-ilexport]');
  if(!el){if(S.view.startsWith('mod:')){const c=e.target.closest('[data-area],[data-cat],[data-area-open]');if(c&&!c.closest('#ilModal')){S.view=S.lastTaskView||'board'}}return}
  e.preventDefault();e.stopPropagation();
  const d=el.dataset;
  if(d.ilmod){S.view='mod:'+d.ilmod;S.sel=null;try{localStorage.setItem('il-view',S.view)}catch{}render();window.scrollTo(0,0);return}
  if(d.ilhome){S.ilBoard=null;S.view='overview';S.cat='all';S.area='all';S.pick=[];render();return}
  if(d.ilview){S.view=d.ilview;S.area='all';S.cat='all';render();return}
  if(d.iltasks){S.lastTaskView='board';S.view='board';S.area=d.iltasks;S.cat=AREA[d.iltasks]?.cat||'all';S.pick=[];render();return}
  if(d.ilclose!==undefined&&d.ilclose){ilClose();return}
  if(d.il){const i=d.il.indexOf(':');const k=d.il.slice(0,i),id=d.il.slice(i+1);if(k==='org'||k==='qg'){S.sel=null;render();ilOpen({k,id})}return}
  if(d.iled){IL.modal.ed=d.iled;IL.modal.pt=null;ilModalRender();const i=$('#ilEdIn');if(i){i.focus();try{i.select&&i.type!=='date'&&i.select()}catch{}}return}
  if(d.ilsavef){ilSaveField();return}
  if(d.ilcancelf){IL.modal.ed=null;ilModalRender();return}
  if(d.ilpted){const [q,i]=d.ilpted.split('|');IL.modal.pt={qg:q,i:+i};IL.modal.ed=null;ilModalRender();$('#ilPtC')?.focus();return}
  if(d.ilptadd){IL.modal.pt={qg:d.ilptadd,i:'new'};IL.modal.ed=null;ilModalRender();$('#ilPtC')?.focus();return}
  if(d.ilptsave){ilSavePt();return}
  if(d.ilptcancel){IL.modal.pt=null;ilModalRender();return}
  if(d.ilptdel){if(IL.modal.ptDel!==d.ilptdel){IL.modal.ptDel=d.ilptdel;ilModalRender();return}const [q,i]=d.ilptdel.split('|');ilDelPt(q,+i);return}
  if(d.ilmkqg){ilMakeQg(d.ilmkqg);return}
  if(d.ilbig!==undefined){IL.modal.big=d.ilbig||null;ilModalRender();if(d.ilbig)$('#ilModal').scrollTo({top:$('.il-big')?.offsetTop-40||0,behavior:'smooth'});return}
  if(d.iloutrm!==undefined&&d.iloutrm!==''){if(IL.modal.outDel!==d.iloutrm){IL.modal.outDel=d.iloutrm;el.textContent='?';el.title='Clique de novo para remover';return}IL.modal.outDel=null;ilRmOutfit(IL.modal.id,+d.iloutrm);return}
  if(d.iloutadd){const v=($('#ilOutLink')?.value||'').trim();if(v)ilAddOutfit(IL.modal.id,[],[v]);return}
  if(d.ilmday){const [code,date]=d.ilmday.split('|');ilOpen({k:'metday',code,date,back:IL.modal&&IL.modal.k==='metdet'?IL.modal.code:null});return}
  if(d.ilgoper){IL.mPer=d.ilgoper;IL.mView='dias';render();window.scrollTo(0,0);return}
  if(d.ilmclear){IL.mQ='';render();return}
  if(d.ilvb){const o=IL.orgs.get(IL.modal.id);const v=ilVipCur(o);v[d.ilvb]=!v[d.ilvb];ilVipWrite(o,v,(IL_VIPB.find(x=>x[0]===d.ilvb)||[])[1]+(v[d.ilvb]?' ligado':' desligado'));return}
  if(d.ilvadd!==undefined){IL.modal.vipAdd=d.ilvadd||null;ilModalRender();return}
  if(d.ilvsave){const o=IL.orgs.get(IL.modal.id);const v=ilVipCur(o);const a=$('#ilVa1').value||null,b=$('#ilVa2').value||null,val=$('#ilVa5').value===''?null:+$('#ilVa5').value;
    if(d.ilvsave==='fair'){const p=$('#ilVa0').value.trim();if(!p){toast('Informe o produto');return}(v.fair=v.fair||[]).push({product:p,start:a,end:b,value:val})}
    else{const ch=$('#ilVa3').checked,cr=$('#ilVa4').checked;if(!ch&&!cr){toast('Marque Baú, Craft ou os dois');return}(v.chestCraft=v.chestCraft||[]).push({start:a,end:b,chest:ch?'Registrado':'',craft:cr?'Registrado':'',value:val,leader:o.zero?.name||''})}
    IL.modal.vipAdd=null;ilVipWrite(o,v,d.ilvsave==='fair'?'Compra do Feirão registrada':'Baú/Craft registrado');return}
  if(d.ilvrm){if(IL.modal.vrm!==d.ilvrm){IL.modal.vrm=d.ilvrm;ilModalRender();return}const [k,i]=d.ilvrm.split('|');const o=IL.orgs.get(IL.modal.id);const v=ilVipCur(o);(v[k]||[]).splice(+i,1);IL.modal.vrm=null;ilVipWrite(o,v,k==='fair'?'Compra do Feirão removida':'Registro de Baú/Craft removido');return}
  if(d.ilmtab){IL.mTab=d.ilmtab;if(d.ilmview2)IL.mView=d.ilmview2;render();return}
  if(d.ilmchart){IL.mChart=d.ilmchart;render();return}
  if(d.ilmsort){const s=IL.mSort||{k:'name',d:1};IL.mSort=s.k===d.ilmsort?{k:s.k,d:-s.d}:{k:d.ilmsort,d:d.ilmsort==='name'?1:-1};render();return}
  if(d.ilmpage){IL.mPage=+d.ilmpage;render();return}
  if(d.ilmdet){ilOpen({k:'metdet',code:d.ilmdet});return}
  if(d.ilmexport){ilExportMet();return}
  if(d.ilmlaunch){IL.mTab='tabela';IL.mView='lancar';render();setTimeout(()=>document.getElementById('ilMetF')?.scrollIntoView({behavior:'smooth'}),50);return}
  if(d.ilmseg2!==undefined){IL.mSeg=IL.mSeg===d.ilmseg2?'':d.ilmseg2;IL.mPage=1;render();return}
  if(d.ilmnote){const v=($('#ilMNote')?.value||'').trim();if(!v)return;ilAudit('metnote',d.ilmnote,'nota',{},v).then(()=>{toast('Observação registrada');ilModalRender()});return}
  if(d.ilprole){IL.prRole=d.ilprole;IL.prDraft=null;render();return}
  if(d.ilprtab){IL.prTab=d.ilprtab;render();return}
  if(d.ilprall){const [a,v]=d.ilprall.split('|');const ar=IL_PAREAS.find(x=>x.id===a);const myp=ilMyRank()==='clevel'?ilAllPerms():(ilRole(ilMyRank())?.perms||{});const o={};ar.a.forEach(x=>{if(v==='1'||(v==='v'&&x==='view'))o[x]=ilMyRank()==='clevel'||!!myp[a]?.[x]});IL.prDraft.perms[a]=o;IL.prDraft.dirty=true;render();return}
  if(d.ilprdef){IL.prDraft.perms=ilDefPerms(IL.prDraft.id);IL.prDraft.dirty=true;render();return}
  if(d.ilprsave){ilSavePerms();return}
  if(d.ilfview){IL.fView=d.ilfview;render();return}
  if(d.ilperson){ilOpen({k:'person',key:d.ilperson,tab:'geral'});return}
  if(d.ilptab){IL.modal.tab=d.ilptab;ilModalRender();return}
  if(d.ilpedit){ilOpen({k:'persEdit',key:d.ilpedit});return}
  if(d.ilcareer){const [key,kind]=d.ilcareer.split('|');ilOpen({k:'career',key,kind});return}
  if(d.iladdind){const t=($('#ilIndT')?.value||'').trim();if(!t)return;const o=$('#ilIndO').value;const cur=IL.staff.get(d.iladdind)||{};ilStaffWrite(d.iladdind,{indResp:[...(cur.indResp||[]),{text:t,org:o.replace(/^seg:/,''),at:Date.now()}]},null,'Responsabilidade individual adicionada: '+t).then(()=>{ilNotify(d.iladdind,'resp','Nova responsabilidade: '+t,'minha');ilModalRender()});return}
  if(d.ilrmind){const [key,i]=d.ilrmind.split('|');const cur=IL.staff.get(key)||{};const arr=(cur.indResp||[]).slice();const [rm]=arr.splice(+i,1);ilStaffWrite(key,{indResp:arr},null,'Responsabilidade individual removida: '+(rm?.text||'')).then(()=>ilModalRender());return}
  if(d.ilpnote){const v=($('#ilPNote')?.value||'').trim();if(!v)return;const cur=IL.staff.get(d.ilpnote)||{};ilStaffWrite(d.ilpnote,{notes:[...(cur.notes||[]),{text:v,at:Date.now(),by:actor()}]},null,'Observação administrativa registrada').then(()=>ilModalRender());return}
  if(d.ilteamusers){$('#teamModal').hidden=false;try{renderTeam()}catch(_){}return}
  if(d.ilasgo){IL.asKey=d.ilasgo;ilClose();S.view='mod:minha';render();window.scrollTo(0,0);return}
  if(d.ilasexit){IL.asKey=null;S.view='mod:minha';render();return}
  if(d.ilobnew!==undefined){IL.obNew=d.ilobnew==='1';render();return}
  if(d.ilobtog){const ob=IL.obligs.get(d.ilobtog);const x={...ob,active:ob.active===false};delete x.id;ilPut('obligs',ob.id,x).then(()=>ilAudit('obligs',ob.id,'editar',{active:[ob.active!==false,x.active]},(x.active?'Obrigação reativada: ':'Obrigação pausada: ')+ob.title)).then(render);return}
  if(d.ilocc){IL.occOpen=IL.occOpen===d.ilocc?null:d.ilocc;render();return}
  if(d.iloccst){const [id,st]=d.iloccst.split('|');const o=ilFindOcc(id);if(!o)return;const note=($('#ilRevNote')?.value||'').trim();if(st==='correcao'&&!note){toast('Escreva o que precisa corrigir');return}
    ilOccWrite(o,{status:st,...(note?{review:note}:{}),...(st!=='andamento'?{reviewedBy:actor(),reviewedAt:Date.now()}:{})},note).then(()=>{if(o.pk!==ilMyKey())ilNotify(o.pk,'obrig',`${o.ob.title}: ${IL_OST[st][0]}${note?' — '+note:''}`,'mobl');IL.occOpen=null;render()});return}
  if(d.iloccsend){const o=ilFindOcc(d.iloccsend);if(!o)return;const pf=[...(o.doc?.proofs||[])];const l=($('#ilPfLink')?.value||'').trim(),tx=($('#ilPfText')?.value||'').trim();if(l){if(!/^https?:\/\//.test(l)){toast('O link precisa começar com http');return}pf.push({k:'link',url:l})}if(tx)pf.push({k:'text',text:tx});
    if(o.ob.proof&&!pf.length){toast('Esta obrigação exige comprovação: adicione link, imagem ou relatório');return}const st=o.ob.approval?'aguardando':'cumprida';
    ilOccWrite(o,{status:st,proofs:pf,submittedAt:Date.now()},'Entregue').then(()=>{toast(st==='cumprida'?'Obrigação cumprida':'Enviada para aprovação');IL.occOpen=null;render()});return}
  if(d.ilproof){IL_IMG[d.ilproof]&&window.open?0:0;ilOpenImg(d.ilproof);return}
  if(d.ilmtf){IL.mtF=d.ilmtf;render();return}
  if(d.ilnewtaskfor){openForm(null);setTimeout(()=>{$('#f-owner').value=d.ilnewtaskfor},0);return}
  if(d.ilcgrole){IL.cgRole=d.ilcgrole;IL.obNew=false;render();return}
  if(d.ilocs){IL.ocS=IL.ocS===d.ilocs?'':d.ilocs;render();return}
  if(d.ildpk){IL.dpK=d.ildpk;render();return}
  if(d.ilbdnew!==undefined){IL.bdEdit=d.ilbdnew==='1'?'':null;render();return}
  if(d.ilbdedit){IL.bdEdit=d.ilbdedit;render();return}
  if(d.ilbdarch){const b=IL.boards.get(d.ilbdarch);const x={...b,status:b.status==='arquivado'?'ativo':'arquivado'};delete x.id;ilPut('boards',b.id,x).then(()=>ilAudit('boards',b.id,'editar',{status:[b.status,x.status]},'Quadro '+(x.status==='arquivado'?'arquivado':'restaurado')+': '+b.name)).then(render);return}
  if(d.ilbdopen){S.ilBoard=d.ilbdopen==='geral'?'geral':d.ilbdopen;S.view='board';S.area='all';S.cat='all';render();window.scrollTo(0,0);return}
  if(d.ilcal){IL.calM=d.ilcal;render();return}
  if(d.ilap){const [id,act]=d.ilap.split('|');ilApprove(id,act);return}
  if(d.ilexport){ilExportAll();return}
  if(d.ilper){IL.mPer=d.ilper;IL.newPer=false;render();return}
  if(d.ilnewper!==undefined){IL.newPer=d.ilnewper==='1';render();return}
  if(d.ilmview){IL.mView=d.ilmview;render();return}
  if(d.ilfst){IL.fStatus=IL.fStatus===d.ilfst?'':d.ilfst;render();return}
  if(d.ilclear){IL.q=IL.fSeg=IL.fStatus=IL.fClass='';render();return}
  if(d.ilneworg){ilOpen({k:'orgEdit',id:null});return}
  if(d.iledit){ilOpen({k:'orgEdit',id:d.iledit});return}
  if(d.ilswap){ilOpen({k:'swap',id:d.ilswap,kind:'troca'});return}
  if(d.ilkind){IL.modal.kind=d.ilkind;ilModalRender();return}
  if(d.ilnewtask){IL.prefLink='org:'+d.ilnewtask;ilClose();openForm(null);return}
  if(d.iltask){ilClose();S.sel=d.iltask;render();return}
  if(d.ilcopy){const v=d.ilcopy;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast('Coordenada copiada: '+v)).catch(()=>{const ta=document.createElement('textarea');ta.value=v;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Coordenada copiada')}catch{toast(v)}ta.remove()});return}
  if(d.ilqedit){const q=IL.qgs.get(d.ilqedit);ilOpen({k:'qgEdit',id:d.ilqedit,draft:JSON.parse(JSON.stringify(q))});return}
  if(d.ilnewqg){ilOpen({k:'qgEdit',id:null,draft:{name:'',org:'',local:'',status:'disponivel',points:[{t:'Local',label:'',c:''}],img:''}});return}
  if(d.iladdp){ilSyncQgDraft();IL.modal.draft.points.push({t:'Outro',label:'',c:''});ilModalRender();return}
  if(d.ilrmp!==undefined&&d.ilrmp!==''){ilSyncQgDraft();IL.modal.draft.points.splice(+d.ilrmp,1);ilModalRender();return}
  if(d.ilrmimg){ilSyncQgDraft();IL.modal.draft.img='';ilModalRender();return}
  if(d.ilqdel){if(!IL.modal.confirmDel){IL.modal.confirmDel=true;el.textContent='Clique de novo para excluir';return}const id=d.ilqdel;const old=IL.qgs.get(id);ilDel('qgs',id).then(()=>ilAudit('qgs',id,'excluir',{},'QG excluído: '+(old?.name||id))).then(()=>{toast('QG excluído');ilClose();render()});return}
  if(d.ilimport){IL.imp={};ilOpen({k:'import'});return}
  if(d.iltab){IL.imp.tab=d.iltab;ilModalRender();return}
  if(d.ilimpreset){IL.imp={};ilModalRender();return}
  if(d.ilimpgo){ilImportGo();return}
  if(d.ilundo){if(IL.undoAsk!==d.ilundo){IL.undoAsk=d.ilundo;el.textContent='Confirmar: desfazer';return}IL.undoAsk=null;ilUndo(d.ilundo);return}
},true);
function ilSyncQgDraft(){const f=$('#ilQgF');if(!f||!IL.modal||!IL.modal.draft)return;const q=IL.modal.draft;const fd=new FormData(f);['name','vaga','segx','local','notes'].forEach(k=>q[k]=fd.get(k)||'');
  f.querySelectorAll('[data-ilp]').forEach(i=>{const p=q.points[+i.dataset.ilp];if(p)p[i.dataset.f]=i.value})}
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='ilQ'){IL.q=t.value;ilKeep(t)}else if(t.id==='ilMQ'){IL.mQ=t.value;ilKeep(t)}else if(t.id==='ilPrQ'){IL.prQ=t.value;ilKeep(t)}else if(t.id==='ilFQ'){IL.fq=t.value;ilKeep(t)}else if(t.id==='ilLQ'){IL.lq=t.value;ilKeep(t)}else if(t.id==='ilVQ'){IL.vq=t.value;ilKeep(t)}else if(t.id==='ilQQ'){IL.qq=t.value;ilKeep(t)}else if(t.id==='ilHQ'){IL.hq=t.value;ilKeep(t)}else if(t.id==='ilWaQ'){IL.waQ=t.value;ilKeep(t)}},true);
function ilKeep(t){const id=t.id,s=t.selectionStart;render();const el=document.getElementById(id);if(el){el.focus();try{el.setSelectionRange(s,s)}catch{}}}
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='ilSeg'){IL.fSeg=t.value;render()}else if(t.id==='ilSt'){IL.fStatus=t.value;render()}else if(t.id==='ilCls'){IL.fClass=t.value;render()}
  else if(t.id==='ilQSeg'){IL.qSeg=t.value;render()}else if(t.id==='ilMSeg'){IL.mSeg=t.value;render()}else if(t.id==='ilVAll'){IL.vAll=t.checked;render()}else if(t.dataset&&t.dataset.ilpr){const [a,x]=t.dataset.ilpr.split('|');IL.prDraft.perms[a]=IL.prDraft.perms[a]||{};IL.prDraft.perms[a][x]=t.checked;if(x==='view'&&!t.checked)IL.prDraft.perms[a]={};if(x!=='view'&&t.checked)IL.prDraft.perms[a].view=true;IL.prDraft.dirty=true;render()}
  else if(t.id==='ilPrCopy'&&t.value){const r=ilRole(t.value);IL.prDraft.perms=JSON.parse(JSON.stringify(r.perms||ilDefPerms(r.id)));IL.prDraft.dirty=true;render()}
  else if(t.id==='ilFRank'){IL.fRank=t.value;render()}else if(t.id==='ilFSt'){IL.fSt=t.value;render()}else if(t.id==='ilFDept'){IL.fDept=t.value;render()}else if(t.id==='ilLCol'){IL.lCol=t.value;render()}
  else if(t.id==='ilOcP'){IL.ocP=t.value;render()}else if(t.id==='ilOcR'){IL.ocR=t.value;render()}else if(t.id==='ilOcPer'){IL.ocPer=t.value;render()}else if(t.id==='ilOcS'){IL.ocS=t.value;render()}else if(t.id==='ilDpA'){IL.dpA=t.value;render()}else if(t.id==='ilDpB'){IL.dpB=t.value;render()}else if(t.id==='ilCalMine'){IL.calMine=t.checked;render()}
  else if(t.dataset&&t.dataset.iltst){const x=S.tasks.get(t.dataset.iltst);if(x){const n=JSON.parse(JSON.stringify(x));n.status=t.value;applyStatusActors(n,x);save(n,'Status alterado para '+ST[t.value].name)}}
  else if(t.id==='ilPfImg'&&t.files[0]){const o=ilFindOcc(t.dataset.occ);ilShrinkImg(t.files[0],1100).then(async data=>{const id=ilNewId('img');await IL.db.doc('ilimgs/'+id).set({data,at:Date.now(),by:actor()});IL_IMG[id]=data;await ilOccWrite(o,{status:o.doc?.status||'andamento',proofs:[...(o.doc?.proofs||[]),{k:'img',id}]},'Imagem de comprovação anexada');toast('Imagem anexada');render()})}
  else if(t.closest&&t.closest('.il-chip')&&t.type==='checkbox'){t.closest('.il-chip').classList.toggle('on',t.checked)}
  else if(t.id==='ilPerSel'){IL.mPer=t.value;IL.mPage=1;render()}else if(t.id==='ilMSit'){IL.mSit=t.value;IL.mPage=1;render()}else if(t.id==='ilMDay'){if(t.value){IL.mDay=t.value;if(t.value.slice(0,7)!==IL.mPer&&IL.periods.has(t.value.slice(0,7)))IL.mPer=t.value.slice(0,7);render()}}
  else if(t.dataset&&t.dataset.ilmet!==undefined){IL.imp.plan.skipMet=!t.checked;ilModalRender()}else if(t.id==='ilHOrg'){IL.hOrg=t.value;render()}
  else if(t.dataset&&t.dataset.ilinc){const [k,i]=t.dataset.ilinc.split(':');IL.imp.plan[k][+i].skip=!t.checked;ilModalRender()}
  else if(t.id==='ilOutFile'&&t.files.length){ilAddOutfit(IL.modal.id,[...t.files],[])}
  else if(t.id==='ilQgImg'&&t.files[0]){ilSyncQgDraft();try{IL.modal.draft.img=await ilShrinkImg(t.files[0]);ilModalRender()}catch{toast('Não foi possível ler a imagem')}}
  else if(t.id==='ilXlsx'&&t.files[0]){const f=t.files[0];IL.imp={reading:true};ilModalRender();
    try{const wb=await ilReadXlsx(await f.arrayBuffer());IL.imp={plan:ilBuildPlan(wb,f.name),tab:'orgs'}}catch(err){IL.imp={err:'Não consegui ler a planilha: '+(err.message||err)}}ilModalRender()}
},true);
document.addEventListener('submit',e=>{const f=e.target;if(f.id==='ilOrgF'){e.preventDefault();e.stopPropagation();ilSaveOrg(f)}else if(f.id==='ilSwapF'){e.preventDefault();e.stopPropagation();ilSaveSwap(f)}else if(f.id==='ilQgF'){e.preventDefault();e.stopPropagation();ilSyncQgDraft();ilSaveQg(f)}
  else if(f.id==='ilMDF'){e.preventDefault();e.stopPropagation();ilSaveMetDay(f)}
  else if(f.id==='ilRoleF'){e.preventDefault();e.stopPropagation();const fd=Object.fromEntries(new FormData(f).entries());const r=ilRole(f.dataset.role);const ln=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
    const next={...r,name:fd.name??r.name,tag:fd.tag??r.tag,color:fd.color||r.color,desc:fd.desc??r.desc,discordRoleId:fd.discordRoleId??'',resp:ln(fd.resp),obPerm:ln(fd.obPerm),obRec:ln(fd.obRec),updatedAt:Date.now()};delete next.id;
    ilPut('roles',r.id,next).then(()=>ilAudit('roles',r.id,'editar',ilDiff(r,next,['name','tag','color','desc','resp','obPerm','obRec','discordRoleId']),'Dados do cargo '+next.tag+' alterados')).then(()=>{toast('Cargo salvo');render()})}
  else if(f.id==='ilPersF'){e.preventDefault();e.stopPropagation();const fd=Object.fromEntries(new FormData(f).entries());const k=f.dataset.k;const p=ilPeople().find(x=>x.key===k);const patch={name:fd.name.trim(),nick:fd.nick.trim(),dept:fd.dept.trim(),joined:fd.joined||null,superior:fd.superior,discord:fd.discord.trim(),discordId:fd.discordId.trim()};
    let car=null;if(fd.rank&&fd.rank!==p.rank){if(p.rank&&!ilCanManage(p)){toast('Sem permissão para alterar o cargo');return}const to=ilRole(fd.rank),fr=ilRole(p.rank);if(ilMyRank()!=='clevel'&&to&&to.lvl>=ilMyLvl()){toast('Você não pode atribuir um cargo igual ou superior ao seu');return}
      patch.rank=fd.rank;patch.rankSince=todayISO();patch.status=p.status||'ativo';car={type:!fr?'cargo':(to.lvl>fr.lvl?'promo':'rebaix'),from:p.rank||null,to:fd.rank,reason:!fr?'Cargo inicial':'Cargo alterado em Gestão de Equipe'};
      setTimeout(()=>ilNotify(k,'carreira',`Seu cargo agora é ${to.tag} — ${to.name}`,'minha'),300)}else if(p.dept&&fd.dept.trim()!==p.dept)car={type:'dept',reason:p.dept+' → '+fd.dept.trim()};
    ilStaffWrite(k,patch,car,'Dados de '+(patch.nick||patch.name)+' atualizados').then(()=>{toast('Salvo');IL.modal={k:'person',key:k,tab:'geral'};ilModalRender();render()})}
  else if(f.id==='ilCarF'){e.preventDefault();e.stopPropagation();ilSaveCareer(f)}
  else if(f.id==='ilEvalF'){e.preventDefault();e.stopPropagation();const fd=Object.fromEntries(new FormData(f).entries());const k=f.dataset.k;const cur=IL.staff.get(k)||{};const ev={pos:fd.pos.trim(),neg:fd.neg.trim(),goals:fd.goals.trim(),next:fd.next||null,shared:!!fd.shared,at:Date.now(),by:actor()};
    ilStaffWrite(k,{evals:[...(cur.evals||[]),ev]},null,'Avaliação registrada'+(ev.shared?' (compartilhada)':' (privada)')).then(()=>{if(ev.shared)ilNotify(k,'aval','Você recebeu um novo feedback da gestão','minha');toast('Avaliação registrada');ilModalRender()})}
  else if(f.id==='ilObF'){e.preventDefault();e.stopPropagation();const fd=new FormData(f);const tg=fd.get('target');const [tt,...ti]=tg.split(':');const ob={title:fd.get('title').trim(),desc:fd.get('desc').trim(),freq:fd.get('freq'),days:+fd.get('days')||7,start:fd.get('start')||todayISO(),target:{type:tt,id:ti.join(':')},proof:!!fd.get('proof'),approval:!!fd.get('approval'),active:true,createdAt:Date.now(),by:actor()};
    const id=ilNewId('ob');ilPut('obligs',id,ob).then(()=>ilAudit('obligs',id,'criar',{},'Obrigação cadastrada: '+ob.title+' ('+ilFreqTxt(ob)+')')).then(()=>{ilObTargets(ob).forEach(p=>p.key!==ilMyKey()&&ilNotify(p.key,'obrig','Nova obrigação: '+ob.title+' ('+ilFreqTxt(ob)+')','mobl'));IL.obNew=false;toast('Obrigação cadastrada');render()})}
  else if(f.id==='ilBdF'){e.preventDefault();e.stopPropagation();const fd=new FormData(f);const id=IL.bdEdit||ilNewId('bd');const old=IL.boards.get(id)||{};const b={...old,name:fd.get('name').trim(),desc:fd.get('desc').trim(),color:fd.get('color'),owner:fd.get('owner'),private:!!fd.get('private'),roles:fd.getAll('role'),members:fd.getAll('member'),status:old.status||'ativo',createdAt:old.createdAt||Date.now(),updatedAt:Date.now()};delete b.id;
    ilPut('boards',id,b).then(()=>ilAudit('boards',id,IL.bdEdit?'editar':'criar',{},'Quadro '+(IL.bdEdit?'editado':'criado')+': '+b.name)).then(()=>{IL.bdEdit=null;toast('Quadro salvo');render()})}
  else if(f.id==='ilMetF'){e.preventDefault();e.stopPropagation();ilSaveDay(f)}
  else if(f.id==='ilPerF'){e.preventDefault();e.stopPropagation();const fd=new FormData(f);const ym=fd.get('ym');const hours=[...new Set(String(fd.get('hours')||'').split(/[,;\s]+/).filter(Boolean).map(ilHourNorm))].sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));
    if(!/^\d{4}-\d{2}$/.test(ym)||!hours.length){toast('Informe o mês e pelo menos um horário');return}if(IL.periods.has(ym)){IL.mPer=ym;IL.newPer=false;render();return}
    ilPut('metperiods',ym,{label:ilPerLabel(ym),hours,createdAt:Date.now(),by:actor()}).then(()=>{IL.mPer=ym;IL.newPer=false;IL.mView='lancar';toast(ilPerLabel(ym)+' criado');render()}).catch(err=>toast('Não foi possível criar: '+(err.message||err)))}
  else if(f.id==='ilGoalF'){e.preventDefault();e.stopPropagation();const fd=new FormData(f);const list={};for(const [k,v] of fd.entries()){const [t,seg]=[k.slice(0,k.indexOf(':')),k.slice(k.indexOf(':')+1)];if(v==='')continue;(list[seg]=list[seg]||{})[t]=+v}
    for(const k of Object.keys(list))if(list[k].min==null||list[k].ideal==null)delete list[k];const old=IL.goals.get('segmentos');
    ilPut('metgoals','segmentos',{...(old||{}),list,editedAt:Date.now()}).then(()=>ilAudit('metgoals','segmentos','editar',{list:[old?.list||null,list]},'Metas por segmento alteradas')).then(()=>{toast('Metas salvas');render()}).catch(err=>toast('Não foi possível salvar: '+(err.message||err)))}},true);
document.addEventListener('keydown',e=>{const md=IL.modal;if(!md)return;
  if(e.key==='Escape'){if(md.ed||md.pt||md.big){md.ed=null;md.pt=null;md.big=null;ilModalRender();e.preventDefault();return}if(!(IL.imp&&IL.imp.running))ilClose();return}
  if(e.key==='Enter'&&!e.shiftKey){if(e.target.id==='ilEdIn'&&e.target.tagName!=='TEXTAREA'){e.preventDefault();ilSaveField()}else if(['ilPtC','ilPtL'].includes(e.target.id)){e.preventDefault();ilSavePt()}else if(e.target.id==='ilOutLink'){e.preventDefault();const v=e.target.value.trim();if(v)ilAddOutfit(md.id,[],[v])}}});
document.addEventListener('paste',e=>{const md=IL.modal;if(!md||md.k!=='org'||!ilCan('org'))return;const t=e.target;
  if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!t.closest('[data-ilpaste]'))return;
  const files=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));const txt=(e.clipboardData?.getData('text')||'').trim();
  if(files.length){e.preventDefault();ilAddOutfit(md.id,files,[])}else if(/^https?:\/\/\S+$/i.test(txt)){e.preventDefault();ilAddOutfit(md.id,[],[txt])}else if(t&&t.closest&&t.closest('[data-ilpaste]')){toast('Cole uma imagem ou um link que comece com http')}});

function ilFindOcc(id){const [ob,pk,key]=id.split('__');const o=IL.obligs.get(ob);if(!o)return null;let per;const t=todayISO();let p=ilPeriod(o,t);for(let i=0;i<12&&p.key!==key;i++)p=ilPeriod(o,ilAddD(p.start,-1));return p.key===key?ilOcc(o,pk,p):null}
function ilOpenImg(id){const src=IL_IMG[id];if(!src){ilImg(id).then(()=>ilOpenImg(id));return}const el=document.createElement('div');el.className='il-modal';el.innerHTML=`<div style="margin:auto;display:flex;flex-direction:column;gap:10px;align-items:center"><img src="${src}" style="max-width:92vw;max-height:84vh;border-radius:12px"><button class="btn">Fechar</button></div>`;el.onclick=()=>el.remove();document.body.appendChild(el)}

var IL_EXPORT_COLS=['tasks','config','logins','avatars','images','orgs','occ','qgs','audit','imports','metrics','metperiods','metgoals','ilimgs','roles','staff','notifs','obligs','oblocc','boards'];
function ilReadCol(col){return new Promise(res=>{let done=false,un=null;const fin=v=>{if(done)return;done=true;try{un&&un()}catch(_){}res(v)};
  try{un=S.db.collection(col).onSnapshot(s=>fin(s.docs.map(d=>({id:d.id,data:JSON.parse(JSON.stringify(d.data()))}))),()=>fin([]))}catch(e){fin([])}setTimeout(()=>fin([]),20000)})}
async function ilExportAll(){if(IL.exporting)return;IL.exporting=true;ilModalRender();
  try{const out={format:'oasis-ilegal-backup',v:1,at:new Date().toISOString(),collections:{}};let n=0;
    for(const c of IL_EXPORT_COLS){const docs=await ilReadCol(c);out.collections[c]=docs;n+=docs.length}
    const bytes=new TextEncoder().encode(JSON.stringify(out));const name='painel-ilegal-backup-'+todayISO()+'.json';
    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl)await dl.save({filename:name,data:bytes});else{const u=URL.createObjectURL(new Blob([bytes],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove()}
    await ilAudit('imports','backup','exportar',{},`Backup completo exportado (${n} registros)`);toast(`Backup exportado: ${n} registros`)}
  catch(e){if(!(e&&e.code==='declined'))toast('Não foi possível exportar: '+(e.message||e))}IL.exporting=false;ilModalRender()}

/* QGs: nome e local editáveis direto na tabela */
window.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-ilqgin]'))e.stopPropagation()},true);
document.addEventListener('keydown',e=>{if(e.target.matches&&e.target.matches('[data-ilqgin]')&&e.key==='Enter'){e.preventDefault();e.target.blur()}},true);
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!t.matches('[data-ilqgin]'))return;const [id,k]=t.dataset.ilqgin.split('|');const q=IL.qgs.get(id);if(!q||!ilCan('qg'))return;
  const v=t.value.trim();const next=JSON.parse(JSON.stringify(q));delete next.id;let old;
  if(k==='vaga'&&v&&!ilOrgByVaga(v)){toast('Não existe organização com o código '+v+' em Organizações.');t.value=q.vaga||'';return}
  if(k==='cds'){const pts=next.points||[];const i=pts.findIndex(p=>p.t==='Local');old=i>=0?pts[i].c:'';if(old===v)return;if(i>=0)pts[i]={...pts[i],c:v,bad:false};else pts.unshift({t:'Local',label:'',c:v,bad:false});next.points=pts}
  else{old=q[k]||'';if(old===v)return;if(k==='vaga'&&v){const dup=[...IL.qgs.values()].find(x=>x.id!==id&&x.vaga&&ilKey(x.vaga)===ilKey(v));if(dup){toast('A vaga '+v+' já está no QG "'+dup.name+'". Tire de lá primeiro.');t.value=old;return}}next[k]=v}next.updatedAt=Date.now();
  ilPut('qgs',id,next).then(()=>ilAudit('qgs',id,'editar',{[k]:[old,v]},`QG ${q.code||''}: ${({name:'nome',cds:'CDS',vaga:'vaga',segx:'segmento',ocup:'organização ocupante'})[k]||k} → ${v}`)).then(()=>toast('Salvo')).catch(er=>toast('Não foi possível salvar: '+(er.message||er)))},true);

/* Nomes e CDS dos QGs informados pela equipe (aplicado uma vez, por um admin, ao abrir QGs e CDS) */
var IL_QGFIX1=[["Armas01", "Gravadora", "-847.13, -748.31, 23.19, 240.95"], ["Armas02", "Fvl Barragem", "1215.24, -239.29, 92.16"], ["Armas03", "Vinhedo", "-1887.83, 2050.67, 140.98, 158.75"], ["Armas04", "Fvl Delegacia", "2432.12, -559.4, 110.19"], ["Armas05", "Fvl Igreja", "-125.03, 3163.81, 59.82"], ["Municao01", "Favela Helipa", "1378.59, -747.02, 97.85"], ["Municao02", "Fvl Megamall norte", "2645.11, 3352.23, 94.91"], ["Municao03", "Fvl Mergulhador", "2682.86, 1796.36, 60.11"], ["Municao06", "Porto A", "466.44, -2721.0, 57.22, 53.86"], ["Lavagem01", "Mansao Bratva", "-1806.8, 464.88, 140.06, 260.79"], ["Lavagem02", "Vanilla", "132.95, -1304.46, 30.89, 226.78"], ["Lavagem03", "Bahamas", "-1387.83, -586.6, 30.21, 36.86"], ["Lavagem04", "Fvl Obs 2", "-301.89, 1580.2, 370.12"], ["Lavagem05", "Fvl Fazenda", "1821.54, 1375.31, 156.13, 238.12"], ["Contrabando01", "Tequila", "-566.94, 303.78, 103.1, 0.0"], ["Contrabando02", "Fvl Praia", "-2474.17, -200.87, 53.75"], ["Contrabando03", "Fvl zancudo", "-2174.08, 2378.25, 54.16, 238.12"], ["Drogas01", "Favela Posto", "-1742.1, 854.46, 222.35"], ["Drogas02", "Meta Fvl vinhedo", "-1400.45, 2322.97, 80.63"], ["Gueto01", "Fazenda", "1350.04, 1146.49, 113.75, 116.23"], ["Gueto02", "Fvl Cemitério", "-1741.52, -41.11, 95.44"], ["MercadoOculto01", "Sublime", "-629.09, -1627.08, 35.37, 238.12"], ["MercadoOculto02", "Fvl Obs", "-760.87, 938.04, 304.35"], ["Desmanche01", "Furious", "-127.0, -1804.58, 31.22, 328.82"], ["Desmanche02", "Fvl Cemitério", "-1741.52, -41.11, 95.44"], ["Desmanche03", "Favela Zancudo", "-2324.39, 2373.13, 60.12, 238.12"], ["Desmanche04", "Fvl Adeus", "-2957.41, 1374.52, 120.64, 238.12"]];
async function ilQgFix1(){if(IL.qgFixing||!S.isAdmin||S.canWrite===false||IL.loaded.qgs!==true||!S.cfg||S.cfg.qgFix1)return;IL.qgFixing=true;let n=0;
  try{for(const [code,name,c] of IL_QGFIX1){const q=[...IL.qgs.values()].find(x=>x.code===code);
      if(q){const nx=JSON.parse(JSON.stringify(q));delete nx.id;nx.name=name;const pts=nx.points||[];const i=pts.findIndex(p=>p.t==='Local');if(i>=0)pts[i]={...pts[i],c,bad:false};else pts.unshift({t:'Local',label:'',c,bad:false});nx.points=pts;nx.updatedAt=Date.now();await ilPut('qgs',q.id,nx)}
      else{const seg=(IL_SEGN&&Object.values(IL_SEGN).find(v=>ilKey(code).startsWith(ilKey(v))))||code.replace(/\d+$/,'');await ilPut('qgs','qg_'+code,{name,code,org:code,seg,local:'',status:IL.orgs.get(code)?.fac?'ocupado':'disponivel',img:'',notes:'',points:[{t:'Local',label:'',c,bad:false}],createdAt:Date.now()})}n++}
    await ilAudit('qgs','fix1','editar',{},`Nomes e CDS de ${n} QGs preenchidos (lista da equipe)`);S.cfg={...S.cfg,qgFix1:Date.now()};await S.db.doc('config/settings').set(S.cfg);toast(n+' QGs atualizados com nome e CDS');render()}
  catch(e){toast('Erro ao preencher QGs: '+(e.message||e))}IL.qgFixing=false}

/* correção de nomes (aplicada uma vez) */
async function ilQgFix2(){if(IL.qgFixing||!S.isAdmin||S.canWrite===false||IL.loaded.qgs!==true||!S.cfg||!S.cfg.qgFix1||S.cfg.qgFix2)return;IL.qgFixing=true;
  try{for(const [code,from,to] of [['Municao01','Helipa','Favela Helipa'],['Drogas01','Cocaina Favela Posto','Favela Posto']]){const q=[...IL.qgs.values()].find(x=>x.code===code);if(q&&q.name===from){const nx={...q,name:to,updatedAt:Date.now()};delete nx.id;await ilPut('qgs',q.id,nx);await ilAudit('qgs',q.id,'editar',{name:[from,to]},`QG ${code}: nome → ${to}`)}}
    S.cfg={...S.cfg,qgFix2:Date.now()};await S.db.doc('config/settings').set(S.cfg);render()}catch(e){toast('Erro: '+(e.message||e))}IL.qgFixing=false}

/* ===== vínculo Organização <-> QG: Código (Organizações) = Vaga (QGs e CDS) ===== */
/* QG da organização: fonte = cadastro de QGs e CDS, ligado pelo código (Armas01…) */
function ilQgsOfVaga(o){if(!o)return [];const k=ilKey(o.code);return [...IL.qgs.values()].filter(q=>q.vaga&&ilKey(q.vaga)===k)}
function ilQgRecOf(o){const l=ilQgsOfVaga(o);return l.length===1?l[0]:null}
function ilQgNameOf(o){const l=ilQgsOfVaga(o);if(l.length>1)return '⚠ '+l.length+' QGs com esta vaga: '+l.map(q=>q.name).join(', ');const q=l[0];return q&&!/^[-—\s]*$/.test(q.name||'')?q.name:''}
function ilLocalOf(o){const q=ilQgRecOf(o);return q?(q.local||''):''}
/* Organizações > Código = QGs e CDS > Nome do QG, ligados pelo ID único do QG (qg_<id da organização>) */
function ilQgById(o){return ilQgRecOf(o)}
function ilQgByIdName(o){const q=ilQgById(o);return q&&!/^[-—\s]*$/.test(q.name||'')?q.name:''}

/* campos de Organizações que vêm de QGs e CDS (mesmo registro, pelo ID qg_<id da organização>) */
function ilQgF(o,f){const q=ilQgById(o);const v=q?String(q[f]||'').trim():'';return /^[-—]*$/.test(v)?'':v}

function ilOrgByVaga(v){const k=ilKey(v);if(!k)return null;return [...IL.orgs.values()].find(o=>ilKey(o.code)===k)||null}
function ilQgOrg(q){return q&&q.vaga?ilOrgByVaga(q.vaga):null}
function ilQgDisp(q){const o=ilQgOrg(q);return o&&o.status==='ativa'?'ocupado':'disponivel'}
function ilQgSeg(q){const v=String(q.segx||'').trim();return /^[-—]*$/.test(v)?'':v}

/* ===== excluir histórico de ocupação / entradas e saídas (com backup, permissão e auditoria) ===== */
async function ilHistDelete(ids,label){if(!ilCanP('hist','del')||S.canWrite===false){toast('Sem permissão para excluir histórico');return}
  const items=ids.map(id=>IL.occ.get(id)).filter(Boolean);if(!items.length)return;
  const bid='hist_'+Date.now();await ilPut('ilbackup',bid,{at:Date.now(),by:actor(),what:label,occ:items});
  let n=0;for(const x of items){try{await ilDel('occ',x.id);n++}catch(e){toast('Erro: '+(e.message||e));break}}
  await ilAudit('occ',items.length===1?items[0].id:'varios','excluir',{},`${label}: ${n} registro(s) excluído(s) · backup ${bid} · ${items.slice(0,5).map(x=>(x.org||'')+' '+(x.fac||'')).join('; ')}${items.length>5?'…':''}`);
  toast(n+' registro(s) excluído(s)');render();if(IL.modal)ilModalRender()}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ilhdel],[data-ilhclear]');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.ilhdel){const x=IL.occ.get(b.dataset.ilhdel);if(!x)return;if(!confirm(`Excluir este registro do histórico?\n${x.org} · ${x.fac||'—'} · Zero ${x.zeroName||'—'}${x.closed?'':'\n\nAtenção: é a ocupação ATUAL desta vaga.'}`))return;ilHistDelete([x.id],'Histórico: exclusão individual');return}
  const org=b.dataset.ilhclear;let ids;
  if(IL.modal&&IL.modal.k==='org'&&org)ids=[...IL.occ.values()].filter(x=>x.org===org).map(x=>x.id);
  else{const q=ilKey(IL.hq);ids=[...IL.occ.values()].filter(o=>(!org||o.org===org)&&(!q||ilKey([o.org,o.fac,o.zeroName,o.zeroId,o.zeroDiscord,o.reason].join(' ')).includes(q))).map(x=>x.id)}
  if(!ids.length)return;const t=prompt(`Isso vai excluir ${ids.length} registro(s) do histórico${org?' da vaga '+(IL.orgs.get(org)?.code||org):''}.\nUm backup é salvo antes.\n\nDigite LIMPAR para confirmar:`);if(t!=='LIMPAR'){toast('Cancelado');return}
  ilHistDelete(ids,'Histórico: limpeza'+(org?' da vaga '+(IL.orgs.get(org)?.code||org):' geral'))},true);

/* ===== limpeza de dados antigos da planilha original (só com backup e aprovação item a item) ===== */
var IL_OLDQ=['org','code','seg','ocup','status','qgId'],IL_OLDO=['qg','qgId','local'];
function ilCleanScan(){const qs=[...IL.qgs.values()],os=[...IL.orgs.values()];
  const blank=v=>/^[-—\s]*$/.test(String(v||''));
  const badQ=qs.filter(q=>blank(q.name)&&blank(q.vaga)&&!(q.points||[]).some(p=>p.c&&!p.bad)&&!q.img);
  const oldOcc=[...IL.occ.values()].filter(x=>x.src);
  const oldQf=qs.filter(q=>IL_OLDQ.some(k=>q[k]!==undefined&&q[k]!==null&&q[k]!==''));
  const oldOf=os.filter(o=>IL_OLDO.some(k=>o[k]!==undefined&&o[k]!==null&&o[k]!==''));
  const dupV=new Map();qs.forEach(q=>{if(!blank(q.vaga)){const k=ilKey(q.vaga);(dupV.get(k)||dupV.set(k,[]).get(k)).push(q)}});
  const noOrg=qs.filter(q=>!blank(q.vaga)&&!ilOrgByVaga(q.vaga));
  return{badQ,oldOcc,oldQf,oldOf,dup:[...dupV.values()].filter(l=>l.length>1),noOrg}}
function ilCleanView(){const r=ilCleanScan();const md=IL.modal;const bk=md.bk;const sec=(k,t,n,desc,list)=>`<div class="il-sec"><label class="il-lki"><input type="checkbox" data-ilcl="${k}" ${n?'':'disabled'}> <b>${t}</b> <span class="tnum il-muted">(${n})</span></label><p class="il-muted" style="font-size:12.5px;margin:4px 0">${desc}</p>${n?`<details><summary class="il-muted" style="cursor:pointer;font-size:12.5px">ver lista</summary><div style="font-size:12px;max-height:160px;overflow:auto;padding:4px 0">${list}</div></details>`:''}</div>`;
  return `<div class="il-box"><div class="il-bh"><h2>🧹 Limpeza de dados antigos</h2><span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb">
  <p style="margin-top:0">Nada vem marcado: marque só o que você aprovar. Antes de aplicar é obrigatório baixar o backup; outra cópia é salva no servidor.</p>
  ${md.done?`<div class="il-note">${md.done}</div>`:''}
  ${sec('badQ','QGs vazios/inválidos',r.badQ.length,'Sem nome, sem vaga, sem coordenadas válidas e sem foto. Serão excluídos.',r.badQ.map(q=>esc(q.id)).join(', '))}
  ${sec('oldOcc','Histórico importado da planilha original',r.oldOcc.length,'Registros de ocupação que vieram da planilha (aba de origem gravada). Os registros feitos pela equipe no painel não entram aqui. Serão excluídos.',r.oldOcc.map(x=>`${esc(x.org)} · ${esc(x.fac||'—')} · Zero ${esc(x.zeroName||'—')} <span class="il-muted">(aba ${esc(x.src.sheet||'')}${x.src.row?' linha '+x.src.row:''})</span>`).join('<br>'))}
  ${sec('oldF','Campos de vínculo antigos (não usados mais)',r.oldQf.length+r.oldOf.length,'Vínculo e cópias herdados da planilha: no QG <code>'+IL_OLDQ.join(', ')+'</code>; na organização <code>'+IL_OLDO.join(', ')+'</code>. Hoje o vínculo é só Código = Vaga. Apenas esses campos são apagados; nome, vaga, segmento, local, pontos, fotos, facções, líderes, VIPs e status ficam.',[...r.oldQf.map(q=>'QG '+esc(q.name||q.id)),...r.oldOf.map(o=>'Org '+esc(o.code))].join(', '))}
  ${r.dup.length||r.noOrg.length?`<div class="il-note" style="border-color:#e0b04f">⚠ Para revisar (não é alterado automaticamente):<br>${r.dup.map(l=>`Vaga ${esc(l[0].vaga)} em ${l.length} QGs: ${l.map(q=>esc(q.name)).join(', ')}`).join('<br>')}${r.noOrg.map(q=>`<br>QG ${esc(q.name)}: vaga "${esc(q.vaga)}" não existe em Organizações`).join('')}</div>`:''}
  </div><div class="il-acts"><button class="btn" data-ilclbk="1">⬇ Baixar backup${bk?' ✓':''}</button><span style="flex:1"></span><button class="btn ghost" data-ilclose="1">Fechar</button><button class="btn danger" data-ilclgo="1" ${!bk||IL.busy?'disabled':''} title="${bk?'':'Baixe o backup primeiro'}">Aplicar itens marcados</button></div></div>`}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ilclean],[data-ilclbk],[data-ilclgo]');if(!b)return;e.preventDefault();e.stopPropagation();if(!S.isAdmin)return;
  if(b.dataset.ilclean){ilOpen({k:'clean'});return}
  if(b.dataset.ilclbk){const snap={at:new Date().toISOString(),by:actor(),orgs:[...IL.orgs.values()],qgs:[...IL.qgs.values()],occ:[...IL.occ.values()]};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snap,null,1)],{type:'application/json'}));a.download='backup-painel-ilegal-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);IL.modal.bk=true;ilModalRender();return}
  if(b.dataset.ilclgo){const sel=[...document.querySelectorAll('[data-ilcl]:checked')].map(i=>i.dataset.ilcl);if(!sel.length){toast('Marque o que deseja limpar');return}const r=ilCleanScan();
    if(prompt('Aplicar a limpeza marcada ('+sel.length+' grupo(s))? Digite LIMPAR para confirmar:')!=='LIMPAR')return;IL.busy=true;ilModalRender();
    (async()=>{const bid='clean_'+Date.now();await ilPut('ilbackup',bid,{at:Date.now(),by:actor(),orgs:[...IL.orgs.values()],qgs:[...IL.qgs.values()],occ:[...IL.occ.values()]});const res=[];
      try{if(sel.includes('badQ')){for(const q of r.badQ)await ilDel('qgs',q.id);res.push(r.badQ.length+' QG(s) vazio(s) excluído(s)')}
        if(sel.includes('oldOcc')){for(const x of r.oldOcc)await ilDel('occ',x.id);res.push(r.oldOcc.length+' registro(s) de histórico da planilha excluído(s)')}
        if(sel.includes('oldF')){for(const q of r.oldQf){const nx=JSON.parse(JSON.stringify(IL.qgs.get(q.id)||q));delete nx.id;IL_OLDQ.forEach(k=>delete nx[k]);await ilPut('qgs',q.id,nx)}
          for(const o of r.oldOf){const nx=JSON.parse(JSON.stringify(IL.orgs.get(o.id)||o));delete nx.id;IL_OLDO.forEach(k=>delete nx[k]);await ilPut('orgs',o.id,nx)}res.push('campos antigos removidos de '+r.oldQf.length+' QG(s) e '+r.oldOf.length+' organização(ões)')}
        await ilAudit('ilbackup',bid,'excluir',{},'Limpeza de dados antigos: '+res.join('; ')+' · backup '+bid);IL.modal.done='✓ '+res.join('<br>✓ ')+'<br>Backup no servidor: <code>'+bid+'</code>'}
      catch(er){IL.modal.done='⚠ Erro: '+esc(er.message||String(er))+'<br>Feito até aqui: '+res.join('; ')+' · backup '+bid}
      IL.busy=false;ilModalRender();render()})()}},true);

/* telefone in-game: 6 dígitos no formato 666-666 */
function ilTelFmt(v){const d=String(v||'').replace(/\D/g,'');if(!d)return '';return d.length===6?d.slice(0,3)+'-'+d.slice(3):null}
document.addEventListener('input',e=>{const t=e.target;if(!t.classList||!t.classList.contains('il-tel'))return;const d=t.value.replace(/\D/g,'').slice(0,6);t.value=d.length>3?d.slice(0,3)+'-'+d.slice(3):d},true);

/* ===== Contatos WhatsApp (coleção wacontacts: um registro por contato, ligado à organização pelo id) ===== */
/* cores em rgb() para o tema não converter em tons de cinza: o status precisa ser amarelo/verde/vermelho */
var IL_WAST=[{id:'pendente',name:'Pendente',c:'rgb(230,184,64)'},{id:'adicionado',name:'Adicionado',c:'rgb(76,196,122)'},{id:'excluido',name:'Excluir',c:'rgb(232,92,92)'}];
var IL_WASTM=Object.fromEntries(IL_WAST.map(x=>[x.id,x]));
function ilWaSt(id){const x=IL_WASTM[id]||IL_WASTM.pendente;return `<span class="il-st" style="--c:${x.c}">${x.name}</span>`}
function ilWaDigits(v){return String(v||'').replace(/\D/g,'')}
function ilWaFmt(v){const d=ilWaDigits(v);return d.length===6?d.slice(0,3)+'-'+d.slice(3):(v||'')}
function ilWaLink(v){return ''}
function ilWaInfo(c){const o=IL.orgs.get(c.org);return{o,fac:o?o.fac||'':'',seg:o?o.code:c.org,qg:o?ilQgByIdName(o)||'':''}}
function ilWaCan(act){return S.canWrite!==false&&ilCanP('wa',act)}
function ilWaOf(orgId){return [...IL.wa.values()].filter(c=>c.org===orgId).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0))}
function ilWaRowBtns(c){return `${ilWaCan('edit')?`<button class="btn sm ghost" data-ilwaed="${esc(c.id)}" title="Editar">✎</button>`:''}${ilWaCan('del')?`<button class="btn sm ghost il-hx" data-ilwadel="${esc(c.id)}" title="Excluir contato">✕</button>`:''}`}
/* situação da vaga para a página de contatos: ativa com número, ativa sem número ou vaga desocupada */
function ilWaSit(o){if(!o||o.status!=='ativa')return 'vaga';return ilWaOf(o.id).length?'com':'sem'}
var IL_WASIT={com:{n:'Ativa com número',c:'rgb(76,196,122)'},sem:{n:'Ativa sem número',c:'rgb(230,184,64)'},vaga:{n:'Vaga desocupada',c:'rgb(140,150,160)'}};
function ilWaSitTag(k){const x=IL_WASIT[k];return `<span class="il-st" style="--c:${x.c}">${x.n}</span>`}
function ilWaStats(){const orgs=[...IL.orgs.values()];const act=orgs.filter(o=>o.status==='ativa');const sem=act.filter(o=>!ilWaOf(o.id).length);
  const cs=[...IL.wa.values()];const vagaC=cs.filter(c=>{const o=IL.orgs.get(c.org);return !o||o.status!=='ativa'});
  return{act:act.length,sem:sem.length,com:act.length-sem.length,vaga:orgs.length-act.length,pend:cs.filter(c=>(c.status||'pendente')==='pendente').length,exc:cs.filter(c=>c.status==='excluido').length,vagaC:vagaC.length,semList:sem}}
function ilWaPage(m){
  const q=ilKey(IL.waQ);const st=IL.waSt,sit=IL.waSit||'';const S2=ilWaStats();
  const orgs=[...IL.orgs.values()].sort((a,b)=>String(a.code).localeCompare(String(b.code),'pt',{numeric:true}));
  const rows=[];
  for(const o of orgs){const k=ilWaSit(o);if(sit&&k!==sit)continue;if(IL.waSeg&&ilSegOf(o.code)!==IL.waSeg)continue;
    const info={o,fac:o.fac||'',seg:o.code,qg:ilQgByIdName(o)||''};const cs=ilWaOf(o.id);
    if(cs.length){for(const c of cs){if(st&&(c.status||'pendente')!==st)continue;rows.push({...info,c,k})}}
    else if(!st&&(sit==='sem'||sit==='vaga'||(!sit&&k==='sem')))rows.push({...info,c:null,k})}
  /* contatos ligados a uma organização que não existe mais */
  if(!sit||sit==='vaga')for(const c of IL.wa.values())if(!IL.orgs.has(c.org)&&(!st||(c.status||'pendente')===st)&&!IL.waSeg)rows.push({o:null,fac:'',seg:c.org,qg:'',c,k:'vaga'});
  const list=rows.filter(r=>!q||ilKey([r.fac,r.seg,r.qg,r.c?.name,r.c?.role,r.c?.phone,r.c?ilWaFmt(r.c.phone):''].join(' ')).includes(q));
  const segs=[...new Set(orgs.map(o=>ilSegOf(o.code)).filter(Boolean))].sort();
  const cnt=id=>[...IL.wa.values()].filter(c=>(c.status||'pendente')===id).length;
  const kpi=(c,t,v,sub,set)=>`<button class="il-kpi il-wakpi ${set&&IL.waSit===set.sit&&IL.waSt===set.st?'on':''}" style="--c:${c}" ${set?`data-ilwaf="${set.sit}|${set.st}"`:''}><div><small>${t}</small><b class="tnum">${v}</b>${sub?`<div class="il-muted" style="font-size:12px">${sub}</div>`:''}</div></button>`;
  return `<div class="il-page">${ilHead(m,ilWaCan('create')?'<button class="btn primary" data-ilwanew="1">+ Novo contato</button>':'')}
  <div class="il-kpis">
   ${kpi('rgb(120,170,200)','Facções ativas',S2.act,'',{sit:'',st:''})}
   ${kpi('rgb(76,196,122)','Ativas com número',S2.com,S2.act?Math.round(S2.com*100/S2.act)+'% das ativas':'',{sit:'com',st:''})}
   ${kpi('rgb(230,184,64)','Ativas sem número',S2.sem,S2.sem?'precisam de contato':'tudo cadastrado',{sit:'sem',st:''})}
   ${kpi('rgb(140,150,160)','Vagas desocupadas',S2.vaga,'não precisam de número',{sit:'vaga',st:''})}
   ${kpi('rgb(232,92,92)','Contatos pendentes',S2.pend,S2.exc?S2.exc+' marcado(s) para excluir':'',{sit:'',st:'pendente'})}
  </div>
  ${S2.sem?`<div class="il-note il-waalert"><b>⚠ ${S2.sem} facç${S2.sem>1?'ões ativas estão':'ão ativa está'} sem número cadastrado:</b> ${S2.semList.slice(0,12).map(o=>`<button class="il-link" data-il="org:${esc(o.id)}">${esc(o.code)}${o.fac?' · '+esc(o.fac):''}</button>`).join(', ')}${S2.semList.length>12?` e mais ${S2.semList.length-12}`:''} <button class="btn sm" data-ilwaf="sem|">Ver só essas</button></div>`:''}
  ${S2.vagaC?`<div class="il-note" style="margin-bottom:12px">ℹ ${S2.vagaC} contato(s) ligado(s) a vaga desocupada. A facção saiu: confira se devem ser marcados como Excluir.</div>`:''}
  <div class="il-flt"><input id="ilWaQ" type="search" placeholder="Buscar facção, segmento, QG, contato, cargo ou número…" value="${esc(IL.waQ)}">
   <select id="ilWaSit"><option value="">Todas as situações</option>${Object.entries(IL_WASIT).map(([k,x])=>`<option value="${k}" ${sit===k?'selected':''}>${x.n} (${k==='com'?S2.com:k==='sem'?S2.sem:S2.vaga})</option>`).join('')}</select>
   <select id="ilWaSt"><option value="">Todos os status</option>${IL_WAST.map(x=>`<option value="${x.id}" ${st===x.id?'selected':''}>${x.name} (${cnt(x.id)})</option>`).join('')}</select>
   <select id="ilWaSeg"><option value="">Todos os segmentos</option>${segs.map(x=>`<option ${IL.waSeg===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
   ${sit||st||IL.waSeg||IL.waQ?'<button class="btn ghost" data-ilwaf="|">Limpar filtros</button>':''}</div>
  ${list.length?`<div class="il-tw"><table class="il-tbl"><thead><tr><th>Facção</th><th>Segmento</th><th>QG</th><th>Situação</th><th>Nome do contato</th><th>Cargo</th><th>WhatsApp in-game</th><th>Status</th><th></th></tr></thead><tbody>
  ${list.map(r=>{const c=r.c;const fac=r.o?`<button class="il-link" data-il="org:${esc(r.o.id)}"><b>${esc(r.fac||'—')}</b></button>`:`<span class="il-muted">${esc(r.seg)} (removida)</span>`;
   if(!c)return `<tr class="il-wa-${r.k}"><td>${r.k==='vaga'?'<span class="il-muted">—</span>':fac}</td><td class="il-code">${esc(r.seg)}</td><td>${esc(r.qg||'—')}</td><td>${ilWaSitTag(r.k)}</td>
     <td colspan="4" class="il-muted">${r.k==='sem'?'Nenhum número cadastrado':'Vaga sem facção: não precisa de número'}</td><td style="text-align:right">${r.k==='sem'&&ilWaCan('create')?`<button class="btn sm" data-ilwanew="${esc(r.o.id)}">+ Contato</button>`:''}</td></tr>`;
   return `<tr><td>${fac}</td><td class="il-code">${esc(r.seg)}</td><td>${esc(r.qg||'—')}</td><td>${ilWaSitTag(r.k)}</td><td>${esc(c.name||'—')}</td><td>${esc(c.role||'—')}</td>
   <td class="tnum" style="white-space:nowrap">${esc(ilWaFmt(c.phone))||'—'}</td>
   <td>${ilWaCan('edit')?`<select class="il-wasel" data-ilwast="${esc(c.id)}" style="--c:${(IL_WASTM[c.status]||IL_WASTM.pendente).c}">${IL_WAST.map(x=>`<option value="${x.id}" ${(c.status||'pendente')===x.id?'selected':''}>${x.name}</option>`).join('')}</select>`:ilWaSt(c.status)}</td>
   <td style="white-space:nowrap;text-align:right">${ilWaRowBtns(c)}</td></tr>`}).join('')}
  </tbody></table></div>`:`<div class="il-note">${IL.wa.size||sit||st?'Nada encontrado com esses filtros.':'Nenhum contato cadastrado ainda.'}</div>`}</div>`}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ilwaf]');if(!b)return;e.preventDefault();e.stopPropagation();const [si,st]=b.dataset.ilwaf.split('|');
  if(b.classList.contains('il-wakpi')&&IL.waSit===si&&IL.waSt===st&&(si||st)){IL.waSit='';IL.waSt=''}else{IL.waSit=si;IL.waSt=st}if(si===''&&st===''&&!b.classList.contains('il-wakpi')){IL.waSeg='';IL.waQ=''}render()},true);
document.addEventListener('change',e=>{if(e.target.id==='ilWaSit'){IL.waSit=e.target.value;render()}},true);
function ilWaCardHtml(o){const list=ilWaOf(o.id);
  return `<div class="il-sec"><h3>Contatos WhatsApp${ilWaCan('create')?` <button class="btn sm" style="float:right" data-ilwanew="${esc(o.id)}">+ Contato</button>`:''}</h3>
  ${list.length?`<div class="il-tw"><table class="il-tbl"><thead><tr><th>Nome</th><th>Cargo</th><th>WhatsApp in-game</th><th>Status</th><th></th></tr></thead><tbody>${list.map(c=>{const lk=ilWaLink(c.phone);return `<tr><td>${esc(c.name||'—')}</td><td>${esc(c.role||'—')}</td><td class="tnum" style="white-space:nowrap">${esc(ilWaFmt(c.phone))||'—'}${lk?` <a class="btn sm ghost" href="${lk}" target="_blank" rel="noopener" title="Abrir no WhatsApp">↗</a>`:''}</td><td>${ilWaSt(c.status)}</td><td style="white-space:nowrap;text-align:right">${ilWaRowBtns(c)}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="il-muted">Nenhum contato cadastrado.</div>'}</div>`}
function ilWaForm(md){const c=md.id?IL.wa.get(md.id)||{}:{org:md.org||'',status:'pendente'};const orgs=[...IL.orgs.values()].sort((a,b)=>a.code.localeCompare(b.code,'pt',{numeric:true}));
  const o=IL.orgs.get(md.org||c.org);
  return `<form class="il-box sm" id="ilWaF"><div class="il-bh"><h2>${md.id?'Editar contato':'Novo contato WhatsApp'}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><div class="il-form">
   <label class="w3">Organização<select name="org" id="ilWaOrg" required><option value="">Escolha…</option>${orgs.map(x=>`<option value="${esc(x.id)}" ${(md.org||c.org)===x.id?'selected':''}>${esc(x.code)}${x.fac?' — '+esc(x.fac):''}</option>`).join('')}</select></label>
   <label>Nome da facção<input value="${esc(o?o.fac||'':'')}" readonly placeholder="automático"></label>
   <label>Segmento<input value="${esc(o?o.code:'')}" readonly placeholder="automático"></label>
   <label>QG<input value="${esc(o?ilQgByIdName(o)||'':'')}" readonly placeholder="automático"></label>
   <label>Nome do contato<input name="name" required value="${esc(c.name||'')}"></label>
   <label>Cargo<input name="role" value="${esc(c.role||'')}" placeholder="Ex.: Zero, Gerente"></label>
   <label>WhatsApp in-game<input name="phone" class="il-tel" required inputmode="numeric" maxlength="7" value="${esc(c.phone?ilWaFmt(c.phone):'')}" placeholder="222-222"></label>
   <label>Status<select name="status">${IL_WAST.map(x=>`<option value="${x.id}" ${(c.status||'pendente')===x.id?'selected':''}>${x.name}</option>`).join('')}</select></label>
  </div><p class="il-muted" style="font-size:12px;margin:8px 0 0">Facção, segmento e QG vêm da organização e se atualizam sozinhos. O telefone in-game da facção continua separado, na ficha.</p></div>
  <div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary" ${IL.busy?'disabled':''}>Salvar</button></div></form>`}
async function ilWaSave(f){const fd=Object.fromEntries(new FormData(f).entries());const md=IL.modal;const old=md.id?IL.wa.get(md.id):null;
  const org=fd.org;if(!org||!IL.orgs.has(org)){toast('Escolha a organização');return}
  const d=ilWaDigits(fd.phone);if(d.length!==6){toast('WhatsApp in-game deve ter 6 dígitos, ex.: 222-222');return}
  const dup=[...IL.wa.values()].find(x=>x.id!==(old&&old.id)&&x.org===org&&ilWaDigits(x.phone)===d);
  if(dup){toast('Esse número já está cadastrado para esta organização ('+(dup.name||'sem nome')+')');return}
  const next={...(old||{}),org,name:(fd.name||'').trim(),role:(fd.role||'').trim(),phone:d,status:fd.status||'pendente',updatedAt:Date.now()};
  if(!old){next.createdAt=Date.now();next.by=actor()}
  const id=old?old.id:ilNewId('wa');IL.busy=true;
  try{await ilPut('wacontacts',id,next);await ilAudit('wacontacts',id,old?'editar':'criar',ilDiff(old,next,['org','name','role','phone','status']),(old?'Contato WhatsApp editado':'Contato WhatsApp cadastrado')+' · '+(IL.orgs.get(org)?.code||org)+' · '+next.name);toast('Contato salvo');
    IL.modal=md.back?{k:'org',id:org}:null}catch(e){toast('Não foi possível salvar: '+(e.message||e))}
  IL.busy=false;ilModalRender();render()}
async function ilWaDelete(id){const c=IL.wa.get(id);if(!c)return;const o=IL.orgs.get(c.org);
  if(!confirm('Excluir o contato '+(c.name||'')+' ('+ilWaFmt(c.phone)+') de '+(o?o.code:c.org)+'?'))return;
  try{const x={...c};delete x.id;await ilDel('wacontacts',id);await ilAudit('wacontacts',id,'excluir',{contato:[x,null]},'Contato WhatsApp excluído · '+(o?o.code:c.org)+' · '+(c.name||''));toast('Contato excluído')}catch(e){toast('Não foi possível excluir: '+(e.message||e))}
  if(IL.modal)ilModalRender();render()}
async function ilWaSetSt(id,st){const c=IL.wa.get(id);if(!c||c.status===st)return;const x={...c};delete x.id;const next={...x,status:st,updatedAt:Date.now()};
  try{await ilPut('wacontacts',id,next);await ilAudit('wacontacts',id,'editar',{status:[c.status||'pendente',st]},'Status do contato WhatsApp · '+(IL.orgs.get(c.org)?.code||c.org)+' · '+(c.name||''));toast('Status atualizado')}catch(e){toast('Não foi possível salvar: '+(e.message||e))}render()}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ilwanew],[data-ilwaed],[data-ilwadel]');if(!b)return;e.preventDefault();e.stopPropagation();
  const back=!!(IL.modal&&IL.modal.k==='org');
  if(b.dataset.ilwanew!==undefined&&b.hasAttribute('data-ilwanew')){if(!ilWaCan('create'))return;const org=b.dataset.ilwanew;ilOpen({k:'waEdit',org:org&&org!=='1'?org:'',back})}
  else if(b.dataset.ilwaed){if(!ilWaCan('edit'))return;const c=IL.wa.get(b.dataset.ilwaed);if(c)ilOpen({k:'waEdit',id:c.id,org:c.org,back})}
  else if(b.dataset.ilwadel){if(!ilWaCan('del'))return;ilWaDelete(b.dataset.ilwadel)}},true);
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='ilWaOrg'&&IL.modal&&IL.modal.k==='waEdit'){const f=$('#ilWaF');const keep=f?Object.fromEntries(new FormData(f).entries()):{};IL.modal.org=t.value;ilModalRender();const g=$('#ilWaF');if(g)['name','role','phone','status'].forEach(k=>{if(keep[k]!==undefined&&g.elements[k])g.elements[k].value=keep[k]})}
  else if(t.id==='ilWaSt'){IL.waSt=t.value;render()}else if(t.id==='ilWaSeg'){IL.waSeg=t.value;render()}
  else if(t.dataset&&t.dataset.ilwast){ilWaSetSt(t.dataset.ilwast,t.value)}},true);
document.addEventListener('submit',e=>{if(e.target.id==='ilWaF'){e.preventDefault();e.stopPropagation();ilWaSave(e.target)}},true);

/* ficha: no lugar do telefone in-game, resumo dos Contatos WhatsApp (lista completa na seção abaixo de Missões) */
function ilWaCell(o){const l=ilWaOf(o.id);return `<div class="il-ed" data-ilwago="1" title="Ver contatos"><small>Contatos WhatsApp</small>${l.length?l.map(c=>`<div style="font-size:13px">${esc(c.name||'—')} · <span class="tnum">${esc(ilWaFmt(c.phone))}</span></div>`).join(''):'<span class="il-muted">—</span>'}</div>`}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ilwago]');if(!b)return;e.preventDefault();e.stopPropagation();const h=[...document.querySelectorAll('#ilModal .il-sec h3')].find(x=>/Contatos WhatsApp/.test(x.textContent));if(h)h.scrollIntoView({behavior:'smooth',block:'start'})},true);
