<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $postId = $_GET['post_id'] ?? '';
    if (!$postId) sendJson(["error" => "Post ID required"], 400);

    try {
        $stmt = $pdo->prepare("
            SELECT c.*, u.username, u.display_name, u.avatar_url
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.post_id = ?
            ORDER BY c.created_at ASC
        ");
        $stmt->execute([$postId]);
        $comments = $stmt->fetchAll();
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
    foreach ($comments as &$comment) {
        $comment['profiles'] = [
            'username' => $comment['username'],
            'display_name' => $comment['display_name'],
            'avatar_url' => $comment['avatar_url']
        ];
        unset($comment['username'], $comment['display_name'], $comment['avatar_url']);
    }

    sendJson($comments);
} 
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $postId = $data['post_id'] ?? '';
    // Sanitize comment content for XSS protection
    $content = isset($data['content']) ? htmlspecialchars(strip_tags($data['content']), ENT_QUOTES, 'UTF-8') : '';
    
    if (empty($postId) || empty($content)) {
        sendJson(["error" => "Post ID and content are required"], 400);
    }

    // Verify post exists
    try {
        $stmt = $pdo->prepare("SELECT id FROM posts WHERE id = ?");
        $stmt->execute([$postId]);
        if (!$stmt->fetch()) {
            sendJson(["error" => "Post not found"], 404);
        }
    
        $id = generateUUID();
        $stmt = $pdo->prepare("INSERT INTO comments (id, post_id, user_id, content) VALUES (?, ?, ?, ?)");
        
        if ($stmt->execute([$id, $postId, $userId, $content])) {
            sendJson(["id" => $id, "status" => "created"]);
        } else {
            sendJson(["error" => "Failed to add comment"], 500);
        }
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
} 
elseif ($method === 'DELETE') {
    $commentId = $_GET['id'] ?? '';
    if (!$commentId) sendJson(["error" => "Comment ID required"], 400);

    try {
        $stmt = $pdo->prepare("DELETE FROM comments WHERE id = ? AND user_id = ?");
        $stmt->execute([$commentId, $userId]);
    
        if ($stmt->rowCount() > 0) {
            sendJson(["status" => "deleted"]);
        } else {
            sendJson(["error" => "Not found or not authorized"], 404);
        }
    } catch (PDOException $e) {
        sendJson(["error" => "Database operation failed: " . $e->getMessage()], 500);
    }
}

sendJson(["error" => "Method not allowed"], 405);
?>
