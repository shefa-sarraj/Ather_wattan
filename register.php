<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
start_session();

$registered = false;
$error_message = '';
$username = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = post_text('username');
    $email = post_text('email');
    $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    if (!csrf_valid()) {
        $error_message = 'انتهت صلاحية الصفحة، يرجى المحاولة مرة أخرى';
    } elseif ($username === '' || $email === '' || $password === '') {
        $error_message = 'الرجاء ملء جميع الحقول';
    } elseif (mb_strlen($username) > 100) {
        $error_message = 'اسم المستخدم طويل جداً';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error_message = 'البريد الإلكتروني غير صحيح';
    } elseif (mb_strlen($password) < 8) {
        $error_message = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    } elseif (strlen($password) > 72) {
        // bcrypt يتجاهل ما بعد 72 بايت
        $error_message = 'كلمة المرور طويلة جداً';
    } elseif ($password !== $confirm_password) {
        $error_message = 'كلمة المرور وتأكيدها غير متطابقين';
    } else {
        try {
            db_query(
                $conn,
                'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                'sss',
                [$username, $email, password_hash($password, PASSWORD_BCRYPT)]
            );
            $registered = true;
        } catch (mysqli_sql_exception $e) {
            if ($e->getCode() !== 1062) { // 1062: قيمة مكررة
                throw $e;
            }
            $error_message = 'اسم المستخدم أو البريد الإلكتروني مستخدم مسبقاً';
        }
    }
}

page_header('إنشاء حساب', 'login.php');
?>
<section class="account flush">
    <div class="account-form">
    <h1 class="stitched">إنشاء حساب</h1>
    <?php if ($registered): ?>
    <p class="notice" role="status">تم إنشاء الحساب. يمكنك الآن <a href="login.php">تسجيل الدخول</a> ومشاركة تراثك.</p>
    <?php else: ?>
    <p>لديك حساب؟ <a href="login.php">سجّل الدخول</a></p>
    <?php if ($error_message !== ''): ?>
    <p class="notice error" role="alert"><?php echo e($error_message); ?></p>
    <?php endif; ?>
    <form class="form" action="register.php" method="POST">
        <?php echo csrf_field(); ?>
        <div><label for="username">الاسم الذي يظهر مع مشاركاتك</label>
            <input id="username" type="text" name="username" maxlength="100" value="<?php echo e($username); ?>" autocomplete="username" spellcheck="false" required></div>
        <div><label for="email">البريد الإلكتروني</label>
            <input id="email" type="email" name="email" value="<?php echo e($email); ?>" autocomplete="email" spellcheck="false" dir="ltr" required></div>
        <div><label for="password">كلمة المرور</label>
            <input id="password" type="password" name="password" minlength="8" autocomplete="new-password" dir="ltr" aria-describedby="password-hint" required>
            <p class="hint" id="password-hint">8 أحرف على الأقل.</p></div>
        <div><label for="confirm">تأكيد كلمة المرور</label>
            <input id="confirm" type="password" name="confirm_password" autocomplete="new-password" dir="ltr" required></div>
        <button class="button" type="submit">إنشاء حساب</button>
    </form>
    <?php endif; ?>
    </div>
    <div class="account-quilt" aria-hidden="true">
        <?php foreach (array_keys(CITY_COLORS) as $id): ?><span<?php echo city_style($id); ?>><?php echo emblem($id); ?></span><?php endforeach; ?>
    </div>
</section>
<?php page_footer();
