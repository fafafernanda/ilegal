# Tema escuro (preto) + nome "PAINEL ILEGAL" — aplicado sobre o HTML final
import sys
def apply(f):
    R=[('rgba(3,35,48,.45)','rgba(9,10,13,.62)'),('rgba(3,35,48,.5)','rgba(9,10,13,.6)'),('rgba(4,36,48,.82)','rgba(13,14,18,.86)'),
       ('rgba(6,44,58,.7)','rgba(16,18,22,.78)'),('rgba(3,35,48,.35)','rgba(9,10,13,.45)'),('rgba(3,35,48,.75)','rgba(9,10,13,.8)'),
       ('rgba(6,44,58,.92)','rgba(18,20,25,.94)'),('rgba(1,14,20,.72)','rgba(4,5,7,.78)'),('#032330','#0b0c0f'),('radial-gradient(circle at 15% 10%,rgba(90,212,245,.35),transparent 45%)','radial-gradient(circle at 15% 10%,rgba(175,185,200,.13),transparent 45%)'),
       ('>PAINEL</span><span class="beta">','>PAINEL ILEGAL</span><span class="beta">'),('>PAINEL</span></div>`;','>PAINEL ILEGAL</span></div>`;')]
    for a,b in R:
        assert a in f,a; f=f.replace(a,b)
    css="""
/* ===== tema escuro (preto) ===== */
:root{--bg:#0b0c0f;--panel:#14161a;--panel-2:#1b1e23;--line:#24282e;--line-2:#30353d;--fg:#eef1f4;--muted:#a3abb5;--dim:#6f7782;--accent-ink:#0b0c0f}
body{background-color:#0b0c0f!important}
html::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
 background:radial-gradient(1100px 760px at 12% -8%,rgba(150,160,175,.16),transparent 62%),radial-gradient(900px 700px at 105% 108%,rgba(60,200,239,.07),transparent 60%),linear-gradient(180deg,rgba(10,11,14,.82),rgba(6,7,9,.94));mix-blend-mode:normal}
html{background:#0b0c0f}
"""
    i=f.rfind('</style>');f=f[:i]+css+f[i:]
    return f
if __name__=='__main__':
    src,dst=sys.argv[1],sys.argv[2];open(dst,'w').write(apply(open(src).read()));print('ok')

# --- cinza no lugar do azul/ciano ---
import sys as _s
_p=_s.argv[2]; _h=open(_p,encoding='utf-8').read()
for a,b in [('#3cc8ef','#c9ced6'),('#7fdffa','#e8ebef'),('rgba(60,200,239','rgba(200,206,214'),('#8fb6c4','#b3b8bf'),('#06b6d4','#9aa1ab')]:
    _h=_h.replace(a,b); _h=_h.replace(a.upper(),b)
open(_p,'w',encoding='utf-8').write(_h)

# textura de fundo em escala de cinza
import re as _r,base64 as _b,io as _io
from PIL import Image as _I
_h=open(_p,encoding='utf-8').read()
def _g(m):
    im=_I.open(_io.BytesIO(_b.b64decode(m.group(1)))).convert('L').convert('RGB')
    o=_io.BytesIO(); im.save(o,'JPEG',quality=85); return 'url(data:image/jpeg;base64,'+_b.b64encode(o.getvalue()).decode()
_h=_r.sub(r'url\(data:image/jpeg;base64,([A-Za-z0-9+/=]+)',_g,_h)
_h=_h.replace('color:0x3cc8ef','color:0xc9ced6')
open(_p,'w',encoding='utf-8').write(_h)

# botoes das areas em tons neutros/nude
_h=open(_p,encoding='utf-8').read()
_nude=['#d8c3b0','#c9b8a6','#e0cdb8','#cfa99a','#d6b49c','#bfb2a8','#dcc7a1','#b9b3a5','#c8b6bd','#d1bfae','#b8aa9c','#cdb7a3']
_st={'backlog','dev','teste','feito'}
_k=[0]
def _n(m):
    if m.group(1) in _st: return m.group(0)
    c=_nude[_k[0]%len(_nude)]; _k[0]+=1
    return m.group(0)[:m.start(2)-m.start(0)]+c+m.group(0)[m.end(2)-m.start(0):]
_h=_r.sub(r"\{id:'([a-z_]+)',name:'[^']*'[^}]*?c:'(#[0-9a-fA-F]{6})'",_n,_h)
open(_p,'w',encoding='utf-8').write(_h)

_h=open(_p,encoding='utf-8').read()
_h=_h.replace('.switch input:checked{background:var(--discord)}','.switch input:checked{background:#c9a991}')
open(_p,'w',encoding='utf-8').write(_h)
