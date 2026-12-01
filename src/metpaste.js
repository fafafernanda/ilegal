/* ================= Metas: colar relatório do servidor ================= */
IL.mp={txt:''};
function ilMpParse(txt){
  const out={rows:[],ign:[],players:null,date:null,hour:null,err:''};const seen=new Map();
  const codes=new Map([...IL.orgs.values()].map(o=>[ilKey(o.code||o.id),o.id]));for(const d of IL.metrics.values())if(d.code&&!codes.has(ilKey(d.code)))codes.set(ilKey(d.code),d.code);
  for(const raw of String(txt||'').split(/\r?\n/)){const line=raw.trim();if(!line)continue;
    const mH=line.match(/^hor[áa]rio\s*:\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})/i);
    if(mH){const [,dd,mm,yy,hh,mi]=mH;out.date=`${yy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`;out.hour=`${hh.padStart(2,'0')}:${mi}`;continue}
    const m=line.match(/^([^:]+?)\s*:\s*(-?\d+)\s*$/);if(!m){out.ign.push(line);continue}
    const name=m[1].trim(),n=Math.max(0,+m[2]);if(/^players?$/i.test(name)){out.players=n;continue}
    const id=codes.get(ilKey(name));if(!id){out.ign.push(name);continue}
    if(seen.has(id)){out.rows[seen.get(id)].n=n;continue}seen.set(id,out.rows.length);out.rows.push({code:id,n})}
  if(!out.date)out.err='Não encontrei a linha "Horário: dd/mm/aaaa hh:mm" no relatório.';else if(!out.rows.length)out.err='Nenhum grupo do relatório corresponde às organizações cadastradas.';
  if(out.date){/* madrugada (antes das 6h) pertence ao dia anterior, igual à regra dos horários */
    if(+out.hour.slice(0,2)<6){const d=new Date(out.date+'T12:00:00');d.setDate(d.getDate()-1);out.day=d.toISOString().slice(0,10)}else out.day=out.date;
    out.ym=out.day.slice(0,7);const per=IL.periods.get(out.ym);const hrs=(per&&per.hours)||[];
    const t=ilHourOrd(out.hour);let best=null;for(const h of hrs){const dd=Math.abs(ilHourOrd(h)-t);if(dd<=20&&(!best||dd<best.d))best={h,d:dd}}
    out.slot=best?best.h:out.hour;out.newSlot=!best;out.newPer=!per;
    out.dup=out.rows.filter(r=>{const v=IL.metrics.get(out.ym+'__'+r.code)?.days?.[out.day]?.[out.slot];return v!=null}).map(r=>({...r,old:IL.metrics.get(out.ym+'__'+r.code).days[out.day][out.slot]}));
    out.same=out.dup.length&&out.dup.every(r=>r.old===r.n)&&out.dup.length===out.rows.length}
  return out}
