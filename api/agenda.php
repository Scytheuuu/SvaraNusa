<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    if (!empty($_GET["approved"])) {
        $rows = $pdo->query("SELECT * FROM agenda WHERE status_verifikasi = 'Disetujui' ORDER BY tanggal ASC")->fetchAll();
        echo json_encode(["ok" => true, "rows" => $rows]);
        exit;
    }

    $rows = $pdo->query(
        "SELECT a.*, u.username AS pengaju
         FROM agenda a
         LEFT JOIN users u ON a.user_id = u.id
         ORDER BY a.id DESC"
    )->fetchAll();
    echo json_encode(["ok" => true, "rows" => $rows]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    $userId = !empty($data["user_id"]) ? (int)$data["user_id"] : null;
    $nama = trim($data["nama_acara"] ?? "");
    $tanggal = trim($data["tanggal"] ?? "");
    $lokasi = trim($data["lokasi"] ?? "");
    $tiket = trim($data["tiket"] ?? "Gratis") ?: "Gratis";
    $pj = trim($data["penanggung_jawab"] ?? "");
    $instansi = trim($data["nama_instansi"] ?? "");
    $deskripsi = trim($data["deskripsi"] ?? "");

    if (!$nama || !$tanggal || !$lokasi || !$pj || !$instansi || !$deskripsi) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Semua kolom wajib diisi."]);
        exit;
    }

    $stmt = $pdo->prepare(
        "INSERT INTO agenda (user_id, nama_acara, tanggal, lokasi, tiket, penanggung_jawab, nama_instansi, deskripsi)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$userId, $nama, $tanggal, $lokasi, $tiket, $pj, $instansi, $deskripsi]);

    echo json_encode(["ok" => true, "message" => "Pengajuan agenda berhasil dikirim dan menunggu verifikasi admin."]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = (int)($data["id"] ?? 0);
    $status = $data["status"] ?? "";

    if (!$id || !in_array($status, ["Disetujui", "Ditolak"], true)) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Status tidak valid."]);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE agenda SET status_verifikasi = ? WHERE id = ?");
    $stmt->execute([$status, $id]);
    echo json_encode(["ok" => true, "message" => "Status agenda diperbarui menjadi $status."]);
    exit;
}