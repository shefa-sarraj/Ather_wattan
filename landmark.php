<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$slug = is_string($_GET['id'] ?? null) ? $_GET['id'] : '';
$landmark = db_query($conn, 'SELECT * FROM landmarks WHERE slug = ?', 's', [$slug])->fetch_assoc();
if (!$landmark) {
    not_found('المعلم غير موجود', 'landmarks.php', 'كل المعالم');
}
$images = db_query($conn, 'SELECT path, alt FROM landmark_images WHERE landmark_id = ? ORDER BY sort_order', 'i', [$landmark['id']])->fetch_all();
$others = db_query($conn, 'SELECT slug, name, city_id FROM landmarks WHERE id <> ? ORDER BY CASE WHEN city_id = ? THEN 0 ELSE 1 END, CASE WHEN id <= ? THEN 1 ELSE 0 END, id', 'iii', [$landmark['id'], $landmark['city_id'], $landmark['id']])->fetch_all();
// المجسّم بلا خلفية من صفحة الخريطة. المعلم الذي لا مجسّم له لا يظهر بين "معالم أخرى".
$model = fn (string $slug): string => is_file(__DIR__ . "/assets/landmarks/$slug.webp") ? "assets/landmarks/$slug.webp" : '';
$others = array_slice(array_filter($others, fn ($other) => $model($other['slug']) !== ''), 0, 3);
[$intro, $rest] = explode('##', $landmark['body'], 2) + [1 => ''];
page_header($landmark['name'], 'landmarks.php', $landmark['summary'], 'landmark');
?>
<section class="scroll">
    <div class="rod"></div>
    <div class="unroll"><div class="parchment"><article>
        <?php if ($model($landmark['slug'])): ?>
        <img class="model" src="<?php echo e($model($landmark['slug'])); ?>" alt="مجسّم <?php echo e($landmark['name']); ?>" fetchpriority="high">
        <?php endif; ?>
        <h1><?php echo e($landmark['name']); ?></h1>
        <p class="sum"><?php echo e($landmark['summary']); ?></p>
        <?php echo rich_text($intro); ?>
        <?php if ($images): ?>
        <div class="prints">
            <?php foreach ($images as $photo): ?>
            <a href="<?php echo e(image_url($photo['path'])); ?>" data-lightbox="<?php echo e($photo['alt']); ?>"><?php echo image($photo['path'], $photo['alt'], '(max-width: 860px) 45vw, 330px'); ?></a>
            <?php endforeach; ?>
        </div>
        <?php endif; ?>
        <?php echo $rest !== '' ? rich_text('##' . $rest) : ''; ?>
        <p class="where"><?php echo e($landmark['kind']); ?> في <?php if ($landmark['city_id']): ?><a href="about.php?id=<?php echo (int) $landmark['city_id']; ?>"><?php echo e($landmark['place']); ?></a><?php else: ?><?php echo e($landmark['place']); ?><?php endif; ?></p>
        <?php echo video_link($landmark['video_link'], 'شاهد ' . $landmark['place']); ?>
    </article></div></div>
    <div class="rod"></div>
</section>
<section class="more-marks">
    <h2>معالم أخرى</h2>
    <ul>
        <?php foreach ($others as $other): ?>
        <li><a href="landmark.php?id=<?php echo e($other['slug']); ?>"><img src="<?php echo e($model($other['slug'])); ?>" alt="" loading="lazy"><b><?php echo e($other['name']); ?></b></a></li>
        <?php endforeach; ?>
    </ul>
    <a class="button" href="landmarks.php">رجوع للخريطة</a>
</section>
<?php page_footer();
