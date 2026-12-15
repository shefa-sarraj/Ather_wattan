<?php
require_once __DIR__ . '/includes/bootstrap.php';
start_session();
if (!isset($_SESSION['user_id'])) {
    header('Location: login.php');
    exit();
}
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/upload.php';

$heritage_types = ['قصة شعبية', 'وصفة أكل', 'صورة حجر/تطريز', 'موسيقى تراثية', 'حرف يدوية'];
$heritage_type = $heritage_types[0];
$city_name = '';
$story_text = '';

$message = $_SESSION['share_success'] ?? '';
$message_type = 'success';
unset($_SESSION['share_success']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $heritage_type = post_text('heritage_type');
    $city_name = post_text('city');
    $story_text = post_text('story_text');
    $has_image = ($_FILES['fileInput']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;
    $message_type = 'error';

    if (!csrf_valid()) {
        // يحدث أيضاً إذا كان حجم الملف أكبر مما يسمح به السيرفر
        $message = '❌ انتهت صلاحية الصفحة أو أن الملف كبير جداً، يرجى المحاولة مرة أخرى';
    } elseif (!in_array($heritage_type, $heritage_types, true)) {
        $message = '❌ نوع التراث غير صحيح';
    } elseif ($story_text === '' && !$has_image) {
        $message = '❌ الرجاء كتابة نص أو رفع صورة';
    } elseif (mb_strlen($story_text) > 10000) {
        $message = '❌ النص طويل جداً، الحد الأقصى 10000 حرف';
    } else {
        $city = db_query($conn, 'SELECT id FROM cities WHERE name = ?', 's', [$city_name])->fetch_assoc();
        if (!$city) {
            $message = '❌ المدينة غير موجودة في قاعدة البيانات';
        } else {
            try {
                $image_path = save_uploaded_image($_FILES['fileInput'] ?? null);
            } catch (RuntimeException $e) {
                $image_path = null;
                $message = '❌ ' . $e->getMessage();
            }
            if ($image_path !== null) {
                db_query(
                    $conn,
                    "INSERT INTO user_contributions (user_id, city_id, content_type, content, image, status)
                     VALUES (?, ?, ?, ?, ?, 'pending')",
                    'iisss',
                    [$_SESSION['user_id'], $city['id'], $heritage_type, $story_text, $image_path]
                );
                // إعادة التوجيه تمنع إرسال المشاركة مرتين عند تحديث الصفحة
                $_SESSION['share_success'] = '✅ تم إرسال مشاركتك بنجاح! شكراً لك على إثراء التراث الفلسطيني.';
                header('Location: sharing_history.php');
                exit();
            }
        }
    }
}
?>

<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="">
    <meta name="author" content="">
    <meta name="keywords" content="">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>أثر وطن - شارك تراثك</title>
    <link rel="icon" type="image/png" href="images/logos.png">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.rtl.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="stylesheet" href="assets/css/sharing athar.css">

</head>

<body>

    <div class="container">
        
        <!-- رسالة النجاح أو الخطأ -->
        <?php if($message != ''): ?>
        <div style="background: <?php echo $message_type == 'success' ? '#d4edda' : '#f8d7da'; ?>; color: <?php echo $message_type == 'success' ? '#155724' : '#721c24'; ?>; padding: 15px; margin: 20px auto; border-radius: 10px; text-align: center; max-width: 800px;">
            <?php echo e($message); ?>
        </div>
        <?php endif; ?>
        
        <form method="POST" action="sharing_history.php" enctype="multipart/form-data">
            <?php echo csrf_field(); ?>
            <!-- Header -->
            <header>
                <div class="logo">
                    <a href="index.php"><img src="images/logos.png" alt="أثر وطن"></a>
                </div>
                <div class="menu">
                    <button type="button" id="mobileMenuBtn">
                        <i class="fas fa-bars"></i>
                    </button>
                </div>
                <nav class="navbarr">
                    <ul>
                        <li><a href="index.php">الرئيسية</a></li>
                        <li><a href="index.php">المدن</a></li>
                        <li><a href="#">المعالم</a></li>
                        <li><a href="sharing_history.php" style="color: #b1151c;">شارك تراثك</a></li>
                    </ul>
                </nav>
                <a href="#" class="btn-contact">تواصل معنا</a>
            </header>
            
            <div class="top-header">
                <h1>&hearts; شارك تراثك الفلسطيني &hearts;</h1>
                <p>حكايتك تضاف إلى ذاكرة الحجر</p>
            </div>
            
            <label>
                <img src="images/camera.png" alt="نوع التراث">
                نوع التراث:       
            </label>
            <div class="radio-group">
                <?php foreach ($heritage_types as $type): ?>
                <label><input type="radio" name="heritage_type" value="<?php echo e($type); ?>"<?php echo $type === $heritage_type ? ' checked' : ''; ?>> <?php echo e($type); ?></label>
                <?php endforeach; ?>
            </div>
            
            <div class="form-cities">
                <label>
                    <img src="images/cities.png" alt="المدينة">
                    المدينة:                
                </label>
                <select name="city">
                    <?php foreach (db_query($conn, 'SELECT name FROM cities ORDER BY name') as $city_row): ?>
                    <option value="<?php echo e($city_row['name']); ?>"<?php echo $city_row['name'] === $city_name ? ' selected' : ''; ?>><?php echo e($city_row['name']); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            
            <div class="report-sharing">
                <label>
                    <img src="images/pen.png" alt="شارك النص">
                    شارك النص أو الحكاية:            
                </label>
                <textarea name="story_text" placeholder="اكتب هنا...." rows="6" maxlength="10000"><?php echo e($story_text); ?></textarea>
            </div>
            
            <div class="img">
                <label>
                    <img src="images/picture.png" alt="رفع صورة">
                    أو ارفع صورة:
                </label>
                <label class="uploud-btn" for="fileInput">
                    <div class="icon"><img src="images/link.png" alt="اختر ملف"></div>
                    <span>اختر ملف</span>
                </label>
                <input type="file" name="fileInput" id="fileInput" accept="image/jpeg,image/png,image/webp">
            </div>
            
            <button type="submit" class="btn" name="submit">أرسل مشاركتي</button>
            
            <footer>
                <div class="footer-top">
                    <div class="logo">
                        <a href="index.php"><img src="images/logos.png" alt="أثر وطن"></a>
                    </div>
                    <nav class="navbarr">
                        <ul>
                            <li><a href="index.php">الرئيسية</a></li>
                            <li><a href="index.php">المدن</a></li>
                            <li><a href="#">المعالم</a></li>
                            <li><a href="sharing_history.php" style="color: #b1151c;">شارك تراثك</a></li>
                        </ul>
                    </nav>
                </div>
                <p>&copy; 2026 أثر وطن. جميع الحقوق محفوظة</p>
                <div class="social-links">
                    <a href="#"><i class="fab fa-instagram"></i></a>
                    <a href="#"><i class="fab fa-facebook"></i></a>
                    <span>athar-waten</span>
                </div>
            </footer>
        </form>
    </div>
    
    <script>
        document.getElementById('mobileMenuBtn').addEventListener('click', function() {
            var navbar = document.querySelector('.navbarr');
            navbar.classList.toggle('show');
        });
        
        // عرض اسم الملف عند اختياره
        document.getElementById('fileInput').addEventListener('change', function(e) {
            if(e.target.files.length > 0) {
                const fileName = e.target.files[0].name;
                const span = document.querySelector('.uploud-btn span');
                if(span) span.textContent = fileName.length > 20 ? fileName.substring(0, 17) + '...' : fileName;
            }
        });
    </script>
</body>
</html>