<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/layout.php';
start_session();

$error_message = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = post_text('Email');
    $password = is_string($_POST['Password'] ?? null) ? $_POST['Password'] : '';
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';

    if (!csrf_valid()) {
        $error_message = 'انتهت صلاحية الصفحة، يرجى المحاولة مرة أخرى';
    } elseif ($email === '' || $password === '') {
        $error_message = 'الرجاء إدخال البريد الإلكتروني وكلمة المرور';
    } elseif (too_many_attempts($conn, $email, $ip)) {
        $error_message = 'محاولات كثيرة، يرجى الانتظار ربع ساعة ثم المحاولة مرة أخرى';
    } else {
        hash_legacy_passwords($conn);
        $user = db_query($conn, 'SELECT id, username, email, password, role FROM users WHERE email = ?', 's', [$email])->fetch_assoc();

        if ($user && password_matches($password, $user['password'])) {
            if (!is_hashed($user['password'])) {
                db_query($conn, 'UPDATE users SET password = ? WHERE id = ?', 'si', [password_hash($password, PASSWORD_BCRYPT), $user['id']]);
            }
            clear_attempts($conn, $email, $ip);

            session_regenerate_id(true);
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['role'] = $user['role'];
            unset($_SESSION['csrf_token']);

            // الرجوع إلى صفحة المشاركة إذا كان المستخدم قادماً منها
            $next = $_SESSION['after_login'] ?? 'index.php';
            unset($_SESSION['after_login']);
            header('Location: ' . $next);
            exit();
        }

        record_failed_attempt($conn, $email, $ip);
        // رسالة واحدة للحالتين حتى لا نكشف أي الإيميلات مسجلة
        $error_message = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
    }
}

page_header('دخول', 'login.php');
?>
<section class="account flush">
    <div class="account-form">
    <h1 class="stitched">تسجيل الدخول</h1>
    <p>ليس لديك حساب؟ <a href="register.php">أنشئ حساباً</a></p>
    <?php if ($error_message !== ''): ?>
    <p class="notice error" role="alert"><?php echo e($error_message); ?></p>
    <?php endif; ?>
    <form class="form" action="login.php" method="POST">
        <?php echo csrf_field(); ?>
        <div><label for="email">البريد الإلكتروني</label>
            <input id="email" type="email" name="Email" value="<?php echo e($email); ?>" autocomplete="email" spellcheck="false" dir="ltr" required></div>
        <div><label for="password">كلمة المرور</label>
            <input id="password" type="password" name="Password" autocomplete="current-password" dir="ltr" required></div>
        <button class="button" type="submit">دخول</button>
    </form>
    </div>
    <div class="account-quilt" aria-hidden="true">
        <?php foreach (array_keys(CITY_COLORS) as $id): ?><span<?php echo city_style($id); ?>><?php echo emblem($id); ?></span><?php endforeach; ?>
    </div>
</section>
<?php page_footer();
