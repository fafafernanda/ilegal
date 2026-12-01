<?php
// Painel Oasis — Ilegal | instalador (rode uma vez e depois apague este arquivo do servidor)
define('IL_ROOT', __DIR__ . '/api'); require IL_ROOT . '/lib.php';
$msg = ''; $err = ''; $done = false;
function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
$installed = is_file(IL_ROOT . '/config.php');
if ($installed) { try { $n = (int)il_db()->query('SELECT COUNT(*) FROM il_users')->fetchColumn(); } catch (Exception $e) { $n = -1; } if ($n > 0) { $done = true; $msg = 'O painel já está instalado. Por segurança, apague o arquivo instalar.php do servidor.'; } }
if (!$done && $_SERVER['REQUEST_METHOD'] === 'POST') {
  try {
    if (!$installed) {
      $cfg = array('host' => trim($_POST['host'] ?? 'localhost'), 'name' => trim($_POST['name'] ?? ''), 'user' => trim($_POST['user'] ?? ''), 'pass' => (string)($_POST['pass'] ?? ''));
      $test = new PDO('mysql:host=' . $cfg['host'] . ';dbname=' . $cfg['name'] . ';charset=utf8mb4', $cfg['user'], $cfg['pass'], array(PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION));
      if (file_put_contents(IL_ROOT . '/config.php', "<?php\nreturn " . var_export($cfg, true) . ";\n") === false) throw new Exception('Não consegui gravar api/config.php. Confira a permissão da pasta api.');
      @chmod(IL_ROOT . '/config.php', 0640);
    }
    $pdo = il_db(); $users = 0; $docs = 0;
    if (!empty($_FILES['backup']['tmp_name']) && is_uploaded_file($_FILES['backup']['tmp_name'])) {
      $b = json_decode(file_get_contents($_FILES['backup']['tmp_name']), true);
      if (!is_array($b) || ($b['format'] ?? '') !== 'oasis-ilegal-backup') throw new Exception('Esse arquivo não é um backup do Painel Oasis — Ilegal.');
      $cols = $b['collections'] ?? array(); $av = array();
      foreach (($cols['avatars'] ?? array()) as $d) { if (!empty($d['data']['user'])) $av[$d['data']['user']] = $d['data']['avatar'] ?? null; }
      $ins = $pdo->prepare('INSERT INTO il_users (id,user,nick,role,areas,pw,legacy_salt,legacy_hash,active,avatar,at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE nick=VALUES(nick),role=VALUES(role),areas=VALUES(areas),legacy_salt=VALUES(legacy_salt),legacy_hash=VALUES(legacy_hash),active=VALUES(active),avatar=VALUES(avatar)');
      foreach (($cols['logins'] ?? array()) as $d) { $u = $d['data']; if (empty($u['user'])) continue;
        $ins->execute(array($d['id'], $u['user'], $u['nick'] ?? $u['user'], ($u['role'] ?? '') === 'admin' ? 'admin' : 'func', json_encode($u['areas'] ?? array()), '', $u['salt'] ?? '', $u['hash'] ?? '', ($u['active'] ?? true) === false ? 0 : 1, $av[$d['id']] ?? null, (int)($u['at'] ?? 0))); $users++; }
      $pdo->beginTransaction();
      foreach ($cols as $col => $list) { if (in_array($col, array('logins', 'avatars', 'secret', 'invites', 'access'), true) || !preg_match('/^[a-z0-9_]{1,40}$/i', $col)) continue;
        foreach ($list as $d) { if (!isset($d['id']) || !is_array($d['data'] ?? null)) continue; il_put_doc($col, (string)$d['id'], $d['data']); $docs++; } }
      $pdo->commit();
    }
    if (!empty($_POST['adm_user']) && !empty($_POST['adm_pw'])) {
      if (strlen($_POST['adm_pw']) < 8) throw new Exception('A senha do administrador precisa de pelo menos 8 caracteres.');
      $id = 'u-' . il_slug($_POST['adm_user']);
      $pdo->prepare('INSERT INTO il_users (id,user,nick,role,areas,pw,active,at) VALUES (?,?,?,?,?,?,1,?) ON DUPLICATE KEY UPDATE pw=VALUES(pw),role=\'admin\',active=1,legacy_hash=\'\',legacy_salt=\'\'')->execute(array($id, trim($_POST['adm_user']), trim($_POST['adm_user']), 'admin', '[]', password_hash($_POST['adm_pw'], PASSWORD_DEFAULT), il_now())); $users++;
    }
    if ((int)$pdo->query("SELECT COUNT(*) FROM il_users WHERE role='admin' AND active=1")->fetchColumn() < 1) throw new Exception('Nenhum administrador ativo. Envie o backup ou crie um administrador.');
    $done = true; $msg = "Pronto! {$users} usuário(s) e {$docs} registro(s) gravados. Abra o painel e entre. Depois, apague o arquivo instalar.php do servidor.";
  } catch (Exception $e) { if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack(); $err = $e->getMessage(); if (!$installed && is_file(IL_ROOT . '/config.php') && strpos($err, 'SQLSTATE') !== false) @unlink(IL_ROOT . '/config.php'); }
}
?><!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Instalar — Painel Oasis Ilegal</title>
<style>body{margin:0;font:15px/1.5 system-ui,sans-serif;background:#071c24;color:#e6f3f7;display:grid;place-items:center;min-height:100vh;padding:20px}form,.box{background:#0d2a35;border:1px solid #1d4655;border-radius:16px;padding:24px;width:min(560px,100%)}h1{margin:0 0 4px;font-size:22px}p{color:#9fbfca}label{display:block;margin:12px 0 4px;font-size:13px;color:#9fbfca}input{width:100%;box-sizing:border-box;background:#071c24;border:1px solid #1d4655;border-radius:9px;padding:10px;color:#fff;font:inherit}button{margin-top:18px;width:100%;background:#3cc8ef;border:0;border-radius:10px;padding:12px;font:inherit;font-weight:700;cursor:pointer}.err{background:#3b1418;border:1px solid #f0525b;padding:10px;border-radius:9px;color:#ffc9cd}.ok{background:#0f3324;border:1px solid #22c55e;padding:12px;border-radius:9px}h2{font-size:15px;margin:20px 0 0;color:#3cc8ef}</style></head><body>
<?php if ($done): ?><div class="box"><h1>Painel Oasis — Ilegal</h1><div class="ok"><?= h($msg) ?></div><p><a href="./" style="color:#3cc8ef">Abrir o painel →</a></p></div>
<?php else: ?><form method="post" enctype="multipart/form-data"><h1>Instalar o Painel Oasis — Ilegal</h1><p>Crie o banco MySQL no painel da hospedagem antes. Os dados ficam só no seu servidor.</p>
<?php if ($err): ?><div class="err"><?= h($err) ?></div><?php endif; ?>
<?php if (!$installed): ?><h2>1. Banco de dados</h2><label>Servidor<input name="host" value="localhost"></label><label>Nome do banco<input name="name" required></label><label>Usuário do banco<input name="user" required></label><label>Senha do banco<input name="pass" type="password"></label><?php endif; ?>
<h2>2. Dados que já existem</h2><p>Envie o arquivo de backup exportado do painel no Claude (botão “Exportar backup completo”). Usuários e senhas vêm junto.</p><input type="file" name="backup" accept=".json,application/json">
<h2>3. Administrador (opcional)</h2><p>Use se não enviar backup, ou para garantir um acesso de administrador.</p><label>Usuário<input name="adm_user" autocomplete="off"></label><label>Senha (mín. 8)<input name="adm_pw" type="password" autocomplete="new-password"></label>
<button>Instalar</button></form><?php endif; ?></body></html>
