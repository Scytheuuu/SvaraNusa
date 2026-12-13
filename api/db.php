<?php
header("Content-Type: application/json; charset=UTF-8");

function envVal($key, $default = "") {
    if (!empty($_ENV[$key])) return $_ENV[$key];
    if (!empty($_SERVER[$key])) return $_SERVER[$key];
    $v = getenv($key);
    return ($v !== false && $v !== "") ? $v : $default;
}

$host   = envVal("MYSQLHOST", "localhost");
$port   = envVal("MYSQLPORT", "3306");
$dbname = envVal("MYSQLDATABASE", "svaranusa");
$user   = envVal("MYSQLUSER", "root");
$pass   = envVal("MYSQLPASSWORD", "");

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
        "db" => $dbname,
    ]);
    exit;
}