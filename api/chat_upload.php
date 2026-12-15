<?php
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["ok" => false, "message" => "Metode tidak diizinkan."]);
    exit;
}

if (!isset($_FILES["file"]) || $_FILES["file"]["error"] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "File gagal diunggah."]);
    exit;
}

$file = $_FILES["file"];
$maxSize = 5 * 1024 * 1024; // 5 MB
if ($file["size"] > $maxSize) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Ukuran file maksimal 5 MB."]);
    exit;
}

$origName = basename($file["name"]);
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
$allowed = ["jpg", "jpeg", "png", "webp", "gif", "pdf", "doc", "docx", "txt"];

if (!in_array($ext, $allowed, true)) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Format file tidak didukung. Gunakan gambar, PDF, DOC/DOCX, atau TXT."]);
    exit;
}

$uploadDir = dirname(__DIR__) . "/uploads/chat";
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0775, true)) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal membuat folder upload."]);
    exit;
}

$safeName = time() . "_" . bin2hex(random_bytes(4)) . "." . $ext;
$targetPath = $uploadDir . "/" . $safeName;

if (!move_uploaded_file($file["tmp_name"], $targetPath)) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal menyimpan file."]);
    exit;
}

echo json_encode([
    "ok" => true,
    "url" => "uploads/chat/" . $safeName,
    "name" => $origName,
    "is_image" => in_array($ext, ["jpg", "jpeg", "png", "webp", "gif"], true),
]);