<?php
// JHARD Systems: recebe o formulário de pedido de orçamento e envia-o por email (função mail() da HostGator).
// Configure o endereço que recebe os pedidos e o remetente (deve ser um email do seu domínio na HostGator).
const DESTINO   = 'joaohenriqueaalves@gmail.com';
const REMETENTE = 'no-reply@SEU-DOMINIO.pt';   // ex.: no-reply@jhardsystems.pt (criar no cPanel > Contas de email)
const LIMITE_POR_HORA = 5;                      // pedidos por endereço IP por hora

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function responder(int $codigo, array $dados): void {
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    responder(405, ['ok' => false, 'erro' => 'Método não permitido.']);
}

// Só aceita pedidos vindos do próprio site
$origem = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origem !== '' && parse_url($origem, PHP_URL_HOST) !== $host) {
    responder(403, ['ok' => false, 'erro' => 'Origem não permitida.']);
}

$corpo = file_get_contents('php://input', false, null, 0, 20000);
$d = json_decode($corpo ?: '', true);
if (!is_array($d)) {
    responder(400, ['ok' => false, 'erro' => 'Pedido inválido.']);
}

// Campo-armadilha: pessoas não o veem; robôs preenchem-no
if (!empty($d['website'])) {
    responder(200, ['ok' => true]);
}

$limpar = fn($v, int $max) => mb_substr(trim(str_replace(["\r", "\0"], '', (string)($v ?? ''))), 0, $max);
$nome    = $limpar($d['nome'] ?? '', 120);
$email   = $limpar($d['email'] ?? '', 200);
$empresa = $limpar($d['empresa'] ?? '', 160);
$pedido  = $limpar($d['pedido'] ?? '', 4000);
$nome = str_replace("\n", ' ', $nome);
$empresa = str_replace("\n", ' ', $empresa);

if (mb_strlen($nome) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($pedido) < 10) {
    responder(422, ['ok' => false, 'erro' => 'Verifique o nome, o email e a descrição.']);
}

// Limite simples por IP (guardado como hash, sem o IP em claro)
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$ficheiro = sys_get_temp_dir() . '/jhard_' . hash('sha256', $ip . __FILE__) . '.json';
$agora = time();
$historico = is_file($ficheiro) ? (json_decode((string)file_get_contents($ficheiro), true) ?: []) : [];
$historico = array_values(array_filter($historico, fn($t) => $t > $agora - 3600));
if (count($historico) >= LIMITE_POR_HORA) {
    responder(429, ['ok' => false, 'erro' => 'Demasiados pedidos. Tente mais tarde ou use o WhatsApp.']);
}
$historico[] = $agora;
@file_put_contents($ficheiro, json_encode($historico), LOCK_EX);

$assunto = '=?UTF-8?B?' . base64_encode('Pedido de orçamento: ' . $nome) . '?=';
$mensagem = "Novo pedido de orçamento pelo site da JHARD Systems\n\n"
    . "Nome: $nome\nEmail: $email\nEmpresa: " . ($empresa !== '' ? $empresa : 'Não indicada') . "\n\n"
    . "O que precisa:\n$pedido\n";
$cabecalhos = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: JHARD Systems <' . REMETENTE . '>',
    'Reply-To: ' . $email,
]);

if (!mail(DESTINO, $assunto, $mensagem, $cabecalhos)) {
    responder(500, ['ok' => false, 'erro' => 'O servidor não conseguiu enviar o email.']);
}
responder(200, ['ok' => true]);
