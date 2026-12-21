<?php
/**
 * ExaInfra.in — App Support & Digital Services Contact Configuration
 * Compatible with Namecheap Shared Hosting (cPanel MySQL) & Local Dev (SQLite)
 */

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: strict-origin-when-cross-origin');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Optional Namecheap cPanel MySQL Credentials (falls back to SQLite automatically if left as defaults)
define('DB_HOST', 'localhost');
define('DB_NAME', 'yourcpanel_exainfra');
define('DB_USER', 'yourcpanel_dbuser');
define('DB_PASS', 'YOUR_STRONG_PASSWORD');

define('ADMIN_EMAIL', 'contact@exainfra.in');

function getDbConnection() {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    if (DB_NAME !== 'yourcpanel_exainfra' && DB_PASS !== 'YOUR_STRONG_PASSWORD') {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
            return $pdo;
        } catch (PDOException $e) {
            error_log("MySQL Connection failed: " . $e->getMessage());
        }
    }

    try {
        $dbPath = __DIR__ . '/exainfra.sqlite';
        $pdo = new PDO("sqlite:" . $dbPath);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database initialization failed: ' . $e->getMessage()]);
        exit();
    }
}
