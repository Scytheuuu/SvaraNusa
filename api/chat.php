<?php
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/db.php";

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

if ($method === "GET") {
  try {
    if (!empty($_GET["threads"])) {
      $stmt = $pdo->query(
        "SELECT p.user_id,
                COALESCE(u.username, p.sender_name, CONCAT('User #', p.user_id)) AS username,
                p.message AS last_message,
                p.sender_role AS last_role,
                p.created_at
         FROM pesan_admin p
         INNER JOIN (
           SELECT user_id, MAX(id) AS max_id
           FROM pesan_admin
           GROUP BY user_id
         ) latest ON p.id = latest.max_id
         LEFT JOIN users u ON p.user_id = u.id
         ORDER BY p.id DESC"
      );
      echo json_encode(["ok" => true, "rows" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
      exit;
    }

    $userId = (int)($_GET["user_id"] ?? 0);
    if ($userId <= 0) {
      echo json_encode(["ok" => true, "rows" => []]);
      exit;
    }

    $stmt = $pdo->prepare("SELECT * FROM pesan_admin WHERE user_id = ? ORDER BY id ASC");
    $stmt->execute([$userId]);
    echo json_encode(["ok" => true, "rows" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal memuat pesan."]);
  }
  exit;
}

if ($method === "POST") {
  $data = json_decode(file_get_contents("php://input"), true);
  if (!is_array($data)) $data = [];

  $userId = (int)($data["user_id"] ?? 0);
  $senderId = isset($data["sender_id"]) ? (int)$data["sender_id"] : $userId;
  $senderName = trim((string)($data["sender_name"] ?? "Pengguna"));
  $senderRole = trim((string)($data["sender_role"] ?? "user"));
  $message = trim((string)($data["message"] ?? ""));

  if ($userId <= 0 || $message === "") {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Pesan tidak boleh kosong."]);
    exit;
  }

  try {
    $stmt = $pdo->prepare(
      "INSERT INTO pesan_admin (user_id, sender_id, sender_name, sender_role, message)
       VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->execute([$userId, $senderId, $senderName, $senderRole, $message]);
    echo json_encode(["ok" => true, "message" => "Pesan terkirim."]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal mengirim pesan."]);
  }
  exit;
}

if ($method === "DELETE") {
  $data = json_decode(file_get_contents("php://input"), true);
  $id = (int)($data["id"] ?? ($_GET["id"] ?? 0));

  if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "ID pesan tidak valid."]);
    exit;
  }

  try {
    $stmt = $pdo->prepare("DELETE FROM pesan_admin WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["ok" => true, "message" => "Pesan berhasil dihapus."]);
  } catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal menghapus pesan."]);
  }
  exit;
}

http_response_code(405);
echo json_encode(["ok" => false, "message" => "Metode tidak diizinkan."]);