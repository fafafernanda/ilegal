<?php
// Planejamento de Wipe — validação no servidor (permissões, vagas e reservas)
// Coleções: wipes, wpmet, wpqgs, wporgs, wpbackup. Nada aqui altera dados existentes.

function il_wdef($rk, $area, $act) {
  if ($rk === 'clevel' || $rk === 'ig') return true;
  $d = array(
    'im' => array('w_plan' => array('view'), 'w_met' => array('view', 'create', 'edit', 'import'), 'w_rank' => array('view'), 'w_qg' => array('create', 'edit'), 'w_org' => array('edit', 'reserve', 'cancel')),
    'ri' => array('w_plan' => array('view'), 'w_met' => array('view', 'create', 'edit'), 'w_rank' => array('view'), 'w_org' => array('edit', 'reserve')),
    'mi' => array('w_plan' => array('view'), 'w_met' => array('view'), 'w_rank' => array('view'), 'w_org' => array('edit')),
    'ai' => array('w_plan' => array('view'), 'w_met' => array('view'), 'w_rank' => array('view'), 'w_org' => array('edit')),
  );
  return isset($d[$rk][$area]) && in_array($act, $d[$rk][$area], true);
}
function il_wcan($me, $area, $act) {
  $rk = il_rank($me);
  if ($rk === 'clevel') return true;
  if ($rk === '') return $me['role'] === 'admin';
  $r = il_doc('roles', $rk);
  if ($r && isset($r['perms']) && is_array($r['perms']) && array_key_exists($area, $r['perms'])) return !empty($r['perms'][$area][$act]);
  return il_wdef($rk, $area, $act);
}
function il_wneed($me, $pairs) { // passa se tiver QUALQUER uma das permissões
  foreach ($pairs as $p) if (il_wcan($me, $p[0], $p[1])) return;
  il_fail('Seu cargo não tem permissão para esta ação no Planejamento de Wipe.', 'forbidden', 403);
}
function il_wget($a, $k) { return (is_array($a) && array_key_exists($k, $a)) ? $a[$k] : null; }
function il_wchg($old, $new, $k) { return json_encode(il_wget($old, $k)) !== json_encode(il_wget($new, $k)); }
function il_wlocked($wipeId) { $w = $wipeId ? il_doc('wipes', $wipeId) : null; return $w && in_array(il_wget($w, 'status'), array('finalizado', 'publicado', 'arquivado'), true); }

