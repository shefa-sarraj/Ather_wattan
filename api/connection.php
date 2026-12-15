<?php
// الاتصال بقاعدة البيانات. لا تكتب كلمات السر هنا: انظر includes/config.example.php
require_once __DIR__ . '/includes/bootstrap.php';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

$conn = (function (): mysqli {
    $config = [];
    // config.local.php للجهاز المحلي، و config.php للاستضافة
    foreach (['config.local.php', 'config.php'] as $file) {
        if (is_file(__DIR__ . '/includes/' . $file)) {
            $config = require __DIR__ . '/includes/' . $file;
            break;
        }
    }

    // متغيرات البيئة لها الأولوية إن وجدت
    foreach (['host' => 'DB_HOST', 'user' => 'DB_USER', 'password' => 'DB_PASSWORD', 'name' => 'DB_NAME'] as $key => $env) {
        if (getenv($env) !== false) {
            $config[$key] = getenv($env);
        }
    }

    try {
        $db = new mysqli($config['host'] ?? '', $config['user'] ?? '', $config['password'] ?? '', $config['name'] ?? '');
        $db->set_charset('utf8mb4');
        return $db;
    } catch (mysqli_sql_exception $e) {
        error_log('Database connection failed: ' . $e->getMessage());
        http_response_code(503);
        exit('الموقع غير متاح حالياً، يرجى المحاولة لاحقاً.');
    }
})();
