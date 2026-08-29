<?php
require_once __DIR__ . '/config.php';

// Allow public access to this endpoint if desired, or require authentication
// For now, we'll authenticate to match the rest of the application
$userId = authenticate($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $pdo->prepare("SELECT * FROM pet_services WHERE verified = 1 ORDER BY rating_avg DESC");
        $stmt->execute();
        $services = $stmt->fetchAll(PDO::FETCH_ASSOC);

        sendJson($services);
    } catch (PDOException $e) {
        sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} else {
    sendJson(['error' => 'Method not allowed'], 405);
}
