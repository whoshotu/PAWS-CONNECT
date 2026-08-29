<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $pdo->prepare("SELECT id, username, display_name, avatar_url, bio, location, privacy_settings FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $profile = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$profile) {
            sendJson(['error' => 'Profile not found'], 404);
        }

        // Decode privacy_settings if it's stored as JSON string
        if ($profile['privacy_settings']) {
            $profile['privacy_settings'] = json_decode($profile['privacy_settings'], true);
        }

        sendJson($profile);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        sendJson(['error' => 'Invalid JSON'], 400);
    }

    try {
        // Build the update query dynamically based on what was provided
        $updateFields = [];
        $params = [];

        $allowedFields = ['display_name', 'bio', 'location', 'avatar_url', 'privacy_settings'];
        $stringFields = ['display_name', 'bio', 'location'];

        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                $updateFields[] = "$field = ?";
                if ($field === 'privacy_settings') {
                    $params[] = json_encode($data[$field]);
                } elseif (in_array($field, $stringFields)) {
                    // Sanitize string fields for XSS protection
                    $params[] = htmlspecialchars(strip_tags($data[$field]), ENT_QUOTES, 'UTF-8');
                } else {
                    $params[] = $data[$field];
                }
            }
        }

        if (empty($updateFields)) {
            sendJson(['error' => 'No fields to update'], 400);
        }

        $params[] = $userId; // For the WHERE clause

        $query = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE id = ?";
        $stmt = $pdo->prepare($query);
        $stmt->execute($params);

        sendJson(['success' => true]);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} else {
    sendJson(['error' => 'Method not allowed'], 405);
}
