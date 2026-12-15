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
page_header('مشاركات الناس', 'shared_history.php', 'حكايات ووصفات وصور شاركها زوار أثر وطن.');
?>
<section class="wrap page-head">
    <h1>مشاركات الناس</h1>
    <p class="lead">حكايات ووصفات وصور من بيوت أصحابها.</p>
</section>
<?php if ($contributions): ?>
<div class="wrap contributions">
    <?php foreach ($contributions as $row): ?>
    <article>
        <?php echo $row['image'] ? image($row['image'], $row['content_type'] . ' من ' . trim($row['city_name'])) : ''; ?>
        <h2><?php echo e($row['content_type']); ?> من <?php echo text($row['city_name']); ?></h2>
        <p><?php echo nl2br(e($row['content'])); ?></p>
        <footer>شاركها <?php echo e($row['username']); ?> في <?php echo date('d/m/Y', strtotime($row['created_at'])); ?></footer>
    </article>
    <?php endforeach; ?>
</div>
<?php else: ?>
<p class="wrap empty">لم تُنشر أي مشاركة بعد. <a href="sharing_history.php">كن أول من يشارك</a>.</p>
<?php endif; ?>
<?php page_footer();
