<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/auth.php';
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
        $user = db_query($conn, 'SELECT id, username, email, password FROM users WHERE email = ?', 's', [$email])->fetch_assoc();

        if ($user && password_matches($password, $user['password'])) {
            if (!is_hashed($user['password'])) {
                db_query($conn, 'UPDATE users SET password = ? WHERE id = ?', 'si', [password_hash($password, PASSWORD_BCRYPT), $user['id']]);
            }
            clear_attempts($conn, $email, $ip);

            session_regenerate_id(true);
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['email'] = $user['email'];
            unset($_SESSION['csrf_token']);

            header('Location: index.php');
            exit();
        }

        record_failed_attempt($conn, $email, $ip);
        // رسالة واحدة للحالتين حتى لا نكشف أي الإيميلات مسجلة
        $error_message = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
    }
}
?>

<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>تسجيل الدخول - أثر وطن</title>
    <link rel="stylesheet" href="assets/css/login.css">
</head>
<body>
    <div class="container">
        <img src="images/logos.png" class="logo" alt="أثر وطن">
        <h2>تسجيل الدخول إلى حسابك</h2>
        
        <?php if($error_message != ''): ?>
            <div class="error-message" style="color: red; margin-bottom: 15px; text-align: center;">
                <?php echo e($error_message); ?>
            </div>
        <?php endif; ?>
        
        <form action="login.php" method="POST">
            <?php echo csrf_field(); ?>
            <label>البريد الإلكتروني</label>
            <input type="email" name="Email" value="<?php echo e($email); ?>" required>
            
            <label>كلمة المرور</label>
            <input type="password" name="Password" required>  
            
            <button type="submit" name="submit">تسجيل الدخول</button>            
        </form>
        
        <p>ليس لديك حساب؟ <a href="register.php">إنشاء حساب جديد</a></p>
    </div>
</body>
</html>