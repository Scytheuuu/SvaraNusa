<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $rows = $pdo->query("SELECT id, username, email, role, created_at FROM users ORDER BY id ASC")->fetchAll();
    echo json_encode(["ok" => true, "rows" => $rows]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = (int)($data["id"] ?? 0);
    $role = $data["role"] ?? "";

    if (!$id || !in_array($role, ["user", "admin", "pemilik"], true)) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Data role tidak valid."]);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE users SET role = ? WHERE id = ?");
    $stmt->execute([$role, $id]);
    echo json_encode(["ok" => true, "message" => "Role pengguna berhasil diubah menjadi $role."]);
    exit;
}