function ilMpView(){const p=ilMpParse(IL.mp.txt);const has=IL.mp.txt.trim();const diff=p.dup?p.dup.filter(r=>r.old!==r.n):[];
  return `<div class="il-box"><div class="il-bh"><h2>📋 Colar relatório</h2><span class="sp"></span><button type="button" class="btn ghost" data-ilclose="1">✕</button></div><div class="il-bb">
  <p class="il-muted" style="margin-top:0">Cole o relatório do servidor (linhas <b>Código: número</b> e a linha <b>Horário</b>). Grupos que não são organizações cadastradas são ignorados.</p>
  <textarea id="ilMpTxt" class="il-mptxt" placeholder="Armas01: 6&#10;Armas02: 13&#10;…&#10;Players: 340&#10;Horário: 01/12/2026 23:10:00">${esc(IL.mp.txt)}</textarea>
  ${has?(p.err?`<div class="il-note" style="border-color:#e06a6a;margin-top:10px">${esc(p.err)}</div>`:`<div class="il-mpsum">
    <span>Dia<b>${ilFmtD(p.day)}</b></span><span>Horário<b>${esc(p.slot)}</b></span><span>Organizações<b class="tnum">${p.rows.length}</b></span><span>Com zero<b class="tnum">${p.rows.filter(r=>!r.n).length}</b></span><span>Ignorados<b class="tnum">${p.ign.length}</b></span>${p.players!=null?`<span>Players<b class="tnum">${p.players}</b></span>`:''}</div>
    ${p.day!==p.date?`<p class="il-muted" style="font-size:12.5px">Leitura de madrugada: entra no dia ${ilFmtD(p.day)}, como nos demais horários após meia-noite.</p>`:''}
    ${p.newPer?`<div class="il-note" style="margin-top:8px">O mês ${esc(ilPerLabel(p.ym))} ainda não existe em Metas: ele será criado com os horários do último mês.</div>`:p.newSlot?`<div class="il-note" style="margin-top:8px">O horário ${esc(p.slot)} ainda não existe em ${esc(ilPerLabel(p.ym))} e será adicionado.</div>`:p.hour!==p.slot?`<p class="il-muted" style="font-size:12.5px">Relatório das ${esc(p.hour)} lançado no horário ${esc(p.slot)} do mês.</p>`:''}
    ${p.same?`<div class="il-note" style="margin-top:8px">Este relatório já foi lançado (mesmos valores em ${ilFmtD(p.day)} ${esc(p.slot)}). Nada a salvar.</div>`:diff.length?`<div class="il-note" style="margin-top:8px;border-color:#e0b04f">⚠ Já existem leituras diferentes em ${ilFmtD(p.day)} ${esc(p.slot)} para ${diff.length} organização(ões): ${diff.slice(0,8).map(r=>`${esc(r.code)} ${r.old}→${r.n}`).join(', ')}${diff.length>8?'…':''}. Ao salvar, elas serão substituídas (não duplica).</div>`:''}
    <div class="il-mpgrid">${p.rows.map(r=>`<span><b>${esc(r.code)}</b><i class="tnum">${r.n}</i></span>`).join('')}</div>
    ${p.ign.length?`<p class="il-muted" style="font-size:12px;margin-bottom:0">Ignorados: ${p.ign.slice(0,25).map(esc).join(', ')}${p.ign.length>25?'…':''}</p>`:''}`):''}
  </div><div class="il-acts"><button type="button" class="btn ghost" data-ilclose="1">Cancelar</button><button type="button" class="btn primary" data-ilmpsave="1" ${!has||p.err||p.same||IL.busy?'disabled':''}>Salvar leituras</button></div></div>`}
async function ilMpSave(){const p=ilMpParse(IL.mp.txt);if(p.err||p.same)return;IL.busy=true;ilModalRender();
  try{let per=IL.periods.get(p.ym);
    if(!per){const last=[...IL.periods.entries()].sort((a,b)=>b[0].localeCompare(a[0]))[0];const hours=[...new Set([...((last&&last[1].hours)||[]),p.slot])].sort((a,b)=>ilHourOrd(a)-ilHourOrd(b));
      await ilPut('metperiods',p.ym,{label:ilPerLabel(p.ym),hours,createdAt:Date.now(),by:actor()})}
    else if(!(per.hours||[]).includes(p.slot)){const next={...per,hours:[...per.hours,p.slot].sort((a,b)=>ilHourOrd(a)-ilHourOrd(b))};delete next.id;await ilPut('metperiods',p.ym,next)}
    let ch=0;for(const r of p.rows){const id=p.ym+'__'+r.code;const doc=JSON.parse(JSON.stringify(IL.metrics.get(id)||{period:p.ym,code:r.code,days:{}}));delete doc.id;doc.days=doc.days||{};
      const day=doc.days[p.day]||{};if(day[p.slot]===r.n)continue;day[p.slot]=r.n;doc.days[p.day]=day;doc.editedAt=Date.now();await ilPut('metrics',id,doc);ch++}
    await ilAudit('metrics',p.ym,'lancar',{},`Relatório colado: ${ilFmtD(p.day)} ${p.slot} · ${ch} leitura(s)${p.players!=null?' · '+p.players+' players':''}`);
    IL.mp.txt='';IL.mPer=p.ym;IL.mDay=p.day;ilClose();toast(`${ch} leitura(s) salva(s) em ${ilFmtD(p.day)} ${p.slot}`)}
  catch(e){toast('Não foi possível salvar: '+(e.message||e))}IL.busy=false;render();if(IL.modal)ilModalRender()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ilmpaste],[data-ilmpsave]');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.ilmpaste){if(!ilCan('metas'))return toast('Sem permissão para lançar leituras');IL.mp.txt='';ilOpen({k:'metpaste'});setTimeout(()=>document.getElementById('ilMpTxt')?.focus(),30);return}
  if(b.dataset.ilmpsave)ilMpSave()},true);
document.addEventListener('input',e=>{if(e.target.id!=='ilMpTxt')return;IL.mp.txt=e.target.value;clearTimeout(IL.mp.t);IL.mp.t=setTimeout(()=>{const t=document.getElementById('ilMpTxt');const s=t?[t.selectionStart,t.selectionEnd]:null;ilModalRender();const n=document.getElementById('ilMpTxt');if(n&&s){n.focus();n.setSelectionRange(s[0],s[1])}},150)},true);
