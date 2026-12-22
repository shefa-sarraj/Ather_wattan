<?php
/**
 * نقل قاعدة البيانات من MySQL (على الجهاز) إلى PostgreSQL (Aiven أو Neon).
 * التشغيل من PowerShell، والرابط بتحطيه إنتِ بنفس السطر:
 *   $env:DATABASE_URL = 'postgres://...'; php -d extension=pdo_pgsql tools/to-postgres.php
 * بيعمل الجداول إذا مش موجودة، وبيمسح بيانات PostgreSQL القديمة وبينقل كل إشي من جديد.
 */
if (PHP_SAPI !== 'cli') {
    exit;
}
$url = getenv('DATABASE_URL');
if (!$url || !str_starts_with($url, 'postgres')) {
    fwrite(STDERR, "حطي رابط PostgreSQL بـ DATABASE_URL أول.\n");
    exit(1);
}

// المصدر: MySQL المحلي من includes/config.local.php
$local = require __DIR__ . '/../includes/config.local.php';
$mysql = new PDO(
    'mysql:host=' . ($local['host'] ?? 'localhost') . ';dbname=' . $local['name'] . ';charset=utf8mb4',
    $local['user'] ?? 'root',
    $local['password'] ?? '',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

$p = parse_url($url);
parse_str($p['query'] ?? '', $q);
$pg = new PDO(
    'pgsql:host=' . $p['host'] . ';port=' . ($p['port'] ?? 5432) . ';dbname=' . ltrim($p['path'] ?? '', '/') . ';sslmode=' . ($q['sslmode'] ?? 'require'),
    rawurldecode($p['user'] ?? ''),
    rawurldecode($p['pass'] ?? ''),
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

$pg->exec(file_get_contents(__DIR__ . '/../database/postgres.sql'));

// بالترتيب، عشان الجداول اللي بتعتمد على غيرها تيجي بعدها
$tables = ['cities', 'city_food', 'city_heritage', 'city_info', 'city_stories', 'landmarks', 'landmark_images', 'users', 'user_contributions'];
$pg->beginTransaction();
$pg->exec('TRUNCATE ' . implode(', ', array_reverse($tables)) . ', login_attempts RESTART IDENTITY CASCADE');
foreach ($tables as $table) {
    $rows = $mysql->query("SELECT * FROM `$table` ORDER BY id")->fetchAll();
    if ($rows) {
        $columns = array_keys($rows[0]);
        $insert = $pg->prepare(
            "INSERT INTO $table (" . implode(', ', $columns) . ') VALUES (' . implode(', ', array_fill(0, count($columns), '?')) . ')'
        );
        foreach ($rows as $row) {
            $insert->execute(array_values($row));
        }
    }
    // العدّاد يكمّل بعد آخر رقم
    $pg->exec("SELECT setval(pg_get_serial_sequence('$table', 'id'), COALESCE((SELECT MAX(id) FROM $table), 0) + 1, false)");
    echo str_pad($table, 20) . count($rows) . "\n";
}
$pg->commit();
echo "خلص النقل.\n";
