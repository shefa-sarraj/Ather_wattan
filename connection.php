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
    foreach (['host' => 'DB_HOST', 'user' => 'DB_USER', 'password' => 'DB_PASSWORD', 'name' => 'DB_NAME', 'port' => 'DB_PORT', 'ssl' => 'DB_SSL'] as $key => $env) {
        if (getenv($env) !== false) {
            $config[$key] = getenv($env);
        }
    }

    try {
        $db = mysqli_init();
        // قواعد البيانات السحابية (زي Aiven) بتطلب اتصال مشفّر
        $flags = 0;
        if (!empty($config['ssl'])) {
            $db->ssl_set(null, null, null, null, null);
            $flags = MYSQLI_CLIENT_SSL | MYSQLI_CLIENT_SSL_DONT_VERIFY_SERVER_CERT;
        }
        $db->real_connect($config['host'] ?? '', $config['user'] ?? '', $config['password'] ?? '', $config['name'] ?? '', (int) ($config['port'] ?? 3306), null, $flags);
        $db->set_charset('utf8mb4');
        return $db;
    } catch (mysqli_sql_exception $e) {
        error_log('Database connection failed: ' . $e->getMessage());
        http_response_code(503);
        exit('الموقع غير متاح حالياً، يرجى المحاولة لاحقاً.');
    }
})();
