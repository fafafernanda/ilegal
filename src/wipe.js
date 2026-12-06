/* ================= PLANEJAMENTO DE WIPE ================= */
function wpQS(s){return [...document.querySelectorAll(s)]}
var WP_MODS=[
 {id:'wpvis',name:'Visão Geral',ab:'VGW',c:'#d8c3b0',d:'Resumo do planejamento do wipe'},
 {id:'wpmet',name:'Métricas e Histórico',ab:'MHW',c:'#c9b8a6',d:'Membros online por organização e mês, com origem e observações'},
 {id:'wprank',name:'Ranking de Prioridade',ab:'RNK',c:'#e0cdb8',d:'Classificação automática e final pelas métricas ponderadas'},
 {id:'wpqg',name:'Catálogo de QGs',ab:'QGW',c:'#cfa99a',d:'QGs da nova temporada, reservas e confirmações'},
 {id:'wpprod',name:'Distribuição de Produtos',ab:'PRD',c:'#d6b49c',d:'Vagas por produto, reservas e lista de espera'},
 {id:'wporg',name:'Definição das Organizações',ab:'DEF',c:'#bfb2a8',d:'Ficha de planejamento, preferências e negociação'},
 {id:'wpfila',name:'Fila de Escolha',ab:'FIL',c:'#dcc7a1',d:'Ordem de atendimento pelo ranking final'},
 {id:'wpcfg',name:'Configurações do Wipe',ab:'CFG',c:'#b9b3a5',d:'Períodos, pesos, desempate, temporadas e finalização'}];
WP_MODS.push({id:'wps4',name:'Season 4',ab:'S4',c:'#d1bfae',d:'Facções da Season 4: contrato, segmentos, favela ou QG e entrega'});
WP_MODS.forEach(m=>{IL_MOD[m.id]=m});
/* menu do Planejamento de Wipe: só Fila de Escolha e Season 4 (as demais subáreas continuam no código, ocultas) */
WP_MODS.push({id:'wpsol',name:'Solicitações S4',ab:'SOL',c:'#c8b6bd',d:'Solicitações da Season 4: contrato, segmentos, favela ou QG e entrega'});IL_MOD.wpsol=WP_MODS[WP_MODS.length-1];
var WP_ALL=WP_MODS;WP_MODS=['wpfila','wps4','wpsol'].map(id=>WP_ALL.find(m=>m.id===id));
var WP_PRODS=[['armas','Armas',7],['municao','Munições',6],['lavagem','Lavagem',6],['contrabando','Contrabando',5],['drogas','Drogas',6],['medicoilegal','Médico Ilegal',2],['gueto','Gueto',5],['mercadooculto','Mercado Oculto',4],['desmanche','Desmanche',5]];
var WP_PN=Object.fromEntries(WP_PRODS.map(p=>[p[0],p[1]]));
var WP_OST=[['aguardando','Aguardando contato','#8e96bd'],['contato','Em contato','#7aa7d9'],['retorno','Aguardando retorno','#e0b04f'],['prefs','Preferências registradas','#a99bd6'],['negociacao','Em negociação','#d9a25f'],['aprovacao','Aguardando aprovação','#e0b04f'],['confirmada','Confirmada','#4fbf7f'],['desistiu','Desistiu','#9a8f87'],['naoaprovada','Não aprovada','#e06a6a']];
var WP_QST=[['disponivel','Disponível','#4fbf7f'],['negociacao','Em negociação','#d9a25f'],['reservado','Reservado','#a99bd6'],['confirmado','Confirmado','#7aa7d9'],['indisponivel','Indisponível','#9a8f87']];
var WP_TR={cresc:['Em crescimento','#4fbf7f','▲'],estavel:['Estável','#a3abb5','■'],queda:['Em queda','#e06a6a','▼'],inativa:['Inativa','#9a8f87','○'],insuf:['Histórico insuficiente','#e0b04f','?']};
var WP_TIE={last:'Pontuação do último mês',prev:'Pontuação do penúltimo mês',cons:'Consistência histórica',hist:'Média histórica'};
var WP_MST={ok:'Valor',zero:'Ativa com zero',nao:'Ainda não existia',off:'Desativada'};
var WP_MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
IL.wipes=new Map();IL.wpmet=new Map();IL.wpqgs=new Map();IL.wporgs=new Map();
IL.wp={q:'',st:'',prod:'',tr:'',sc:'',qv:'cards',qq:'',qst:'',bulk:null,imp:null,oq:'',ost:''};

/* ---- permissões ---- */
function wpCan(a,x){return !!(S.canWrite!==false&&ilCanP(a,x))}
function wpSeeAny(){return ilCanP('w_plan','view')}
/* ---- wipe atual ---- */
function wpList(){return [...IL.wipes.values()].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))}
function wpCurId(){let id=IL.wpCur;try{id=id||localStorage.getItem('il-wipe')}catch(_){}if(id&&IL.wipes.has(id))return id;const l=wpList();const a=l.find(w=>w.status!=='arquivado')||l[0];return a?a.id:null}
function wpCur(){const id=wpCurId();return id?IL.wipes.get(id):null}
function wpSetCur(id){IL.wpCur=id;try{localStorage.setItem('il-wipe',id)}catch(_){}}
function wpPLabel(k){const [y,m]=String(k).split('-');return (WP_MONTHS[+m-1]||k)+'/'+String(y).slice(2)}
function wpPeriods(w){return [...((w&&w.periods)||[])].sort((a,b)=>a.k.localeCompare(b.k))}
function wpWSum(w){return Math.round(wpPeriods(w).reduce((s,p)=>s+(+p.w||0),0)*100)/100}
function wpLocked(w){return !w||['finalizado','publicado','arquivado'].includes(w.status)}
function wpDefaultWipe(){const now=new Date();const ks=[];for(let i=6;i>=1;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);ks.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
  const W=[5,5,10,15,30,35];return{name:'Wipe '+(now.getMonth()+1>=11?now.getFullYear()+1:now.getFullYear()),createdAt:Date.now(),due:'',status:'planejamento',metric:'media',sameRule:'fac',minMonths:3,tie:['last','prev','cons'],
  periods:ks.map((k,i)=>({k,w:W[i]})),slots:Object.fromEntries(WP_PRODS.map(p=>[p[0],p[2]])),queue:{cur:null,log:[]},createdBy:actor()}}

/* ---- universo de organizações ---- */
function wpOrgIds(w){if(!w)return[];const s=new Set([...IL.orgs.values()].filter(o=>o.status==='ativa').map(o=>o.id));
  for(const d of IL.wpmet.values())if(d.wipe===w.id)s.add(d.org);for(const d of IL.wporgs.values())if(d.wipe===w.id)s.add(d.org);return [...s]}
function wpFicha(w,org){return IL.wporgs.get(w.id+'__'+org)||null}
function wpMet(w,org){return IL.wpmet.get(w.id+'__'+org)||null}
function wpPart(w,org){const f=wpFicha(w,org);return !(f&&(f.part===false||['desistiu','naoaprovada'].includes(f.status)))}
function wpOrgInfo(org){const o=IL.orgs.get(org)||{};return{id:org,code:o.code||org,fac:o.fac||'',name:o.fac?o.fac:(o.code||org),leader:o.zero?.name||'',leaderId:o.zero?.id||'',seg:o.seg||ilSegOf(org),qg:(typeof ilQgNameOf==='function'?ilQgNameOf(o):'')||'',img:o.img||o.logo||null}}
function wpOrgLbl(org){const i=wpOrgInfo(org);return i.code+(i.fac?' — '+i.fac:'')}

/* ---- mesma facção / liderança ---- */
var WP_RULE={fac:'Contar só meses da mesma facção (líder diferente só sinaliza)',fac_lider:'Contar só meses com a mesma facção e o mesmo líder',off:'Não considerar (conta todos os meses)'};
function wpOccAt(org,k){const [y,m]=k.split('-').map(Number);const a=`${k}-01`,b=`${k}-${String(new Date(y,m,0).getDate()).padStart(2,'0')}`;
  const l=[...IL.occ.values()].filter(o=>o.org===org&&(!o.start||o.start<=b)&&(!o.closed||!o.end||o.end>=a));if(!l.length)return null;
  const ov=o=>{const s=o.start&&o.start>a?o.start:a,e=o.closed&&o.end&&o.end<b?o.end:b;return (new Date(e)-new Date(s))};return l.sort((x,y)=>ov(y)-ov(x))[0]}
function wpWho(w,org,k){const m=wpMet(w,org);const mw=m&&m.who&&m.who[k];const h=wpOccAt(org,k);
  const fac=mw&&mw.fac||h&&h.fac||'',leader=mw&&mw.leader||h&&h.zeroName||'',leaderId=mw&&mw.leaderId||h&&h.zeroId||'';
  return{fac,leader,leaderId,src:mw&&(mw.fac||mw.leader)?'manual':h?'histórico':'',known:!!(fac||leader)}}
function wpSame(w,org,k){const i=wpOrgInfo(org);const x=wpWho(w,org,k);const rule=w.sameRule||'fac';
  if(!x.known)return{ok:true,unk:true,x,fac:true,lead:true};
  const fac=!x.fac||!i.fac||ilKey(x.fac)===ilKey(i.fac);const lead=(x.leaderId&&i.leaderId)?String(x.leaderId)===String(i.leaderId):(!x.leader||!i.leader||ilKey(x.leader)===ilKey(i.leader));
  const ok=rule==='off'?true:rule==='fac_lider'?fac&&lead:fac;return{ok,fac,lead,x}}
/* ---- pontuação ---- */
function wpCellVal(r){if(!r)return null;if(r.st==='zero')return 0;if(r.st==='ok'&&r.n!=null&&r.n!=='')return +r.n;return null}
function wpScore(w,org){
  const P=wpPeriods(w);const m=wpMet(w,org);const v=(m&&m.v)||{};let ws=0,acc=0;const vals=[];
  let excl=0,ldiff=0;P.forEach(p=>{let x=wpCellVal(v[p.k]);if(x!=null){const sm=wpSame(w,org,p.k);if(!sm.ok){x=null;excl++}else if(sm.lead===false)ldiff++}vals.push(x);if(x!=null){ws+=+p.w||0;acc+=(+p.w||0)*x}});
  const used=vals.filter(x=>x!=null);const n=used.length;const tot=wpWSum(w)||100;
  const score=ws>0?Math.round(acc/ws*100)/100:null;const hist=n?used.reduce((a,b)=>a+b,0)/n:null;
  const last=vals[vals.length-1],prev=vals[vals.length-2];const l2=[last,prev].filter(x=>x!=null);const last2=l2.length?l2.reduce((a,b)=>a+b,0)/l2.length:null;
  const older=vals.slice(0,-2).filter(x=>x!=null);const oldAvg=older.length?older.reduce((a,b)=>a+b,0)/older.length:null;
  const growth=last2!=null&&oldAvg?Math.round((last2-oldAvg)/oldAvg*1000)/10:null;
  let cons=null;if(n>=2&&hist>0){const sd=Math.sqrt(used.reduce((s,x)=>s+(x-hist)**2,0)/n);cons=Math.max(0,Math.round(100-sd/hist*100))}else if(n>=2)cons=0;
  const best=n?Math.max(...used):null,worst=n?Math.min(...used):null;
  const lastSt=[v[P[P.length-1]?.k]?.st,v[P[P.length-2]?.k]?.st];
  let tr;if(n<(+w.minMonths||3)||last==null&&prev==null)tr='insuf';else if((last===0||lastSt[0]==='off')&&(prev===0||prev==null||lastSt[1]==='off'))tr='inativa';else if(growth!=null&&growth>10)tr='cresc';else if(growth!=null&&growth<-10)tr='queda';else tr='estavel';
  const incomplete=n<P.length;
  return{org,score,hist:hist!=null?Math.round(hist*10)/10:null,last2:last2!=null?Math.round(last2*10)/10:null,best,worst,growth,cons,n,tr,vals,last,prev,cover:Math.round(ws/tot*100),excl,ldiff,flag:tr==='insuf'||incomplete||excl>0}}
function wpTieV(s,k){return k==='last'?s.last:k==='prev'?s.prev:k==='cons'?s.cons:k==='hist'?s.hist:null}
function wpRanking(w){if(!w)return[];const ids=wpOrgIds(w);const tie=(w.tie&&w.tie.length?w.tie:['last','prev','cons']);
  const arr=ids.map(id=>wpScore(w,id)).sort((a,b)=>{const x=a.score??-1,y=b.score??-1;if(y!==x)return y-x;for(const k of tie){const p=wpTieV(a,k)??-1,q=wpTieV(b,k)??-1;if(q!==p)return q-p}return wpOrgLbl(a.org).localeCompare(wpOrgLbl(b.org),'pt',{numeric:true})});
  arr.forEach((s,i)=>s.auto=i+1);
  /* classificação administrativa: posições manuais primeiro, demais preenchem */
  const man=arr.filter(s=>{const f=wpFicha(w,s.org);return f&&f.manual&&f.manual.pos}).sort((a,b)=>(wpFicha(w,a.org).manual.at||0)-(wpFicha(w,b.org).manual.at||0));
  const rest=arr.filter(s=>!man.includes(s));const fin=new Array(arr.length).fill(null);
  man.forEach(s=>{let p=Math.min(arr.length,Math.max(1,+wpFicha(w,s.org).manual.pos))-1;while(fin[p])p++;if(p>=fin.length){p=fin.indexOf(null)}fin[p]=s;s.manualPos=true});
  let j=0;for(let i=0;i<fin.length;i++)if(!fin[i])fin[i]=rest[j++];fin.forEach((s,i)=>s.pos=i+1);return fin}
function wpRankMap(w){return new Map(wpRanking(w).map(s=>[s.org,s]))}

/* ---- helpers de UI ---- */
function wpChip(list,k){const s=list.find(x=>x[0]===k)||[k,k||'—','#8e96bd'];return `<span class="il-st" style="--c:${s[2]}">${esc(s[1])}</span>`}
function wpTr(k){const t=WP_TR[k]||WP_TR.estavel;return `<span class="wp-tr" style="--c:${t[1]}" title="${t[0]}">${t[2]} ${t[0]}</span>`}
function wpN(x,d){return x==null?'<span class="il-muted">—</span>':(Math.round(x*10)/10).toLocaleString('pt-BR')+(d||'')}
function wpHead(m,extra){const w=wpCur();const l=wpList();
  return `<div class="il-ph"><span class="aic" style="background:${m.c}">${m.ab}</span><div><h2 class="t">${esc(m.name)}</h2><p>${esc(m.d)}</p></div><span class="sp"></span>${extra||''}
  ${l.length?`<label class="wp-sel">Temporada<select data-wpsel="1">${l.map(x=>`<option value="${x.id}" ${w&&w.id===x.id?'selected':''}>${esc(x.name)}${x.status!=='planejamento'?' · '+x.status:''}</option>`).join('')}</select></label>`:''}</div>
  ${w&&wpLocked(w)?`<div class="il-note" style="margin-bottom:12px">Esta temporada está <b>${esc(w.status)}</b>: somente consulta.</div>`:''}`}
function wpTabs(cur){return `<div class="wp-nav">${WP_MODS.map(m=>`<button data-ilmod="${m.id}" aria-pressed="${m.id===cur}">${esc(m.name)}</button>`).join('')}</div>`}
function wpEmpty(m){return `<div class="il-page">${wpHead(m)}${wpTabs(m.id)}<div class="il-note"><b style="color:var(--fg)">Nenhuma temporada de wipe criada.</b><br>Crie a primeira para começar o planejamento. Os dados atuais das organizações não são alterados.<br><br>${wpCan('w_pesos','manage')?'<button class="btn primary" data-wpnew="1">+ Criar temporada de wipe</button>':'<span class="il-muted">Peça a um CLEVEL ou ao Responsável Geral para criar a temporada.</span>'}</div></div>`}
function wpBar(v,max,c){const p=max?Math.max(0,Math.min(100,v/max*100)):0;return `<span class="wp-bar"><i style="width:${p}%;background:${c||'var(--accent)'}"></i></span>`}
function wpSpark(vals,wd,ht){wd=wd||120;ht=ht||28;const pts=vals.map((v,i)=>[i,v]).filter(p=>p[1]!=null);if(pts.length<2)return '<span class="il-muted">—</span>';const mx=Math.max(...pts.map(p=>p[1]),1);const n=vals.length-1||1;
  return `<svg width="${wd}" height="${ht}" class="wp-spark"><polyline fill="none" stroke="var(--accent)" stroke-width="1.6" points="${pts.map(p=>(p[0]/n*(wd-4)+2).toFixed(1)+','+(ht-3-p[1]/mx*(ht-6)).toFixed(1)).join(' ')}"/></svg>`}

