<?php
header("Content-Type: application/json; charset=UTF-8");

$host   = getenv("MYSQLHOST") ?: "localhost";
$port   = getenv("MYSQLPORT") ?: "3306";
$dbname = getenv("MYSQLDATABASE") ?: "svaranusa";
$user   = getenv("MYSQLUSER") ?: "root";
$pass   = getenv("MYSQLPASSWORD") ?: "";

try {
    $pdo = new PDO(
        "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
    "ok" => false,
    "message" => "Koneksi database gagal: " . $e->getMessage(),
    "host" => $host,
    "db" => $dbname
]);
    exit;
}