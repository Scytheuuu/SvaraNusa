<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    if (!empty($_GET["approved"])) {
        $rows = $pdo->query("SELECT * FROM warisan ORDER BY id DESC")->fetchAll();
        echo json_encode(["ok" => true, "rows" => $rows]);
        exit;
    }

    $rows = $pdo->query(
        "SELECT k.*, u.username AS pengirim
         FROM kontribusi k
         LEFT JOIN users u ON k.user_id = u.id
         ORDER BY k.id DESC"
    )->fetchAll();
    echo json_encode(["ok" => true, "rows" => $rows]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $userId = !empty($_POST["user_id"]) ? (int)$_POST["user_id"] : null;
    $nama = trim($_POST["nama_warisan"] ?? "");
    $kategori = trim($_POST["kategori"] ?? "");
    $daerah = trim($_POST["daerah"] ?? "");
    $statusPelestarian = trim($_POST["status_pelestarian"] ?? "Belum diketahui");
    $deskripsi = trim($_POST["deskripsi"] ?? "");
    $referensi = trim($_POST["referensi"] ?? "");

    if (!$nama || !$kategori || !$daerah || !$deskripsi) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Nama warisan, kategori, daerah asal, dan deskripsi wajib diisi."]);
        exit;
    }

    $fotoPath = null;
    if (!empty($_FILES["foto"]["tmp_name"]) && $_FILES["foto"]["error"] === UPLOAD_ERR_OK) {
        $ext = strtolower(pathinfo($_FILES["foto"]["name"], PATHINFO_EXTENSION));
        if (in_array($ext, ["jpg", "jpeg", "png", "webp"], true)) {
            $dir = dirname(__DIR__) . "/images/koleksi";
            if (!is_dir($dir)) mkdir($dir, 0777, true);
            $filename = time() . "_" . preg_replace("/[^a-zA-Z0-9._-]/", "_", $_FILES["foto"]["name"]);
            if (move_uploaded_file($_FILES["foto"]["tmp_name"], "$dir/$filename")) {
                $fotoPath = "images/koleksi/$filename";
            }
        }
    }

    $stmt = $pdo->prepare(
        "INSERT INTO kontribusi (user_id, nama_warisan, kategori, daerah, status_pelestarian, deskripsi, referensi, foto)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$userId, $nama, $kategori, $daerah, $statusPelestarian, $deskripsi, $referensi, $fotoPath]);

    echo json_encode(["ok" => true, "message" => "Kontribusi dan foto berhasil disimpan, menunggu verifikasi admin."]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = (int)($data["id"] ?? 0);
    $status = $data["status"] ?? "";

    if (!$id || !in_array($status, ["Disetujui", "Ditolak"], true)) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Data verifikasi tidak valid."]);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE kontribusi SET status_verifikasi = ? WHERE id = ?");
    $stmt->execute([$status, $id]);

    if ($status === "Disetujui") {
        $row = $pdo->prepare("SELECT * FROM kontribusi WHERE id = ?");
        $row->execute([$id]);
        $k = $row->fetch();

        if ($k) {
            $cek = $pdo->prepare("SELECT id FROM warisan WHERE nama = ? AND daerah = ?");
            $cek->execute([$k["nama_warisan"], $k["daerah"]]);
            if (!$cek->fetch()) {
                $statusWarisan = $k["status_pelestarian"] === "Terancam" ? "Terancam" : "Lestari";
                $ins = $pdo->prepare(
                    "INSERT INTO warisan (nama, daerah, kategori, status, deskripsi, foto) VALUES (?, ?, ?, ?, ?, ?)"
                );
                $ins->execute([
                    $k["nama_warisan"],
                    $k["daerah"],
                    $k["kategori"],
                    $statusWarisan,
                    $k["deskripsi"],
                    $k["foto"] ?? null,
                ]);
            }
        }
    }

    echo json_encode(["ok" => true, "message" => "Status kontribusi diperbarui menjadi $status."]);
    exit;
}