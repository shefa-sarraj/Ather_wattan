<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$contributions = db_query(
    $conn,
    "SELECT uc.*, c.name AS city_name, u.username
     FROM user_contributions uc
     JOIN cities c ON uc.city_id = c.id
     JOIN users u ON uc.user_id = u.id
     WHERE uc.status = 'approved'
     ORDER BY uc.created_at DESC LIMIT 100"
)->fetch_all(MYSQLI_ASSOC);
page_header('مشاركات الناس', 'shared_history.php', 'حكايات ووصفات وصور شاركها زوار أثر وطن.', 'share');
?>
<header class="share-top">
    <h1>مشاركات الناس</h1>
    <p>حكايات ووصفات وصور من بيوت أصحابها.</p>
    <?php if ($contributions): ?><a class="button" href="sharing_history.php">أضف مشاركتك</a><?php endif; ?>
</header>
<section class="board"><div>
    <?php foreach ($contributions as $row): ?>
    <article class="note">
        <?php echo $row['image'] ? image($row['image'], $row['content_type'] . ' من ' . trim($row['city_name']), '330px') : ''; ?>
        <h2><?php echo e($row['content_type']); ?> من <?php echo text($row['city_name']); ?></h2>
        <?php if (trim($row['content']) !== ''): ?><p><?php echo nl2br(e($row['content'])); ?></p><?php endif; ?>
        <small><?php echo e($row['username']); ?>، <?php echo date_tag($row['created_at']); ?></small>
    </article>
    <?php endforeach; ?>
    <?php if (!$contributions): ?>
    <div class="note empty">
        <h2>لم تُنشر أي مشاركة بعد</h2>
        <p>اكتب وصفة أو حكاية من بيتكم، وتكون أول رسالة على هذا اللوح.</p>
        <a class="button" href="sharing_history.php">شارك تراثك</a>
    </div>
    <?php endif; ?>
</div></section>
<?php page_footer();
