<?php
// Vínculo Organização <-> QG: fonte única por IDs.
// O QG guarda "org" (id da organização/vaga). A organização guarda "qgId" (id do QG).
// "qg" (nome do QG) na organização e "ocup" (facção) no QG são só espelhos, atualizados aqui.

function il_lk_all($col) {
  $st = il_db()->prepare('SELECT id,data FROM il_docs WHERE col=? AND deleted=0'); $st->execute(array($col)); $o = array();
  foreach ($st as $r) { $d = json_decode($r['data'], true); if (is_array($d)) $o[$r['id']] = $d; }
  return $o;
}
function il_lk_g($a, $k) { return (is_array($a) && isset($a[$k])) ? $a[$k] : null; }
function il_lk_free_qg($qid) { $q = il_doc('qgs', $qid); if (!$q) return; $q['org'] = null; $q['ocup'] = ''; $q['status'] = 'disponivel'; $q['updatedAt'] = round(microtime(true) * 1000); il_put_doc('qgs', $qid, $q); }
function il_lk_free_org($oid) { $o = il_doc('orgs', $oid); if (!$o) return; $o['qgId'] = null; $o['qg'] = ''; $o['updatedAt'] = round(microtime(true) * 1000); il_put_doc('orgs', $oid, $o); }

// Chamado antes de gravar. Pode ajustar $data (espelhos) e grava os efeitos no outro lado.
function il_link_put($col, $id, &$data) {
  if ($col === 'qgs') {
    $old = il_doc('qgs', $id);
    if (!array_key_exists('org', $data)) $data['org'] = il_lk_g($old, 'org');
    $new = $data['org'] ? (string)$data['org'] : null; $prev = il_lk_g($old, 'org');
    if ($new) {
      $o = il_doc('orgs', $new); if (!$o) il_fail('Organização/vaga não encontrada: ' . $new);
      // a organização tinha outro QG? libera o anterior (troca de QG)
      $oq = il_lk_g($o, 'qgId');
      if ($oq && $oq !== $id) il_lk_free_qg($oq);
      foreach (il_lk_all('qgs') as $qid => $q) if ($qid !== $id && il_lk_g($q, 'org') === $new) il_lk_free_qg($qid);
      if (il_lk_g($o, 'qgId') !== $id || (string)il_lk_g($o, 'qg') !== (string)il_lk_g($data, 'name')) { $o['qgId'] = $id; $o['qg'] = (string)il_lk_g($data, 'name'); $o['updatedAt'] = round(microtime(true) * 1000); il_put_doc('orgs', $new, $o); }
      $data['ocup'] = (string)il_lk_g($o, 'fac'); $data['status'] = il_lk_g($o, 'fac') ? 'ocupado' : 'disponivel';
    } else { $data['ocup'] = ''; $data['status'] = 'disponivel'; }
    if ($prev && $prev !== $new) { $po = il_doc('orgs', $prev); if ($po && il_lk_g($po, 'qgId') === $id) il_lk_free_org($prev); }
    return;
  }
  if ($col === 'orgs') {
    $old = il_doc('orgs', $id);
    if (!array_key_exists('qgId', $data)) $data['qgId'] = il_lk_g($old, 'qgId'); // gravação sem o campo não mexe no vínculo
    $new = $data['qgId'] ? (string)$data['qgId'] : null; $prev = il_lk_g($old, 'qgId');
    if ($new) {
      $q = il_doc('qgs', $new); if (!$q) il_fail('QG não encontrado.');
      $holder = il_lk_g($q, 'org');
      if ($holder && $holder !== $id && $new !== $prev) il_fail('Este QG já está vinculado à vaga ' . $holder . '. Desvincule antes.', 'conflict', 409);
      $q['org'] = $id; $q['ocup'] = (string)il_lk_g($data, 'fac'); $q['status'] = il_lk_g($data, 'fac') ? 'ocupado' : 'disponivel'; $q['updatedAt'] = round(microtime(true) * 1000);
      if (json_encode(il_doc('qgs', $new)) !== json_encode($q)) il_put_doc('qgs', $new, $q);
      $data['qg'] = (string)il_lk_g($q, 'name');
    } elseif ($prev) { $data['qg'] = ''; }
    if ($prev && $prev !== $new) { $pq = il_doc('qgs', $prev); if ($pq && il_lk_g($pq, 'org') === $id) il_lk_free_qg($prev); }
    return;
  }
}
function il_link_del($col, $id) {
  if ($col === 'qgs') { $q = il_doc('qgs', $id); $o = il_lk_g($q, 'org'); if ($o) { $od = il_doc('orgs', $o); if ($od && il_lk_g($od, 'qgId') === $id) il_lk_free_org($o); } }
  if ($col === 'orgs') { $o = il_doc('orgs', $id); $q = il_lk_g($o, 'qgId'); if ($q) { $qd = il_doc('qgs', $q); if ($qd && il_lk_g($qd, 'org') === $id) il_lk_free_qg($q); } }
}
