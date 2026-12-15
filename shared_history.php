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
<section class="page-top field red edged">
    <div class="wrap">
        <h1 class="stitched">مشاركات الناس</h1>
        <p class="lead">حكايات ووصفات وصور من بيوت أصحابها.</p>
    </div>
</section>
<div class="wrap after-field">
<?php if ($contributions): ?>
<div class="contributions">
    <?php foreach ($contributions as $row): ?>
    <article<?php echo city_style($row['city_id']); ?>>
        <?php echo $row['image'] ? image($row['image'], $row['content_type'] . ' من ' . trim($row['city_name'])) : ''; ?>
        <div>
        <h2><?php echo e($row['content_type']); ?> من <?php echo text($row['city_name']); ?></h2>
        <p><?php echo nl2br(e($row['content'])); ?></p>
        <footer>شاركها <?php echo e($row['username']); ?> في <?php echo date_tag($row['created_at']); ?></footer>
        </div>
    </article>
    <?php endforeach; ?>
</div>
<?php else: ?>
<div class="empty-state">
    <?php echo emblem(9); ?>
    <div>
        <h2>لم تُنشر أي مشاركة بعد</h2>
        <p>اكتب وصفة أو حكاية من بيتكم، وتكون أول غرزة هنا.</p>
        <a class="button" href="sharing_history.php">شارك تراثك</a>
    </div>
</div>
<?php endif; ?>
</div>
<?php page_footer();
