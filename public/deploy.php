<?php
// Painel Oasis — Ilegal | atualização pelo GitHub (sem shell e sem FTP)
// Baixa a pasta public/ do repositório e grava no site. Conexão HTTPS com o GitHub.
// - Nunca apaga arquivos do servidor.
// - Nunca sobrescreve: api/config*.php, api/.schema-*, uploads/, backups/, bancos e backups.
// - instalar.php só vem na primeira vez (antes de o painel estar instalado).
// Gatilhos: webhook do GitHub (assinado com o segredo) ou ?chave=SEGREDO.
// Primeira vez (painel ainda não instalado): basta abrir este arquivo no navegador.
@set_time_limit(120);
define('IL_REPO', 'fafafernanda/ilegal');
define('IL_BRANCH', 'main');
$ROOT = __DIR__;
$CFG_FILE = $ROOT . '/api/config.php';
$LOG = $ROOT . '/api/deploy_log.php';
header('Content-Type: text/plain; charset=utf-8'); header('Cache-Control: no-store');
function out($code, $msg) { http_response_code($code); echo $msg, "\n"; exit; }
function logl($m) { global $LOG; if (!is_file($LOG)) @file_put_contents($LOG, "<?php exit; ?>\n"); @file_put_contents($LOG, date('c') . ' ' . $m . "\n", FILE_APPEND); }
$cfg = is_file($CFG_FILE) ? (include $CFG_FILE) : null; $installed = is_array($cfg);
$secret = $installed && !empty($cfg['deploy_secret']) ? (string)$cfg['deploy_secret'] : '';

// --- criar o segredo depois da instalação: /deploy.php?gerar-chave (somente administrador logado no painel)
if (isset($_GET['gerar-chave'])) {
  if (!$installed) out(400, 'Instale o painel primeiro.');
  if ($secret !== '') out(409, 'A chave já existe. Para trocar, apague a linha deploy_secret de api/config.php.');
  define('IL_ROOT', $ROOT . '/api'); require IL_ROOT . '/lib.php';
  $me = il_me(false); if (!$me || $me['role'] !== 'admin') out(403, 'Entre no painel como administrador e abra este endereço de novo.');
  $cfg['deploy_secret'] = bin2hex(random_bytes(24));
  if (file_put_contents($CFG_FILE, "<?php\nreturn " . var_export($cfg, true) . ";\n") === false) out(500, 'Não consegui gravar api/config.php.');
  logl('chave de atualização criada por ' . $me['id']);
  out(200, "Chave criada. Copie e guarde (aparece só agora):\n\n" . $cfg['deploy_secret'] . "\n\nUse no GitHub > Settings > Webhooks > Secret.");
}

// --- autorização
$raw = file_get_contents('php://input'); $auth = false; $why = '';
if (!$installed) { $auth = true; $why = 'primeira instalação'; }
elseif ($secret === '') out(503, 'Falta a chave de atualização. Entre no painel como administrador e abra /deploy.php?gerar-chave');
elseif (!empty($_SERVER['HTTP_X_HUB_SIGNATURE_256'])) {
  $auth = hash_equals('sha256=' . hash_hmac('sha256', $raw, $secret), $_SERVER['HTTP_X_HUB_SIGNATURE_256']); $why = 'webhook do GitHub';
  $ev = isset($_SERVER['HTTP_X_GITHUB_EVENT']) ? $_SERVER['HTTP_X_GITHUB_EVENT'] : '';
  if ($auth && $ev === 'ping') out(200, 'Webhook conectado.');
  if ($auth && $ev === 'push') { $p = json_decode($raw, true); if (!is_array($p) || (isset($p['ref']) ? $p['ref'] : '') !== 'refs/heads/' . IL_BRANCH) out(200, 'Push em outra branch: nada a fazer.'); }
} elseif (isset($_GET['chave'])) { $auth = hash_equals($secret, (string)$_GET['chave']); $why = 'manual'; }
if (!$auth) { logl('recusado (' . ($why ?: 'sem chave') . ') de ' . (isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '?')); out(403, 'Não autorizado.'); }

