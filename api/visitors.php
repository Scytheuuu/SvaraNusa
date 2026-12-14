<?php
require_once "db.php";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS site_stats (
        id INT PRIMARY KEY,
        total_visitors BIGINT NOT NULL DEFAULT 0
    )
");
$pdo->exec("INSERT IGNORE INTO site_stats (id, total_visitors) VALUES (1, 0)");

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $pdo->exec("UPDATE site_stats SET total_visitors = total_visitors + 1 WHERE id = 1");
}

$total = (int)$pdo->query("SELECT total_visitors FROM site_stats WHERE id = 1")->fetchColumn();
echo json_encode(["ok" => true, "total" => $total]);