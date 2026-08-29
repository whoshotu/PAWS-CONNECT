<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
require_once __DIR__ . '/config.php';

try {
    // $pdo is already instantiated by config.php
    
    // Check if the metadata column already exists
    $checkQuery = "SHOW COLUMNS FROM health_records LIKE 'metadata'";
    $stmt = $pdo->query($checkQuery);
    
    if ($stmt->rowCount() == 0) {
        // Column doesn't exist, so we add it. 
        // Using TEXT instead of JSON for maximum compatibility with older MySQL/MariaDB versions on shared hosting
        $sql = "ALTER TABLE health_records ADD COLUMN metadata TEXT DEFAULT NULL";
        $pdo->exec($sql);
        sendJson(['success' => true, 'message' => 'health_records table upgraded successfully. Added metadata column.']);
    } else {
        sendJson(['success' => true, 'message' => 'health_records table is already up to date. metadata column exists.']);
    }

} catch (PDOException $e) {
    sendJson(['error' => 'Database upgrade failed', 'details' => $e->getMessage()], 500);
}
?>
