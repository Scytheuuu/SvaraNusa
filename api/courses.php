<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $rows = $pdo->query("SELECT * FROM kelas ORDER BY id DESC")->fetchAll();
    echo json_encode(["ok" => true, "rows" => $rows]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    $judul = trim($data["judul"] ?? "");
    $kategori = trim($data["kategori"] ?? "");
    $level = trim($data["level"] ?? "Pemula");
    $deskripsi = trim($data["deskripsi"] ?? "");
    $materiJudul = trim($data["materi_judul"] ?? "");
    $materiIsi = trim($data["materi_isi"] ?? "");
    $createdBy = !empty($data["created_by"]) ? (int)$data["created_by"] : null;

    if (!$judul || !$kategori || !$deskripsi || !$materiJudul || !$materiIsi) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Semua field kelas wajib diisi."]);
        exit;
    }

    $stmt = $pdo->prepare(
        "INSERT INTO kelas (judul, kategori, level, deskripsi, materi_judul, materi_isi, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$judul, $kategori, $level, $deskripsi, $materiJudul, $materiIsi, $createdBy]);

    echo json_encode(["ok" => true, "message" => "Kelas pembelajaran berhasil dibuat!"]);
    exit;
}