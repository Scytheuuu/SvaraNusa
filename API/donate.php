<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $row = $pdo->query("SELECT COALESCE(SUM(nominal), 0) AS total, COUNT(*) AS count FROM donasi")->fetch();
    echo json_encode([
        "ok" => true,
        "total" => (int)$row["total"],
        "count" => (int)$row["count"],
    ]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    $nama = trim($data["nama_pendukung"] ?? "");
    $nominal = (int)($data["nominal"] ?? 0);
    $pesan = trim($data["pesan"] ?? "");

    if (!$nama || $nominal < 1000) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Nama dan nominal minimal Rp1.000 wajib diisi."]);
        exit;
    }

    $userId = !empty($data["user_id"]) ? (int)$data["user_id"] : null;
    $stmt = $pdo->prepare("INSERT INTO donasi (user_id, nama_pendukung, nominal, pesan) VALUES (?, ?, ?, ?)");
    $stmt->execute([$userId, $nama, $nominal, $pesan]);

    echo json_encode(["ok" => true, "message" => "Dukungan berhasil disimpan ke database!"]);
    exit;
}