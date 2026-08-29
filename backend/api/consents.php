<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $pdo->prepare("SELECT consent_type, granted, granted_at FROM user_consents WHERE user_id = ? ORDER BY granted_at DESC");
        $stmt->execute([$userId]);
        $consents = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Group by consent_type to get latest
        $latest = [];
        foreach ($consents as $consent) {
            if (!isset($latest[$consent['consent_type']])) {
                $latest[$consent['consent_type']] = [
                    'consent_type' => $consent['consent_type'],
                    'granted' => (bool)$consent['granted'],
                    'granted_at' => $consent['granted_at']
                ];
            }
        }

        sendJson(array_values($latest));
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['consent_type']) || !isset($data['granted'])) {
        sendJson(['error' => 'Missing required fields'], 400);
    }

    try {
        $ip = $_SERVER['REMOTE_ADDR']; // Simplified IP fetching
        
        $stmt = $pdo->prepare("INSERT INTO user_consents (user_id, consent_type, granted, ip_address) VALUES (?, ?, ?, ?)");
        $stmt->execute([
            $userId,
            $data['consent_type'],
            $data['granted'] ? 1 : 0,
            $ip
        ]);

        sendJson(['success' => true]);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} else {
    sendJson(['error' => 'Method not allowed'], 405);
}
