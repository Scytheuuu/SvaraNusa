<?php
require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);
$identity = strtolower(trim($data["identity"] ?? ""));
$password = $data["password"] ?? "";

if (!$identity || !$password) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Username/email dan kata sandi wajib diisi."]);
    exit;
}

$stmt = $pdo->prepare("SELECT id, username, email, no_telp, password_hash, role FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1");
$stmt->execute([$identity, $identity]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user["password_hash"])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "message" => "Username/email atau kata sandi salah."]);
    exit;
}

echo json_encode([
    "ok" => true,
    "user" => [
        "id" => $user["id"],
        "username" => $user["username"],
        "email" => $user["email"],
        "no_telp" => $user["no_telp"] ?? "",
        "role" => $user["role"],
    ],
]);