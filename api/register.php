<?php
require_once __DIR__ . '/connection.php';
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
?>

<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>إنشاء حساب - أثر وطن</title>
    <link rel="stylesheet" href="assets/css/login.css">
</head>
<body>
    <div class="container">
        <img src="images/logos.png" class="logo" alt="أثر وطن">
        <h2>إنشاء حساب جديد</h2>
        
        <?php if($registered): ?>
            <div style="background: #d4edda; color: #155724; padding: 15px; border-radius: 10px; margin-bottom: 20px; text-align: center;">
                ✅ تم إنشاء الحساب بنجاح! <a href='login.php' style='color: green; font-weight: bold;'>اضغط هنا لتسجيل الدخول</a>
            </div>
        <?php endif; ?>
        
        <?php if($error_message != ''): ?>
            <div style="background: #f8d7da; color: #721c24; padding: 15px; border-radius: 10px; margin-bottom: 20px; text-align: center;">
                <?php echo e($error_message); ?>
            </div>
        <?php endif; ?>
        
        <form action="register.php" method="POST">
            <?php echo csrf_field(); ?>
            <label>اسم المستخدم</label>
            <input type="text" name="username" maxlength="100" value="<?php echo e($username); ?>" required>
            
            <label>البريد الإلكتروني</label>
            <input type="email" name="email" value="<?php echo e($email); ?>" required>
            
            <label>كلمة المرور</label>
            <input type="password" name="password" minlength="8" required>
            
            <label>تأكيد كلمة المرور</label>
            <input type="password" name="confirm_password" required>  
            
            <button type="submit" name="submit">إنشاء حساب</button>            
        </form>
        
        <p>لديك حساب بالفعل؟ <a href="login.php">تسجيل الدخول</a></p>
    </div>
</body>
</html>