<?php
require_once __DIR__ . '/includes/bootstrap.php';
start_session();
if (!isset($_SESSION['user_id'])) {
    $_SESSION['after_login'] = 'sharing_history.php';
    header('Location: login.php');
    exit();
}
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/upload.php';
require_once __DIR__ . '/includes/layout.php';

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
        $message = 'انتهت صلاحية الصفحة أو أن الملف كبير جداً، يرجى المحاولة مرة أخرى';
    } elseif (!in_array($heritage_type, $heritage_types, true)) {
        $message = 'نوع التراث غير صحيح';
    } elseif ($story_text === '' && !$has_image) {
        $message = 'الرجاء كتابة نص أو رفع صورة';
    } elseif (mb_strlen($story_text) > 10000) {
        $message = 'النص طويل جداً، الحد الأقصى 10000 حرف';
    } else {
        $city = db_query($conn, 'SELECT id FROM cities WHERE name = ?', 's', [$city_name])->fetch_assoc();
        if (!$city) {
            $message = 'المدينة غير موجودة في قاعدة البيانات';
        } else {
            try {
                $image_path = save_uploaded_image($_FILES['fileInput'] ?? null);
            } catch (RuntimeException $e) {
                $image_path = null;
                $message = '' . $e->getMessage();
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
                $_SESSION['share_success'] = 'تم إرسال مشاركتك بنجاح! شكراً لك على إثراء التراث الفلسطيني.';
                header('Location: sharing_history.php');
                exit();
            }
        }
    }
}

$mine = db_query(
    $conn,
    'SELECT uc.content_type, uc.status, uc.review_note, uc.created_at, c.name AS city_name
     FROM user_contributions uc JOIN cities c ON c.id = uc.city_id
     WHERE uc.user_id = ? ORDER BY uc.id DESC',
    'i',
    [$_SESSION['user_id']]
)->fetch_all(MYSQLI_ASSOC);
$statuses = ['pending' => 'قيد المراجعة', 'approved' => 'منشورة', 'rejected' => 'لم تُقبل'];

page_header('شارك تراثك', 'sharing_history.php', 'شارك حكاية أو وصفة أو صورة من تراث مدينتك.', 'share');
?>
<header class="share-top">
    <h1>شارك تراثك</h1>
    <p>حكاية أو وصفة أو صورة من بيتكم. منقرأها قبل ما تنشر.</p>
</header>
<?php if ($message !== ''): ?>
<p class="notice<?php echo $message_type === 'error' ? ' error' : ''; ?>" role="<?php echo $message_type === 'error' ? 'alert' : 'status'; ?>"><?php echo e($message); ?></p>
<?php endif; ?>
<section class="letter">
    <form id="share-form" method="POST" action="sharing_history.php" enctype="multipart/form-data">
        <?php echo csrf_field(); ?>
        <fieldset class="kinds">
            <legend>شو بدك تشارك؟</legend>
            <div>
                <?php foreach ($heritage_types as $type): ?>
                <label><input type="radio" name="heritage_type" value="<?php echo e($type); ?>"<?php echo $type === $heritage_type ? ' checked' : ''; ?>><span><?php echo e($type); ?></span></label>
                <?php endforeach; ?>
            </div>
        </fieldset>
        <div><label for="city">من أي مدينة؟</label>
            <select id="city" name="city">
                <?php foreach (db_query($conn, 'SELECT name FROM cities ORDER BY name') as $city_row): ?>
                <option value="<?php echo e($city_row['name']); ?>"<?php echo $city_row['name'] === $city_name ? ' selected' : ''; ?>><?php echo text($city_row['name']); ?></option>
                <?php endforeach; ?>
            </select></div>
        <div><label for="story">احكيلنا</label>
            <textarea id="story" name="story_text" rows="7" autocomplete="off" maxlength="10000"><?php echo e($story_text); ?></textarea></div>
        <div class="attach">
            <input type="file" name="fileInput" id="fileInput" accept="image/jpeg,image/png,image/webp" aria-describedby="file-note">
            <label class="button quiet" for="fileInput">أرفق صورة</label>
            <p class="hint" id="file-note">JPG أو PNG أو WebP، حتى 5 ميغابايت.</p>
            <img class="preview" alt="معاينة الصورة المختارة" hidden>
        </div>
        <button class="button send" type="submit">أرسل المشاركة</button>
    </form>
</section>
<?php if ($mine): ?>
<section class="mine">
    <h2>مشاركاتي</h2>
    <ul>
        <?php foreach ($mine as $row): ?>
        <li><strong><?php echo e($row['content_type']); ?> من <?php echo text($row['city_name']); ?></strong>
            <span><?php echo date_tag($row['created_at']); ?>،
                <b class="status-<?php echo e($row['status']); ?>"><?php echo $statuses[$row['status']]; ?></b><?php echo $row['review_note'] ? ': ' . e($row['review_note']) : ''; ?></span></li>
        <?php endforeach; ?>
    </ul>
</section>
<?php endif; ?>
<?php page_footer();
