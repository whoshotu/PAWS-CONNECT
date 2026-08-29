<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $pet_id = $_GET['pet_id'] ?? null;
    
    if (!$pet_id) {
        sendJson(['error' => 'Pet ID is required'], 400);
    }

    try {
        // Verify pet ownership
        $stmt = $pdo->prepare("SELECT 1 FROM pets WHERE id = ? AND owner_id = ?");
        $stmt->execute([$pet_id, $userId]);
        if (!$stmt->fetch()) {
            sendJson(['error' => 'Not authorized to view this pet\'s records'], 403);
        }

        $stmt = $pdo->prepare("SELECT * FROM health_records WHERE pet_id = ? ORDER BY record_date DESC");
        $stmt->execute([$pet_id]);
        $records = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($records as &$record) {
            if ($record['attachments']) {
                $record['attachments'] = json_decode($record['attachments'], true);
            } else {
                $record['attachments'] = [];
            }
            if (isset($record['metadata']) && $record['metadata']) {
                $record['metadata'] = json_decode($record['metadata'], true);
            } else {
                $record['metadata'] = new stdClass(); // Empty object
            }
        }
        sendJson($records);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || empty($data['pet_id']) || empty($data['record_type']) || empty($data['title']) || empty($data['record_date'])) {
        sendJson(['error' => 'Missing required fields'], 400);
    }

    try {
        // Verify pet ownership
        $stmt = $pdo->prepare("SELECT 1 FROM pets WHERE id = ? AND owner_id = ?");
        $stmt->execute([$data['pet_id'], $userId]);
        if (!$stmt->fetch()) {
            sendJson(['error' => 'Not authorized to modify this pet'], 403);
        }

        $id = generateUUID();
        $stmt = $pdo->prepare("INSERT INTO health_records (id, pet_id, record_type, title, description, record_date, veterinarian, attachments, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $id,
            $data['pet_id'],
            $data['record_type'],
            $data['title'],
            $data['description'] ?? null,
            $data['record_date'],
            $data['veterinarian'] ?? null,
            isset($data['attachments']) ? json_encode($data['attachments']) : null,
            isset($data['metadata']) ? json_encode($data['metadata']) : null
        ]);

        sendJson(['success' => true, 'id' => $id]);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $_GET['id'] ?? null;

    if (!$id) {
        sendJson(['error' => 'Record ID is required'], 400);
    }

    try {
        // Verify ownership via JOIN
        $stmt = $pdo->prepare("
            SELECT h.id FROM health_records h
            JOIN pets p ON h.pet_id = p.id
            WHERE h.id = ? AND p.owner_id = ?
        ");
        $stmt->execute([$id, $userId]);
        if (!$stmt->fetch()) {
            sendJson(['error' => 'Not authorized or record not found'], 403);
        }

        $stmt = $pdo->prepare("DELETE FROM health_records WHERE id = ?");
        $stmt->execute([$id]);

        sendJson(['success' => true]);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} else {
    sendJson(['error' => 'Method not allowed'], 405);
}
