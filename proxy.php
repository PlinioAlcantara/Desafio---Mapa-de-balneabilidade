<?php
// proxy.php — chama a API server-side e evita CORS, com fallback e diagnóstico

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

$endpoint = 'https://homolog.sigma.pb.gov.br/sislia/api/v1/balneabilidade/municipios-com-trechos';

// ====== TENTATIVA 1: cURL ======
if (function_exists('curl_init')) {
  $ch = curl_init($endpoint);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 25,

    // ⚠️ Em Windows, muitas vezes falta CA bundle. Desliga a verificação para DEV:
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => 0,

    CURLOPT_HTTPHEADER => ['Accept: application/json'],
    CURLOPT_USERAGENT => 'Balneabilidade-Proxy/1.0'
  ]);

  $response = curl_exec($ch);
  $errNo    = curl_errno($ch);
  $errMsg   = curl_error($ch);
  $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);

  if ($errNo === 0 && $response !== false && $httpCode >= 200 && $httpCode < 400) {
    http_response_code($httpCode ?: 200);
    echo $response;
    exit;
  }

  // Se falhou com cURL, tenta fallback
  $diag = [
    'stage' => 'curl',
    'curl_errno' => $errNo,
    'curl_error' => $errMsg,
    'http_code' => $httpCode,
  ];
} else {
  $diag = ['stage' => 'nocurl'];
}

// ====== TENTATIVA 2: file_get_contents (fallback) ======
$ctx = stream_context_create([
  'http' => [
    'method' => 'GET',
    'header' => "Accept: application/json\r\nUser-Agent: Balneabilidade-Proxy/1.0\r\n",
    'timeout' => 25,
    'ignore_errors' => true
  ],
  'ssl' => [
    // ⚠️ Desliga verificação de certificado para DEV em Windows
    'verify_peer' => false,
    'verify_peer_name' => false,
    'allow_self_signed' => true
  ]
]);

$response2 = @file_get_contents($endpoint, false, $ctx);
$httpCode2 = 0;

// extrai status do cabeçalho (ex.: "HTTP/1.1 200 OK")
if (isset($http_response_header[0]) && preg_match('#\s(\d{3})\s#', $http_response_header[0], $m)) {
  $httpCode2 = (int)$m[1];
}

if ($response2 !== false && $httpCode2 >= 200 && $httpCode2 < 400) {
  http_response_code($httpCode2 ?: 200);
  echo $response2;
  exit;
}

// ====== Falhou geral: retorna diagnóstico útil ======
http_response_code(502);
echo json_encode([
  'error' => 'Proxy error',
  'detail' => 'Failed to fetch upstream endpoint',
  'diagnostic' => $diag ?? null,
  'fallback_status' => $httpCode2,
], JSON_UNESCAPED_UNICODE);