function il_wipe_guard($me, $col, $id, $data, $op) {
  $old = il_doc($col, $id);
  $wipe = il_wget($data, 'wipe') ?: il_wget($old, 'wipe');
  switch ($col) {
  case 'wipes':
    if ($op === 'del') il_fail('Temporadas não podem ser excluídas; use Arquivar.', 'forbidden', 403);
    if (!$old) { il_wneed($me, array(array('w_pesos', 'manage'))); }
    else {
      $st = il_wget($old, 'status');
      if (in_array($st, array('publicado', 'arquivado'), true)) {
        $only = il_wchg($old, $data, 'status') && il_wget($data, 'status') === 'arquivado';
        if (!$only) il_fail('Esta temporada está ' . $st . ' e não pode mais ser alterada.', 'forbidden', 403);
      }
      foreach (array('periods', 'minMonths', 'tie', 'metric', 'name', 'due', 'sameRule') as $k) if (il_wchg($old, $data, $k)) { il_wneed($me, array(array('w_pesos', 'manage'))); break; }
      if (il_wchg($old, $data, 'slots')) il_wneed($me, array(array('w_prod', 'manage')));
      foreach (array('queue', 'queueFav') as $qk) {
      if (il_wchg($old, $data, $qk)) il_wneed($me, array(array('w_org', 'reserve'), array('w_org', 'approve')));
      if (json_encode(il_wget(il_wget($old, $qk) ?: array(), 'order')) !== json_encode(il_wget(il_wget($data, $qk) ?: array(), 'order')) || json_encode(il_wget(il_wget($old, $qk) ?: array(), 'removed')) !== json_encode(il_wget(il_wget($data, $qk) ?: array(), 'removed')) && !in_array(il_rank($me), array('clevel', 'ig'), true)) il_fail('Só CLEVEL e Responsável Geral podem mudar a ordem da fila.', 'forbidden', 403);
      }
      if (il_wchg($old, $data, 'status')) il_wneed($me, array(il_wget($data, 'status') === 'publicado' ? array('w_plan', 'publish') : array('w_plan', 'approve')));
    }
    $per = il_wget($data, 'periods');
    if (is_array($per) && (!$old || il_wchg($old, $data, 'periods'))) {
      $s = 0; foreach ($per as $p) $s += (float)il_wget($p, 'w');
      if (abs($s - 100) > 0.01) il_fail('A soma dos pesos precisa ser 100% (recebido: ' . $s . '%).');
    }
    return;
  case 'wpmet':
    if (il_wlocked($wipe)) il_fail('Temporada encerrada: somente consulta.', 'forbidden', 403);
    if ($op === 'del') { il_wneed($me, array(array('w_met', 'edit'))); return; }
    il_wneed($me, $old ? array(array('w_met', 'edit'), array('w_met', 'import')) : array(array('w_met', 'create'), array('w_met', 'import')));
    return;
  case 'wpqgs':
    if (il_wlocked($wipe)) il_fail('Temporada encerrada: somente consulta.', 'forbidden', 403);
    if ($op === 'del') {
      il_wneed($me, array(array('w_qg', 'edit')));
      if ($old && il_wget($old, 'holder') && in_array(il_wget($old, 'state'), array('reservado', 'confirmado'), true)) il_fail('Cancele a reserva antes de excluir o QG.');
      return;
    }
    if (!$old) il_wneed($me, array(array('w_qg', 'create')));
    else foreach (array('name', 'img', 'gallery', 'cds', 'local', 'desc', 'prods', 'notes', 'neg') as $k) if (il_wchg($old, $data, $k)) { il_wneed($me, array(array('w_qg', 'edit'))); break; }
    $ns = il_wget($data, 'state') ?: 'disponivel'; $os = il_wget($old, 'state') ?: 'disponivel';
    $nh = il_wget($data, 'holder'); $oh = il_wget($old, 'holder');
    if ($ns !== $os || $nh !== $oh) {
      $busy = array('reservado', 'confirmado');
      if (in_array($ns, $busy, true) && !$nh) il_fail('Informe a organização da reserva.');
      if (in_array($os, $busy, true) && $oh && $nh && $nh !== $oh && in_array($ns, $busy, true)) il_fail('Este QG já está ' . $os . ' para outra organização. Cancele a reserva antes.', 'conflict', 409);
      if ($ns === 'confirmado') il_wneed($me, array(array('w_org', 'approve')));
      elseif (in_array($ns, array('reservado', 'negociacao'), true)) il_wneed($me, array(array('w_org', 'reserve')));
      elseif (in_array($os, $busy, true)) il_wneed($me, array(array('w_org', 'cancel'), array('w_org', 'approve')));
      else il_wneed($me, array(array('w_qg', 'edit'), array('w_org', 'reserve')));
    }
    return;
  case 'wporgs':
    if (il_wlocked($wipe)) il_fail('Temporada encerrada: somente consulta.', 'forbidden', 403);
    if ($op === 'del') il_fail('Fichas de wipe não podem ser excluídas.', 'forbidden', 403);
    foreach (array('pref', 'att', 'part', 'log') as $k) if (il_wchg($old, $data, $k)) { il_wneed($me, array(array('w_org', 'edit'), array('w_org', 'reserve'), array('w_org', 'approve'), array('w_rank', 'prio'))); break; }
    $od = il_wget($old, 'def') ?: array(); $nd = il_wget($data, 'def') ?: array();
    foreach (array('name', 'leader', 'leaderId', 'members', 'obs', 'favela') as $k) if (il_wchg($od, $nd, $k)) { il_wneed($me, array(array('w_org', 'edit'))); break; }
    if (il_wchg($od, $nd, 'approver')) il_wneed($me, array(array('w_org', 'approve')));
    if (il_wchg($od, $nd, 'qg')) il_wneed($me, array(array('w_org', 'reserve'), array('w_org', 'cancel'), array('w_org', 'approve')));
    if (il_wchg($old, $data, 'status') && !(!$old && il_wget($data, 'status') === 'aguardando')) {
      if (il_wget($data, 'status') === 'confirmada' || il_wget($old, 'status') === 'confirmada') il_wneed($me, array(array('w_org', 'approve')));
      else il_wneed($me, array(array('w_org', 'edit')));
    }
    if (il_wchg($old, $data, 'manual')) {
      il_wneed($me, array(array('w_rank', 'prio')));
      $m = il_wget($data, 'manual');
      if ($m && trim((string)il_wget($m, 'reason')) === '') il_fail('A justificativa da prioridade manual é obrigatória.');
    }
    if (il_wchg($old, $data, 'prod')) {
      $np = il_wget($data, 'prod'); $op2 = il_wget($old, 'prod');
      if (!$np) il_wneed($me, array(array('w_org', 'cancel'), array('w_org', 'approve')));
      else {
        il_wneed($me, array(il_wget($np, 'st') === 'confirmado' ? array('w_org', 'approve') : array('w_org', 'reserve')));
        $k = (string)il_wget($np, 'k'); $w = il_doc('wipes', $wipe);
        $lim = (int)il_wget(il_wget($w, 'slots') ?: array(), $k);
        $st = il_db()->prepare("SELECT id,data FROM il_docs WHERE col='wporgs' AND deleted=0"); $st->execute(); $n = 0;
        foreach ($st as $r) {
          if ($r['id'] === $id) continue; $d = json_decode($r['data'], true);
          if (il_wget($d, 'wipe') !== $wipe || il_wget($d, 'part') === false || in_array(il_wget($d, 'status'), array('desistiu', 'naoaprovada'), true)) continue;
          $p = il_wget($d, 'prod'); if ($p && il_wget($p, 'k') === $k) $n++;
        }
        if ($n >= $lim) il_fail('Sem vagas disponíveis neste produto (' . $lim . ' no total).', 'conflict', 409);
      }
    }
    return;
  case 'wps4':
    if (!in_array(il_rank($me), array('clevel', 'ig'), true)) il_wneed($me, array(array('w_org', 'edit')));
    return;
  case 'wpbackup':
    if ($op === 'del') il_fail('Backups não podem ser excluídos.', 'forbidden', 403);
    if ($old) il_fail('Backups não podem ser alterados.', 'forbidden', 403);
    il_wneed($me, array(array('w_plan', 'publish')));
    return;
  }
}
