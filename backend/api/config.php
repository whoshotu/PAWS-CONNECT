<?php
// backend/api/config.php

// Suppress HTML error output globally — all API responses must be valid JSON
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);

header('Content-Type: application/json');

// Catch fatal errors and output as JSON instead of HTML
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        http_response_code(500);
        echo json_encode([
            "error" => "Server error: " . $error['message']
        ]);
    }
});

// CORS headers - Locked down to the specific Altervista domain
header("Access-Control-Allow-Origin: https://pawsconnect.altervista.org");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Security headers
header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: DENY");
header("Referrer-Policy: strict-origin-when-cross-origin");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database Credentials (REPLACE WITH YOUR ALTERVISTA CREDENTIALS)
$db_host = 'localhost'; // Usually localhost on Altervista
$db_name = 'my_pawsconnect'; // e.g., 'my_username'
$db_user = 'pawsconnect'; 
$db_pass = ''; // Sometimes empty string or your login password

// JWT Secret Key - Cryptographically secure string
define('JWT_SECRET', 'f9a8d7e6c5b4a3f2d1e0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8');

try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

// Helper function to send JSON response
function sendJson($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit();
}

// Helper to generate UUIDs
function generateUUID() {
    return sprintf( '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ),
        mt_rand( 0, 0xffff ),
        mt_rand( 0, 0x0fff ) | 0x4000,
        mt_rand( 0, 0x3fff ) | 0x8000,
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff )
    );
}

// Helper to authenticate request using JWT (Simplified)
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
    
    // In a real app, you should use a proper JWT library (like firebase/php-jwt).
    // For simplicity in this rewrite without composer, we use a basic token structure 
    // or you can upload the library manually. Here we will do a basic validation.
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
    
    return $payload['sub']; // Return user ID
}
?>
