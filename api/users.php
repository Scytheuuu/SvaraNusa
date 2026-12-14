<?php
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $rows = $pdo->query("SELECT id, username, email, no_telp, role, created_at FROM users ORDER BY id ASC")->fetchAll();
    echo json_encode(["ok" => true, "rows" => $rows]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!is_array($data)) $data = [];
    $id = (int)($data["id"] ?? 0);

    if (!$id) {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "ID pengguna tidak valid."]);
        exit;
    }

    // Ganti kata sandi (dari halaman Profil)
    if (($data["action"] ?? "") === "change_password" || isset($data["new_password"])) {
        $currentPassword = (string)($data["current_password"] ?? "");
        $newPassword = (string)($data["new_password"] ?? "");

        if ($currentPassword === "" || strlen($newPassword) < 6) {
            http_response_code(400);
            echo json_encode(["ok" => false, "message" => "Kata sandi lama wajib diisi dan kata sandi baru minimal 6 karakter."]);
            exit;
        }

        $stmt = $pdo->prepare("SELECT id, password FROM users WHERE id = ?");
        $stmt->execute([$id]);
        $user = $stmt->fetch();

        if (!$user) {
            http_response_code(404);
            echo json_encode(["ok" => false, "message" => "Pengguna tidak ditemukan."]);
            exit;
        }

        $storedHash = (string)($user["password"] ?? "");
        $validOld = password_verify($currentPassword, $storedHash) || ($storedHash !== "" && hash_equals($storedHash, $currentPassword));
        if (!$validOld) {
            http_response_code(400);
            echo json_encode(["ok" => false, "message" => "Kata sandi saat ini tidak sesuai."]);
            exit;
        }

        $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $upd = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
        $upd->execute([$newHash, $id]);

        echo json_encode(["ok" => true, "message" => "Kata sandi berhasil diperbarui."]);
        exit;
    }

    // Update role (dari halaman Admin)
    if (isset($data["role"])) {
        $role = $data["role"];
        if (!in_array($role, ["user", "admin", "pemilik"], true)) {
            http_response_code(400);
            echo json_encode(["ok" => false, "message" => "Data role tidak valid."]);
            exit;
        }
        $stmt = $pdo->prepare("UPDATE users SET role = ? WHERE id = ?");
        $stmt->execute([$role, $id]);
        echo json_encode(["ok" => true, "message" => "Role pengguna berhasil diubah menjadi $role."]);
        exit;
    }

    // Update profil (dari halaman Profil)
    $username = trim((string)($data["username"] ?? ""));
    $email = strtolower(trim((string)($data["email"] ?? "")));
    $noTelp = trim((string)($data["no_telp"] ?? ""));

    if ($username === "" || $email === "") {
        http_response_code(400);
        echo json_encode(["ok" => false, "message" => "Nama dan email wajib diisi."]);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE users SET username = ?, email = ?, no_telp = ? WHERE id = ?");
    $stmt->execute([$username, $email, $noTelp, $id]);
    echo json_encode(["ok" => true, "message" => "Profil berhasil disimpan ke database."]);
    exit;
}