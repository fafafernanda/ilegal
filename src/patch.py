import re,sys
f=open('orig.html').read()
css=open('il.css').read(); js=open('il.js').read()+'\n'+open('wipe.js').read()+'\n'+open('side.js').read()+'\n'+open('cols.js').read()+'\n'+open('metpaste.js').read()+'\n'+open('tables.js').read()+'\n'+open('personal.js').read()
def rep(old,new,count=1):
    global f
    n=f.count(old)
    if n!=count: sys.exit(f'PATCH FAIL ({n}): {old[:80]}')
    f=f.replace(old,new)
rep('<title>Painel Oasis</title>','<title>Painel Oasis — Ilegal</title>')
# areas
i=f.find('const AREAS=[');j=f.find('const CAT=Object.fromEntries',i)
f=f[:i]+"""const AREAS=[
 {id:'org',name:'Organizações',c:'#5b8def',ab:'ORG',cat:'gestao'},
 {id:'qg',name:'QGs e CDS',c:'#22c55e',ab:'CDS',cat:'gestao'},
 {id:'itens',name:'Itens e Craft',c:'#f2b01e',ab:'ITM',cat:'gestao'},
 {id:'eco',name:'Economia e Valores',c:'#ec4899',ab:'ECO',cat:'gestao'},
 {id:'vip',name:'VIPs e Benefícios',c:'#fb7a2c',ab:'VIP',cat:'gestao'},
 {id:'hist',name:'Histórico (Entradas/Saídas)',c:'#8e96bd',ab:'HIS',cat:'gestao'},
 {id:'metas',name:'Metas e Monitoramento',c:'#eab308',ab:'MET',cat:'gestao'},
 {id:'fin',name:'Financeiro e Ranking',c:'#14b8a6',ab:'FIN',cat:'gestao'},
 {id:'rel',name:'Relatórios',c:'#a78bfa',ab:'REL',cat:'gestao'},
 {id:'adm',name:'Administração',c:'#fb7a2c',ab:'ADM',cat:'equipe'},
 {id:'cfg',name:'Configurações',c:'#8b7dff',ab:'CFG',cat:'equipe'},
 {id:'mapas',name:'Mapas (Ilegal)',c:'#f0525b',ab:'MAP',cat:'equipe',subs:['QGs','Farm e rotas','Lojas e ações','Geral']},
 {id:'sys',name:'Sistemas',c:'#06b6d4',ab:'SYS',cat:'equipe'},
 {id:'evt',name:'Eventos e Missões',c:'#eab308',ab:'EVT',cat:'equipe'},
 {id:'bug',name:'Bugs e Ajustes',c:'#c25cf6',ab:'BUG',cat:'equipe'},
 {id:'out',name:'Outros',c:'#4f8cff',ab:'OUT',cat:'equipe'}];
const CATS=[{id:'gestao',name:'Gestão do Ilegal',c:'#3cc8ef',d:'Organizações, QGs, itens, VIPs e métricas'},{id:'equipe',name:'Tarefas da equipe',c:'#8b7dff',d:'Administração, sistemas, mapas, eventos e ajustes'}];
"""+f[j:]
# css

rep('</style>\n\n<header class="top">','\n'+css+'\n</style>\n\n<header class="top">')
rep('placeholder="Buscar tarefas, ID, responsável…"','placeholder="Buscar tarefa, ID, responsável…"')
rep("Acompanhe todo o desenvolvimento do servidor. Escolha uma área para ver o andamento, abra uma tarefa para ver checklist, histórico e comentários.","Central de planejamento, organização e desenvolvimento do Ilegal.")
rep("""$('#crumb').textContent={overview:'Visão geral',board:'Quadro de tarefas',list:'Lista de tarefas'}[S.view];""","""const ilm=S.view.startsWith('mod:')?IL_MOD[S.view.slice(4)]:null;if(S.view.startsWith('mod:')&&!ilm)S.view='overview';if(!S.view.startsWith('mod:'))S.lastTaskView=S.view==='overview'?S.lastTaskView:S.view;document.querySelector('main').dataset.v=ilm?'mod':S.view;
  $('#crumb').textContent=ilm?ilm.name:{overview:'Visão geral',board:'Quadro de tarefas',list:'Lista de tarefas'}[S.view];""")
