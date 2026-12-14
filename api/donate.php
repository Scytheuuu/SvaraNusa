<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $sum = $pdo->query("SELECT COALESCE(SUM(nominal), 0) AS total, COUNT(*) AS count FROM donasi")->fetch();
    $rows = $pdo->query("
        SELECT
            id,
            user_id,
            nama_pendukung,
            nominal,
            pesan,
            COALESCE(NULLIF(metode_pembayaran, ''), 'QRIS') AS metode_pembayaran,
            COALESCE(NULLIF(kode_transaksi, ''), CONCAT('SVN-', LPAD(id, 5, '0'))) AS kode_transaksi,
            COALESCE(NULLIF(status_pembayaran, ''), 'Berhasil') AS status_pembayaran,
            created_at
        FROM donasi
        ORDER BY id DESC
        LIMIT 100
    ")->fetchAll();

    echo json_encode([
        "ok" => true,
        "total" => (int)$sum["total"],
        "count" => (int)$sum["count"],
        "rows" => $rows,
    ]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!is_array($data)) $data = [];

    $nama = trim($data["nama_pendukung"] ?? "");
    $nominal = (int)($data["nominal"] ?? 0);
    $pesan = trim($data["pesan"] ?? "");
    $metode = trim($data["metode_pembayaran"] ?? "QRIS");

    $allowedMethods = ["QRIS", "Kartu Kredit", "E-Wallet", "Transfer Bank"];
    if (!in_array($metode, $allowedMethods, true)) {
        $metode = "QRIS";
    }

    if (!$nama || $nominal < 1000) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Nama dan nominal minimal Rp1.000 wajib diisi."]);
        exit;
    }

    $userId = !empty($data["user_id"]) ? (int)$data["user_id"] : null;
    $kodeTransaksi = "SVN-" . date("Ymd") . "-" . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
    $statusPembayaran = "Berhasil";

    $stmt = $pdo->prepare("
        INSERT INTO donasi (user_id, nama_pendukung, nominal, pesan, metode_pembayaran, kode_transaksi, status_pembayaran)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$userId, $nama, $nominal, $pesan, $metode, $kodeTransaksi, $statusPembayaran]);

    echo json_encode([
        "ok" => true,
        "message" => "Dukungan berhasil disimpan! Kode transaksi: $kodeTransaksi",
        "transaction" => [
            "id" => (int)$pdo->lastInsertId(),
            "nama_pendukung" => $nama,
            "nominal" => $nominal,
            "pesan" => $pesan,
            "metode_pembayaran" => $metode,
            "kode_transaksi" => $kodeTransaksi,
            "status_pembayaran" => $statusPembayaran,
            "created_at" => date("Y-m-d H:i:s"),
        ],
    ]);
    exit;
}