// --- trava para não rodar duas vezes ao mesmo tempo
$lock = fopen(sys_get_temp_dir() . '/ilegal-deploy-' . md5($ROOT) . '.lock', 'c'); if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) out(429, 'Já existe uma atualização em andamento.');
if (!class_exists('ZipArchive')) out(500, 'O PHP da hospedagem não tem a extensão Zip ativada.');

// --- baixar do GitHub (HTTPS, certificado verificado)
$url = 'https://codeload.github.com/' . IL_REPO . '/zip/refs/heads/' . IL_BRANCH;
$tmp = tempnam(sys_get_temp_dir(), 'ilz'); $ok = false;
if (function_exists('curl_init')) {
  $fh = fopen($tmp, 'w'); $ch = curl_init($url);
  curl_setopt_array($ch, array(CURLOPT_FILE => $fh, CURLOPT_FOLLOWLOCATION => true, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2, CURLOPT_TIMEOUT => 60, CURLOPT_USERAGENT => 'painel-ilegal-deploy'));
  $ok = curl_exec($ch) && curl_getinfo($ch, CURLINFO_HTTP_CODE) === 200; $cerr = curl_error($ch); curl_close($ch); fclose($fh);
} else { $d = @file_get_contents($url, false, stream_context_create(array('http' => array('timeout' => 60, 'header' => "User-Agent: painel-ilegal-deploy\r\n"), 'ssl' => array('verify_peer' => true, 'verify_peer_name' => true)))); if ($d !== false) { file_put_contents($tmp, $d); $ok = true; } $cerr = 'file_get_contents falhou'; }
if (!$ok) { @unlink($tmp); logl('erro ao baixar: ' . $cerr); out(502, 'Não consegui baixar do GitHub: ' . $cerr); }

// --- extrair só public/, com proteções
$skip = function ($rel) use ($installed) {
  $rel = ltrim($rel, '/');
  if ($rel === '' || strpos($rel, '..') !== false || strpos($rel, "\0") !== false) return true;
  if (preg_match('#(^|/)\.git#', $rel)) return true;
  if (preg_match('#^api/config[^/]*\.php$#', $rel) || preg_match('#^api/\.schema-#', $rel) || $rel === 'api/deploy_log.php') return true;
  if (preg_match('#^(uploads|backups)/#', $rel) || preg_match('#\.sqlite$#', $rel) || preg_match('#painel-ilegal-backup-.*\.json$#', $rel)) return true;
  if ($rel === 'instalar.php' && $installed) return true;
  return false;
};
$zip = new ZipArchive(); if ($zip->open($tmp) !== true) { @unlink($tmp); out(500, 'Arquivo baixado inválido.'); }
$n = 0; $kept = 0; $err = array();
for ($i = 0; $i < $zip->numFiles; $i++) {
  $name = $zip->getNameIndex($i); if (!preg_match('#^[^/]+/public/(.+)$#', $name, $m)) continue; $rel = $m[1];
  if (substr($rel, -1) === '/') { if (!$skip($rel)) @mkdir($ROOT . '/' . $rel, 0755, true); continue; }
  if ($skip($rel)) { $kept++; continue; }
  $dest = $ROOT . '/' . $rel; @mkdir(dirname($dest), 0755, true);
  $data = $zip->getFromIndex($i); if ($data === false) { $err[] = $rel; continue; }
  if (is_file($dest) && md5_file($dest) === md5($data)) continue;
  $t = $dest . '.tmp-' . getmypid(); if (file_put_contents($t, $data) === false || !rename($t, $dest)) { @unlink($t); $err[] = $rel; continue; }
  @chmod($dest, 0644); $n++;
}
$zip->close(); @unlink($tmp);
logl("atualizado ($why): $n arquivo(s) gravado(s), $kept protegido(s)" . ($err ? ', falhas: ' . implode(', ', $err) : ''));
if ($err) out(500, "Atualizado com falhas em: " . implode(', ', $err));
out(200, "Painel atualizado: $n arquivo(s) novo(s) ou alterado(s), $kept protegido(s)." . (!$installed ? "\n\nAgora abra /instalar.php para instalar." : ''));
