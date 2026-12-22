<?php
// يُحمَّل في بداية كل صفحة: إعدادات الأخطاء، الجلسة، والدوال المساعدة.

ini_set('display_errors', '0');
ini_set('log_errors', '1');

set_exception_handler(function (Throwable $e) {
    error_log((string) $e);
    if (!headers_sent()) {
        http_response_code(500);
    }
    echo 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.';
});

/** تجهيز النص للعرض داخل HTML. */
function e($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** يسمح فقط بروابط http و https. */
function safe_url($url): string
{
    return preg_match('#^https?://#i', (string) $url) ? (string) $url : '#';
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'path' => '/',
        'httponly' => true,
        'secure' => is_https(),
        'samesite' => 'Lax',
    ]);
    session_start();
}

function csrf_field(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return '<input type="hidden" name="csrf_token" value="' . $_SESSION['csrf_token'] . '">';
}

function csrf_valid(): bool
{
    $sent = $_POST['csrf_token'] ?? '';
    return is_string($sent)
        && !empty($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $sent);
}

/** قراءة حقل نصي من النموذج. */
function post_text(string $name): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) ? trim($value) : '';
}

/** نتيجة استعلام: fetch_all() للكل، fetch_assoc() لصف واحد، أو foreach مباشرة. */
final class DbResult implements IteratorAggregate
{
    public function __construct(private PDOStatement $stmt) {}
    public function fetch_all(): array { return $this->stmt->fetchAll(); }
    public function fetch_assoc(): ?array { return $this->stmt->fetch() ?: null; }
    public function getIterator(): Iterator { return $this->stmt->getIterator(); }
}

/** تنفيذ استعلام بقيم منفصلة عن نص SQL. $types باقية للتوافق ولا تُستخدم. */
function db_query(PDO $conn, string $sql, string $types = '', array $params = []): DbResult
{
    $stmt = $conn->prepare($sql);
    $stmt->execute(array_values($params));
    return new DbResult($stmt);
}
