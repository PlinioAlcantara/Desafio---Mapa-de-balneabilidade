<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$endpoint = 'https://homolog.sigma.pb.gov.br/sislia/api/v1/balneabilidade/municipios-com-trechos';

$ch = curl_init($endpoint);
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_FOLLOWLOCATION => true,
  CURLOPT_TIMEOUT        => 25,
  CURLOPT_SSL_VERIFYPEER => true,
  CURLOPT_HTTPHEADER     => ['Accept: application/json'],
  CURLOPT_USERAGENT      => 'Balneabilidade-Proxy/1.0'
]);
$response = curl_exec($ch);
$err      = curl_error($ch);
$code     = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($err || $response === false) {
  http_response_code(502);
  echo json_encode(['error'=>'Proxy error','detail'=>$err], JSON_UNESCAPED_UNICODE);
  exit;
}

$trim = ltrim($response);
if ($trim === '' || ($trim[0] !== '{' && $trim[0] !== '[')) {
  http_response_code(502);
  echo json_encode(['error'=>'Resposta inválida do endpoint'], JSON_UNESCAPED_UNICODE);
  exit;
}

http_response_code($code ?: 200);
echo $response;
