<?php
// Painel Oasis — Ilegal | API (mesmo protocolo do modo hospedado do Painel Oasis)
define('IL_ROOT', __DIR__); require IL_ROOT . '/lib.php'; require IL_ROOT . '/wipe.php'; require IL_ROOT . '/link.php';
$a = isset($_GET['a']) ? $_GET['a'] : '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && (!isset($_SERVER['HTTP_X_WO']) || $_SERVER['HTTP_X_WO'] !== '1')) il_fail('Requisição inválida.', 'forbidden', 403);
$BIG = array('images', 'ilimgs', 'wpbackup', 'ilbackup');               // vêm sob demanda (action img)
$HIDDEN = array('secret', 'invites', 'access', 'logins'); // nunca saem pelo sync
$ADMIN_W = array('config', 'imports', 'metgoals');      // só administradores gravam
try {
switch ($a) {
case 'me':
  $me = il_me(false);
  il_out(array('me' => $me ? il_user_pub($me, true) : null, 'config' => array('structure' => il_doc('config', 'structure'), 'settings' => il_doc('config', 'settings'))));
case 'login':
  $b = il_body(); $u = trim(isset($b['user']) ? $b['user'] : ''); $pw = isset($b['pw']) ? (string)$b['pw'] : '';
  if ($u === '' || $pw === '') il_fail('Informe usuário e senha.');
  $pdo = il_db(); $st = $pdo->prepare('SELECT * FROM il_users WHERE id=? OR LOWER(user)=LOWER(?) LIMIT 1'); $st->execute(array('u-' . il_slug($u), $u)); $row = $st->fetch();
  $ok = false;
  if ($row) {
    if ($row['pw'] !== '' && password_verify($pw, $row['pw'])) $ok = true;
    elseif ($row['legacy_hash'] !== '' && hash_equals($row['legacy_hash'], il_legacy_hash($pw, $row['legacy_salt']))) {
      $ok = true; $pdo->prepare("UPDATE il_users SET pw=?, legacy_hash='', legacy_salt='' WHERE id=?")->execute(array(password_hash($pw, PASSWORD_DEFAULT), $row['id']));
    }
  }
  if (!$ok) { usleep(400000); il_fail('Usuário ou senha incorretos.', 'bad_login', 401); }
  if (!$row['active']) il_fail('Seu usuário está desativado. Fale com um administrador.', 'inactive', 403);
  $tok = bin2hex(random_bytes(32)); $exp = time() + 60 * 60 * 24 * 14;
  $pdo->prepare('INSERT INTO il_sessions (token,user_id,expires) VALUES (?,?,?)')->execute(array($tok, $row['id'], $exp)); il_cookie_set($tok, $exp);
  $pdo->prepare('DELETE FROM il_sessions WHERE expires<?')->execute(array(time()));
  il_out(array('me' => il_user_pub($row, true)));
case 'logout':
  if (!empty($_COOKIE['il_sess'])) il_db()->prepare('DELETE FROM il_sessions WHERE token=?')->execute(array($_COOKIE['il_sess']));
  il_cookie_set('', time() - 3600); il_out(array());
case 'sync':
  $me = il_me(); $pdo = il_db(); $since = max(0, (int)(isset($_GET['since']) ? $_GET['since'] : 0));
  $ph = implode(',', array_fill(0, count($BIG) + count($HIDDEN), '?'));
  $st = $pdo->prepare("SELECT col,id,data,deleted,rev FROM il_docs WHERE rev>? AND col NOT IN ($ph) ORDER BY rev LIMIT 5000");
  $st->execute(array_merge(array($since), $BIG, $HIDDEN));
  $docs = array(); $cur = $since;
  $seeAll = ($me['role'] === 'admin' || il_rank($me) === 'clevel');
  foreach ($st as $r) { $cur = max($cur, (int)$r['rev']);
    if (!$seeAll && $r['col'] === 'tasks' && !$r['deleted']) { $td = json_decode($r['data'], true); $bd = isset($td['board']) ? (string)$td['board'] : ''; if (strpos($bd, 'pessoal:') === 0 && $bd !== 'pessoal:' . $me['id']) continue; } // quadro individual de outra pessoa
    $docs[] = array('col' => $r['col'], 'id' => $r['id'], 'deleted' => (bool)$r['deleted'], 'data' => $r['deleted'] ? null : json_decode($r['data'], true)); }
  if (!$docs) { $cur = max($since, (int)$pdo->query("SELECT v FROM il_meta WHERE k='rev'")->fetchColumn()); }
  $users = array(); $people = array();
  foreach ($pdo->query('SELECT * FROM il_users ORDER BY at') as $u) { $users[] = il_user_pub($u); $people[] = array('id' => $u['id'], 'nick' => $u['nick'] ?: $u['user'], 'avatar' => $u['avatar'] ?: null); }
  $out = array('docs' => $docs, 'cursor' => $cur, 'me' => il_user_pub($me, true), 'users' => $users, 'people' => $since ? array() : $people);
  if ($me['role'] === 'admin') { $rq = array(); foreach ($pdo->query('SELECT id,user,nick,areas,msg,status,at FROM il_requests ORDER BY at DESC LIMIT 200') as $r) { $r['areas'] = json_decode($r['areas'] ?: '[]', true); $rq[] = $r; } $out['requests'] = $rq; }
  il_out($out);
case 'put':
  $me = il_me(); $b = il_body(); $col = isset($b['col']) ? (string)$b['col'] : ''; $id = isset($b['id']) ? (string)$b['id'] : ''; $data = isset($b['data']) ? $b['data'] : null;
  if (!preg_match('/^[a-z0-9_]{1,40}$/i', $col) || $id === '' || strlen($id) > 160 || !is_array($data)) il_fail('Dados inválidos.');
  if (in_array($col, $HIDDEN, true)) il_fail('Use as telas de usuários para isso.', 'forbidden', 403);
  if (in_array($col, $ADMIN_W, true) && $me['role'] !== 'admin') il_fail('Somente administradores.', 'forbidden', 403);
  if ($col === 'audit' && il_doc('audit', $id) !== null) il_fail('Registros de auditoria não podem ser alterados.', 'forbidden', 403);
  if ($col === 'roles') { $rk = il_rank($me); if (!in_array($rk, array('clevel', 'ig'), true)) il_fail('Somente CLEVEL e IG alteram cargos e permissões.', 'forbidden', 403);
    if ($id === 'clevel' && il_doc('roles', 'clevel') !== null && $rk !== 'clevel') il_fail('O CLEVEL é protegido.', 'forbidden', 403);
    if ($rk === 'ig' && in_array($id, array('clevel', 'ig'), true) && il_doc('roles', $id) !== null) il_fail('O IG só altera cargos abaixo do seu.', 'forbidden', 403); }
  if ($col === 'staff' && $id === $me['id']) { $old = il_doc('staff', $id); if ($old && ((isset($data['rank']) ? $data['rank'] : '') !== (isset($old['rank']) ? $old['rank'] : '')) && $me['role'] !== 'admin') il_fail('Você não pode mudar o próprio cargo.', 'forbidden', 403); }
  if (strlen(json_encode($data)) > 6000000) il_fail('Registro grande demais.');
  if (strpos($col, 'wp') === 0 || $col === 'wipes') { // planejamento de wipe: valida e grava sob trava (evita reservas simultâneas)
    $pdo = il_db(); $pdo->query("SELECT GET_LOCK('il_wipe', 10)");
    il_wipe_guard($me, $col, $id, $data, 'put'); $rev = il_put_doc($col, $id, $data);
    $pdo->query("SELECT RELEASE_LOCK('il_wipe')"); il_out(array('rev' => $rev));
  }
  if ($col === 'qgs' || $col === 'orgs') { // vínculo organização <-> QG, nos dois sentidos, sob trava
    $pdo = il_db(); $pdo->query("SELECT GET_LOCK('il_link', 10)");
    il_link_put($col, $id, $data); $rev = il_put_doc($col, $id, $data);
    $pdo->query("SELECT RELEASE_LOCK('il_link')"); il_out(array('rev' => $rev, 'data' => $data));
  }
  $rev = il_put_doc($col, $id, $data); il_out(array('rev' => $rev));
case 'del':
  $me = il_me(); $b = il_body(); $col = isset($b['col']) ? (string)$b['col'] : ''; $id = isset($b['id']) ? (string)$b['id'] : '';
  if (in_array($col, array_merge($HIDDEN, array('audit')), true)) il_fail('Não é possível excluir isso.', 'forbidden', 403);
  if (in_array($col, $ADMIN_W, true) && $me['role'] !== 'admin') il_fail('Somente administradores.', 'forbidden', 403);
  if ($col === 'roles') il_fail('Cargos não podem ser excluídos.', 'forbidden', 403);
  if (strpos($col, 'wp') === 0 || $col === 'wipes') il_wipe_guard($me, $col, $id, array(), 'del');
  if ($col === 'qgs' || $col === 'orgs') il_link_del($col, $id);
  il_del_doc($col, $id); il_out(array());
case 'img':
  il_me(); $col = isset($_GET['col']) && $_GET['col'] === 'ilimgs' ? 'ilimgs' : 'images'; $d = il_doc($col, isset($_GET['id']) ? $_GET['id'] : '');
  il_out(array('data' => $d));
case 'me_profile':
  $me = il_me(); $b = il_body(); $nick = trim(isset($b['nick']) ? $b['nick'] : $me['nick']); if ($nick === '' || mb_strlen($nick) > 40) il_fail('Nick inválido.');
  $pdo = il_db(); if (array_key_exists('avatar', $b)) { $av = $b['avatar']; if ($av !== null && (strlen($av) > 400000 || strpos($av, 'data:image/') !== 0)) il_fail('Imagem inválida.'); $pdo->prepare('UPDATE il_users SET nick=?, avatar=? WHERE id=?')->execute(array($nick, $av, $me['id'])); }
  else $pdo->prepare('UPDATE il_users SET nick=? WHERE id=?')->execute(array($nick, $me['id']));
  $st = $pdo->prepare('SELECT * FROM il_users WHERE id=?'); $st->execute(array($me['id'])); il_out(array('me' => il_user_pub($st->fetch(), true)));
case 'register':
  $b = il_body(); $u = trim(isset($b['user']) ? $b['user'] : ''); $pw = isset($b['pw']) ? (string)$b['pw'] : '';
  if (!preg_match('/^[\p{L}0-9 ._-]{3,40}$/u', $u)) il_fail('Usuário inválido (3 a 40 letras ou números).'); if (strlen($pw) < 6) il_fail('A senha precisa de pelo menos 6 caracteres.');
  $pdo = il_db(); $st = $pdo->prepare('SELECT 1 FROM il_users WHERE id=?'); $st->execute(array('u-' . il_slug($u))); if ($st->fetch()) il_fail('Esse usuário já existe.');
  $tok = bin2hex(random_bytes(24)); $id = 'r' . bin2hex(random_bytes(6));
  $pdo->prepare('INSERT INTO il_requests (id,user,nick,pw,areas,msg,status,token,at) VALUES (?,?,?,?,?,?,?,?,?)')->execute(array($id, $u, trim(isset($b['nick']) ? $b['nick'] : $u), password_hash($pw, PASSWORD_DEFAULT), json_encode(isset($b['areas']) ? $b['areas'] : array()), mb_substr(isset($b['msg']) ? $b['msg'] : '', 0, 500), 'pending', $tok, il_now()));
  il_out(array('token' => $tok));
case 'reqstatus':
  $st = il_db()->prepare('SELECT user,nick,areas,msg,status,at FROM il_requests WHERE token=?'); $st->execute(array(isset($_GET['t']) ? $_GET['t'] : '')); $r = $st->fetch();
  if ($r) $r['areas'] = json_decode($r['areas'] ?: '[]', true); il_out(array('req' => $r ?: null));
case 'req_approve': case 'req_deny':
  $me = il_me(); if ($me['role'] !== 'admin') il_fail('Somente administradores.', 'forbidden', 403); $b = il_body(); $pdo = il_db();
  $st = $pdo->prepare('SELECT * FROM il_requests WHERE id=?'); $st->execute(array(isset($b['id']) ? $b['id'] : '')); $r = $st->fetch(); if (!$r) il_fail('Pedido não encontrado.');
  if ($a === 'req_deny') { $pdo->prepare("UPDATE il_requests SET status='denied' WHERE id=?")->execute(array($r['id'])); il_out(array()); }
  $uid = 'u-' . il_slug($r['user']); $role = (isset($b['role']) && $b['role'] === 'admin') ? 'admin' : 'func';
  $ex = $pdo->prepare('SELECT id FROM il_users WHERE id=? OR LOWER(user)=LOWER(?)'); $ex->execute(array($uid, $r['user']));
  if ($ex->fetch()) { $pdo->prepare("UPDATE il_requests SET status='approved' WHERE id=?")->execute(array($r['id'])); il_out(array('existing' => true)); } // usuário já existe: só fecha o pedido
  $pdo->prepare('INSERT INTO il_users (id,user,nick,role,areas,pw,active,at) VALUES (?,?,?,?,?,?,1,?)')->execute(array($uid, $r['user'], $r['nick'], $role, json_encode(isset($b['areas']) ? $b['areas'] : array()), $r['pw'], il_now()));
  $pdo->prepare("UPDATE il_requests SET status='approved' WHERE id=?")->execute(array($r['id'])); il_out(array());
case 'user_save':
  $me = il_me(); if ($me['role'] !== 'admin') il_fail('Somente administradores.', 'forbidden', 403); $b = il_body(); $pdo = il_db();
  $role = (isset($b['role']) && $b['role'] === 'admin') ? 'admin' : 'func'; $areas = json_encode(isset($b['areas']) ? $b['areas'] : array());
  if (!empty($b['id'])) {
    $st = $pdo->prepare('SELECT * FROM il_users WHERE id=?'); $st->execute(array($b['id'])); $u = $st->fetch(); if (!$u) il_fail('Usuário não encontrado.');
    if ($u['id'] === $me['id'] && ($role !== 'admin' || (isset($b['active']) && !$b['active']))) il_fail('Você não pode tirar o próprio acesso de administrador.');
    if ($u['role'] === 'admin' && ($role !== 'admin' || (isset($b['active']) && !$b['active']))) { $n = (int)$pdo->query("SELECT COUNT(*) FROM il_users WHERE role='admin' AND active=1")->fetchColumn(); if ($n <= 1) il_fail('Este é o último administrador ativo.'); }
    $pdo->prepare('UPDATE il_users SET role=?, areas=?, active=? WHERE id=?')->execute(array($role, $areas, isset($b['active']) ? ($b['active'] ? 1 : 0) : $u['active'], $u['id']));
    if (!empty($b['pw'])) { if (strlen($b['pw']) < 6) il_fail('A senha precisa de pelo menos 6 caracteres.'); $pdo->prepare("UPDATE il_users SET pw=?, legacy_hash='', legacy_salt='' WHERE id=?")->execute(array(password_hash($b['pw'], PASSWORD_DEFAULT), $u['id'])); $pdo->prepare('DELETE FROM il_sessions WHERE user_id=?')->execute(array($u['id'])); }
    if (isset($b['active']) && !$b['active']) $pdo->prepare('DELETE FROM il_sessions WHERE user_id=?')->execute(array($u['id']));
    il_out(array());
  }
  $u = trim(isset($b['user']) ? $b['user'] : ''); if (!preg_match('/^[\p{L}0-9 ._-]{3,40}$/u', $u)) il_fail('Usuário inválido.'); if (strlen(isset($b['pw']) ? $b['pw'] : '') < 6) il_fail('A senha precisa de pelo menos 6 caracteres.');
  $uid = 'u-' . il_slug($u); $st = $pdo->prepare('SELECT 1 FROM il_users WHERE id=?'); $st->execute(array($uid)); if ($st->fetch()) il_fail('Esse usuário já existe.');
  $pdo->prepare('INSERT INTO il_users (id,user,nick,role,areas,pw,active,at) VALUES (?,?,?,?,?,?,1,?)')->execute(array($uid, $u, trim(isset($b['nick']) ? $b['nick'] : $u) ?: $u, $role, $areas, password_hash($b['pw'], PASSWORD_DEFAULT), il_now()));
  il_out(array('id' => $uid));
case 'user_del':
  $me = il_me(); if ($me['role'] !== 'admin') il_fail('Somente administradores.', 'forbidden', 403); $b = il_body(); $id = isset($b['id']) ? $b['id'] : '';
  if ($id === $me['id']) il_fail('Você não pode excluir o próprio usuário.'); $pdo = il_db();
  $st = $pdo->prepare('SELECT role FROM il_users WHERE id=?'); $st->execute(array($id)); $r = $st->fetch();
  if ($r && $r['role'] === 'admin' && (int)$pdo->query("SELECT COUNT(*) FROM il_users WHERE role='admin' AND active=1")->fetchColumn() <= 1) il_fail('Este é o último administrador.');
  $pdo->prepare('DELETE FROM il_users WHERE id=?')->execute(array($id)); $pdo->prepare('DELETE FROM il_sessions WHERE user_id=?')->execute(array($id)); il_out(array());
case 'discord_get': case 'bot_status': il_me(); il_out(array('cfg' => null, 'removed' => true));
case 'discord_set': case 'discord_test': case 'bot_key': case 'me_link_code': case 'me_unlink': case 'me_dprefs': il_fail('A integração antiga com o Discord foi removida deste painel.', 'removed', 410);
default: il_fail('Ação desconhecida.', 'unknown', 404);
}
} catch (PDOException $e) { error_log('[ilegal] ' . $e->getMessage()); il_fail('Erro no banco de dados.', 'db', 500); }