rep("""$('#pageTitle').textContent=S.area!=='all'?AREA[S.area].name:S.cat!=='all'?CAT[S.cat].name:'Painel Oasis';""","""$('#pageTitle').textContent=ilm?'Ilegal Oasis':S.area!=='all'?AREA[S.area].name:S.cat!=='all'?CAT[S.cat].name:'Ilegal Oasis';""")
rep("renderAreas();renderPickers();renderFilters();renderBanner();","renderAreas();ilSide();renderPickers();renderFilters();renderBanner();")
rep("if(S.view==='board'){renderBoard();","if(ilm){ilRender(S.view.slice(4))}else if(S.view==='board'){renderBoard();")
rep("function renderOverview(){","function renderOverviewOld(){")
rep("S.db=db;S.connecting=false;","S.db=db;S.connecting=false;ilAttach(db);")
rep("function offline(){\n  S.connecting=false;","function offline(){\n  S.connecting=false;ilAttach(null);")
rep("""<label>Relacionadas<input id="f-rel" placeholder="Ex.: 210, 198"></label>""","""<label>Relacionadas<input id="f-rel" placeholder="Ex.: 210, 198"></label>
      <label>Vínculo<select id="f-link"><option value="">Nenhum</option></select></label>""")
rep("$('#f-test').value=t?.testNotes||'';","$('#f-test').value=t?.testNotes||'';ilFillLink(t);")
rep("discord:$('#f-dc').checked,testNotes:$('#f-test').value.trim()};","discord:$('#f-dc').checked,testNotes:$('#f-test').value.trim(),link:ilLinkVal()};")
rep("${F('tags')?`<div class=\"tags\">","${F('tags')?`<div class=\"tags\">${ilCardTag(t)}")
rep("$('#drBody').innerHTML=`","$('#drBody').innerHTML=`${ilLinkHtml(t)}")
f=re.sub(r"(localStorage|sessionStorage)\.(getItem|setItem|removeItem)\('wo-",r"\1.\2('il-",f)
rep('${denied.length?`<h5 style="margin:18px 0 8px;font-size:13px">Recusados','${false&&denied.length?`<h5 style="margin:18px 0 8px;font-size:13px">Recusados')  # lista de recusados oculta
rep('class="col-h"><div class="row"><b>${s.name}</b>','class="col-h"><div class="row"><b>${esc(s.name)}</b>${ilCanEdSt()?`<button class="col-ed" data-coled="${s.id}" title="Editar nome da coluna">✎</button>`:\'\'}')  # nomes editáveis
f=f.replace("S.tasks=m;if(S.sel&&!m.has(S.sel))S.sel=null;","S.allTasks=m;ilTaskScope();if(S.sel&&!m.has(S.sel))S.sel=null;")  # quadros individuais
rep("if(!S.tasks.size&&!S.adding){return emptyState()}","if(!S.tasks.size&&!S.adding&&!/^(pessoal|obl):/.test(String(S.ilBoard||''))){return emptyState()}")
rep("case 'newBtn':S.view='board';S.adding='backlog';","case 'newBtn':if(S.view!=='mod:mtar')S.view='board';S.adding='backlog';")
rep("function isVis(id){","function isVis(id){if(/^(pessoal|obl):/.test(String(S.ilBoard||'')))return true;")
rep("function allowed(id){","function allowed(id){if(/^(pessoal|obl):/.test(String(S.ilBoard||'')))return true;")
rep("/* ---------- boot ---------- */","\n"+js+"\n/* ---------- boot ---------- */")
rep("C.innerHTML=logo+'<h2>Painel Oasis</h2>","C.innerHTML=logo+'<h2>Painel Oasis — Ilegal</h2>")
rep("'https://claude.ai/artifact/VakYPyFk5mpzJ3dojTbgHp'","'https://claude.ai/artifact/BQBMRHs3odzyGnrNbgK4s8'")
import os
if False and os.path.exists('seed.json'):  # dados da planilha original não são mais embutidos: o banco é a única fonte
    sd=open('seed.json').read().replace('</','<\\/')
    rep('</body></html>','<script type="application/json" id="ilSeed">'+sd+'</script>\n</body></html>')
