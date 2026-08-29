<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Fetch posts
    try {
        $stmt = $pdo->prepare("
            SELECT p.*, u.username, u.display_name, u.avatar_url,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
            (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count,
            EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) as user_has_liked
            FROM posts p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
            LIMIT 50
        ");
        $stmt->execute([$userId]);
        $posts = $stmt->fetchAll();
    } catch (PDOException $e) {
        sendJson(["error" => "Database query failed: " . $e->getMessage()], 500);
    }
    
    // Decode JSON fields and fetch liked_by names
    foreach ($posts as &$post) {
        $post['media_urls'] = json_decode($post['media_urls'] ?? '[]', true);
        $post['pet_ids'] = json_decode($post['pet_ids'] ?? '[]', true);
        $post['user_has_liked'] = (bool)$post['user_has_liked'];
        
        // Safely fetch liked_by_users for each post
        try {
            $likeStmt = $pdo->prepare("SELECT u.display_name FROM likes l JOIN users u ON l.user_id = u.id WHERE l.post_id = ?");
            $likeStmt->execute([$post['id']]);
            $likers = $likeStmt->fetchAll(PDO::FETCH_COLUMN);
            $post['liked_by_users'] = !empty($likers) ? implode(', ', $likers) : null;
        } catch (PDOException $e) {
            $post['liked_by_users'] = null;
        }
        
        $post['profiles'] = [
            'username' => $post['username'],
            'display_name' => $post['display_name'],
            'avatar_url' => $post['avatar_url']
        ];
        unset($post['username'], $post['display_name'], $post['avatar_url']);
    }
    
    sendJson($posts);
} 
elseif ($method === 'POST') {
    // Create post
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (isset($_GET['action']) && $_GET['action'] === 'like') {
        // Handle Like/Unlike
        $postId = $data['post_id'] ?? '';
        if (!$postId) sendJson(["error" => "Post ID required"], 400);
        
        // Check if already liked
        try {
            $check = $pdo->prepare("SELECT id FROM likes WHERE post_id = ? AND user_id = ?");
            $check->execute([$postId, $userId]);
            
            if ($check->fetch()) {
                // Unlike
                $stmt = $pdo->prepare("DELETE FROM likes WHERE post_id = ? AND user_id = ?");
                $stmt->execute([$postId, $userId]);
                sendJson(["status" => "unliked"]);
            } else {
                // Like
                $stmt = $pdo->prepare("INSERT INTO likes (id, post_id, user_id) VALUES (?, ?, ?)");
                $stmt->execute([generateUUID(), $postId, $userId]);
                sendJson(["status" => "liked"]);
            }
        } catch (PDOException $e) {
            sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
        }
    } else {
        // Create new post with XSS protection
        $content = isset($data['content']) ? htmlspecialchars(strip_tags($data['content']), ENT_QUOTES, 'UTF-8') : '';
        $mediaUrls = json_encode($data['media_urls'] ?? []);
        $petIds = json_encode($data['pet_ids'] ?? []);
        $locationName = isset($data['location_name']) ? htmlspecialchars(strip_tags($data['location_name']), ENT_QUOTES, 'UTF-8') : null;
        $meetupTime = isset($data['meetup_time']) ? htmlspecialchars(strip_tags($data['meetup_time']), ENT_QUOTES, 'UTF-8') : null;
        
        if (empty($content)) sendJson(["error" => "Content is required"], 400);
        
        try {
            $id = generateUUID();
            $stmt = $pdo->prepare("INSERT INTO posts (id, user_id, content, media_urls, pet_ids, location_name, meetup_time) VALUES (?, ?, ?, ?, ?, ?, ?)");
            
            if ($stmt->execute([$id, $userId, $content, $mediaUrls, $petIds, $locationName, $meetupTime])) {
                sendJson(["id" => $id, "status" => "created"]);
            } else {
                sendJson(["error" => "Failed to create post"], 500);
            }
        } catch (PDOException $e) {
            sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
        }
    }
} 
elseif ($method === 'DELETE') {
    $postId = $_GET['id'] ?? '';
    if (!$postId) sendJson(["error" => "Post ID required"], 400);
    
    // Ensure user owns post
    try {
        $stmt = $pdo->prepare("DELETE FROM posts WHERE id = ? AND user_id = ?");
        $stmt->execute([$postId, $userId]);
        
        if ($stmt->rowCount() > 0) sendJson(["status" => "deleted"]);
        else sendJson(["error" => "Not found or not authorized"], 404);
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
}

sendJson(["error" => "Method not allowed"], 405);
?>
