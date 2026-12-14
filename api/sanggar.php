<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    if (!empty($_GET["approved"])) {
        $rows = $pdo->query("SELECT * FROM sanggar WHERE status_verifikasi = 'Disetujui' ORDER BY id DESC")->fetchAll();
        echo json_encode(["ok" => true, "rows" => $rows]);
        exit;
    }

    $rows = $pdo->query(
        "SELECT s.*, u.username AS pendaftar
         FROM sanggar s
         LEFT JOIN users u ON s.user_id = u.id
         ORDER BY s.id DESC"
    )->fetchAll();
    echo json_encode(["ok" => true, "rows" => $rows]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    $userId = !empty($data["user_id"]) ? (int)$data["user_id"] : null;
    $nama = trim($data["nama_sanggar"] ?? "");
    $jenis = trim($data["jenis"] ?? "");
    $lokasi = trim($data["lokasi"] ?? "");
    $alamat = trim($data["alamat"] ?? "");
    $kontak = trim($data["kontak"] ?? "");
    $fokus = trim($data["fokus_budaya"] ?? "");
    $maestro = trim($data["maestro"] ?? "");
    $kegiatan = trim($data["kegiatan"] ?? "");
    $tentang = trim($data["tentang"] ?? "");
    $program = trim($data["program"] ?? "");

    if (!$nama || !$jenis || !$lokasi || !$fokus || !$maestro || !$kegiatan || !$tentang) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Semua field wajib diisi."]);
        exit;
    }

    $stmt = $pdo->prepare(
        "INSERT INTO sanggar (user_id, nama_sanggar, jenis, lokasi, alamat, kontak, fokus_budaya, maestro, kegiatan, tentang, program)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$userId, $nama, $jenis, $lokasi, $alamat, $kontak, $fokus, $maestro, $kegiatan, $tentang, $program]);

    echo json_encode(["ok" => true, "message" => "Pendaftaran sanggar/komunitas berhasil dikirim dan menunggu verifikasi."]);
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
        ? "UPDATE sanggar SET status_verifikasi = ? WHERE id = ? LIMIT 1"
        : "UPDATE sanggar SET status_verifikasi = ? WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$status, $id]);
    echo json_encode(["ok" => true, "message" => "Status pendaftaran sanggar diperbarui menjadi $status."]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    $data = json_decode(file_get_contents("php://input"), true);
    $rawId = $data["id"] ?? ($_GET["id"] ?? null);
    if ($rawId === null || $rawId === "" || !is_numeric($rawId) || (int)$rawId < 0) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "ID sanggar tidak valid."]);
        exit;
    }
    $id = (int)$rawId;
    $sql = $id === 0 ? "DELETE FROM sanggar WHERE id = ? LIMIT 1" : "DELETE FROM sanggar WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    echo json_encode(["ok" => true, "message" => "Sanggar berhasil dihapus."]);
    exit;
}