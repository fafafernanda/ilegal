# Painel Oasis — Ilegal

Plataforma de gestão do Ilegal do Oasis RP (organizações, QGs/CDS, VIPs, métricas, equipe, hierarquia, permissões, obrigações e quadros).

## Estrutura
- `public/` — o que vai para o servidor (PHP 7.4+ e MySQL)
  - `index.html` — o painel
  - `api/index.php`, `api/lib.php` — servidor (o banco se atualiza sozinho)
  - `instalar.php` — instalação inicial (apague do servidor depois)
- `src/` — código-fonte do painel: `orig.html` (base do Painel Oasis), `il.js`, `il.css`, `seed.json`; `patch.py` gera o `index.html`.

## Gerar o index.html depois de editar o src
```
cd src && python3 patch.py && python3 -c "f=open('ilegal.html').read();i=f.find('<script');open('../public/index.html','w').write(f[:i]+\"<script>window.WO_API='api/';</script>\n\"+f[i:])"
```

## Atualizar o servidor
- **Automático (GitHub Actions):** configure os segredos FTP descritos em `.github/workflows/deploy.yml`. Cada `git push` na `main` publica a pasta `public/`. O `api/config.php` do servidor nunca é sobrescrito.
- **Pelo próprio servidor (se tiver SSH/cPanel Git):** clone o repositório fora da pasta pública e aponte o endereço para `public/`, depois use `git pull` para atualizar.

Nunca coloque senhas no repositório: os dados do banco ficam só em `public/api/config.php` no servidor.
