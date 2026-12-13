<?php
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/db.php";

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

if ($method === "GET") {
  try {
    $stmt = $pdo->query("SELECT * FROM kontribusi ORDER BY id DESC, created_at DESC");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(["ok" => true, "rows" => $rows]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal memuat data kontribusi."]);
  }
  exit;
}

if ($method === "POST") {
  $body = $_POST;
  if (empty($body)) {
    $json = json_decode(file_get_contents("php://input"), true);
    if (is_array($json)) $body = $json;
  }

  $userId = isset($body["user_id"]) && $body["user_id"] !== "" ? (int)$body["user_id"] : null;
  $namaWarisan = trim((string)($body["nama_warisan"] ?? $body["nama"] ?? ""));
  $kategori = trim((string)($body["kategori"] ?? ""));
  $daerah = trim((string)($body["daerah"] ?? ""));
  $statusPelestarian = trim((string)($body["status_pelestarian"] ?? "Aktif"));
  $deskripsi = trim((string)($body["deskripsi"] ?? ""));
  $referensi = trim((string)($body["referensi"] ?? ""));

  if ($namaWarisan === "" || $kategori === "" || $daerah === "") {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Nama budaya, kategori, dan daerah wajib diisi."]);
    exit;
  }

  $fotoPath = trim((string)($body["foto"] ?? ""));
  if (isset($_FILES["foto"]) && $_FILES["foto"]["error"] === UPLOAD_ERR_OK) {
    $mimeMap = [
      "jpg"  => "image/jpeg",
      "jpeg" => "image/jpeg",
      "png"  => "image/png",
      "webp" => "image/webp",
      "gif"  => "image/gif",
    ];
    $ext = strtolower(pathinfo($_FILES["foto"]["name"], PATHINFO_EXTENSION));
    if (!isset($mimeMap[$ext])) {
      http_response_code(400);
      echo json_encode(["ok" => false, "message" => "Format foto harus JPG, PNG, WEBP, atau GIF."]);
      exit;
    }

    if ($_FILES["foto"]["size"] > 3 * 1024 * 1024) {
      http_response_code(400);
      echo json_encode(["ok" => false, "message" => "Ukuran foto maksimal 3 MB."]);
      exit;
    }

    $rawImg = file_get_contents($_FILES["foto"]["tmp_name"]);
    if ($rawImg !== false) {
      $fotoPath = "data:" . $mimeMap[$ext] . ";base64," . base64_encode($rawImg);
    }
  }

  try {
    $stmt = $pdo->prepare(
      "INSERT INTO kontribusi (user_id, nama_warisan, kategori, daerah, status_pelestarian, deskripsi, referensi, foto, status_verifikasi)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Menunggu')"
    );
    $stmt->execute([$userId, $namaWarisan, $kategori, $daerah, $statusPelestarian, $deskripsi, $referensi, $fotoPath]);

    echo json_encode([
      "ok" => true,
      "message" => "Kontribusi dan foto berhasil disimpan, menunggu verifikasi admin."
    ]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal menyimpan kontribusi."]);
  }
  exit;
}

if ($method === "PUT") {
  $data = json_decode(file_get_contents("php://input"), true);
  if (!is_array($data)) $data = [];

  $hasValidId = isset($data["id"]) && $data["id"] !== "" && is_numeric($data["id"]) && (int)$data["id"] >= 0;
  $id = $hasValidId ? (int)$data["id"] : -1;

  $rawStatus = strtolower(trim((string)($data["status_verifikasi"] ?? $data["status"] ?? $data["action"] ?? $data["aksi"] ?? "")));
  $statusMap = [
    "disetujui"           => "Disetujui",
    "setujui"             => "Disetujui",
    "approve"             => "Disetujui",
    "approved"            => "Disetujui",
    "ditolak"             => "Ditolak",
    "tolak"               => "Ditolak",
    "reject"              => "Ditolak",
    "rejected"            => "Ditolak",
    "menunggu"            => "Menunggu",
    "menunggu verifikasi" => "Menunggu",
    "pending"             => "Menunggu"
  ];
  $status = $statusMap[$rawStatus] ?? "";

  if ($id < 0 || $status === "") {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Data verifikasi tidak valid."]);
    exit;
  }

  try {
    $sql = $id === 0
      ? "UPDATE kontribusi SET status_verifikasi = ? WHERE id = ? LIMIT 1"
      : "UPDATE kontribusi SET status_verifikasi = ? WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$status, $id]);

    echo json_encode(["ok" => true, "message" => "Status kontribusi berhasil diperbarui menjadi {$status}."]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal memperbarui status kontribusi."]);
  }
  exit;
}

if ($method === "DELETE") {
  $data = json_decode(file_get_contents("php://input"), true);
  $rawId = $data["id"] ?? ($_GET["id"] ?? null);

  if ($rawId === null || $rawId === "" || !is_numeric($rawId) || (int)$rawId < 0) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "ID kontribusi tidak valid."]);
    exit;
  }

  $id = (int)$rawId;
  try {
    $sql = $id === 0
      ? "DELETE FROM kontribusi WHERE id = ? LIMIT 1"
      : "DELETE FROM kontribusi WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);

    echo json_encode(["ok" => true, "message" => "Kontribusi berhasil dihapus."]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal menghapus kontribusi."]);
  }
  exit;
}

http_response_code(405);
echo json_encode(["ok" => false, "message" => "Metode HTTP tidak diizinkan."]);