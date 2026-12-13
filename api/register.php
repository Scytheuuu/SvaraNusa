<?php
require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);
$username = trim($data["username"] ?? "");
$email = strtolower(trim($data["email"] ?? ""));
$noTelp = trim($data["no_telp"] ?? "");
$password = $data["password"] ?? "";

if (!$username || !$email || !$noTelp || strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Lengkapi semua data (kata sandi minimal 6 karakter)."]);
    exit;
}

$check = $pdo->prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR email = ?");
$check->execute([$username, $email]);
if ($check->fetch()) {
    http_response_code(409);
    echo json_encode(["ok" => false, "message" => "Username atau email sudah terdaftar."]);
    exit;
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (username, email, no_telp, password_hash) VALUES (?, ?, ?, ?)");
$stmt->execute([$username, $email, $noTelp, $hash]);

echo json_encode(["ok" => true, "message" => "Akun berhasil dibuat! Silakan masuk."]);