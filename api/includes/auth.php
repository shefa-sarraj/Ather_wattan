<?php
// دوال الحسابات وكلمات السر.

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MINUTES = 15;

function is_hashed(string $password): bool
{
    return password_get_info($password)['algo'] !== null;
}

/** التحقق من كلمة السر، سواء كانت مشفرة أو من الحسابات القديمة غير المشفرة. */
function password_matches(string $input, string $stored): bool
{
    return is_hashed($stored) ? password_verify($input, $stored) : hash_equals($stored, $input);
}

/**
 * تشفير كلمات السر القديمة على دفعات صغيرة مع كل محاولة دخول،
 * لأن الاستضافة لا تسمح بتشغيل سكربت من سطر الأوامر.
 */
function hash_legacy_passwords(mysqli $conn, int $limit = 5): void
{
    $rows = db_query($conn, "SELECT id, password FROM users WHERE password NOT LIKE '$2y$%' LIMIT $limit");
    foreach ($rows->fetch_all(MYSQLI_ASSOC) as $row) {
        if (!is_hashed($row['password'])) {
            $hash = password_hash($row['password'], PASSWORD_BCRYPT);
            db_query($conn, 'UPDATE users SET password = ? WHERE id = ? AND password = ?', 'sis', [$hash, $row['id'], $row['password']]);
        }
    }
}

function too_many_attempts(mysqli $conn, string $email, string $ip): bool
{
    $row = db_query(
        $conn,
        'SELECT COUNT(*) AS total FROM login_attempts
         WHERE email = ? AND ip = ? AND attempted_at > NOW() - INTERVAL ' . LOGIN_WINDOW_MINUTES . ' MINUTE',
        'ss',
        [$email, $ip]
    )->fetch_assoc();
    return $row['total'] >= LOGIN_MAX_ATTEMPTS;
}

function record_failed_attempt(mysqli $conn, string $email, string $ip): void
{
    db_query($conn, 'INSERT INTO login_attempts (email, ip) VALUES (?, ?)', 'ss', [$email, $ip]);
    db_query($conn, 'DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL 1 DAY');
}

function clear_attempts(mysqli $conn, string $email, string $ip): void
{
    db_query($conn, 'DELETE FROM login_attempts WHERE email = ? AND ip = ?', 'ss', [$email, $ip]);
}
