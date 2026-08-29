<?php
require_once __DIR__ . '/config.php';

$userId = authenticate($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_FILES['file'])) {
        sendJson(["error" => "No file uploaded"], 400);
    }
    
    $file = $_FILES['file'];
    
    // Check for PHP upload errors
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $uploadErrors = [
            UPLOAD_ERR_INI_SIZE   => 'File exceeds server upload_max_filesize',
            UPLOAD_ERR_FORM_SIZE  => 'File exceeds form MAX_FILE_SIZE',
            UPLOAD_ERR_PARTIAL    => 'File was only partially uploaded',
            UPLOAD_ERR_NO_FILE    => 'No file was uploaded',
            UPLOAD_ERR_NO_TMP_DIR => 'Missing server temporary folder',
            UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
            UPLOAD_ERR_EXTENSION  => 'Upload blocked by a PHP extension',
        ];
        $msg = $uploadErrors[$file['error']] ?? 'Unknown upload error';
        sendJson(["error" => $msg], 500);
    }

    // Strict bucket whitelisting and sanitization to prevent Path Traversal
    $requestedBucket = $_POST['bucket'] ?? 'uploads';
    $requestedBucket = basename($requestedBucket);
    
    $allowedBuckets = ['uploads', 'avatars', 'posts', 'health'];
    if (!in_array($requestedBucket, $allowedBuckets)) {
        $bucket = 'uploads';
    } else {
        $bucket = $requestedBucket;
    }
    
    // Validate file type securely using finfo
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!in_array($mimeType, $allowedTypes)) {
        sendJson(["error" => "Invalid file type. Only genuine JPG, PNG, and WebP images are allowed."], 400);
    }
    
    if ($file['size'] > 5 * 1024 * 1024) { // 5MB limit
        sendJson(["error" => "File too large (max 5MB)"], 400);
    }
    
    // Upload directory strategy for Altervista:
    // Use a flat 'uploads/' folder right next to the api/ directory.
    // This avoids nested mkdir across restricted paths.
    $uploadDir = __DIR__ . '/uploads/';
    
    // Try to create the single uploads directory if it doesn't exist
    if (!is_dir($uploadDir)) {
        if (!@mkdir($uploadDir, 0755)) {
            // Fallback: try inside DOCUMENT_ROOT
            $docRoot = rtrim($_SERVER['DOCUMENT_ROOT'] ?? __DIR__, '/');
            $uploadDir = $docRoot . '/uploads/';
            if (!is_dir($uploadDir)) {
                @mkdir($uploadDir, 0755);
            }
            if (!is_dir($uploadDir)) {
                sendJson(["error" => "Cannot create upload directory. Please create 'uploads/' folder manually via Altervista File Manager at: api/uploads/ or site root /uploads/"], 500);
            }
        }
    }
    
    if (!is_writable($uploadDir)) {
        sendJson(["error" => "Upload directory exists but is not writable. Check permissions."], 500);
    }
    
    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    // Prefix the bucket name to the filename for organization
    $filename = $bucket . '_' . $userId . '_' . time() . '_' . generateUUID() . '.' . $extension;
    $targetPath = $uploadDir . $filename;
    
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        // Build the public URL relative to site root
        // If uploads dir is at __DIR__/uploads/, the URL is /api/uploads/filename
        $publicUrl = '/api/uploads/' . $filename;
        sendJson(["url" => $publicUrl]);
    } else {
        sendJson(["error" => "Failed to move uploaded file"], 500);
    }
}

sendJson(["error" => "Method not allowed"], 405);
?>