/* ================= páginas ================= */
function wpRender(mod){const m=IL_MOD[mod];const v=$('#view');if(mod==='wps4'||mod==='wpsol'){IL.wp.s4list=mod==='wpsol'?'sol':'s4';if(!wpSeeAny()){v.innerHTML=`<div class="il-note">Você não tem acesso ao Planejamento de Wipe.</div>`;return}v.innerHTML=`<div class="il-page wp">${wpS4Head(m)}${wpTabs(mod)}${wpS4Page()}</div>`;if(mod==='wps4')wpS4Seed();const F=IL.wp.s4focus;if(F&&Date.now()<F.until){const i=document.querySelector(`[data-s4="${F.id}|fac"]`);if(i&&document.activeElement?.dataset?.s4!==i.dataset.s4){i.scrollIntoView({block:'center'});i.focus()}}return}
  if(!wpSeeAny()){v.innerHTML=`<div class="il-note">Você não tem acesso ao Planejamento de Wipe.</div>`;return}
  const w=wpCur();if(!w){v.innerHTML=wpEmpty(m);return}
  const f={wpvis:wpVis,wpmet:wpMetPage,wprank:wpRankPage,wpqg:wpQgPage,wpprod:wpProdPage,wporg:wpOrgPage,wpfila:wpFilaPage,wpcfg:wpCfgPage}[mod];
  if(mod==='wpmet'&&!ilCanP('w_met','view')||mod==='wprank'&&!ilCanP('w_rank','view')){v.innerHTML=`<div class="il-page">${wpHead(m)}${wpTabs(mod)}<div class="il-note">Seu cargo não tem permissão para esta subárea.</div></div>`;return}
  v.innerHTML=`<div class="il-page wp">${wpHead(m)}${wpTabs(mod)}${f(w,m)}</div>`}

/* Visão geral */
function wpStats(w){const ids=wpOrgIds(w);const part=ids.filter(id=>wpPart(w,id));const fichas=part.map(id=>wpFicha(w,id));
  const aval=part.filter(id=>{const m=wpMet(w,id);return m&&Object.keys(m.v||{}).length});
  const conf=fichas.filter(f=>f&&f.status==='confirmada').length;const qgs=[...IL.wpqgs.values()].filter(q=>q.wipe===w.id);
  const slots=WP_PRODS.reduce((s,p)=>s+(+(w.slots||{})[p[0]]||0),0);const used=wpProdUse(w);const usedN=Object.values(used).reduce((s,u)=>s+u.res.length+u.conf.length,0);
  const done=fichas.filter(f=>f&&f.def&&f.def.qg&&f.prod&&f.prod.st==='confirmado').length;
  const pct=part.length?Math.round(done/part.length*100):0;
  return{ids,part,aval:aval.length,conf,wait:part.length-conf,qgs,qDisp:qgs.filter(q=>q.state==='disponivel'||!q.state).length,qRes:qgs.filter(q=>q.state==='reservado').length,qConf:qgs.filter(q=>q.state==='confirmado').length,slots,prodDisp:slots-usedN,done,pct,used}}
function wpVis(w){const s=wpStats(w);const P=wpPeriods(w);
  const k=(l,v,sub)=>`<div class="wp-k"><small>${l}</small><b class="tnum">${v}</b>${sub?`<span>${sub}</span>`:''}</div>`;
  const evo=P.map(p=>{const xs=s.part.map(id=>wpCellVal((wpMet(w,id)?.v||{})[p.k])).filter(x=>x!=null);return{p,avg:xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null,n:xs.length}});
  const mx=Math.max(1,...evo.map(e=>e.avg||0));
  const stc=WP_OST.map(o=>[o,s.part.filter(id=>(wpFicha(w,id)?.status||'aguardando')===o[0]).length]);
  return `<div class="wp-kpis">${k('Organizações no wipe',s.part.length,s.ids.length-s.part.length?`${s.ids.length-s.part.length} fora`:'')}${k('Avaliadas',s.aval,'com métricas')}${k('Permanência confirmada',s.conf)}${k('Aguardando confirmação',s.wait)}${k('QGs disponíveis',s.qDisp,`de ${s.qgs.length}`)}${k('QGs reservados',s.qRes)}${k('QGs confirmados',s.qConf)}${k('Vagas de produto livres',s.prodDisp,`de ${s.slots}`)}${k('Distribuição concluída',s.done,'QG + produto confirmados')}
   <div class="wp-k wp-kp"><small>Conclusão do planejamento</small><b class="tnum">${s.pct}%</b>${wpBar(s.pct,100)}</div></div>
  <div class="wp-g3">
   <div class="il-card"><h3 class="il-h3">Distribuição por produto</h3>${WP_PRODS.map(p=>{const u=s.used[p[0]];const t=+(w.slots||{})[p[0]]||0;return `<div class="wp-pr"><span>${p[1]}</span><span class="wp-stack" title="Confirmadas ${u.conf.length} · Reservadas ${u.res.length} · Vagas ${t}">${t?`<i style="width:${u.conf.length/t*100}%;background:#7aa7d9"></i><i style="width:${u.res.length/t*100}%;background:#a99bd6"></i>`:''}</span><b class="tnum">${u.conf.length+u.res.length}/${t}</b></div>`}).join('')}
    <p class="il-muted wp-leg"><i style="background:#7aa7d9"></i>Confirmadas <i style="background:#a99bd6"></i>Reservadas</p></div>
   <div class="il-card"><h3 class="il-h3">Evolução das organizações</h3><div class="wp-cols">${evo.map(e=>`<div title="${e.n} org. com dado"><span class="tnum">${e.avg==null?'—':Math.round(e.avg*10)/10}</span><i style="height:${(e.avg||0)/mx*100}%"></i><small>${esc(wpPLabel(e.p.k).split('/')[0].slice(0,3))}</small></div>`).join('')}</div><p class="il-muted" style="font-size:12px">Média de membros online por organização com dado no mês.</p></div>
   <div class="il-card"><h3 class="il-h3">Progresso das negociações</h3>${stc.filter(x=>x[1]).map(([o,n])=>`<div class="wp-pr"><span>${o[1]}</span>${wpBar(n,s.part.length,o[2])}<b class="tnum">${n}</b></div>`).join('')||'<p class="il-muted">Sem organizações.</p>'}</div>
  </div>
  ${wpSumW(w)}`}
function wpSumW(w){const sum=wpWSum(w);return sum!==100?`<div class="il-note" style="margin-top:12px;border-color:#e06a6a">⚠ A soma dos pesos está em <b>${sum}%</b>. Ajuste em Configurações do Wipe para que o ranking seja válido.</div>`:''}

/* Métricas */
function wpMetRows(w){const q=ilKey(IL.wp.q);return wpOrgIds(w).filter(id=>!q||ilKey(wpOrgLbl(id)+' '+wpOrgInfo(id).seg).includes(q)).sort((a,b)=>wpOrgLbl(a).localeCompare(wpOrgLbl(b),'pt',{numeric:true}))}
function wpWhoTag(w,org,k,r){if(!r||wpCellVal(r)==null)return '';const sm=wpSame(w,org,k);if(!sm.fac)return `<small class="wp-ofac" title="Outra facção neste mês${sm.ok?'':' (não conta na pontuação)'}">${esc(sm.x.fac)}</small>`;if(sm.lead===false)return `<small class="wp-olead" title="Outro líder neste mês${sm.ok?'':' (não conta na pontuação)'}">líder ${esc(sm.x.leader)}</small>`;return ''}
function wpCellHtml(r){if(!r)return '<span class="wp-na">sem dado</span>';if(r.st==='nao')return '<span class="wp-na">não existia</span>';if(r.st==='off')return '<span class="wp-na">desativada</span>';if(r.st==='zero')return '<b class="tnum">0</b>';return `<b class="tnum">${(+r.n).toLocaleString('pt-BR')}</b>`}
function wpMetPage(w){const P=wpPeriods(w);const rows=wpMetRows(w);const ed=!wpLocked(w)&&(wpCan('w_met','edit')||wpCan('w_met','create'));const B=IL.wp.bulk;
  const bulkV=r=>!r?'':r.st==='nao'?'N':r.st==='off'?'D':r.st==='zero'?'0':String(r.n);
  return `<div class="il-flt"><input type="search" data-wpq="q" placeholder="Pesquisar organização…" value="${esc(IL.wp.q)}" style="max-width:280px"><span style="flex:1"></span>
   ${ed&&!B?`<button class="btn ghost" data-wpbulk="1">✎ Edição em massa</button>`:''}${B?`<button class="btn ghost" data-wpbulk="0">Cancelar</button><button class="btn primary" data-wpbulksave="1">Salvar edição em massa</button>`:''}
   ${wpCan('w_met','import')&&!wpLocked(w)?`<button class="btn" data-wpimpmetas="1" title="Calcula a média (ou pico) mensal a partir de Metas e Monitoramento">⇣ Do Metas e Monitoramento</button><button class="btn" data-wpimp="1">⬆ Importar Excel/CSV</button>`:''}</div>
  ${B?'<div class="il-note" style="margin-bottom:10px">Edição em massa: número = membros online · <b>0</b> = ativa com zero · <b>N</b> = ainda não existia · <b>D</b> = desativada · vazio = sem dado.</div>':''}
  <div class="il-tw"><table class="il-tbl wp-met"><thead><tr><th>Organização</th><th>Produto</th>${P.map(p=>`<th class="c">${esc(wpPLabel(p.k))}<small class="wp-w">${p.w}%</small></th>`).join('')}<th>Evolução</th></tr></thead><tbody>
  ${rows.map(id=>{const m=wpMet(w,id);const v=(m&&m.v)||{};return `<tr><td><button class="il-orgbtn" data-wpficha="${esc(id)}">${esc(wpOrgLbl(id))}</button></td><td>${esc(wpOrgInfo(id).seg)}</td>
    ${P.map(p=>{const r=v[p.k];const ob=m&&m.obs&&m.obs[p.k];const ld=m&&m.lead&&m.lead[p.k];
      return B?`<td class="c"><input class="wp-in" data-wpb="${esc(id)}|${p.k}" value="${esc(bulkV(r))}"></td>`:`<td class="c ${ed?'wp-ed':''}" ${ed?`data-wpcell="${esc(id)}|${p.k}"`:''} title="${esc([r?WP_MST[r.st]:'Sem dado',m&&m.src&&m.src[p.k]?'Origem: '+m.src[p.k]:'',ob||'',ld?'Mudança de liderança':''].filter(Boolean).join(' · '))}"><span class="${wpCellVal(r)!=null&&!wpSame(w,id,p.k).ok?'wp-excl':''}">${wpCellHtml(r)}</span>${wpWhoTag(w,id,p.k,r)}${ld?'<sup title="Mudança de liderança">L</sup>':''}${ob?'<sup>•</sup>':''}</td>`}).join('')}
    <td>${wpSpark(P.map(p=>wpCellVal(v[p.k])))}</td></tr>`}).join('')||`<tr><td colspan="${P.length+3}" class="il-muted">Nenhuma organização.</td></tr>`}</tbody></table></div>
  <p class="il-muted" style="font-size:12.5px">Métrica: <b>${w.metric==='pico'?'pico de membros online':'média de membros online'}</b>. Dados ausentes não contam como zero. Meses riscados = outra facção (${esc(WP_RULE[w.sameRule||'fac'])}). <sup>L</sup> mudança de liderança · <sup>•</sup> observação. Clique numa célula para editar.</p>`}

/* Ranking */
function wpRankFilt(w){const f=IL.wp;const q=ilKey(f.rq||'');return wpRanking(w).filter(s=>{const i=wpOrgInfo(s.org);const fi=wpFicha(w,s.org);
  if(q&&!ilKey(wpOrgLbl(s.org)).includes(q))return false;if(f.prod&&ilKey(i.seg)!==f.prod)return false;if(f.st&&(fi?.status||'aguardando')!==f.st)return false;if(f.tr&&s.tr!==f.tr)return false;
  if(f.sc){const [a,b]=f.sc.split('-').map(Number);if(s.score==null||s.score<a||s.score>=b)return false}return true})}
