<?php
// backend/api/config.example.php

ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);

header('Content-Type: application/json');

register_shutdown_function(function() {
    $error = error_get_last();
    if ($error && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        http_response_code(500);
        echo json_encode([
            "error" => "Server error: " . $error['message']
        ]);
    }
});

header("Access-Control-Allow-Origin: https://pawsconnect.altervista.org");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: DENY");
header("Referrer-Policy: strict-origin-when-cross-origin");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

$db_host = 'YOUR_DB_HOST';
$db_name = 'YOUR_DB_NAME';
$db_user = 'YOUR_DB_USER';  
$db_pass = 'YOUR_DB_PASSWORD';

define('JWT_SECRET', 'YOUR_ROTATING_TOKEN_VARIABLE_OR_FALLBACK');

try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

function sendJson($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit();
}

function generateUUID() {
    return sprintf( '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ),
        mt_rand( 0, 0xffff ),
        mt_rand( 0, 0x0fff ) | 0x4000,
        mt_rand( 0, 0x3fff ) | 0x8000,
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff )
    );
}

function authenticate($pdo = null) {
    $headers = [];
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
    }
    $authHeader = $headers['Authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (empty($authHeader)) {
        sendJson(["error" => "Unauthorized"], 401);
    }
    
    $token = str_replace('Bearer ', '', $authHeader);
    
    $parts = explode('.', $token);
    if (count($parts) !== 3) sendJson(["error" => "Invalid token format"], 401);
    
    list($header64, $payload64, $sign64) = $parts;
    $validSign = hash_hmac('sha256', "$header64.$payload64", JWT_SECRET);
    $validSign64 = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(hex2bin($validSign)));
    
    if (!hash_equals($validSign64, $sign64)) {
        sendJson(["error" => "Invalid token signature"], 401);
    }
    
    $payload = json_decode(base64_decode(strtr($payload64, '-_', '+/')), true);
    if (isset($payload['exp']) && $payload['exp'] < time()) {
        sendJson(["error" => "Token expired"], 401);
    }
    
    return $payload['sub']; 
}
?>

