<?php
// الاتصال بقاعدة البيانات (MySQL على الجهاز، أو PostgreSQL على Render). لا تكتب كلمات السر هنا: انظر includes/config.example.php
require_once __DIR__ . '/includes/bootstrap.php';

$conn = (function (): PDO {
    $config = [];
    // config.local.php للجهاز المحلي، و config.php للاستضافة
    foreach (['config.local.php', 'config.php'] as $file) {
        if (is_file(__DIR__ . '/includes/' . $file)) {
            $config = require __DIR__ . '/includes/' . $file;
            break;
        }
    }

    // DATABASE_URL زي اللي بيعطيه Aiven أو Neon: postgres://user:password@host:port/name?sslmode=require
    $url = getenv('DATABASE_URL') ?: ($config['url'] ?? '');
    if ($url !== '') {
        $parts = parse_url($url);
        parse_str($parts['query'] ?? '', $query);
        $config = [
            'driver' => str_starts_with($parts['scheme'] ?? '', 'postgres') ? 'pgsql' : 'mysql',
            'host' => $parts['host'] ?? '',
            'port' => $parts['port'] ?? null,
            'user' => rawurldecode($parts['user'] ?? ''),
            'password' => rawurldecode($parts['pass'] ?? ''),
            'name' => ltrim($parts['path'] ?? '', '/'),
            'sslmode' => $query['sslmode'] ?? null,
        ];
    }

    $driver = ($config['driver'] ?? 'mysql') === 'pgsql' ? 'pgsql' : 'mysql';
    $host = $config['host'] ?? 'localhost';
    $name = $config['name'] ?? '';
    if ($driver === 'pgsql') {
        $dsn = "pgsql:host=$host;port=" . ($config['port'] ?? 5432) . ";dbname=$name";
        if (!empty($config['sslmode'])) {
            $dsn .= ';sslmode=' . $config['sslmode'];
        }
    } else {
        $dsn = "mysql:host=$host;port=" . ($config['port'] ?? 3306) . ";dbname=$name;charset=utf8mb4";
    }

    try {
        return new PDO($dsn, $config['user'] ?? '', $config['password'] ?? '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        error_log('Database connection failed: ' . $e->getMessage());
        http_response_code(503);
        exit('الموقع غير متاح حالياً، يرجى المحاولة لاحقاً.');
    }
})();
