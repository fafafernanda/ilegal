# Tema "Oasis premium escuro" — aplicado depois do theme_dark.py (só visual)
import sys,re
p=sys.argv[1];h=open(p,encoding='utf-8').read()
# 1) bege/champanhe e cinzas de destaque -> azul Oasis / cinza
for a,b in [('rgba(175,185,200,.13)','rgba(23,75,93,.55)'),('#c9a991','#43C4E5'),('#c9ced6','#43C4E5'),('#e8ebef','#7FD8EF'),('rgba(200,206,214','rgba(67,196,229'),('#b3b8bf','#94A3B8'),('#9aa1ab','#4C8DF6'),
            ('color:0xc9ced6','color:0x43c4e5'),('#d8c3b0,#8f8478','#43C4E5,#174B5D')]:
    h=h.replace(a,b)
# 2) siglas das áreas (eram nude) -> tons de cinza-azulado discretos
nude=['#d8c3b0','#c9b8a6','#e0cdb8','#cfa99a','#d6b49c','#bfb2a8','#dcc7a1','#b9b3a5','#c8b6bd','#d1bfae','#b8aa9c','#cdb7a3']
tones=['#9FB4C3','#8EA6B8','#B4C3CE','#A3B8C7','#93ABBD','#BCC8D1']
for i,n in enumerate(nude): h=h.replace(f"c:'{n}'",f"c:'{tones[i%len(tones)]}'").replace(f"c:'{n.upper()}'",f"c:'{tones[i%len(tones)]}'")
grain="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"
css="""
/* ===== tema Oasis premium escuro (variáveis centrais) ===== */
:root{
 --o-bg:#090D10;--o-panel:#15191D;--o-surface:#20262C;--o-line:#303A42;--o-blue:#43C4E5;--o-petrol:#174B5D;--o-blue2:#4C8DF6;--o-fg:#F1F5F9;--o-muted:#94A3B8;
 --bg:var(--o-bg);--panel:var(--o-panel);--panel-2:var(--o-surface);--line:#252D34;--line-2:var(--o-line);--fg:var(--o-fg);--muted:var(--o-muted);--dim:#64748B;
 --accent:var(--o-blue);--accent-2:#7FD8EF;--accent-ink:#06121A;--accent-soft:rgba(67,196,229,.13);--discord:var(--o-blue);
 --o-glow:0 0 0 1px rgba(67,196,229,.55),0 0 14px rgba(67,196,229,.18);
 --o-card:linear-gradient(160deg,#181D22 0%,#121619 100%);--o-card2:linear-gradient(160deg,#20262C 0%,#171C20 100%)}
html,body{background-color:var(--o-bg)!important}
html::before{background:radial-gradient(1200px 820px at 0% 0%,rgba(23,75,93,.55),rgba(23,75,93,.18) 38%,transparent 66%),linear-gradient(180deg,rgba(9,13,16,.80),rgba(9,13,16,.96))!important}
html::after{content:"";position:fixed;inset:0;z-index:2147483000;pointer-events:none;mix-blend-mode:screen;background-image:radial-gradient(1100px 760px at 0% 0%,rgba(23,75,93,.42),rgba(23,75,93,.12) 40%,transparent 68%),url("__GRAIN__");background-size:auto,160px 160px}
/* menu lateral */
.side{background:rgba(21,25,29,.92)!important;border-right:1px solid var(--line)!important}
.side-item[aria-pressed="true"]{background:rgba(67,196,229,.12)!important;box-shadow:inset 2px 0 0 var(--o-blue);color:var(--fg)}
.side-item{transition:background-color 180ms ease,box-shadow 180ms ease,color 180ms ease}
.side-item:hover,.side-item:focus-visible{background:rgba(67,196,229,.12)!important;box-shadow:inset 2px 0 0 var(--o-blue);color:var(--fg)}
/* cartões e superfícies */
.col,.il-card,.wp-k,.tb-sec,.wp-qc,.il-valert,.il-box,.il-tw,.il-mini span,.il-mpsum span{background:var(--o-card)!important;border-color:var(--line-2)!important}
.card{background:var(--o-card2)!important;border-color:var(--line-2)!important}
.card:hover,.wp-qc:hover,.tb-sec:focus-within{border-color:rgba(67,196,229,.45)!important}
/* botões, seleção e switches */
.btn.primary{background:linear-gradient(180deg,#4FCBEA,#2FB2D6)!important;border-color:#43C4E5!important;color:#06121A!important;box-shadow:0 4px 18px rgba(67,196,229,.18)}
.btn.primary:hover{filter:brightness(1.06)}
.il-tabs button[aria-pressed="true"],.wp-nav button[aria-pressed="true"],.tabs button[aria-pressed="true"]{border-color:rgba(67,196,229,.6)!important;box-shadow:var(--o-glow);color:var(--fg)}
.wp-nav button[aria-pressed="true"]{box-shadow:inset 0 -2px 0 var(--o-blue)!important;background:rgba(67,196,229,.08)!important}
.switch input:checked{background:var(--o-blue)!important}
input:focus,select:focus,textarea:focus{border-color:rgba(67,196,229,.7)!important;box-shadow:0 0 0 3px rgba(67,196,229,.12)!important;outline:none}
.il-vipck input,.wp-ck input{accent-color:var(--o-blue)}
.tb-jump a:hover,.tb-c:focus,.tb-h:focus,.wp-s4in:focus{border-color:var(--o-blue)!important}
.wp-vez{background:var(--o-blue)!important;color:#06121A!important}
.wp-over{box-shadow:inset 0 2px 0 var(--o-blue)!important}
a{color:var(--o-blue)}
/* topo */
.topbar,header.top,.hdr{background:rgba(12,16,19,.82)!important;border-bottom:1px solid var(--line)!important}

/* ===== fundo global único (corrige cortes/emendas da textura antiga) ===== */
html,body{min-height:100%;background:var(--o-bg)!important;background-image:none!important}
body{background-attachment:fixed!important}
html::before{background:none!important}
.shell,.main,main,#view,.view,.il-page,.page{background:transparent!important}
.side{background:linear-gradient(180deg,rgba(21,25,29,.86),rgba(21,25,29,.78))!important;backdrop-filter:blur(6px)}
:root{--dim:#8291A5;--muted:#A5B3C5}
.il-muted,.muted,small,.sub,.hint{color:var(--muted)}
"""
css=css.replace('__GRAIN__',grain)
i=h.rfind('</style>');h=h[:i]+css+h[i:]
open(p,'w',encoding='utf-8').write(h);print('ok')
