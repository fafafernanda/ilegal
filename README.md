# Painel Oasis — Ilegal

Plataforma de gestão do Ilegal do Oasis RP (organizações, QGs/CDS, VIPs, métricas, equipe, hierarquia, permissões, obrigações e quadros).

No ar em **https://ilegaloasis.nexovida.life** (PHP 7.4+ e MySQL).

## Estrutura
- `public/` — o que vai para o servidor
  - `index.html` — o painel
  - `api/index.php`, `api/lib.php` — servidor (o banco se atualiza sozinho)
  - `deploy.php` — atualização automática pelo GitHub
  - `instalar.php` — instalação inicial (apague do servidor depois)
- `src/` — código-fonte do painel: `orig.html` (base do Painel Oasis), `il.js`, `il.css`, `seed.json`; `patch.py` gera o `index.html`.

## Gerar o index.html depois de editar o src
```
cd src && python3 patch.py && python3 -c "f=open('ilegal.html').read();i=f.find('<script');open('../public/index.html','w').write(f[:i]+\"<script>window.WO_API='api/';</script>\n\"+f[i:])"
```

## Atualizar o servidor
A publicação é feita por **Webhook do GitHub** → `https://ilegaloasis.nexovida.life/deploy.php`.
A cada push na `main`, o `deploy.php` baixa o repositório do GitHub (HTTPS) e grava a pasta `public/` no site.
- Nunca apaga arquivos do servidor.
- Nunca sobrescreve `api/config.php` (dados do banco), marcadores do banco, `uploads/`, `backups/`, bancos `.sqlite` e backups `.json`.
- O webhook é assinado com a chave `deploy_secret` guardada em `api/config.php` no servidor (gerada em `/deploy.php?gerar-chave`, logado como administrador).

Nunca coloque senhas no repositório: os dados do banco ficam só em `public/api/config.php` no servidor.
