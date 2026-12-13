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
    if (!is_array($data)) $data = [];

    $hasValidId = isset($data["id"]) && $data["id"] !== "" && is_numeric($data["id"]) && (int)$data["id"] >= 0;
    $id = $hasValidId ? (int)$data["id"] : -1;
    $status = trim((string)($data["status_verifikasi"] ?? $data["status"] ?? ""));

    if ($id < 0 || !in_array($status, ["Disetujui", "Ditolak"], true)) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Status tidak valid."]);
        exit;
    }

    $sql = $id === 0
        ? "UPDATE agenda SET status_verifikasi = ? WHERE id = ? LIMIT 1"
        : "UPDATE agenda SET status_verifikasi = ? WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$status, $id]);
    echo json_encode(["ok" => true, "message" => "Status agenda diperbarui menjadi $status."]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    $data = json_decode(file_get_contents("php://input"), true);
    $rawId = $data["id"] ?? ($_GET["id"] ?? null);
    if ($rawId === null || $rawId === "" || !is_numeric($rawId) || (int)$rawId < 0) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "ID agenda tidak valid."]);
        exit;
    }
    $id = (int)$rawId;
    $sql = $id === 0 ? "DELETE FROM agenda WHERE id = ? LIMIT 1" : "DELETE FROM agenda WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    echo json_encode(["ok" => true, "message" => "Agenda berhasil dihapus."]);
    exit;
}