function wpRankPage(w){const P=wpPeriods(w);const list=wpRankFilt(w);const f=IL.wp;
  const vis=f.per?P.filter(p=>p.k===f.per):P;
  return `${wpSumW(w)}<div class="il-flt"><input type="search" data-wpq="rq" placeholder="Organização…" value="${esc(f.rq||'')}" style="max-width:200px">
  <select data-wpf="prod"><option value="">Todos os produtos</option>${WP_PRODS.map(p=>`<option value="${p[0]}" ${f.prod===p[0]?'selected':''}>${p[1]}</option>`).join('')}</select>
  <select data-wpf="st"><option value="">Todos os status</option>${WP_OST.map(o=>`<option value="${o[0]}" ${f.st===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
  <select data-wpf="per"><option value="">Todos os períodos</option>${P.map(p=>`<option value="${p.k}" ${f.per===p.k?'selected':''}>${wpPLabel(p.k)}</option>`).join('')}</select>
  <select data-wpf="tr"><option value="">Todas as tendências</option>${Object.entries(WP_TR).map(([k,t])=>`<option value="${k}" ${f.tr===k?'selected':''}>${t[0]}</option>`).join('')}</select>
  <select data-wpf="sc"><option value="">Qualquer pontuação</option>${['0-5','5-10','10-15','15-20','20-30','30-999'].map(r=>`<option value="${r}" ${f.sc===r?'selected':''}>${r.replace('-999','+').replace('-',' a ')}</option>`).join('')}</select></div>
  <div class="il-tw"><table class="il-tbl wp-rank"><thead><tr><th>#</th><th>Auto</th><th>Organização</th><th>Líder</th><th>Produto / QG atual</th>${vis.map(p=>`<th class="c">${wpPLabel(p.k)}</th>`).join('')}<th class="c">Média hist.</th><th class="c">Últ. 2 meses</th><th class="c">Pontuação</th><th>Tendência</th><th>Status</th></tr></thead><tbody>
  ${list.map(s=>{const i=wpOrgInfo(s.org);const fi=wpFicha(w,s.org);const im=i.img?ilImgSrc(i.img):null;
   return `<tr data-wpficha="${esc(s.org)}" style="cursor:pointer"><td><b class="tnum">${s.pos}</b>${s.manualPos?' <span class="wp-man" title="Posição definida manualmente">✎</span>':''}</td><td class="tnum il-muted">${s.auto}</td>
   <td><span class="wp-org">${im?`<img src="${esc(im)}" alt="">`:`<span class="wp-lg">${esc(i.code.slice(0,2))}</span>`}<span><b>${esc(i.code)}</b>${i.fac?`<small>${esc(i.fac)}</small>`:''}</span></span>${s.flag?' <span class="wp-flag" title="Histórico insuficiente ou incompleto: avaliar manualmente">⚑</span>':''}</td>
   <td>${esc(i.leader||'—')}<small class="il-muted"> ${esc(i.leaderId||'')}</small></td><td>${esc(i.seg)}<small class="il-muted"> · ${esc(i.qg||'—')}</small></td>
   ${vis.map(p=>{const r=(wpMet(w,s.org)?.v||{})[p.k];return `<td class="c"><span class="${wpCellVal(r)!=null&&!wpSame(w,s.org,p.k).ok?'wp-excl':''}">${wpCellHtml(r)}</span>${wpWhoTag(w,s.org,p.k,r)}</td>`}).join('')}<td class="c tnum">${wpN(s.hist)}</td><td class="c tnum">${wpN(s.last2)}</td><td class="c"><b class="tnum">${wpN(s.score)}</b></td><td>${wpTr(s.tr)}</td><td>${wpChip(WP_OST,fi?.status||'aguardando')}${wpPart(w,s.org)?'':' <span class="il-muted">fora</span>'}</td></tr>`}).join('')||'<tr><td colspan="20" class="il-muted">Nada encontrado.</td></tr>'}</tbody></table></div>
  <p class="il-muted" style="font-size:12.5px">Pontuação = média ponderada dos meses com dado (pesos redistribuídos entre os meses existentes). ⚑ = histórico insuficiente/incompleto ou com meses de outra facção, sinalizado para avaliação. Riscado = mês de outra facção, fora da pontuação. Desempate: ${(w.tie||[]).map(t=>WP_TIE[t]).join(' → ')}.</p>`}

/* Detalhe da organização (ranking) */
function wpDetail(w,org){const s=wpRankMap(w).get(org)||wpScore(w,org);const P=wpPeriods(w);const m=wpMet(w,org);const v=(m&&m.v)||{};const i=wpOrgInfo(org);const fi=wpFicha(w,org);
  const ef0=p=>{const x=wpCellVal(v[p.k]);return x!=null&&wpSame(w,org,p.k).ok?x:null};const tot=P.reduce((a,p)=>a+(ef0(p)!=null?+p.w:0),0)||1;
  return `<div class="il-sec"><h3 class="il-h3">Pontuação</h3><div class="wp-kpis wp-sm">${[['Posição final',s.pos||'—'],['Posição automática',s.auto||'—'],['Pontuação',wpN(s.score)],['Média histórica',wpN(s.hist)],['Últimos 2 meses',wpN(s.last2)],['Melhor mês',wpN(s.best)],['Pior mês',wpN(s.worst)],['Crescimento',s.growth==null?'—':(s.growth>0?'+':'')+s.growth+'%'],['Meses avaliados',s.n+'/'+P.length+(s.excl?` (${s.excl} de outra fac)`:'')],['Consistência',s.cons==null?'—':s.cons+'%']].map(([a,b])=>`<div class="wp-k"><small>${a}</small><b class="tnum">${b}</b></div>`).join('')}</div>
   <p>${wpTr(s.tr)} ${s.flag?'<span class="wp-flag">⚑ avaliar manualmente</span>':''}</p>
   <div class="wp-cols wp-big">${P.map(p=>{const x=wpCellVal(v[p.k]);const mx=Math.max(1,...P.map(q=>wpCellVal(v[q.k])||0));return `<div><span class="tnum">${x==null?'—':x}</span><i style="height:${(x||0)/mx*100}%"></i><small>${wpPLabel(p.k)}</small></div>`}).join('')}</div>
   <h3 class="il-h3">Composição da pontuação</h3><table class="il-tbl"><thead><tr><th>Mês</th><th class="c">Valor</th><th class="c">Peso</th><th class="c">Peso efetivo</th><th class="c">Contribuição</th><th>Facção / líder no mês</th><th>Obs.</th></tr></thead><tbody>
   ${P.map(p=>{const x=ef0(p);const ef=x!=null?+p.w/tot*100:0;const sm=wpSame(w,org,p.k);return `<tr><td>${wpPLabel(p.k)}</td><td class="c"><span class="${wpCellVal(v[p.k])!=null&&!sm.ok?'wp-excl':''}">${wpCellHtml(v[p.k])}</span></td><td class="c tnum">${p.w}%</td><td class="c tnum">${x!=null?ef.toFixed(1)+'%':'—'}</td><td class="c tnum">${x!=null?(x*ef/100).toFixed(2):'—'}</td><td>${sm.unk?'<span class="il-muted">sem histórico</span>':`${esc(sm.x.fac||'—')} · ${esc(sm.x.leader||'—')} ${!sm.fac?'<span class="wp-ofac">outra facção</span>':sm.lead===false?'<span class="wp-olead">outro líder</span>':'<span class="il-muted">✓ mesma</span>'} <small class="il-muted">(${sm.x.src})</small>`}</td><td class="il-muted">${esc([m?.lead?.[p.k]?'Mudança de liderança':'',m?.obs?.[p.k]||'',m?.src?.[p.k]?'Origem: '+m.src[p.k]:''].filter(Boolean).join(' · '))}</td></tr>`}).join('')}</tbody></table>
   ${fi&&fi.manual?`<div class="il-note" style="margin-top:10px">Prioridade manual: posição <b>${fi.manual.pos}</b> (calculada: ${fi.manual.orig}). Motivo: ${esc(fi.manual.reason)} · ${esc(fi.manual.by?.nick||'')} · ${new Date(fi.manual.at).toLocaleString('pt-BR')}</div>`:''}
   ${wpCan('w_rank','prio')&&!wpLocked(w)?`<div class="il-form" style="margin-top:12px"><label>Nova posição (manual)<input type="number" min="1" id="wpManPos" value="${fi?.manual?.pos||''}"></label><label class="w2">Justificativa (obrigatória)<input id="wpManWhy" value=""></label></div><div class="il-acts" style="margin-top:8px"><button class="btn primary" data-wpman="${esc(org)}">Aplicar prioridade manual</button>${fi&&fi.manual?`<button class="btn ghost" data-wpmanrm="${esc(org)}">Voltar para a posição automática</button>`:''}</div>`:''}</div>`}

/* Produtos */
function wpProdUse(w){const u=Object.fromEntries(WP_PRODS.map(p=>[p[0],{res:[],conf:[],int:[]}]));
  for(const f of IL.wporgs.values()){if(f.wipe!==w.id)continue;if(f.prod&&u[f.prod.k]&&wpPart(w,f.org))(f.prod.st==='confirmado'?u[f.prod.k].conf:u[f.prod.k].res).push(f.org);
    const p=f.pref||{};[p.p1,p.p2,p.p3].forEach((k,i)=>{if(k&&u[k]&&!u[k].int.find(x=>x.org===f.org))u[k].int.push({org:f.org,opt:i+1})})}return u}
function wpProdPage(w){const u=wpProdUse(w);const rk=wpRankMap(w);const ed=wpCan('w_prod','manage')&&!wpLocked(w);const pos=o=>rk.get(o)?.pos||999;
  const tot=WP_PRODS.reduce((s,p)=>s+(+(w.slots||{})[p[0]]||0),0);
  return `<div class="il-mini"><span>Total de vagas<b class="tnum">${tot}</b></span><span>Reservadas<b class="tnum">${Object.values(u).reduce((s,x)=>s+x.res.length,0)}</b></span><span>Confirmadas<b class="tnum">${Object.values(u).reduce((s,x)=>s+x.conf.length,0)}</b></span>${ed?'<span style="flex:1"></span><button class="btn primary" data-wpslots="1">Salvar vagas</button>':''}</div>
  <div class="wp-pgrid">${WP_PRODS.map(p=>{const x=u[p[0]];const t=+(w.slots||{})[p[0]]||0;const sel=[...x.conf,...x.res];const wait=x.int.filter(i=>!sel.includes(i.org)&&wpPart(w,i.org)).sort((a,b)=>pos(a.org)-pos(b.org));const free=t-sel.length;
   return `<div class="il-card wp-pc"><div class="wp-pch"><b>${p[1]}</b><span class="sp"></span>${ed?`<input type="number" min="0" class="wp-in" data-wpslot="${p[0]}" value="${t}" title="Total de vagas">`:`<b class="tnum">${t}</b>`}</div>
    <div class="wp-pnums"><span>Livres<b class="tnum" style="color:${free<0?'#e06a6a':''}">${free}</b></span><span>Reservadas<b class="tnum">${x.res.length}</b></span><span>Confirmadas<b class="tnum">${x.conf.length}</b></span><span>Interessadas<b class="tnum">${x.int.length}</b></span></div>
    <div class="wp-stack wp-stk2">${t?`<i style="width:${x.conf.length/t*100}%;background:#7aa7d9"></i><i style="width:${x.res.length/t*100}%;background:#a99bd6"></i>`:''}</div>
    <small class="il-muted">Selecionadas</small><div class="il-chips">${sel.map(o=>`<button class="wp-chip" data-wpficha="${esc(o)}">${esc(wpOrgInfo(o).code)}${x.conf.includes(o)?' ✓':''}</button>`).join('')||'<span class="il-muted">—</span>'}</div>
    <small class="il-muted">Lista de espera</small><div class="il-chips">${wait.map(i=>`<button class="wp-chip ghost" data-wpficha="${esc(i.org)}" title="${i.opt}ª opção · posição ${pos(i.org)}">#${pos(i.org)} ${esc(wpOrgInfo(i.org).code)}</button>`).join('')||'<span class="il-muted">—</span>'}</div></div>`}).join('')}</div>`}

/* QGs */
function wpQgList(w){const q=ilKey(IL.wp.qq);return [...IL.wpqgs.values()].filter(x=>x.wipe===w.id&&(!IL.wp.qst||(x.state||'disponivel')===IL.wp.qst)&&(!q||ilKey([x.name,x.local,x.cds,x.holder?wpOrgLbl(x.holder):''].join(' ')).includes(q))).sort((a,b)=>String(a.name).localeCompare(b.name,'pt',{numeric:true}))}
function wpQgPage(w){const list=wpQgList(w);const ed=!wpLocked(w);const cards=IL.wp.qv!=='tabela';
  return `<div class="il-flt"><input type="search" data-wpq="qq" placeholder="Buscar QG, local, CDS ou organização…" value="${esc(IL.wp.qq)}" style="max-width:300px"><select data-wpf="qst"><option value="">Todos os status</option>${WP_QST.map(s=>`<option value="${s[0]}" ${IL.wp.qst===s[0]?'selected':''}>${s[1]}</option>`).join('')}</select>
   <div class="il-tabs" style="margin:0"><button data-wpqv="cards" aria-pressed="${cards}">Cards</button><button data-wpqv="tabela" aria-pressed="${!cards}">Tabela</button></div><span style="flex:1"></span>
   ${ed&&wpCan('w_qg','create')?`<button class="btn" data-wpqgimp="1" title="Copia os QGs do cadastro atual sem alterar os originais">⇣ Trazer QGs atuais</button><button class="btn primary" data-wpqgnew="1">+ Novo QG</button>`:''}</div>
  <div class="il-mini">${WP_QST.map(s=>`<span>${s[1]}<b class="tnum" style="color:${s[2]}">${[...IL.wpqgs.values()].filter(x=>x.wipe===w.id&&(x.state||'disponivel')===s[0]).length}</b></span>`).join('')}</div>
  ${cards?`<div class="wp-qgrid">${list.map(x=>{const im=x.img?ilImgSrc(x.img):null;return `<div class="wp-qc" data-wpqg="${esc(x.id)}">${im?`<img src="${esc(im)}" alt="">`:'<div class="wp-noimg">sem foto</div>'}<div class="wp-qb"><div style="display:flex;gap:6px;align-items:center"><b>${esc(x.name)}</b><span class="sp"></span>${wpChip(WP_QST,x.state||'disponivel')}</div><small class="il-muted">${esc(x.local||'—')}${x.prods&&x.prods.length?' · '+x.prods.map(p=>WP_PN[p]).join(', '):''}</small>${x.holder?`<small>➜ ${esc(wpOrgLbl(x.holder))}</small>`:''}</div></div>`}).join('')||'<div class="il-muted">Nenhum QG cadastrado nesta temporada.</div>'}</div>`
  :`<div class="il-tw"><table class="il-tbl"><thead><tr><th>QG</th><th>Local</th><th>CDS</th><th>Produtos</th><th>Interessadas</th><th>Organização</th><th>Negociação</th><th>Status</th></tr></thead><tbody>${list.map(x=>`<tr data-wpqg="${esc(x.id)}" style="cursor:pointer"><td><b>${esc(x.name)}</b></td><td>${esc(x.local||'—')}</td><td class="il-code">${esc(x.cds||'—')}</td><td>${(x.prods||[]).map(p=>WP_PN[p]).join(', ')||'Todos'}</td><td>${wpQgInterest(w,x.id).length}</td><td>${x.holder?esc(wpOrgLbl(x.holder)):'—'}</td><td>${esc(x.neg?ilPersonName(x.neg):'—')}</td><td>${wpChip(WP_QST,x.state||'disponivel')}</td></tr>`).join('')||'<tr><td colspan="8" class="il-muted">Nenhum QG.</td></tr>'}</tbody></table></div>`}`}
function wpQgInterest(w,qid){const out=[];for(const f of IL.wporgs.values()){if(f.wipe!==w.id)continue;const p=f.pref||{};[p.q1,p.q2,p.q3].forEach((q,i)=>{if(q===qid)out.push({org:f.org,opt:i+1})})}const rk=wpRankMap(w);return out.sort((a,b)=>(rk.get(a.org)?.pos||999)-(rk.get(b.org)?.pos||999))}
function wpQgCard(w,qid){const x=IL.wpqgs.get(qid);if(!x)return '';const im=x.img?ilImgSrc(x.img):null;const ed=!wpLocked(w);const rk=wpRankMap(w);const int=wpQgInterest(w,qid);
  return `<div class="il-box"><div class="il-bh"><h2>${esc(x.name)}</h2>${wpChip(WP_QST,x.state||'disponivel')}<span class="sp"></span>${ed&&wpCan('w_qg','edit')?`<button class="btn ghost" data-wpqgedit="${esc(qid)}">✎ Editar</button>`:''}<button class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb">
   ${im?`<img class="wp-qimg" src="${esc(im)}" alt="">`:''}${(x.gallery||[]).length?`<div class="wp-gal">${x.gallery.map(g=>{const s=ilImgSrc(g);return s?`<img src="${esc(s)}" alt="">`:''}).join('')}</div>`:''}
   <div class="wp-kv"><span>Localização</span><b>${esc(x.local||'—')}</b><span>Coordenadas (CDS)</span><b class="il-code">${esc(x.cds||'—')} ${x.cds?ilCopyBtn(x.cds):''}</b><span>Produtos compatíveis</span><b>${(x.prods||[]).map(p=>WP_PN[p]).join(', ')||'Sem restrição'}</b><span>Responsável pela negociação</span><b>${esc(x.neg?ilPersonName(x.neg):'—')}</b><span>Organização ${x.state==='confirmado'?'confirmada':x.state==='reservado'?'reservada':'vinculada'}</span><b>${x.holder?esc(wpOrgLbl(x.holder)):'—'}</b></div>
   ${x.desc?`<p>${esc(x.desc)}</p>`:''}${x.notes?`<div class="il-note">🔒 ${esc(x.notes)}</div>`:''}
   <h3 class="il-h3">Organizações interessadas</h3><div class="il-chips">${int.map(i=>`<button class="wp-chip" data-wpficha="${esc(i.org)}">#${rk.get(i.org)?.pos||'?'} ${esc(wpOrgInfo(i.org).code)} · ${i.opt}ª opção</button>`).join('')||'<span class="il-muted">Nenhuma.</span>'}</div>
   ${ed?`<h3 class="il-h3">Reserva</h3><div class="il-form"><label class="w2">Organização<select id="wpQgOrg"><option value="">—</option>${wpRanking(w).filter(s=>wpPart(w,s.org)).map(s=>`<option value="${esc(s.org)}" ${x.holder===s.org?'selected':''}>#${s.pos} ${esc(wpOrgLbl(s.org))}</option>`).join('')}</select></label><label>Situação<select id="wpQgSt">${WP_QST.map(s=>`<option value="${s[0]}" ${(x.state||'disponivel')===s[0]?'selected':''}>${s[1]}</option>`).join('')}</select></label></div>
   <div class="il-acts" style="margin-top:8px"><button class="btn primary" data-wpqgres="${esc(qid)}">Salvar reserva</button>${x.holder&&wpCan('w_org','cancel')?`<button class="btn ghost" data-wpqgcancel="${esc(qid)}">Cancelar reserva</button>`:''}</div>`:''}
  </div></div>`}
function wpQgForm(md){const q=md.draft;const people=ilPeople().filter(p=>p.status!=='desligado');
  return `<form class="il-box" id="wpQgF"><div class="il-bh"><h2>${md.id?'Editar QG':'Novo QG'}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb"><div class="il-form">
   <label>Nome<input name="name" required value="${esc(q.name||'')}"></label><label>Localização<input name="local" value="${esc(q.local||'')}"></label><label>Coordenadas (CDS)<input name="cds" value="${esc(q.cds||'')}" placeholder="x, y, z"></label>
   <label class="w3">Descrição<textarea name="desc">${esc(q.desc||'')}</textarea></label>
   <label class="w3">Produtos compatíveis (vazio = todos)<span class="il-chips">${WP_PRODS.map(p=>`<label class="wp-ck"><input type="checkbox" name="prods" value="${p[0]}" ${(q.prods||[]).includes(p[0])?'checked':''}>${p[1]}</label>`).join('')}</span></label>
   <label>Responsável pela negociação<select name="neg"><option value="">—</option>${people.map(p=>`<option value="${esc(p.key)}" ${q.neg===p.key?'selected':''}>${esc(p.nick||p.name)}</option>`).join('')}</select></label>
   <label class="w2">Observações internas<input name="notes" value="${esc(q.notes||'')}"></label>
   <label>Foto principal<input type="file" accept="image/*" data-wpimg="main"></label><label class="w2">Galeria<input type="file" accept="image/*" multiple data-wpimg="gal"></label>
   <div class="w3 wp-gal">${[q.img,...(q.gallery||[])].filter(Boolean).map((g,i)=>{const s=ilImgSrc(g);return s?`<span class="wp-gi"><img src="${esc(s)}" alt="">${i===0&&g===q.img?'<small>principal</small>':''}<button type="button" data-wpimgrm="${esc(g)}">✕</button></span>`:''}).join('')}</div>
  </div><div class="il-acts" style="margin-top:12px">${md.id&&wpCan('w_qg','edit')?`<button type="button" class="btn ghost" data-wpqgdel="${esc(md.id)}">Excluir</button>`:''}<span style="flex:1"></span><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary">Salvar QG</button></div></div></form>`}

/* Organizações (fichas) */
function wpOrgPage(w){const rk=wpRanking(w);const q=ilKey(IL.wp.oq);const list=rk.filter(s=>(!q||ilKey(wpOrgLbl(s.org)).includes(q))&&(!IL.wp.ost||(wpFicha(w,s.org)?.status||'aguardando')===IL.wp.ost));
  return `<div class="il-flt"><input type="search" data-wpq="oq" placeholder="Buscar organização…" value="${esc(IL.wp.oq)}" style="max-width:280px"><select data-wpf="ost"><option value="">Todos os status</option>${WP_OST.map(o=>`<option value="${o[0]}" ${IL.wp.ost===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>
  <div class="il-tw"><table class="il-tbl"><thead><tr><th>#</th><th>Organização</th><th>Atual</th><th>Preferências</th><th>Novo QG</th><th>Novo produto</th><th>Atendimento</th><th>Status</th></tr></thead><tbody>
  ${list.map(s=>{const i=wpOrgInfo(s.org);const f=wpFicha(w,s.org)||{};const p=f.pref||{};const qg=f.def&&f.def.qg?IL.wpqgs.get(f.def.qg):null;
   return `<tr data-wpficha="${esc(s.org)}" style="cursor:pointer"><td class="tnum">${s.pos}</td><td><b>${esc(i.code)}</b> <small class="il-muted">${esc(i.fac)}</small></td><td>${esc(i.seg)} <small class="il-muted">· ${esc(i.qg||'—')}</small></td>
   <td><small>${[p.q1,p.q2,p.q3].filter(Boolean).map(x=>esc(IL.wpqgs.get(x)?.name||'?')).join(' › ')||'—'}<br>${[p.p1,p.p2,p.p3].filter(Boolean).map(x=>WP_PN[x]).join(' › ')}</small></td>
   <td>${qg?esc(qg.name)+(qg.state==='confirmado'?' ✓':''):'—'}</td><td>${f.prod?esc(WP_PN[f.prod.k])+(f.prod.st==='confirmado'?' ✓':' (res.)'):'—'}</td><td>${esc(f.att?ilPersonName(f.att):'—')}</td><td>${wpChip(WP_OST,f.status||'aguardando')}</td></tr>`}).join('')||'<tr><td colspan="8" class="il-muted">Nada encontrado.</td></tr>'}</tbody></table></div>`}
function wpFichaView(w,org,tab){const i=wpOrgInfo(org);const f=wpFicha(w,org)||{};const s=wpRankMap(w).get(org)||wpScore(w,org);const p=f.pref||{};const d=f.def||{};const ed=!wpLocked(w)&&wpCan('w_org','edit');
  const qgs=[...IL.wpqgs.values()].filter(q=>q.wipe===w.id).sort((a,b)=>String(a.name).localeCompare(b.name,'pt'));const people=ilPeople().filter(x=>x.status!=='desligado');
  const qo=(v)=>`<option value="">—</option>${qgs.map(q=>`<option value="${esc(q.id)}" ${v===q.id?'selected':''}>${esc(q.name)}${q.holder&&q.holder!==org&&['reservado','confirmado'].includes(q.state)?' (ocupado: '+esc(wpOrgInfo(q.holder).code)+')':''}</option>`).join('')}`;
  const po=(v)=>`<option value="">—</option>${WP_PRODS.map(x=>`<option value="${x[0]}" ${v===x[0]?'selected':''}>${x[1]}</option>`).join('')}`;
  const dis=ed?'':'disabled';tab=tab||'ficha';const im=i.img?ilImgSrc(i.img):null;const myQg=qgs.find(q=>q.holder===org&&['reservado','confirmado','negociacao'].includes(q.state));
  return `<div class="il-box"><div class="il-bh">${im?`<img class="wp-logo" src="${esc(im)}" alt="">`:`<span class="wp-lg">${esc(i.code.slice(0,2))}</span>`}<div><h2>${esc(i.code)}${i.fac?' — '+esc(i.fac):''}</h2><small class="il-muted">#${s.pos||'—'} no ranking · pontuação ${wpN(s.score)}</small></div>${wpChip(WP_OST,f.status||'aguardando')}<span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div>
  <div class="il-bb"><div class="il-tabs">${[['ficha','Ficha'],['pts','Ranking e histórico'],['log','Andamento']].map(([k,n])=>`<button data-wptab="${org}|${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>
  ${tab==='pts'?wpDetail(w,org):tab==='log'?`<div class="il-tl">${[...(f.log||[])].reverse().map(l=>`<div class="it" style="--c:#c9a991"><small>${new Date(l.at).toLocaleString('pt-BR')} · ${esc(l.by?.nick||'—')}</small><br>${esc(l.t)}</div>`).join('')||'<div class="il-muted">Sem registros.</div>'}</div>${ed?`<div class="il-form" style="margin-top:10px"><label class="w3">Registrar andamento<textarea id="wpLogT" placeholder="Ex.: falei com o líder, retorna amanhã…"></textarea></label></div><div class="il-acts" style="margin-top:8px"><button class="btn primary" data-wplog="${esc(org)}">Registrar</button></div>`:''}`
  :`<form id="wpFichaF" data-org="${esc(org)}">
   <div class="wp-kv"><span>Líder atual</span><b>${esc(i.leader||'—')} <small class="il-muted">ID ${esc(i.leaderId||'—')}</small></b><span>Produto / QG atual</span><b>${esc(i.seg)} · ${esc(i.qg||'—')}</b><span>Atividade</span><b>${wpSpark(s.vals||[],160,30)} ${wpTr(s.tr)}</b></div>
   <div class="il-form" style="margin-top:10px"><label>Status<select name="status" ${dis}>${WP_OST.map(o=>`<option value="${o[0]}" ${(f.status||'aguardando')===o[0]?'selected':''} ${o[0]==='confirmada'&&!wpCan('w_org','approve')?'disabled':''}>${o[1]}</option>`).join('')}</select></label>
    <label>Responsável pelo atendimento<select name="att" ${dis}><option value="">—</option>${people.map(x=>`<option value="${esc(x.key)}" ${f.att===x.key?'selected':''}>${esc(x.nick||x.name)}</option>`).join('')}</select></label>
    <label>Participa do wipe<select name="part" ${dis}><option value="1">Sim</option><option value="0" ${f.part===false?'selected':''}>Não</option></select></label></div>
   <h3 class="il-h3">Preferências da organização</h3><div class="il-form">
    <label>1ª opção de QG<select name="q1" ${dis}>${qo(p.q1)}</select></label><label>2ª opção de QG<select name="q2" ${dis}>${qo(p.q2)}</select></label><label>3ª opção de QG<select name="q3" ${dis}>${qo(p.q3)}</select></label>
    <label>1ª opção de produto<select name="p1" ${dis}>${po(p.p1)}</select></label><label>2ª opção de produto<select name="p2" ${dis}>${po(p.p2)}</select></label><label>3ª opção de produto<select name="p3" ${dis}>${po(p.p3)}</select></label>
    <label>Quer manter o QG atual<select name="keepQ" ${dis}><option value="">—</option><option value="sim" ${p.keepQ==='sim'?'selected':''}>Sim</option><option value="nao" ${p.keepQ==='nao'?'selected':''}>Não</option></select></label>
    <label>Quer manter o produto atual<select name="keepP" ${dis}><option value="">—</option><option value="sim" ${p.keepP==='sim'?'selected':''}>Sim</option><option value="nao" ${p.keepP==='nao'?'selected':''}>Não</option></select></label>
    <label>Observações da liderança<input name="pobs" value="${esc(p.obs||'')}" ${dis}></label></div>
   <h3 class="il-h3">Definição para o wipe</h3><div class="il-form">
    <label>Nome após o wipe<input name="dname" value="${esc(d.name||'')}" ${dis}></label><label>Líder confirmado<input name="dleader" value="${esc(d.leader||'')}" ${dis}></label><label>ID do líder<input name="dleaderId" value="${esc(d.leaderId||'')}" ${dis}></label>
    <label>Favela escolhida<input name="dfavela" value="${esc(d.favela||'')}" ${dis}></label><label>Previsão de membros<input type="number" min="0" name="dmembers" value="${esc(d.members??'')}" ${dis}></label><label class="w2">Observações administrativas<input name="dobs" value="${esc(d.obs||'')}" ${dis}></label>
    <label>Responsável pela aprovação<input value="${esc(d.approver?.nick||'—')}" disabled></label></div>
   ${ed?'<div class="il-acts" style="margin-top:10px"><span style="flex:1"></span><button class="btn primary">Salvar ficha</button></div>':''}</form>
   <h3 class="il-h3">Distribuição</h3>
   <div class="wp-kv"><span>Novo QG</span><b>${myQg?esc(myQg.name)+' '+wpChip(WP_QST,myQg.state):'—'}</b><span>Novo produto</span><b>${f.prod?esc(WP_PN[f.prod.k])+' '+wpChip(WP_QST,f.prod.st):'—'}</b></div>
   ${!wpLocked(w)?`<div class="il-form" style="margin-top:8px"><label>QG<select id="wpDQ">${qo(myQg?.id||p.q1)}</select></label><label>Produto<select id="wpDP">${po(f.prod?.k||p.p1)}</select></label><label>Ação<select id="wpDA"><option value="reservado">Reservar</option>${wpCan('w_org','approve')?'<option value="confirmado">Confirmar</option>':''}</select></label></div>
   <div class="il-acts" style="margin-top:8px">${wpCan('w_org','reserve')?`<button class="btn" data-wpdqg="${esc(org)}">Aplicar no QG</button><button class="btn" data-wpdprod="${esc(org)}">Aplicar no produto</button>`:''}${wpCan('w_org','cancel')&&f.prod?`<button class="btn ghost" data-wpdprodx="${esc(org)}">Cancelar produto</button>`:''}${wpCan('w_org','approve')?`<span style="flex:1"></span><button class="btn primary" data-wpapprove="${esc(org)}">Aprovar distribuição</button>`:''}</div>`:''}`}
  </div></div>`}

/* Fila */
function wpQK(){return IL.wp.fq==='fav'?'queueFav':'queue'}
function wpCanMoveQ(){const r=ilMyRank();return (r==='clevel'||r==='ig')&&S.canWrite!==false}
function wpQOrder(w,rk){const ord=(w[wpQK()]&&w[wpQK()].order)||[];const by=new Map(rk.map(s=>[s.org,s]));const out=[];ord.forEach(o=>{if(by.has(o)){out.push(by.get(o));by.delete(o)}});
  /* quem não está na ordem salva entra na posição do ranking */
  [...by.values()].forEach(s=>{let i=out.findIndex(x=>x.pos>s.pos);if(i<0)i=out.length;out.splice(i,0,s)});out.forEach((s,i)=>s.qpos=i+1);return out}
function wpQRemoved(w){return new Set((w[wpQK()]&&w[wpQK()].removed)||[])}
function wpQueue(w){const rmv=wpQRemoved(w);const rk=wpQOrder(w,wpRanking(w).filter(s=>wpPart(w,s.org)&&!rmv.has(s.org)));const done=o=>{const f=wpFicha(w,o);if(f&&f.status==='confirmada')return true;if(wpQK()==='queueFav')return !!(f&&f.def&&f.def.favela);return f&&(f.prod||[...IL.wpqgs.values()].some(q=>q.wipe===w.id&&q.holder===o&&['reservado','confirmado'].includes(q.state)))};
  const cur=w[wpQK()]&&w[wpQK()].cur&&rk.find(s=>s.org===w[wpQK()].cur)&&!done(w[wpQK()].cur)?w[wpQK()].cur:(rk.find(s=>!done(s.org))||{}).org||null;return{rk,cur,done}}
function wpFilaPage(w){const tabs=`<div class="il-tabs" style="margin:0 0 12px">${[['qg','Prioridade QG'],['fav','Prioridade Favela']].map(([k,n])=>`<button data-wpfq="${k}" aria-pressed="${(IL.wp.fq||'qg')===k}">${n}</button>`).join('')}</div>`;return tabs+wpFilaInner(w)}
function wpFilaInner(w){const {rk,cur,done}=wpQueue(w);const ed=!wpLocked(w)&&(wpCan('w_org','reserve')||wpCan('w_org','approve'));
  const mv=!wpLocked(w)&&wpCanMoveQ();
  const grp=(t,fn,drag)=>{const l=rk.filter(fn);return `<div class="il-card ${drag?'wp-qwide':''}"><h3 class="il-h3">${t} <span class="il-muted tnum">${l.length}</span></h3>${l.map(s=>`<div class="wp-qi ${drag&&mv?'wp-drag':''}" data-wpficha="${esc(s.org)}" ${drag&&mv?`draggable="true" data-wpqorg="${esc(s.org)}"`:''}>${drag&&mv?'<span class="wp-grip" title="Arraste para mover">⋮⋮</span>':''}<b class="tnum">#${s.qpos}</b> ${esc(wpOrgLbl(s.org))}${s.org===cur?' <span class="wp-vez">vez de escolher</span>':''}${s.qpos!==s.pos?` <small class="il-muted" title="Posição no ranking">rank #${s.pos}</small>`:''}<span class="sp"></span>${wpChip(WP_OST,wpFicha(w,s.org)?.status||'aguardando')}${drag&&mv?`<button class="btn sm ghost" data-wpqmv="${esc(s.org)}|-1" title="Subir">↑</button><button class="btn sm ghost" data-wpqmv="${esc(s.org)}|1" title="Descer">↓</button><button class="btn sm ghost wp-qx" data-wpqrm="${esc(s.org)}" title="Remover desta fila">✕</button>`:''}</div>`).join('')||'<span class="il-muted">—</span>'}</div>`};
  const c=cur?rk.find(s=>s.org===cur):null;const cf=c?wpFicha(w,c.org):null;const log=(w[wpQK()]&&w[wpQK()].log)||[];
  return `<div class="il-card wp-now">${c?`<small class="il-muted">Vez de escolher</small><div class="wp-nowb"><b class="tnum">#${c.qpos}</b><div><h3>${esc(wpOrgLbl(c.org))}</h3><small class="il-muted">Pontuação ${wpN(c.score)} · ${esc(wpOrgInfo(c.org).seg)}</small></div><span class="sp"></span>${wpChip(WP_OST,cf?.status||'aguardando')}
    <button class="btn" data-wpficha="${esc(c.org)}">Abrir ficha</button>${ed?`<button class="btn primary" data-wpnext="1">Próxima organização ➜</button>`:''}</div>`:'<b>Todas as organizações já escolheram.</b>'}</div>
  ${(()=>{const l=rk.filter(s=>done(s.org));return l.length?`<div class="il-card wp-qdone"><h3 class="il-h3">✓ Concluídos <span class="il-muted tnum">${l.length}</span></h3><div class="wp-qdl">${l.map(s=>`<button class="wp-qdi" data-wpficha="${esc(s.org)}" title="Abrir ficha"><b class="tnum">#${s.qpos}</b> ${esc(wpOrgLbl(s.org))}<span class="il-st" style="--c:#4fbf7f">Concluído</span></button>`).join('')}</div></div>`:''})()}
  <div class="wp-g3">${grp('Aguardando atendimento',s=>!done(s.org)&&!['retorno'].includes(wpFicha(w,s.org)?.status),true)}${grp('Aguardando retorno',s=>!done(s.org)&&wpFicha(w,s.org)?.status==='retorno')}</div>
  ${(()=>{const r=[...wpQRemoved(w)].filter(o=>IL.orgs.has(o)||wpFicha(w,o));return r.length?`<div class="il-card" style="margin-top:12px"><h3 class="il-h3">Fora desta fila <span class="il-muted tnum">${r.length}</span></h3>${r.map(o=>`<div class="wp-qi" data-wpficha="${esc(o)}">${esc(wpOrgLbl(o))}<span class="sp"></span>${mv?`<button class="btn sm ghost" data-wpqback="${esc(o)}">↩ Voltar para a fila</button>`:''}</div>`).join('')}</div>`:''})()}${mv?'<p class="il-muted" style="font-size:12.5px;margin:8px 0 0">Arraste ⋮⋮ ou use ↑ ↓ para mudar a ordem de atendimento. A ordem do ranking não muda. '+(w[wpQK()]&&w[wpQK()].order&&w[wpQK()].order.length?'<button class="btn sm ghost" data-wpqreset="1">Voltar à ordem do ranking</button>':'')+'</p>':''}${log.length?`<h3 class="il-h3">Histórico da fila</h3><div class="il-tl">${[...log].reverse().slice(0,40).map(l=>`<div class="it" style="--c:#c9a991"><small>${new Date(l.at).toLocaleString('pt-BR')} · ${esc(l.by?.nick||'—')}</small><br>${esc(l.t)}</div>`).join('')}</div>`:''}`}

/* Configurações */
function wpCfgPage(w){const ed=wpCan('w_pesos','manage')&&!wpLocked(w);const D=IL.wp.cfg&&IL.wp.cfg.id===w.id?IL.wp.cfg:(IL.wp.cfg={id:w.id,periods:wpPeriods(w).map(p=>({...p})),tie:[...(w.tie||['last','prev','cons'])],name:w.name,due:w.due||'',metric:w.metric||'media',minMonths:w.minMonths||3,sameRule:w.sameRule||'fac'});
  const sum=Math.round(D.periods.reduce((s,p)=>s+(+p.w||0),0)*100)/100;const dis=ed?'':'disabled';
  return `<div class="wp-g2"><div class="il-card"><h3 class="il-h3">Temporada</h3><div class="il-form"><label class="w2">Nome<input data-wpc="name" value="${esc(D.name)}" ${dis}></label><label>Data prevista<input type="date" data-wpc="due" value="${esc(D.due)}" ${dis}></label>
    <label class="w2">Métrica avaliada<select data-wpc="metric" ${dis}><option value="media" ${D.metric==='media'?'selected':''}>Média de membros online</option><option value="pico" ${D.metric==='pico'?'selected':''}>Pico de membros online</option></select></label><label>Mín. de meses p/ avaliar<input type="number" min="1" data-wpc="minMonths" value="${D.minMonths}" ${dis}></label><label class="w3">Mesma facção nos meses avaliados<select data-wpc="sameRule" ${dis}>${Object.entries(WP_RULE).map(([k,n])=>`<option value="${k}" ${D.sameRule===k?'selected':''}>${n}</option>`).join('')}</select></label></div>
    <p class="il-muted" style="font-size:12px">Uma temporada usa um único tipo de métrica, para não misturar valores diferentes no mesmo cálculo.</p>
    <h3 class="il-h3">Períodos e pesos <span class="tnum" style="color:${sum===100?'#4fbf7f':'#e06a6a'}">${sum}%</span></h3>
    <table class="il-tbl"><thead><tr><th>Mês</th><th class="c">Peso (%)</th><th></th></tr></thead><tbody>${D.periods.map((p,i)=>`<tr><td>${wpPLabel(p.k)} <small class="il-muted">${p.k}</small></td><td class="c"><input class="wp-in" type="number" min="0" step="0.5" data-wpw="${i}" value="${p.w}" ${dis}></td><td class="c">${ed?`<button class="btn sm ghost" data-wprmp="${i}">✕</button>`:''}</td></tr>`).join('')}</tbody></table>
    ${ed?`<div class="il-flt" style="margin-top:8px"><input type="month" id="wpNewP"><button class="btn" data-wpaddp="1">+ Adicionar mês</button></div>`:''}
    <h3 class="il-h3">Critérios de desempate</h3>${D.tie.map((t,i)=>`<div class="wp-tie"><b class="tnum">${i+1}.</b> ${WP_TIE[t]}<span class="sp"></span>${ed?`<button class="btn sm ghost" data-wptie="${i}|-1">↑</button><button class="btn sm ghost" data-wptie="${i}|1">↓</button><button class="btn sm ghost" data-wptierm="${i}">✕</button>`:''}</div>`).join('')}
    ${ed?`<div class="il-flt" style="margin-top:6px"><select id="wpTieAdd">${Object.entries(WP_TIE).filter(([k])=>!D.tie.includes(k)).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button class="btn" data-wptieadd="1">+ Critério</button></div>
    <div class="il-acts" style="margin-top:12px"><span style="flex:1"></span><button class="btn primary" data-wpcfgsave="1" ${sum===100?'':'disabled title="A soma dos pesos precisa ser 100%"'}>Salvar configurações</button></div>`:''}</div>
   <div class="il-card"><h3 class="il-h3">Finalização e publicação</h3>${wpReport(w)}
    <div class="il-acts" style="margin-top:10px;flex-wrap:wrap"><button class="btn" data-wpexp="xls">⬇ Excel</button><button class="btn" data-wpexp="pdf">⬇ PDF</button><span style="flex:1"></span>
    ${w.status==='planejamento'&&wpCan('w_plan','approve')?'<button class="btn primary" data-wpfinal="1">Finalizar planejamento</button>':''}${w.status==='finalizado'&&wpCan('w_plan','approve')?'<button class="btn ghost" data-wpreopen="1">Reabrir</button>':''}${w.status==='finalizado'&&wpCan('w_plan','publish')?'<button class="btn primary" data-wppub="1">Publicar nova temporada</button>':''}</div>
    <h3 class="il-h3">Histórico de wipes</h3>${wpList().map(x=>`<div class="wp-tie"><b>${esc(x.name)}</b><small class="il-muted">criado ${new Date(x.createdAt).toLocaleDateString('pt-BR')}${x.due?' · previsto '+ilFmtD(x.due):''}</small><span class="sp"></span><span class="il-st" style="--c:${x.status==='publicado'?'#4fbf7f':x.status==='arquivado'?'#9a8f87':'#d9a25f'}">${esc(x.status)}</span>${x.id!==w.id?`<button class="btn sm ghost" data-wpselid="${x.id}">Abrir</button>`:''}${wpCan('w_plan','approve')&&x.status!=='arquivado'&&x.status!=='planejamento'?`<button class="btn sm ghost" data-wparch="${x.id}">Arquivar</button>`:''}</div>`).join('')}
    ${wpCan('w_pesos','manage')?'<div class="il-acts" style="margin-top:8px"><button class="btn" data-wpnew="1">+ Nova temporada (copia a configuração)</button></div>':''}</div></div>`}
function wpReportData(w){const rk=wpRanking(w);const part=rk.filter(s=>wpPart(w,s.org));const qgs=[...IL.wpqgs.values()].filter(q=>q.wipe===w.id);const u=wpProdUse(w);
  const rows=part.map(s=>{const f=wpFicha(w,s.org)||{};const q=qgs.find(x=>x.holder===s.org&&['reservado','confirmado'].includes(x.state));const i=wpOrgInfo(s.org);
    const miss=[];if(!q)miss.push('QG');if(!f.prod)miss.push('produto');if(!(f.def&&f.def.leader))miss.push('líder');
    return{pos:s.pos,org:s.org,code:i.code,name:(f.def&&f.def.name)||i.fac,leader:f.def?.leader||'',leaderId:f.def?.leaderId||'',qg:q?q.name:'',qgSt:q?q.state:'',prod:f.prod?WP_PN[f.prod.k]:'',prodSt:f.prod?f.prod.st:'',status:f.status||'aguardando',score:s.score,miss}});
  const conflicts=[];WP_PRODS.forEach(p=>{const n=u[p[0]].res.length+u[p[0]].conf.length;if(n>(+(w.slots||{})[p[0]]||0))conflicts.push(`${p[1]}: ${n} organizações para ${(w.slots||{})[p[0]]||0} vagas`)});
  const hold={};qgs.forEach(q=>{if(q.holder&&['reservado','confirmado'].includes(q.state))(hold[q.holder]=hold[q.holder]||[]).push(q.name)});Object.entries(hold).forEach(([o,l])=>{if(l.length>1)conflicts.push(`${wpOrgInfo(o).code} com ${l.length} QGs: ${l.join(', ')}`)});
  return{rows,conf:rows.filter(r=>r.status==='confirmada'),pend:rows.filter(r=>r.status!=='confirmada'),inc:rows.filter(r=>r.miss.length),qLeft:qgs.filter(q=>!['reservado','confirmado','indisponivel'].includes(q.state)),
    sLeft:WP_PRODS.map(p=>[p[1],(+(w.slots||{})[p[0]]||0)-u[p[0]].res.length-u[p[0]].conf.length]),conflicts}}
function wpReport(w){const r=wpReportData(w);
  return `<div class="wp-kpis wp-sm">${[['Confirmadas',r.conf.length],['Pendentes',r.pend.length],['Incompletas',r.inc.length],['QGs restantes',r.qLeft.length],['Vagas restantes',r.sLeft.reduce((s,x)=>s+Math.max(0,x[1]),0)],['Conflitos',r.conflicts.length]].map(([a,b])=>`<div class="wp-k"><small>${a}</small><b class="tnum">${b}</b></div>`).join('')}</div>
  ${r.conflicts.length?`<div class="il-note" style="border-color:#e06a6a">⚠ ${r.conflicts.map(esc).join('<br>⚠ ')}</div>`:''}
  <div class="il-tw" style="max-height:260px;overflow:auto"><table class="il-tbl"><thead><tr><th>#</th><th>Organização</th><th>Líder</th><th>QG</th><th>Produto</th><th>Status</th><th>Falta</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td class="tnum">${x.pos}</td><td>${esc(x.code)} <small class="il-muted">${esc(x.name)}</small></td><td>${esc(x.leader||'—')}</td><td>${esc(x.qg||'—')}</td><td>${esc(x.prod||'—')}</td><td>${wpChip(WP_OST,x.status)}</td><td class="il-muted">${x.miss.join(', ')||'✓'}</td></tr>`).join('')}</tbody></table></div>
  <p class="il-muted" style="font-size:12px">Vagas restantes: ${r.sLeft.map(x=>`${x[0]} ${x[1]}`).join(' · ')}</p>`}

/* ================= ações ================= */
function wpLog(f,t){return [...(f&&f.log||[]),{at:Date.now(),by:actor(),t}].slice(-200)}
async function wpSaveFicha(w,org,patch,logT,auditNote){const id=w.id+'__'+org;const old=IL.wporgs.get(id);const base=old?{...old}:{wipe:w.id,org,status:'aguardando',createdAt:Date.now()};delete base.id;
  const next={...base,...patch,updatedAt:Date.now()};if(logT)next.log=wpLog(base,logT);
  await ilPut('wporgs',id,next);await ilAudit('wporgs',id,old?'editar':'criar',ilDiff(old,next,['status','pref','def','prod','manual','part','att']),auditNote||logT||'Ficha de wipe atualizada');return next}
async function wpSaveWipe(w,patch,note){const old=IL.wipes.get(w.id);const next={...old,...patch,updatedAt:Date.now()};delete next.id;await ilPut('wipes',w.id,next);await ilAudit('wipes',w.id,'editar',ilDiff(old,next,Object.keys(patch)),note||'Temporada de wipe atualizada');return next}
function wpErr(e){toast(e&&e.message?e.message:String(e))}
async function wpRun(fn){if(IL.busy)return;IL.busy=true;try{await fn()}catch(e){wpErr(e)}IL.busy=false;render();if(IL.modal)ilModalRender()}
function wpHigherDispute(w,org,kind,val){const rk=wpRanking(w);const me=rk.find(s=>s.org===org);if(!me)return null;
  for(const s of rk){if(s.pos>=me.pos)break;if(!wpPart(w,s.org))continue;const f=wpFicha(w,s.org);if(!f)continue;const p=f.pref||{};const done=kind==='qg'?[...IL.wpqgs.values()].some(q=>q.wipe===w.id&&q.holder===s.org&&['reservado','confirmado'].includes(q.state)):!!f.prod;
    if(done)continue;if(kind==='qg'?[p.q1,p.q2,p.q3].includes(val):[p.p1,p.p2,p.p3].includes(val))return s}return null}
async function wpReserveQg(w,qid,org,st){const q=IL.wpqgs.get(qid);if(!q)return;
  if(['reservado','confirmado'].includes(st)&&!org)throw new Error('Escolha a organização.');
  if(st==='confirmado'&&!wpCan('w_org','approve'))throw new Error('Confirmar exige permissão de aprovar distribuições.');
  if(['reservado','confirmado'].includes(q.state)&&q.holder&&org&&q.holder!==org)throw new Error('Este QG já está '+q.state+' para '+wpOrgLbl(q.holder)+'. Cancele a reserva antes.');
  if(org&&q.prods&&q.prods.length){const f=wpFicha(w,org);const pk=f?.prod?.k;if(pk&&!q.prods.includes(pk))throw new Error('Este QG não é compatível com o produto '+WP_PN[pk]+'.')}
  if(org&&['reservado','confirmado','negociacao'].includes(st)){const hi=wpHigherDispute(w,org,'qg',qid);if(hi&&!confirm(`Alerta: ${wpOrgLbl(hi.org)} (#${hi.pos}) tem prioridade maior, ainda não escolheu e indicou este QG nas preferências. Reservar mesmo assim?`))return;
    const other=[...IL.wpqgs.values()].find(x=>x.wipe===w.id&&x.id!==qid&&x.holder===org&&['reservado','confirmado'].includes(x.state));if(other&&!confirm(`${wpOrgLbl(org)} já tem o QG ${other.name}. Continuar?`))return}
  const next={...q,holder:st==='disponivel'||st==='indisponivel'?null:(org||null),state:st,updatedAt:Date.now()};delete next.id;
  await ilPut('wpqgs',qid,next);await ilAudit('wpqgs',qid,'reserva',ilDiff(q,next,['holder','state']),`QG ${q.name}: ${st}${org?' para '+wpOrgLbl(org):''}`);
  if(org&&next.holder){await wpSaveFicha(w,org,{def:{...(wpFicha(w,org)?.def||{}),qg:qid}},`QG ${q.name} ${st}`)}
  if(q.holder&&q.holder!==next.holder){const f=wpFicha(w,q.holder);if(f){await wpSaveFicha(w,q.holder,{def:{...(f.def||{}),qg:null}},`Reserva do QG ${q.name} cancelada`)}}
  toast('Reserva do QG salva')}
async function wpReserveProd(w,org,k,st){if(!k)throw new Error('Escolha o produto.');const u=wpProdUse(w);const f=wpFicha(w,org);const t=+(w.slots||{})[k]||0;
  const used=u[k].res.length+u[k].conf.length-(f&&f.prod&&f.prod.k===k?1:0);if(used>=t)throw new Error(`Sem vagas em ${WP_PN[k]} (${t} no total).`);
  if(st==='confirmado'&&!wpCan('w_org','approve'))throw new Error('Confirmar exige permissão de aprovar distribuições.');
  const hi=wpHigherDispute(w,org,'prod',k);if(hi&&t-used<=1&&!confirm(`Alerta: ${wpOrgLbl(hi.org)} (#${hi.pos}) tem prioridade maior, ainda não escolheu e quer ${WP_PN[k]}. Esta é a última vaga. Reservar mesmo assim?`))return;
  await wpSaveFicha(w,org,{prod:{k,st,at:Date.now(),by:actor()}},`Produto ${WP_PN[k]} ${st}`);toast('Produto '+st)}

/* exportação */
function wpXml(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function wpExportXls(w){const r=wpReportData(w);const P=wpPeriods(w);const rk=wpRanking(w);
  const sheet=(name,head,rows)=>`<Worksheet ss:Name="${wpXml(name)}"><Table><Row>${head.map(h=>`<Cell ss:StyleID="h"><Data ss:Type="String">${wpXml(h)}</Data></Cell>`).join('')}</Row>${rows.map(rw=>`<Row>${rw.map(c=>typeof c==='number'?`<Cell><Data ss:Type="Number">${c}</Data></Cell>`:`<Cell><Data ss:Type="String">${wpXml(c)}</Data></Cell>`).join('')}</Row>`).join('')}</Table></Worksheet>`;
  const x=`<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>
  ${sheet('Distribuição',['Pos.','Organização','Nome no wipe','Líder','ID líder','QG','Situação QG','Produto','Situação produto','Status','Pontuação','Pendências'],r.rows.map(x=>[x.pos,x.code,x.name,x.leader,x.leaderId,x.qg,x.qgSt,x.prod,x.prodSt,(WP_OST.find(o=>o[0]===x.status)||[])[1]||x.status,x.score??'',x.miss.join(', ')]))}
  ${sheet('Ranking',['Pos.','Auto','Organização','Produto atual',...P.map(p=>wpPLabel(p.k)+' ('+p.w+'%)'),'Média hist.','Últ. 2 meses','Pontuação','Tendência'],rk.map(s=>[s.pos,s.auto,wpOrgLbl(s.org),wpOrgInfo(s.org).seg,...s.vals.map(v=>v==null?'':v),s.hist??'',s.last2??'',s.score??'',WP_TR[s.tr][0]]))}
  ${sheet('Vagas',['Produto','Vagas restantes'],r.sLeft)}${sheet('QGs restantes',['QG','Local','Status'],r.qLeft.map(q=>[q.name,q.local||'',q.state||'disponivel']))}${sheet('Conflitos',['Conflito'],r.conflicts.map(c=>[c]))}</Workbook>`;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([x],{type:'application/vnd.ms-excel'}));a.download=(w.name||'wipe').replace(/[^\w\- ]+/g,'')+'.xls';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function wpExportPdf(w){const html=`<!doctype html><html><head><meta charset="utf-8"><title>${esc(w.name)}</title><style>body{font:12px system-ui,sans-serif;color:#111;margin:24px}h1{font-size:20px}table{border-collapse:collapse;width:100%;margin:10px 0}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left}th{background:#eee}.il-st{font-weight:600}.wp-kpis{display:flex;gap:16px;flex-wrap:wrap}.wp-k small{display:block;color:#666}.wp-k b{font-size:18px}.il-muted{color:#666}</sty`+`le></head><body><h1>${esc(w.name)} — Relatório do planejamento</h1><p>${new Date().toLocaleString('pt-BR')} · status: ${esc(w.status)}</p>${wpReport(w)}<script>onload=()=>setTimeout(()=>print(),200)<\/script></bo`+`dy></html>`;
  const win=window.open('','_blank');if(!win){toast('Permita pop-ups para gerar o PDF');return}win.document.write(html);win.document.close()}

/* importação de métricas */
function wpMatchOrg(name){const k=ilKey(name);if(!k)return null;for(const o of IL.orgs.values()){if(ilKey(o.code)===k||ilKey(o.id)===k||(o.fac&&ilKey(o.fac)===k))return o.id}
  for(const o of IL.orgs.values()){if(o.fac&&(ilKey(o.code+o.fac)===k||k.includes(ilKey(o.code))&&ilKey(o.code).length>4))return o.id}return null}
function wpMatchPeriod(w,h){const s=String(h||'').trim();if(/^\d{4}-\d{2}$/.test(s))return s;const k=ilKey(s);const P=wpPeriods(w);
  for(const p of P){const mi=+p.k.split('-')[1]-1;const mn=ilKey(WP_MONTHS[mi]);if(k===mn||k.startsWith(mn)||k===mn.slice(0,3)||k===ilKey(wpPLabel(p.k)))return p.k}return null}
function wpParseVal(v){if(v==null||v==='')return null;const s=String(v).trim().toUpperCase();if(s==='N')return{st:'nao'};if(s==='D')return{st:'off'};const n=+String(v).replace(',','.');if(isNaN(n))return null;return n===0?{st:'zero',n:0}:{st:'ok',n}}
async function wpReadTable(file){const name=file.name.toLowerCase();if(name.endsWith('.xlsx')){const sh=await ilReadXlsx(await file.arrayBuffer());const first=Object.values(sh)[0]||[];return first.filter(Boolean)}
  const txt=await file.text();const sep=(txt.split('\n')[0].match(/;/g)||[]).length>(txt.split('\n')[0].match(/,/g)||[]).length?';':',';return txt.split(/\r?\n/).filter(l=>l.trim()).map(l=>l.split(sep).map(c=>c.replace(/^"|"$/g,'').trim()))}
function wpImpView(w){const st=IL.wp.imp||{};return `<div class="il-box"><div class="il-bh"><h2>Importar métricas</h2><span class="sp"></span><button class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb">
  <p class="il-muted">Arquivo .xlsx ou .csv: 1ª coluna = organização (código ou nome); demais colunas = meses (ex.: <b>Junho</b>, <b>2026-06</b>). Valores: número, <b>0</b> (ativa com zero), <b>N</b> (não existia), <b>D</b> (desativada). Células vazias são ignoradas.</p>
  <div class="il-form"><label class="w3">Arquivo<input type="file" accept=".xlsx,.csv" data-wpimpfile="1"></label></div>
  ${st.err?`<p style="color:#e06a6a">${esc(st.err)}</p>`:''}${st.prev?`<div class="il-note">${st.prev.ok} organizações reconhecidas · ${st.prev.cells} valores · meses: ${st.prev.periods.map(wpPLabel).join(', ')||'nenhum'}${st.prev.miss.length?`<br>Não reconhecidas (ignoradas): ${st.prev.miss.slice(0,20).map(esc).join(', ')}`:''}</div>
  <div class="il-acts" style="margin-top:10px"><span style="flex:1"></span><button class="btn primary" data-wpimpgo="1" ${st.prev.cells?'':'disabled'}>Importar ${st.prev.cells} valores</button></div>`:''}</div></div>`}
async function wpImpFile(w,file){const rows=await wpReadTable(file);const head=rows[0]||[];const map=head.map((h,i)=>i===0?null:wpMatchPeriod(w,h));const data=[];const miss=[];
  for(const r of rows.slice(1)){if(!r||!r[0])continue;const org=wpMatchOrg(r[0]);if(!org){miss.push(String(r[0]));continue}map.forEach((k,i)=>{if(!k)return;const v=wpParseVal(r[i]);if(v)data.push({org,k,v})})}
  IL.wp.imp={file:file.name,data,prev:{ok:new Set(data.map(d=>d.org)).size,cells:data.length,periods:[...new Set(map.filter(Boolean))],miss}}}
async function wpApplyMet(w,items,src,note){const by=new Map();items.forEach(d=>{(by.get(d.org)||by.set(d.org,[]).get(d.org)).push(d)});let n=0;
  for(const [org,list] of by){const id=w.id+'__'+org;const old=IL.wpmet.get(id);const base=old?JSON.parse(JSON.stringify(old)):{wipe:w.id,org,v:{},obs:{},lead:{},src:{}};delete base.id;
    list.forEach(d=>{if(d.v===null)delete base.v[d.k];else base.v[d.k]=d.v;base.src=base.src||{};base.src[d.k]=src});base.at=Date.now();base.by=actor();
    await ilPut('wpmet',id,base);n++}await ilAudit('wpmet',w.id,'importar',{},note+` (${items.length} valores, ${n} organizações)`);return n}
function wpFromMetas(w){const items=[];for(const p of wpPeriods(w)){for(const d of IL.metrics.values()){if(d.period!==p.k)continue;const org=IL.orgs.has(d.code)?d.code:wpMatchOrg(d.code);if(!org)continue;
  const xs=[];Object.values(d.days||{}).forEach(h=>Object.values(h||{}).forEach(v=>{if(v!=null&&v!==''&&!isNaN(+v))xs.push(+v)}));if(!xs.length)continue;
  const val=w.metric==='pico'?Math.max(...xs):Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10)/10;items.push({org,k:p.k,v:val===0?{st:'zero',n:0}:{st:'ok',n:val}})}}return items}
function wpCellForm(w,md){const m=wpMet(w,md.org);const r=(m&&m.v||{})[md.k]||{};
  return `<form class="il-box" id="wpCellF"><div class="il-bh"><h2>${esc(wpOrgLbl(md.org))} · ${wpPLabel(md.k)}</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb"><div class="il-form">
   <label>Situação<select name="st"><option value="">Sem dado</option>${Object.entries(WP_MST).map(([k,n])=>`<option value="${k}" ${r.st===k?'selected':''}>${n}</option>`).join('')}</select></label>
   <label>Membros online (${w.metric==='pico'?'pico':'média'})<input type="number" step="0.1" min="0" name="n" value="${r.st==='ok'?esc(r.n):''}"></label>
   <label>Origem<input name="src" value="${esc(m?.src?.[md.k]||'manual')}"></label>
   ${(()=>{const h=wpOccAt(md.org,md.k);const mw=m&&m.who&&m.who[md.k]||{};const i=wpOrgInfo(md.org);return `<label>Facção neste mês<input name="wfac" value="${esc(mw.fac||'')}" placeholder="${esc(h?h.fac+' (histórico)':'atual: '+(i.fac||'—'))}"></label><label>Líder neste mês<input name="wlead" value="${esc(mw.leader||'')}" placeholder="${esc(h?h.zeroName+' (histórico)':'atual: '+(i.leader||'—'))}"></label><label>ID do líder<input name="wleadId" value="${esc(mw.leaderId||'')}" placeholder="${esc(h?h.zeroId||'':i.leaderId||'')}"></label><p class="w3 il-muted" style="margin:0;font-size:12px">Deixe em branco para usar o Histórico (Entradas/Saídas). Atual: <b>${esc(i.fac||'—')}</b> · líder <b>${esc(i.leader||'—')}</b>.</p>`})()}
   <label class="w2">Observação do período<input name="obs" value="${esc(m?.obs?.[md.k]||'')}"></label><label>Mudança de liderança<select name="lead"><option value="">Não</option><option value="1" ${m?.lead?.[md.k]?'selected':''}>Sim</option></select></label>
  </div><div class="il-acts" style="margin-top:12px"><span style="flex:1"></span><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button class="btn primary">Salvar</button></div></div></form>`}

/* modais */
function wpModal(md){const w=wpCur();if(!w)return '';
  if(md.k==='wpficha')return wpFichaView(w,md.org,md.tab);if(md.k==='wpqg')return wpQgCard(w,md.id);if(md.k==='wpqgEdit')return wpQgForm(md);if(md.k==='wpimp')return wpImpView(w);if(md.k==='wpcell')return wpCellForm(w,md);return ''}

/* eventos */
document.addEventListener('click',e=>{if(e.target.closest('[data-wpqmv],[data-wpqreset],[data-wpqrm],[data-wpqback]'))return;const el=e.target.closest('[data-wpnew],[data-wpbulk],[data-wpbulksave],[data-wpimp],[data-wpimpmetas],[data-wpimpgo],[data-wpcell],[data-wpficha],[data-wptab],[data-wpman],[data-wpmanrm],[data-wpslots],[data-wpqv],[data-wpqgnew],[data-wpqgimp],[data-wpqg],[data-wpqgedit],[data-wpqgdel],[data-wpimgrm],[data-wpqgres],[data-wpqgcancel],[data-wplog],[data-wpdqg],[data-wpdprod],[data-wpdprodx],[data-wpapprove],[data-wpnext],[data-wpaddp],[data-wprmp],[data-wptie],[data-wptierm],[data-wptieadd],[data-wpcfgsave],[data-wpexp],[data-wpfinal],[data-wpreopen],[data-wppub],[data-wpselid],[data-wparch]');
  if(!el)return;e.preventDefault();e.stopPropagation();const d=el.dataset;const w=wpCur();
  if(d.wpnew){if(!wpCan('w_pesos','manage'))return toast('Sem permissão');const name=prompt('Nome da temporada de wipe:',wpDefaultWipe().name);if(!name)return;
    wpRun(async()=>{const base=w?{...wpDefaultWipe(),periods:wpPeriods(w),tie:w.tie,slots:w.slots,metric:w.metric,minMonths:w.minMonths,sameRule:w.sameRule||'fac'}:wpDefaultWipe();base.name=name;const id=ilNewId('wipe');await ilPut('wipes',id,base);await ilAudit('wipes',id,'criar',{},'Temporada de wipe criada: '+name);wpSetCur(id);toast('Temporada criada')});return}
  if(!w)return;
  if(d.wpselid){wpSetCur(d.wpselid);IL.wp.cfg=null;render();return}
  if(d.wpficha){ilOpen({k:'wpficha',org:d.wpficha,tab:'ficha'});return}
  if(d.wptab){const [o,t]=d.wptab.split('|');ilOpen({k:'wpficha',org:o,tab:t});return}
  if(d.wpcell){const [org,k]=d.wpcell.split('|');ilOpen({k:'wpcell',org,k});return}
  if(d.wpbulk!==undefined){IL.wp.bulk=d.wpbulk==='1'?{}:null;render();return}
  if(d.wpbulksave){const items=[];let bad=0;wpQS('[data-wpb]').forEach(inp=>{const [org,k]=inp.dataset.wpb.split('|');const r=(wpMet(w,org)?.v||{})[k];const nv=inp.value.trim();const cur=!r?'':r.st==='nao'?'N':r.st==='off'?'D':r.st==='zero'?'0':String(r.n);if(nv===cur)return;const v=nv===''?null:wpParseVal(nv);if(nv!==''&&!v){bad++;return}items.push({org,k,v})});
    if(bad)return toast(bad+' valor(es) inválido(s). Use número, 0, N, D ou vazio.');if(!items.length){IL.wp.bulk=null;render();return}
    wpRun(async()=>{await wpApplyMet(w,items,'manual (edição em massa)','Edição em massa de métricas');IL.wp.bulk=null;toast(items.length+' valores salvos')});return}
  if(d.wpimp){IL.wp.imp={};ilOpen({k:'wpimp'});return}
  if(d.wpimpgo){const st=IL.wp.imp;if(!st||!st.data)return;wpRun(async()=>{const n=await wpApplyMet(w,st.data,'importação: '+st.file,'Importação de métricas '+st.file);IL.wp.imp=null;ilClose();toast(n+' organizações atualizadas')});return}
  if(d.wpimpmetas){const items=wpFromMetas(w);if(!items.length)return toast('Nenhum dado de Metas e Monitoramento nos meses desta temporada.');
    if(!confirm(`Calcular ${w.metric==='pico'?'o pico':'a média'} mensal a partir de Metas e Monitoramento? ${items.length} valores serão gravados (sobrescreve os mesmos meses).`))return;wpRun(async()=>{const n=await wpApplyMet(w,items,'Metas e Monitoramento','Métricas trazidas do Metas e Monitoramento');toast(n+' organizações atualizadas')});return}
  if(d.wpman){const pos=+$('#wpManPos').value;const why=$('#wpManWhy').value.trim();if(!pos||pos<1)return toast('Informe a nova posição');if(!why)return toast('A justificativa é obrigatória');const s=wpRankMap(w).get(d.wpman);
    wpRun(async()=>{await wpSaveFicha(w,d.wpman,{manual:{pos,orig:s?.auto||null,prevFinal:s?.pos||null,reason:why,by:actor(),at:Date.now()}},`Prioridade manual: posição ${s?.pos} → ${pos}. Motivo: ${why}`,`Prioridade manual ${wpOrgLbl(d.wpman)}: calculada ${s?.auto}, nova ${pos}. Motivo: ${why}`);toast('Prioridade manual aplicada')});return}
  if(d.wpmanrm){const why=prompt('Motivo para voltar à posição automática:');if(!why)return;wpRun(async()=>{await wpSaveFicha(w,d.wpmanrm,{manual:null},'Prioridade manual removida. Motivo: '+why);toast('Voltou à posição automática')});return}
  if(d.wpslots){const slots={...(w.slots||{})};wpQS('[data-wpslot]').forEach(i=>slots[i.dataset.wpslot]=Math.max(0,+i.value||0));const u=wpProdUse(w);const over=WP_PRODS.filter(p=>u[p[0]].res.length+u[p[0]].conf.length>slots[p[0]]);
    if(over.length)return toast('Vagas abaixo do já reservado em: '+over.map(p=>p[1]).join(', '));wpRun(async()=>{await wpSaveWipe(w,{slots},'Vagas por produto alteradas');toast('Vagas salvas')});return}
  if(d.wpqv){IL.wp.qv=d.wpqv;render();return}
  if(d.wpqgnew){ilOpen({k:'wpqgEdit',id:null,draft:{wipe:w.id,state:'disponivel',gallery:[],prods:[]}});return}
  if(d.wpqgedit){const q=IL.wpqgs.get(d.wpqgedit);ilOpen({k:'wpqgEdit',id:q.id,draft:JSON.parse(JSON.stringify(q))});return}
  if(d.wpqg){ilOpen({k:'wpqg',id:d.wpqg});return}
  if(d.wpqgdel){const q=IL.wpqgs.get(d.wpqgdel);if(q.holder&&['reservado','confirmado'].includes(q.state))return toast('Cancele a reserva antes de excluir');if(!confirm('Excluir o QG '+q.name+' desta temporada?'))return;wpRun(async()=>{await ilDel('wpqgs',q.id);await ilAudit('wpqgs',q.id,'excluir',{},'QG de wipe excluído: '+q.name);ilClose();toast('QG excluído')});return}
  if(d.wpqgimp){const have=new Set([...IL.wpqgs.values()].filter(x=>x.wipe===w.id&&x.srcQg).map(x=>x.srcQg));const src=[...IL.qgs.values()].filter(q=>!have.has(q.id));if(!src.length)return toast('Todos os QGs atuais já estão no catálogo');
    if(!confirm(`Copiar ${src.length} QGs do cadastro atual para o catálogo desta temporada? Os registros originais não são alterados.`))return;
    wpRun(async()=>{for(const q of src){const id=ilNewId('wq');const pt=(q.points||[]).find(p=>p.t==='Local')||(q.points||[])[0];await ilPut('wpqgs',id,{wipe:w.id,name:q.name||q.code||'QG',local:q.local||'',cds:pt?pt.c:'',img:q.img||'',gallery:[],desc:'',prods:[],notes:q.notes||'',state:'disponivel',holder:null,neg:'',srcQg:q.id,createdAt:Date.now()})}
      await ilAudit('wpqgs',w.id,'importar',{},`${src.length} QGs copiados do cadastro atual`);toast(src.length+' QGs copiados')});return}
  if(d.wpimgrm){const md=IL.modal;if(md&&md.draft){if(md.draft.img===d.wpimgrm)md.draft.img=(md.draft.gallery||[]).shift()||'';else md.draft.gallery=(md.draft.gallery||[]).filter(g=>g!==d.wpimgrm);ilModalRender()}return}
  if(d.wpqgres){wpRun(async()=>{await wpReserveQg(w,d.wpqgres,$('#wpQgOrg').value,$('#wpQgSt').value)});return}
  if(d.wpqgcancel){if(!confirm('Cancelar a reserva deste QG?'))return;wpRun(async()=>{await wpReserveQg(w,d.wpqgcancel,null,'disponivel')});return}
  if(d.wplog){const t=$('#wpLogT').value.trim();if(!t)return;wpRun(async()=>{await wpSaveFicha(w,d.wplog,{},t);toast('Registrado')});return}
  if(d.wpdqg){const qid=$('#wpDQ').value;if(!qid)return toast('Escolha o QG');wpRun(async()=>{await wpReserveQg(w,qid,d.wpdqg,$('#wpDA').value)});return}
  if(d.wpdprod){wpRun(async()=>{await wpReserveProd(w,d.wpdprod,$('#wpDP').value,$('#wpDA').value)});return}
  if(d.wpdprodx){if(!confirm('Cancelar o produto reservado?'))return;wpRun(async()=>{await wpSaveFicha(w,d.wpdprodx,{prod:null},'Reserva de produto cancelada');toast('Produto liberado')});return}
  if(d.wpapprove){const f=wpFicha(w,d.wpapprove)||{};const q=[...IL.wpqgs.values()].find(x=>x.wipe===w.id&&x.holder===d.wpapprove&&['reservado','confirmado'].includes(x.state));
    if(!q||!f.prod)return toast('Reserve QG e produto antes de aprovar');if(!confirm(`Aprovar a distribuição de ${wpOrgLbl(d.wpapprove)}: ${q.name} + ${WP_PN[f.prod.k]}?`))return;
    wpRun(async()=>{if(q.state!=='confirmado')await wpReserveQg(w,q.id,d.wpapprove,'confirmado');await wpSaveFicha(w,d.wpapprove,{status:'confirmada',prod:{...f.prod,st:'confirmado'},def:{...(wpFicha(w,d.wpapprove)?.def||{}),qg:q.id,approver:actor()}},`Distribuição aprovada: ${q.name} + ${WP_PN[f.prod.k]}`);toast('Distribuição aprovada')});return}
  if(d.wpnext){const {rk,cur}=wpQueue(w);const i=rk.findIndex(s=>s.org===cur);const nx=rk.slice(i+1).find(s=>!wpQueue(w).done(s.org))||null;const why=prompt('Motivo para avançar para a próxima organização:','Escolha registrada');if(!why)return;
    wpRun(async()=>{await wpSaveWipe(w,{[wpQK()]:{...(w[wpQK()]||{}),cur:nx?nx.org:null,log:[...((w[wpQK()]&&w[wpQK()].log)||[]),{at:Date.now(),by:actor(),t:`${cur?wpOrgLbl(cur):'—'} → ${nx?wpOrgLbl(nx.org):'fim'}: ${why}`}].slice(-300)}},'Fila de escolha avançada');toast('Fila avançada')});return}
  const C=IL.wp.cfg;
  if(d.wpaddp){const v=$('#wpNewP').value;if(!v)return toast('Escolha o mês');if(C.periods.find(p=>p.k===v))return toast('Mês já incluído');C.periods.push({k:v,w:0});C.periods.sort((a,b)=>a.k.localeCompare(b.k));render();return}
  if(d.wprmp){C.periods.splice(+d.wprmp,1);render();return}
  if(d.wptie){const [i,dir]=d.wptie.split('|').map(Number);const j=i+dir;if(j<0||j>=C.tie.length)return;[C.tie[i],C.tie[j]]=[C.tie[j],C.tie[i]];render();return}
  if(d.wptierm){C.tie.splice(+d.wptierm,1);render();return}
  if(d.wptieadd){const v=$('#wpTieAdd').value;if(v)C.tie.push(v);render();return}
  if(d.wpcfgsave){const sum=Math.round(C.periods.reduce((s,p)=>s+(+p.w||0),0)*100)/100;if(sum!==100)return toast('A soma dos pesos precisa ser 100% (está em '+sum+'%)');
    wpRun(async()=>{await wpSaveWipe(w,{name:C.name,due:C.due,metric:C.metric,minMonths:+C.minMonths||1,sameRule:C.sameRule||'fac',periods:C.periods.map(p=>({k:p.k,w:+p.w})),tie:C.tie},'Configurações do wipe: '+C.periods.map(p=>wpPLabel(p.k)+' '+p.w+'%').join(', '));IL.wp.cfg=null;toast('Configurações salvas')});return}
  if(d.wpexp){d.wpexp==='xls'?wpExportXls(w):wpExportPdf(w);return}
  if(d.wpfinal){const r=wpReportData(w);if(!confirm(`Finalizar o planejamento?\n${r.conf.length} confirmadas · ${r.pend.length} pendentes · ${r.conflicts.length} conflitos.\nDepois de finalizado, o planejamento fica somente leitura até reabrir.`))return;
    wpRun(async()=>{await wpSaveWipe(w,{status:'finalizado',finalAt:Date.now(),finalBy:actor(),snapshot:{rank:wpRanking(w).map(s=>({org:s.org,pos:s.pos,auto:s.auto,score:s.score})),rows:r.rows}},'Planejamento finalizado');toast('Planejamento finalizado')});return}
  if(d.wpreopen){if(!confirm('Reabrir o planejamento para edição?'))return;wpRun(async()=>{await wpSaveWipe(w,{status:'planejamento'},'Planejamento reaberto');toast('Reaberto')});return}
  if(d.wparch){const x=IL.wipes.get(d.wparch);if(!confirm('Arquivar '+x.name+'? As informações continuam disponíveis para consulta.'))return;wpRun(async()=>{await wpSaveWipe(x,{status:'arquivado',archAt:Date.now()},'Temporada arquivada');toast('Arquivado')});return}
  if(d.wppub){wpPublish(w);return}
},true);
document.addEventListener('change',e=>{const t=e.target;
  if(t.matches('[data-wpsel]')){wpSetCur(t.value);IL.wp.cfg=null;render();return}
  if(t.matches('[data-wpf]')){IL.wp[t.dataset.wpf]=t.value;render();return}
  if(t.matches('[data-wpc]')&&IL.wp.cfg){IL.wp.cfg[t.dataset.wpc]=t.value;return}
  if(t.matches('[data-wpw]')&&IL.wp.cfg){IL.wp.cfg.periods[+t.dataset.wpw].w=+t.value||0;render();return}
  if(t.matches('[data-wpimpfile]')&&t.files[0]){const w=wpCur();IL.wp.imp={reading:true};wpImpFile(w,t.files[0]).catch(er=>{IL.wp.imp={err:er.message||String(er)}}).then(()=>ilModalRender());return}
  if(t.matches('[data-wpimg]')&&t.files.length){const md=IL.modal;(async()=>{for(const f of t.files){if(!/^image\//.test(f.type))continue;const data=await ilShrinkImg(f,1100);const id=ilNewId('img');await IL.db.doc('ilimgs/'+id).set({data,wipe:true,at:Date.now(),by:actor()});IL_IMG[id]=data;
    if(t.dataset.wpimg==='main'){if(md.draft.img)(md.draft.gallery=md.draft.gallery||[]).unshift(md.draft.img);md.draft.img=id}else(md.draft.gallery=md.draft.gallery||[]).push(id)}ilModalRender()})().catch(wpErr);return}
},true);
document.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-wpq]')){IL.wp[t.dataset.wpq]=t.value;clearTimeout(IL.wp.t);IL.wp.t=setTimeout(()=>{const p=t.selectionStart;render();const n=$(`[data-wpq="${t.dataset.wpq}"]`);if(n){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}},180)}},true);
document.addEventListener('submit',e=>{const f=e.target;if(!['wpQgF','wpFichaF','wpCellF'].includes(f.id))return;e.preventDefault();e.stopPropagation();const w=wpCur();if(!w)return;const fd=new FormData(f);
  if(f.id==='wpQgF'){const md=IL.modal;const q=md.draft;const next={...q,name:fd.get('name').trim(),local:fd.get('local').trim(),cds:fd.get('cds').trim(),desc:fd.get('desc').trim(),notes:fd.get('notes').trim(),neg:fd.get('neg'),prods:fd.getAll('prods'),wipe:w.id,updatedAt:Date.now()};delete next.id;
    if(!next.name)return toast('Informe o nome');if(!next.state)next.state='disponivel';
    wpRun(async()=>{const id=md.id||ilNewId('wq');const old=IL.wpqgs.get(id);await ilPut('wpqgs',id,next);await ilAudit('wpqgs',id,old?'editar':'criar',ilDiff(old,next,['name','local','cds','desc','prods','notes','neg','img','gallery']),old?'QG de wipe editado':'QG de wipe criado: '+next.name);IL.modal={k:'wpqg',id};toast('QG salvo')});return}
  if(f.id==='wpFichaF'){const org=f.dataset.org;const old=wpFicha(w,org)||{};const st=fd.get('status');if(st==='confirmada'&&old.status!=='confirmada'&&!wpCan('w_org','approve'))return toast('Só quem aprova distribuições pode confirmar');
    const patch={status:st,att:fd.get('att'),part:fd.get('part')!=='0',pref:{q1:fd.get('q1'),q2:fd.get('q2'),q3:fd.get('q3'),p1:fd.get('p1'),p2:fd.get('p2'),p3:fd.get('p3'),keepQ:fd.get('keepQ'),keepP:fd.get('keepP'),obs:fd.get('pobs').trim()},
      def:{...(old.def||{}),name:fd.get('dname').trim(),leader:fd.get('dleader').trim(),leaderId:fd.get('dleaderId').trim(),favela:(fd.get('dfavela')||'').trim(),members:fd.get('dmembers')===''?null:+fd.get('dmembers'),obs:fd.get('dobs').trim()}};
    const ch=[];if(st!==(old.status||'aguardando'))ch.push('status: '+(WP_OST.find(o=>o[0]===st)||[])[1]);if(JSON.stringify(patch.pref)!==JSON.stringify(old.pref||null))ch.push('preferências');if(JSON.stringify(patch.def)!==JSON.stringify(old.def||null))ch.push('definição');if(patch.att!==(old.att||''))ch.push('atendimento');if(patch.part!==(old.part!==false))ch.push(patch.part?'voltou a participar':'fora do wipe');
    wpRun(async()=>{await wpSaveFicha(w,org,patch,ch.length?'Ficha atualizada: '+ch.join(', '):null,'Ficha de wipe '+wpOrgLbl(org));toast('Ficha salva')});return}
  if(f.id==='wpCellF'){const md=IL.modal;const st=fd.get('st');const n=fd.get('n');let v=null;if(st==='ok'){if(n===''||isNaN(+n))return toast('Informe o valor');v=+n===0?{st:'zero',n:0}:{st:'ok',n:+n}}else if(st)v={st,n:st==='zero'?0:null};
    wpRun(async()=>{const id=w.id+'__'+md.org;const old=IL.wpmet.get(id);const b=old?JSON.parse(JSON.stringify(old)):{wipe:w.id,org:md.org,v:{},obs:{},lead:{},src:{}};delete b.id;b.v=b.v||{};b.obs=b.obs||{};b.lead=b.lead||{};b.src=b.src||{};
      if(v)b.v[md.k]=v;else delete b.v[md.k];b.src[md.k]=fd.get('src').trim()||'manual';const ob=fd.get('obs').trim();if(ob)b.obs[md.k]=ob;else delete b.obs[md.k];if(fd.get('lead'))b.lead[md.k]=true;else delete b.lead[md.k];b.who=b.who||{};const wf=fd.get('wfac').trim(),wl=fd.get('wlead').trim(),wi=fd.get('wleadId').trim();if(wf||wl||wi)b.who[md.k]={fac:wf,leader:wl,leaderId:wi};else delete b.who[md.k];b.at=Date.now();b.by=actor();
      await ilPut('wpmet',id,b);await ilAudit('wpmet',id,old?'editar':'criar',{[md.k]:[old?.v?.[md.k]||null,v]},`Métrica ${wpOrgLbl(md.org)} ${wpPLabel(md.k)}`);ilClose();toast('Métrica salva')});return}
},true);

/* publicação */
async function wpPublish(w){if(!wpCan('w_plan','publish'))return toast('Sem permissão para publicar');if(w.status!=='finalizado')return toast('Finalize o planejamento antes de publicar');
  const r=wpReportData(w);const ok=r.conf.filter(x=>!x.miss.includes('QG')&&!x.miss.includes('produto'));
  if(r.conflicts.length)return toast('Resolva os conflitos antes de publicar');if(!ok.length)return toast('Nenhuma organização confirmada com QG e produto');
  const t=prompt(`Publicar a nova temporada vai atualizar ${ok.length} organizações no cadastro operacional (nome, produto, QG e líder).\nUm backup completo do cadastro atual será salvo antes.\n\nDigite PUBLICAR para confirmar:`);if(t!=='PUBLICAR')return toast('Publicação cancelada');
  await wpRun(async()=>{const bid=w.id+'__'+Date.now();const snap={wipe:w.id,at:Date.now(),by:actor(),orgs:[...IL.orgs.values()].map(o=>JSON.parse(JSON.stringify(o))),qgs:[...IL.qgs.values()].map(q=>JSON.parse(JSON.stringify(q)))};
    await ilPut('wpbackup',bid,snap);let n=0;
    for(const x of ok){const o=IL.orgs.get(x.org);if(!o)continue;const f=wpFicha(w,x.org);const q=[...IL.wpqgs.values()].find(z=>z.wipe===w.id&&z.holder===x.org&&z.state==='confirmado');const pk=f.prod.k;
      const next={...o,fac:(f.def&&f.def.name)||o.fac,seg:WP_PN[pk]==='Munições'?'Munição':WP_PN[pk],qg:q?q.name:o.qg,local:q&&q.local?q.local:o.local,zero:{...(o.zero||{}),name:(f.def&&f.def.leader)||o.zero?.name||'',id:(f.def&&f.def.leaderId)||o.zero?.id||''},
        wipeFrom:{wipe:w.id,name:w.name,at:Date.now(),backup:bid,prev:{fac:o.fac||'',seg:o.seg||'',qg:(typeof ilQgNameOf==='function'?ilQgNameOf(o):'')||'',local:o.local||'',zero:o.zero||null}},updatedAt:Date.now(),editedAt:Date.now()};delete next.id;
      await ilPut('orgs',x.org,next);await ilAudit('orgs',x.org,'wipe',ilDiff(o,next,['fac','seg','qg','local','zero']),'Publicação do wipe '+w.name);n++}
    await wpSaveWipe(w,{status:'publicado',pubAt:Date.now(),pubBy:actor(),backup:bid,pubCount:n},'Nova temporada publicada: '+n+' organizações atualizadas');toast(n+' organizações atualizadas · backup salvo')})}

/* mover na fila (só CLEVEL e Responsável Geral) */
async function wpQSave(w,order,msg){await wpSaveWipe(w,{[wpQK()]:{...(w[wpQK()]||{}),order,log:[...((w[wpQK()]&&w[wpQK()].log)||[]),{at:Date.now(),by:actor(),t:msg}].slice(-300)}},'Ordem da fila de escolha alterada')}
function wpQMove(org,to){const w=wpCur();if(!w||!wpCanMoveQ())return toast('Só CLEVEL e Responsável Geral podem mover a fila');const {rk}=wpQueue(w);const ids=rk.map(s=>s.org);const i=ids.indexOf(org);if(i<0)return;
  let j=typeof to==='number'?to:i;if(j<0||j>=ids.length||j===i)return;ids.splice(i,1);ids.splice(j,0,org);wpRun(()=>wpQSave(w,ids,`${wpOrgLbl(org)}: posição ${i+1} → ${j+1}`))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wpqmv],[data-wpqreset]');if(!b)return;e.preventDefault();e.stopPropagation();const w=wpCur();if(!w)return;
  if(b.dataset.wpqreset){if(!wpCanMoveQ())return;if(!confirm('Voltar a fila para a ordem do ranking?'))return;wpRun(()=>wpQSave(w,[],'Fila voltou para a ordem do ranking'));return}
  const [org,d]=b.dataset.wpqmv.split('|');const {rk}=wpQueue(w);const ids=rk.map(s=>s.org);const i=ids.indexOf(org);
  /* sobe/desce entre os que aguardam atendimento */
  const wait=[...document.querySelectorAll('[data-wpqorg]')].map(x=>x.dataset.wpqorg);const k=wait.indexOf(org);const tgt=wait[k+(+d)];if(!tgt)return;wpQMove(org,ids.indexOf(tgt))},true);
document.addEventListener('dragstart',e=>{const t=e.target.closest&&e.target.closest('[data-wpqorg]');if(!t)return;e.dataTransfer.setData('text/plain',t.dataset.wpqorg);e.dataTransfer.effectAllowed='move';t.classList.add('wp-dragging')});
document.addEventListener('dragend',e=>{document.querySelectorAll('.wp-dragging,.wp-over').forEach(x=>x.classList.remove('wp-dragging','wp-over'))});
document.addEventListener('dragover',e=>{const t=e.target.closest&&e.target.closest('[data-wpqorg]');if(!t)return;e.preventDefault();document.querySelectorAll('.wp-over').forEach(x=>x!==t&&x.classList.remove('wp-over'));t.classList.add('wp-over')});
document.addEventListener('drop',e=>{const t=e.target.closest&&e.target.closest('[data-wpqorg]');if(!t)return;e.preventDefault();const org=e.dataTransfer.getData('text/plain');if(!org||org===t.dataset.wpqorg)return;
  const w=wpCur();const ids=wpQueue(w).rk.map(s=>s.org);wpQMove(org,ids.indexOf(t.dataset.wpqorg))});

document.addEventListener('click',e=>{const b=e.target.closest('[data-wpfq]');if(!b)return;e.preventDefault();e.stopPropagation();IL.wp.fq=b.dataset.wpfq;render()},true);

document.addEventListener('click',e=>{const b=e.target.closest('[data-wpqrm],[data-wpqback]');if(!b)return;e.preventDefault();e.stopPropagation();const w=wpCur();if(!w||!wpCanMoveQ())return toast('Só CLEVEL e Responsável Geral podem alterar a fila');
  const K=wpQK();const Q=w[K]||{};const nome=K==='queueFav'?'Prioridade Favela':'Prioridade QG';const set=new Set(Q.removed||[]);let org,msg;
  if(b.dataset.wpqrm){org=b.dataset.wpqrm;if(!confirm(`Remover ${wpOrgLbl(org)} da fila ${nome}? Ela continua na outra fila e pode voltar depois.`))return;set.add(org);msg=`${wpOrgLbl(org)} removida da fila`}
  else{org=b.dataset.wpqback;set.delete(org);msg=`${wpOrgLbl(org)} voltou para a fila`}
  const next={...Q,removed:[...set],log:[...(Q.log||[]),{at:Date.now(),by:actor(),t:msg}].slice(-300)};if(Q.cur===org)next.cur=null;
  wpRun(()=>wpSaveWipe(w,{[K]:next},msg+' ('+nome+')'))},true);

/* ================= SEASON 4 ================= */
var WP_S4_SEED=[{"fac": "7Ref", "ticket": "https://discord.com/channels/1296471099705393172/1577784779619704994", "lider": "Hyper", "existente": "Sim", "contrato": "Sim", "s1": "Armas", "s2": "", "s3": "", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "Beyblade", "ticket": "https://discord.com/channels/1296471099705393172/1577782721147707433", "lider": "Lucas B.", "existente": "Sim", "contrato": "Sim", "s1": "Munição", "s2": "Armas", "s3": "", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "TLDK", "ticket": "https://discord.com/channels/1296471099705393172/1577782561139195988", "lider": "Skye", "existente": "Sim", "contrato": "Sim", "s1": "Lavagem", "s2": "", "s3": "", "tipo": "QG", "cont": null, "entregue": "Não"}, {"fac": "Paquistão", "ticket": "https://discord.com/channels/1296471099705393172/1578095621292695603", "lider": "Duda", "existente": "Sim", "contrato": "Não", "s1": "Munição", "s2": "Desmanche", "s3": "", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "Grécia", "ticket": "https://discord.com/channels/1296471099705393172/1577784779619704994", "lider": "Krawk", "existente": "Sim", "contrato": "Não", "s1": "Armas", "s2": "Munição", "s3": "Contrabando", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "Balaclav", "ticket": "https://discord.com/channels/1296471099705393172/1577891253591482378", "lider": "Lary B.", "existente": "Sim", "contrato": "Não", "s1": "Munição", "s2": "Lavagem", "s3": "", "tipo": "Favela", "cont": 42, "entregue": "Não"}, {"fac": "Ballack / Zero1", "ticket": "https://discord.com/channels/1296471099705393172/1577781692905562132", "lider": "Zara", "existente": "Sim", "contrato": "Não", "s1": "Lavagem", "s2": "", "s3": "", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "Tropa du7", "ticket": "https://discord.com/channels/1296471099705393172/1577804779542024194", "lider": "Jotta", "existente": "Sim", "contrato": "Não", "s1": "Lavagem", "s2": "", "s3": "", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "Shadows / Real Mancini", "ticket": "https://discord.com/channels/1296471099705393172/1577885608305631398", "lider": "Ruby", "existente": "Sim", "contrato": "Não", "s1": "Armas", "s2": "Munição", "s3": "", "tipo": "Favela", "cont": null, "entregue": "Não"}, {"fac": "Blue Dragons", "ticket": "https://discord.com/channels/1296471099705393172/1577781025294258358", "lider": "Patroa Z.", "existente": "Sim", "contrato": "Não", "s1": "Lavagem", "s2": "", "s3": "", "tipo": "QG", "cont": null, "entregue": "Não"}, {"fac": "EQP 302", "ticket": "https://discord.com/channels/1296471099705393172/1577781344958808187", "lider": "Noelle", "existente": "Sim", "contrato": "Não", "s1": "Desmanche", "s2": "Contrabando", "s3": "", "tipo": "QG", "cont": null, "entregue": "Não"}, {"fac": "Black Honey", "ticket": "https://discord.com/channels/1296471099705393172/1577781500999508028", "lider": "Aurora", "existente": "Sim", "contrato": "Não", "s1": "Munição", "s2": "Contrabando", "s3": "", "tipo": "QG", "cont": null, "entregue": "Não"}, {"fac": "400k", "ticket": "https://discord.com/channels/1296471099705393172/1577781228847759621", "lider": "Isa", "existente": "Sim", "contrato": "Não", "s1": "Armas", "s2": "", "s3": "", "tipo": "QG", "cont": 50, "entregue": "Não"}, {"fac": "Tokyo", "ticket": "https://discord.com/channels/1296471099705393172/1577864621577216031", "lider": "Melina", "existente": "Sim", "contrato": "Não", "s1": "Armas", "s2": "", "s3": "", "tipo": "QG", "cont": null, "entregue": "Não"}, {"fac": "Dimaloka", "ticket": "https://discord.com/channels/1296471099705393172/1577788052099694632", "lider": "Babi D.", "existente": "Sim", "contrato": "Não", "s1": "Desmanche", "s2": "", "s3": "", "tipo": "QG", "cont": null, "entregue": "Não"}, {"fac": "Saint", "ticket": "https://discord.com/channels/1296471099705393172/1577832684829540362", "lider": "Triz", "existente": "Sim", "contrato": "Não", "s1": "Munição", "s2": "", "s3": "", "tipo": "", "cont": null, "entregue": "Não"}, {"fac": "Imperial", "ticket": "https://discord.com/channels/1296471099705393172/1577837906016608278", "lider": "Brunin", "existente": "Sim", "contrato": "Não", "s1": "", "s2": "", "s3": "", "tipo": "", "cont": null, "entregue": "Não"}, {"fac": "Yokai", "ticket": "https://discord.com/channels/1296471099705393172/1577879533032579072", "lider": "Medusa", "existente": "Sim", "contrato": "Não", "s1": "Lavagem", "s2": "", "s3": "", "tipo": "", "cont": null, "entregue": "Não"}, {"fac": "Tropa do Japão", "ticket": "https://discord.com/channels/797161980442968066/1576002993122320435", "lider": "Rafaela", "existente": "Não", "contrato": "Não", "s1": "Drogas", "s2": "Munição", "s3": "", "tipo": "", "cont": 60, "entregue": "Não"}, {"fac": "?", "ticket": "https://discord.com/channels/797161980442968066/1577906731760226426", "lider": "Dani", "existente": "Não", "contrato": "Não", "s1": "", "s2": "", "s3": "", "tipo": "", "cont": null, "entregue": "Não"}, {"fac": "Nova Era", "ticket": "https://discord.com/channels/797161980442968066/1577336769769242675", "lider": "Patroa R.", "existente": "Não", "contrato": "Não", "s1": "Desmanche", "s2": "", "s3": "", "tipo": "", "cont": 23, "entregue": "Não"}, {"fac": "Dinastia", "ticket": "https://discord.com/channels/797161980442968066/1577782514431303751", "lider": "Vicky", "existente": "Não", "contrato": "Não", "s1": "Armas", "s2": "Munição", "s3": "", "tipo": "", "cont": 29, "entregue": "Não"}, {"fac": "Tropa do Gordo", "ticket": "https://discord.com/channels/797161980442968066/1577824664351277166", "lider": "Brayan", "existente": "Não", "contrato": "Não", "s1": "Armas", "s2": "Munição", "s3": "Contrabando", "tipo": "", "cont": 23, "entregue": "Não"}];
var WP_S4_STORE='https://oasisgrouprp.centralcart.ai/';
IL.wps4=new Map();IL.wp.s4q='';IL.wp.s4f='';
function wpS4Can(){return S.canWrite!==false&&(ilCanP('w_org','edit')||['clevel','ig'].includes(ilMyRank()))}
function wpS4Head(m){return `<div class="il-ph"><span class="aic" style="background:${m.c}">${m.ab}</span><div><h2 class="t">${esc(m.name)}</h2><p>${esc(m.d)}</p></div><span class="sp"></span><a class="btn ghost" href="${WP_S4_STORE}" target="_blank" rel="noopener">🛒 Loja Central Cart</a></div>`}
var WP_S4_SEG=['Armas','Munição','Lavagem','Contrabando','Drogas','Desmanche','Médico Ilegal','Gueto','Mercado Oculto'];
function wpS4L(){return IL.wp.s4list||'s4'}
function wpS4Rows(){return [...IL.wps4.values()].filter(r=>(r.list||'s4')===wpS4L()).sort((a,b)=>(a.ord||0)-(b.ord||0)||String(a.fac).localeCompare(b.fac,'pt'))}
async function wpS4Seed(){if([...IL.wps4.values()].some(r=>(r.list||'s4')==='s4')||!wpS4Can()||IL.wp.s4seeding||IL.loaded.wps4!==true)return;IL.wp.s4seeding=true;
  try{for(let i=0;i<WP_S4_SEED.length;i++){const id='s4_'+String(i+1).padStart(2,'0');if(!IL.wps4.has(id))await ilPut('wps4',id,{...WP_S4_SEED[i],ord:i+1,createdAt:Date.now()})}await ilAudit('wps4','s4','importar',{},'Season 4: '+WP_S4_SEED.length+' facções carregadas da planilha')}catch(e){wpErr(e)}IL.wp.s4seeding=false}
function wpS4Page(){const can=wpS4Can();const q=ilKey(IL.wp.s4q);const f=IL.wp.s4f;const all=wpS4Rows();
  const list=all.filter(r=>(!q||ilKey([r.fac,r.lider,r.s1,r.s2,r.s3].join(' ')).includes(q))&&(!f||(f==='favela'&&r.tipo==='Favela')||(f==='qg'&&r.tipo==='QG')||(f==='semtipo'&&!r.tipo)||(f==='contrato'&&r.contrato==='Sim')||(f==='pend'&&r.entregue!=='Sim')));
  const n=fn=>all.filter(fn).length;const k=(l,v)=>`<div class="wp-k"><small>${l}</small><b class="tnum">${v}</b></div>`;
  const sel=(r,key,opts,ph)=>can?`<select class="wp-s4in" data-s4="${r.id}|${key}">${ph!=null?`<option value="">${ph}</option>`:''}${opts.map(o=>`<option ${r[key]===o?'selected':''}>${o}</option>`).join('')}</select>`:esc(r[key]||'—');
  const yn=(r,key)=>can?`<select class="wp-s4in wp-yn ${r[key]==='Sim'?'yes':''}" data-s4="${r.id}|${key}"><option ${r[key]==='Sim'?'selected':''}>Sim</option><option ${r[key]!=='Sim'?'selected':''}>Não</option></select>`:`<span class="${r[key]==='Sim'?'wp-yes':'il-muted'}">${esc(r[key]||'Não')}</span>`;
  const txt=(r,key,w,t)=>can?`<input class="wp-s4in" ${t?`type="${t}" min="0"`:''} style="width:${w}" data-s4="${r.id}|${key}" value="${esc(r[key]??'')}">`:esc(r[key]??'—');
  return `<div class="wp-kpis">${k('Facções',all.length)}${k('Existentes',n(r=>r.existente==='Sim'))}${k('Com contrato',n(r=>r.contrato==='Sim'))}${k('Favela',n(r=>r.tipo==='Favela'))}${k('QG',n(r=>r.tipo==='QG'))}${k('Sem definição',n(r=>!r.tipo))}${k('Contingente total',all.reduce((a,r)=>a+(+r.cont||0),0))}${k('Entregues',n(r=>r.entregue==='Sim')+'/'+all.length)}</div>
  <div class="il-flt"><input type="search" data-wpq="s4q" placeholder="Buscar facção, líder ou segmento…" value="${esc(IL.wp.s4q)}" style="max-width:280px">
   <div class="il-tabs" style="margin:0">${[['','Todas'],['favela','Favela'],['qg','QG'],['semtipo','Sem definição'],['contrato','Com contrato'],['pend','Não entregues']].map(([v,l])=>`<button data-s4f="${v}" aria-pressed="${f===v}">${l}</button>`).join('')}</div><span style="flex:1"></span>
   ${can?'<button class="btn primary" data-s4add="1">+ Adicionar facção</button>':''}</div>
  <div class="il-tw"><table class="il-tbl wp-s4"><thead><tr><th>Facção</th><th>Ticket</th><th>Líder</th><th>Existente</th><th>Contrato</th><th>Segmento 1</th><th>Segmento 2</th><th>Segmento 3</th><th>Favela ou QG</th><th>Contingente</th><th>Entregue</th>${can?'<th></th>':''}</tr></thead><tbody>
  ${list.map(r=>`<tr class="${r.entregue==='Sim'?'wp-s4done':''}"><td>${txt(r,'fac','150px')}</td><td>${r.ticket?`<a class="btn sm ghost" href="${esc(r.ticket)}" target="_blank" rel="noopener" title="${esc(r.ticket)}">Abrir ticket</a>`:''}${can?` <button class="btn sm ghost" data-s4tk="${r.id}" title="Editar link do ticket">✎</button>`:''}</td><td>${txt(r,'lider','110px')}</td><td>${yn(r,'existente')}</td><td>${yn(r,'contrato')}</td>
   <td>${sel(r,'s1',WP_S4_SEG,'—')}</td><td>${sel(r,'s2',WP_S4_SEG,'—')}</td><td>${sel(r,'s3',WP_S4_SEG,'—')}</td><td>${sel(r,'tipo',['Favela','QG'],'—')}</td><td>${txt(r,'cont','70px','number')}</td><td>${yn(r,'entregue')}</td>${can?`<td><button class="btn sm ghost wp-qx" data-s4del="${r.id}" title="Remover">✕</button></td>`:''}</tr>`).join('')||`<tr><td colspan="12" class="il-muted">${all.length?'Nada neste filtro.':(wpS4L()==='sol'?'Nenhuma solicitação ainda. Use “+ Adicionar facção”.':'Carregando facções da planilha…')}</td></tr>`}</tbody></table></div>
  <p class="il-muted" style="font-size:12.5px">As alterações são salvas automaticamente ao sair do campo.</p>`}
async function wpS4Set(id,key,val){const o=IL.wps4.get(id);if(!o||!wpS4Can())return;if(key==='cont')val=val===''?null:Math.max(0,+val||0);if((o[key]??'')===(val??''))return;
  const next={...o,[key]:val,updatedAt:Date.now(),by:actor()};delete next.id;try{await ilPut('wps4',id,next);await ilAudit('wps4',id,'editar',{[key]:[o[key]??null,val]},`Season 4 · ${o.fac||'facção'}: ${key}`);toast('Salvo')}catch(e){wpErr(e)}render()}
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!t.matches('[data-s4]'))return;const [id,key]=t.dataset.s4.split('|');wpS4Set(id,key,t.value.trim())},true);
document.addEventListener('keydown',e=>{const t=e.target;if(t.matches&&t.matches('input[data-s4]')&&e.key==='Enter'){e.preventDefault();t.blur()}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-s4f],[data-s4add],[data-s4del],[data-s4tk]');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.s4f!==undefined){IL.wp.s4f=b.dataset.s4f;render();return}if(!wpS4Can())return toast('Sem permissão');
  if(b.dataset.s4add){const fac='';const id=ilNewId('s4');IL.wp.s4q='';IL.wp.s4f='';const ord=Math.max(0,...wpS4Rows().map(r=>r.ord||0))+1;
    ilPut('wps4',id,{list:wpS4L(),fac:fac.trim(),ticket:'',lider:'',existente:'Não',contrato:'Não',s1:'',s2:'',s3:'',tipo:'',cont:null,entregue:'Não',ord,createdAt:Date.now(),by:actor()}).then(()=>ilAudit('wps4',id,'criar',{},(wpS4L()==='sol'?'Solicitações S4':'Season 4')+': linha adicionada')).then(()=>{render();IL.wp.s4focus={id,until:Date.now()+3000};render()}).catch(wpErr);return}
  if(b.dataset.s4tk){const o=IL.wps4.get(b.dataset.s4tk);const v=prompt('Link do ticket (Discord):',o.ticket||'');if(v===null)return;wpS4Set(o.id,'ticket',v.trim());return}
  if(b.dataset.s4del){const o=IL.wps4.get(b.dataset.s4del);if(!confirm(`Remover ${o.fac||'esta facção'} da Season 4?`))return;ilDel('wps4',o.id).then(()=>ilAudit('wps4',o.id,'excluir',{},'Season 4: facção removida '+(o.fac||''))).then(()=>{toast('Removida');render()}).catch(wpErr)}},true);
