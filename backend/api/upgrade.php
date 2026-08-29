<?php
require_once __DIR__ . '/config.php';

// This script upgrades the database schema safely without needing phpMyAdmin

try {
    // Add location_name column
    $pdo->exec("ALTER TABLE posts ADD COLUMN location_name VARCHAR(255) DEFAULT NULL;");
    echo "Added location_name column successfully.<br>";
} catch (PDOException $e) {
    if (strpos($e->getMessage(), 'Duplicate column name') !== false || strpos($e->getMessage(), '1060') !== false) {
        echo "location_name column already exists.<br>";
    } else {
        echo "Error adding location_name: " . $e->getMessage() . "<br>";
    }
}

try {
    // Add meetup_time column
    $pdo->exec("ALTER TABLE posts ADD COLUMN meetup_time DATETIME DEFAULT NULL;");
    echo "Added meetup_time column successfully.<br>";
} catch (PDOException $e) {
    if (strpos($e->getMessage(), 'Duplicate column name') !== false || strpos($e->getMessage(), '1060') !== false) {
        echo "meetup_time column already exists.<br>";
    } else {
        echo "Error adding meetup_time: " . $e->getMessage() . "<br>";
    }
}

echo "<br><b>Database upgrade complete! You can close this page.</b>";
?>
