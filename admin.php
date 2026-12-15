<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
start_session();

// الصلاحية من قاعدة البيانات في كل طلب، حتى يسري سحبها فوراً
$user = isset($_SESSION['user_id'])
    ? db_query($conn, 'SELECT role FROM users WHERE id = ?', 'i', [$_SESSION['user_id']])->fetch_assoc()
    : null;
if (($user['role'] ?? '') !== 'admin') {
    not_found('الصفحة غير موجودة', 'index.php', 'الرئيسية');
}

$statuses = ['pending' => 'بانتظار المراجعة', 'approved' => 'منشورة', 'rejected' => 'مرفوضة'];
$status = is_string($_GET['status'] ?? null) && isset($statuses[$_GET['status']]) ? $_GET['status'] : 'pending';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $decision = post_text('decision');
    if (csrf_valid() && in_array($decision, ['approved', 'rejected'], true)) {
        $note = $decision === 'rejected' ? mb_substr(post_text('note'), 0, 255) : '';
        db_query(
            $conn,
            "UPDATE user_contributions SET status = ?, review_note = NULLIF(?, ''), reviewed_at = NOW() WHERE id = ?",
            'ssi',
            [$decision, $note, (int) ($_POST['id'] ?? 0)]
        );
        $_SESSION['admin_message'] = $decision === 'approved' ? 'نُشرت المشاركة.' : 'رُفضت المشاركة.';
    } else {
        $_SESSION['admin_message'] = 'لم يُحفظ القرار، يرجى المحاولة مرة أخرى.';
    }
    header('Location: admin.php?status=' . $status);
    exit();
}

$message = $_SESSION['admin_message'] ?? '';
unset($_SESSION['admin_message']);
$counts = array_column(db_query($conn, 'SELECT status, COUNT(*) AS total FROM user_contributions GROUP BY status')->fetch_all(MYSQLI_ASSOC), 'total', 'status');
$contributions = db_query(
    $conn,
    'SELECT uc.*, c.name AS city_name, u.username FROM user_contributions uc
     JOIN cities c ON c.id = uc.city_id JOIN users u ON u.id = uc.user_id
     WHERE uc.status = ? ORDER BY uc.created_at LIMIT 50',
    's',
    [$status]
)->fetch_all(MYSQLI_ASSOC);
page_header('مراجعة المشاركات', 'admin.php');
?>
<section class="page-top field edged">
    <div class="wrap">
    <h1 class="stitched">مراجعة المشاركات</h1>
    <nav class="tabs" aria-label="حالة المشاركات">
        <?php foreach ($statuses as $key => $label): ?>
        <a href="admin.php?status=<?php echo $key; ?>"<?php echo $key === $status ? ' aria-current="page"' : ''; ?>><?php echo $label; ?> (<?php echo (int) ($counts[$key] ?? 0); ?>)</a>
        <?php endforeach; ?>
    </nav>
    <?php if ($message !== ''): ?>
    <p class="notice" role="status"><?php echo e($message); ?></p>
    <?php endif; ?>
    </div>
</section>
<div class="wrap after-field">
    <?php foreach ($contributions as $row): ?>
    <article class="review">
        <div>
            <h2><?php echo e($row['content_type']); ?> من <?php echo text($row['city_name']); ?></h2>
            <p class="hint">أرسلها <?php echo e($row['username']); ?> في <?php echo date_tag($row['created_at']); ?></p>
            <p><?php echo nl2br(e($row['content'])); ?></p>
            <?php echo $row['image'] ? image($row['image'], 'الصورة المرفقة') : ''; ?>
            <?php if ($row['review_note']): ?><p class="hint">سبب الرفض: <?php echo e($row['review_note']); ?></p><?php endif; ?>
        </div>
        <form method="POST" action="admin.php?status=<?php echo $status; ?>">
            <?php echo csrf_field(); ?>
            <input type="hidden" name="id" value="<?php echo (int) $row['id']; ?>">
            <?php if ($status !== 'approved'): ?>
            <button class="button" name="decision" value="approved">نشر المشاركة</button>
            <?php endif; ?>
            <?php if ($status !== 'rejected'): ?>
            <label for="note-<?php echo (int) $row['id']; ?>">سبب الرفض (يظهر لصاحب المشاركة)</label>
            <input id="note-<?php echo (int) $row['id']; ?>" name="note" maxlength="255" autocomplete="off">
            <button class="button quiet" name="decision" value="rejected">رفض المشاركة</button>
            <?php endif; ?>
        </form>
    </article>
    <?php endforeach; ?>
    <?php if (!$contributions): ?>
    <p class="empty">لا توجد مشاركات هنا.</p>
    <?php endif; ?>
</div>
<?php page_footer();
