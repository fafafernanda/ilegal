<?php
// Painel Oasis — Ilegal | biblioteca do servidor (PHP 7.4+)
if (!defined('IL_ROOT')) define('IL_ROOT', __DIR__);
function il_cfg() { static $c = null; if ($c === null) { $f = IL_ROOT . '/config.php'; $c = is_file($f) ? (include $f) : null; } return $c; }
function il_db() {
  static $pdo = null; if ($pdo) return $pdo;
  $c = il_cfg(); if (!$c) il_fail('O painel ainda não foi instalado (abra /instalar.php).', 'not_installed', 503);
  $pdo = new PDO('mysql:host=' . $c['host'] . ';dbname=' . $c['name'] . ';charset=utf8mb4', $c['user'], $c['pass'], array(PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC));
  il_migrate($pdo); return $pdo;
}
function il_migrate($pdo) {
  $mark = IL_ROOT . '/.schema-v1'; if (is_file($mark)) return;
  $pdo->exec("CREATE TABLE IF NOT EXISTS il_docs (col VARCHAR(40) NOT NULL, id VARCHAR(160) NOT NULL, data LONGTEXT NOT NULL, rev BIGINT NOT NULL, deleted TINYINT NOT NULL DEFAULT 0, updated_at INT NOT NULL, PRIMARY KEY (col,id), KEY rev (rev)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS il_users (id VARCHAR(80) PRIMARY KEY, user VARCHAR(80) NOT NULL, nick VARCHAR(80) NOT NULL DEFAULT '', role VARCHAR(20) NOT NULL DEFAULT 'func', areas TEXT, pw VARCHAR(255) NOT NULL DEFAULT '', legacy_salt VARCHAR(64) NOT NULL DEFAULT '', legacy_hash VARCHAR(128) NOT NULL DEFAULT '', active TINYINT NOT NULL DEFAULT 1, avatar MEDIUMTEXT, at BIGINT NOT NULL DEFAULT 0) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS il_sessions (token CHAR(64) PRIMARY KEY, user_id VARCHAR(80) NOT NULL, expires INT NOT NULL, KEY u (user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS il_requests (id VARCHAR(40) PRIMARY KEY, user VARCHAR(80) NOT NULL, nick VARCHAR(80) NOT NULL DEFAULT '', pw VARCHAR(255) NOT NULL, areas TEXT, msg TEXT, status VARCHAR(12) NOT NULL DEFAULT 'pending', token CHAR(48) NOT NULL, at BIGINT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS il_meta (k VARCHAR(40) PRIMARY KEY, v BIGINT NOT NULL DEFAULT 0) ENGINE=InnoDB");
  $pdo->exec("INSERT IGNORE INTO il_meta (k,v) VALUES ('rev',0)");
  @file_put_contents($mark, date('c'));
}
function il_out($a) { header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); $a['ok'] = true; echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function il_fail($msg, $code = 'error', $http = 400) { http_response_code($http); header('Content-Type: application/json; charset=utf-8'); echo json_encode(array('ok' => false, 'err' => $msg, 'code' => $code), JSON_UNESCAPED_UNICODE); exit; }
function il_body() { $b = json_decode(file_get_contents('php://input'), true); return is_array($b) ? $b : array(); }
function il_slug($s) {
  $s = (string)$s; if (function_exists('iconv')) { $t = @iconv('UTF-8', 'ASCII//TRANSLIT', $s); if ($t !== false) $s = $t; }
  $s = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $s)); $s = trim($s, '-'); $s = substr($s, 0, 20); return $s === '' ? 'x' : $s;
}
function il_now() { return (int)round(microtime(true) * 1000); }
function il_rev($pdo) { $pdo->exec("UPDATE il_meta SET v=LAST_INSERT_ID(v+1) WHERE k='rev'"); return (int)$pdo->lastInsertId(); }
// senha antiga do painel no Claude: sha256(salt|pw) + 3000 voltas de sha256(x+salt)
function il_legacy_hash($pw, $salt) { $x = hash('sha256', $salt . '|' . $pw); for ($i = 0; $i < 3000; $i++) $x = hash('sha256', $x . $salt); return $x; }
function il_user_pub($u, $full = false) {
  $o = array('id' => $u['id'], 'user' => $u['user'], 'nick' => $u['nick'] ?: $u['user'], 'role' => $u['role'], 'areas' => json_decode($u['areas'] ?: '[]', true) ?: array(), 'active' => (bool)$u['active'], 'at' => (int)$u['at']);
  if ($full) $o['avatar'] = $u['avatar'] ?: null; return $o;
}
function il_cookie_set($tok, $exp) { $sec = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'; setcookie('il_sess', $tok, array('expires' => $exp, 'path' => '/', 'secure' => $sec, 'httponly' => true, 'samesite' => 'Lax')); }
function il_me($required = true) {
  static $me = false; if ($me !== false) { if (!$me && $required) il_fail('Entre de novo.', 'unauthenticated', 401); return $me; }
  $me = null; $tok = isset($_COOKIE['il_sess']) ? $_COOKIE['il_sess'] : '';
  if ($tok && preg_match('/^[a-f0-9]{64}$/', $tok)) {
    $pdo = il_db(); $st = $pdo->prepare('SELECT u.* FROM il_sessions s JOIN il_users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?'); $st->execute(array($tok, time()));
    $u = $st->fetch(); if ($u && $u['active']) $me = $u;
  }
  if (!$me && $required) il_fail('Entre de novo.', 'unauthenticated', 401); return $me;
}
function il_doc($col, $id) { $st = il_db()->prepare('SELECT data FROM il_docs WHERE col=? AND id=? AND deleted=0'); $st->execute(array($col, $id)); $r = $st->fetch(); return $r ? json_decode($r['data'], true) : null; }
function il_rank($me) { // cargo da hierarquia (coleção staff); admin sem cargo = CLEVEL
  $s = il_doc('staff', $me['id']); if ($s && !empty($s['rank'])) return $s['rank']; return $me['role'] === 'admin' ? 'clevel' : '';
}
function il_put_doc($col, $id, $data) {
  $pdo = il_db(); $rev = il_rev($pdo); $j = json_encode($data, JSON_UNESCAPED_UNICODE);
  $st = $pdo->prepare('INSERT INTO il_docs (col,id,data,rev,deleted,updated_at) VALUES (?,?,?,?,0,?) ON DUPLICATE KEY UPDATE data=VALUES(data),rev=VALUES(rev),deleted=0,updated_at=VALUES(updated_at)');
  $st->execute(array($col, $id, $j, $rev, time())); return $rev;
}
function il_del_doc($col, $id) { $pdo = il_db(); $rev = il_rev($pdo); $st = $pdo->prepare("UPDATE il_docs SET data='{}',deleted=1,rev=?,updated_at=? WHERE col=? AND id=?"); $st->execute(array($rev, time(), $col, $id)); }