rep("S.loginsReady=true;render();renderTeam()}","S.loginsReady=true;render();renderTeam();ilAutoSeed()}")
rep('function renderBanner(){','function renderBanner(){return;')
rep('function discordRelay(){','function discordRelay(){return;')
rep("return [...S.tasks.values()].filter(t=>{\n    if(!ignoreArea&&S.area!=='all'&&t.area!==S.area)return false;","return [...S.tasks.values()].filter(t=>{\n    if(S.ilBoard&&!String(S.ilBoard).startsWith('obl:')&&(t.board||'geral')!==S.ilBoard)return false;\n    if(!ignoreArea&&S.area!=='all'&&t.area!==S.area)return false;")
rep('<label>Vínculo<select id="f-link">','<label>Quadro<select id="f-board"></select></label>\n      <label>Vínculo<select id="f-link">')
rep("ilFillLink(t);","ilFillLink(t);try{const _pb=[t?.board,S.ilBoard].find(x=>ilIsPersonalBoard(x));$('#f-board').innerHTML=(_pb?`<option value=\"${_pb}\">Quadro individual</option>`:'')+ilBoards().map(b=>`<option value=\"${b.id}\">${esc(b.name)}</option>`).join('');$('#f-board').value=t?.board||ilNewBoardId();if(!t&&ilIsPersonalBoard(S.ilBoard)){const _p=ilPbPerson();if(_p)$('#f-owner').value=_p.nick||_p.name}}catch(_){}")
rep("link:ilLinkVal()};","link:ilLinkVal(),board:($('#f-board')?.value||'geral')};")
rep("$('#pageTitle').textContent=ilm?'Ilegal Oasis':","$('#pageTitle').textContent=ilm?'Ilegal Oasis':S.ilBoard&&S.view!=='overview'?((ilBoards().find(b=>b.id===S.ilBoard)||{}).name||'Quadro'):")
rep("discord:false,testNotes:'',createdBy:actor()};","discord:false,testNotes:'',createdBy:actor(),board:ilNewBoardId()};if(ilIsPersonalBoard(t.board)){const _p=ilPbPerson();if(_p)t.owner=_p.nick||_p.name}/*qb-board*/")
rep("const Store={cache:{tasks:new Map(),config:new Map()},","const Store={/*hosted-generic*/cache:{tasks:new Map(),config:new Map()},")
rep("const local=(col,id,v)=>{if(!Store.cache[col])return;","const local=(col,id,v)=>{if(!Store.cache[col])Store.cache[col]=new Map();")
rep("get:async()=>{if(col==='images'){const r=await apiCall('img',null,'&id='+encodeURIComponent(id));","get:async()=>{if(col==='images'||col==='ilimgs'){const r=await apiCall('img',null,'&col='+col+'&id='+encodeURIComponent(id));")
rep("for(const d of r.docs){const m=Store.cache[d.col];if(!m)continue;","for(const d of r.docs){const m=Store.cache[d.col]||(Store.cache[d.col]=new Map());")
rep("function hostedReset(){S.people={};Store.cache.tasks=new Map();","function hostedReset(){S.people={};for(const k of Object.keys(Store.cache))if(k!=='config')Store.cache[k]=new Map();")
rep("clearInterval(Store.timer);Store.timer=setInterval(syncNow,4000);return syncNow()}","clearInterval(Store.timer);Store.timer=setInterval(syncNow,4000);try{ilAttach(S.db)}catch(_){}return syncNow()}")
open('ilegal.html','w').write(f)
print('ok',len(f))
