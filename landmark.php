<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$slug = is_string($_GET['id'] ?? null) ? $_GET['id'] : '';
$landmark = db_query($conn, 'SELECT * FROM landmarks WHERE slug = ?', 's', [$slug])->fetch_assoc();
if (!$landmark) {
    not_found('المعلم غير موجود', 'landmarks.php', 'كل المعالم');
}
$images = db_query($conn, 'SELECT path, alt FROM landmark_images WHERE landmark_id = ? ORDER BY sort_order', 'i', [$landmark['id']])->fetch_all(MYSQLI_ASSOC);
$others = db_query($conn, 'SELECT slug, name, place FROM landmarks WHERE id <> ? ORDER BY (city_id <=> ?) DESC, id <= ?, id LIMIT 3', 'iii', [$landmark['id'], $landmark['city_id'], $landmark['id']])->fetch_all(MYSQLI_ASSOC);
page_header($landmark['name'], 'landmarks.php', $landmark['summary']);
?>
<section class="field edged"<?php echo city_style($landmark['city_id']); ?>>
    <div class="wrap landmark-top">
        <div>
            <h1 class="stitched"><?php echo e($landmark['name']); ?></h1>
            <p class="lead"><?php echo e($landmark['summary']); ?></p>
            <p><?php echo e($landmark['kind']); ?> في <?php if ($landmark['city_id']): ?><a href="about.php?id=<?php echo (int) $landmark['city_id']; ?>"><?php echo e($landmark['place']); ?></a><?php else: ?><?php echo e($landmark['place']); ?><?php endif; ?></p>
        </div>
        <?php echo $landmark['model_image'] ? image($landmark['model_image'], 'مجسّم حجري: ' . $landmark['name'], '(max-width: 860px) 90vw, 620px', true) : ''; ?>
    </div>
</section>
<div class="after-field"<?php echo city_style($landmark['city_id']); ?>>
<?php if ($images): ?>
<section class="wrap gallery" aria-label="صور <?php echo e($landmark['name']); ?>">
    <?php foreach ($images as $photo): ?>
    <a<?php echo image_width($photo['path']) >= 1000 ? ' class="large"' : ''; ?> href="<?php echo e(image_url($photo['path'])); ?>" data-lightbox="<?php echo e($photo['alt']); ?>"><?php echo image($photo['path'], $photo['alt'], '(max-width: 700px) 90vw, 560px'); ?></a>
    <?php endforeach; ?>
</section>
<?php endif; ?>
<div class="wrap article-layout">
    <article class="prose"><?php echo rich_text($landmark['body']); ?></article>
    <aside>
        <?php echo video_link($landmark['video_link'], 'شاهد ' . $landmark['place']); ?>
        <h2>معالم أخرى</h2>
        <ul class="link-list">
            <?php foreach ($others as $other): ?>
            <li><a href="landmark.php?id=<?php echo e($other['slug']); ?>"><?php echo e($other['name']); ?></a><span><?php echo e($other['place']); ?></span></li>
            <?php endforeach; ?>
        </ul>
    </aside>
</div>
</div>
<?php page_footer();
