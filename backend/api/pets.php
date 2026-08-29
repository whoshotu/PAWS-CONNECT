<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Fetch user's pets
    try {
        $stmt = $pdo->prepare("SELECT * FROM pets WHERE owner_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        $pets = $stmt->fetchAll();
        sendJson($pets);
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
} 
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $name = $data['name'] ?? '';
    $species = $data['species'] ?? '';
    $breed = $data['breed'] ?? null;
    $birth_date = $data['birth_date'] ?? null;
    $photo_url = $data['photo_url'] ?? null;
    $microchip_id = $data['microchip_id'] ?? null;
    
    if (empty($name) || empty($species)) {
        sendJson(["error" => "Name and species are required"], 400);
    }
    
    try {
        $id = generateUUID();
        $stmt = $pdo->prepare("INSERT INTO pets (id, owner_id, name, species, breed, birth_date, photo_url, microchip_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        
        if ($stmt->execute([$id, $userId, $name, $species, $breed, $birth_date, $photo_url, $microchip_id])) {
            // Fetch the created pet
            $newPet = $pdo->prepare("SELECT * FROM pets WHERE id = ?");
            $newPet->execute([$id]);
            sendJson($newPet->fetch());
        } else {
            sendJson(["error" => "Failed to add pet"], 500);
        }
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
} 
elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'] ?? '';
    
    if (!$id) sendJson(["error" => "Pet ID required"], 400);
    
    $name = $data['name'] ?? '';
    $species = $data['species'] ?? '';
    $breed = $data['breed'] ?? null;
    $birth_date = $data['birth_date'] ?? null;
    $photo_url = $data['photo_url'] ?? null;
    $microchip_id = $data['microchip_id'] ?? null;
    
    try {
        $stmt = $pdo->prepare("UPDATE pets SET name=?, species=?, breed=?, birth_date=?, photo_url=?, microchip_id=? WHERE id=? AND owner_id=?");
        $stmt->execute([$name, $species, $breed, $birth_date, $photo_url, $microchip_id, $id, $userId]);
        
        if ($stmt->rowCount() > 0) sendJson(["status" => "updated"]);
        else sendJson(["error" => "Not found or not authorized"], 404);
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
} 
elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? '';
    if (!$id) sendJson(["error" => "Pet ID required"], 400);
    
    try {
        $stmt = $pdo->prepare("DELETE FROM pets WHERE id = ? AND owner_id = ?");
        $stmt->execute([$id, $userId]);
        
        if ($stmt->rowCount() > 0) sendJson(["status" => "deleted"]);
        else sendJson(["error" => "Not found or not authorized"], 404);
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
}

sendJson(["error" => "Method not allowed"], 405);
?>
