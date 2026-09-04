<?php
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if ($action === 'register') {
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';
        $username = $data['username'] ?? explode('@', $email)[0];
        
        if (empty($email) || empty($password)) {
            sendJson(["error" => "Email and password required"], 400);
        }
        
        // Check if user exists
        try {
            $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            if ($stmt->fetch()) sendJson(["error" => "Email already registered"], 400);
            
            $id = generateUUID();
            $hash = password_hash($password, PASSWORD_BCRYPT);
            
            $stmt = $pdo->prepare("INSERT INTO users (id, email, password_hash, username, display_name) VALUES (?, ?, ?, ?, ?)");
            if ($stmt->execute([$id, $email, $hash, $username, $username])) {
                $token = generateToken($id);
                sendJson(["token" => $token, "user" => ["id" => $id, "email" => $email, "username" => $username]]);
            } else {
                sendJson(["error" => "Registration failed"], 500);
            }
        } catch (PDOException $e) {
            sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
        }
    } 
    elseif ($action === 'login') {
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';
        
        // Rate limiting: max 5 failed login attempts per IP per 15 minutes
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $rateLimitDir = sys_get_temp_dir() . '/pawsconnect_ratelimit/';
        if (!is_dir($rateLimitDir)) @mkdir($rateLimitDir, 0755);
        $rateLimitFile = $rateLimitDir . md5($ip) . '.json';
        
        $attempts = [];
        if (file_exists($rateLimitFile)) {
            $attempts = json_decode(file_get_contents($rateLimitFile), true) ?: [];
            // Remove attempts older than 15 minutes
            $attempts = array_filter($attempts, function($ts) { return $ts > time() - 900; });
        }
        
        if (count($attempts) >= 5) {
            sendJson(["error" => "Too many login attempts. Please try again in 15 minutes."], 429);
        }
        
        try {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            
            if ($user && password_verify($password, $user['password_hash'])) {
                // Successful login: clear rate limit for this IP
                if (file_exists($rateLimitFile)) @unlink($rateLimitFile);
                $token = generateToken($user['id']);
                unset($user['password_hash']);
                sendJson(["token" => $token, "user" => $user]);
            } else {
                // Failed login: record attempt
                $attempts[] = time();
                file_put_contents($rateLimitFile, json_encode(array_values($attempts)));
                sendJson(["error" => "Invalid credentials"], 401);
            }
        } catch (PDOException $e) {
            sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
        }
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'me') {
        $userId = authenticate($pdo);
        try {
            $stmt = $pdo->prepare("SELECT id, email, username, display_name, avatar_url, bio, location FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            if ($user) sendJson(["user" => $user]);
            else sendJson(["error" => "User not found"], 404);
        } catch (PDOException $e) {
            sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
        }
    }
}

sendJson(["error" => "Invalid action"], 400);

// Helper to generate a simple JWT
function generateToken($userId) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode([
        'sub' => $userId,
        'iat' => time(),
        'exp' => time() + (86400 * 30) // 30 days
    ]);
    
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, JWT_SECRET, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}
?>
