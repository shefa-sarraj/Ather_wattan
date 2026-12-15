<?php
require_once __DIR__ . '/includes/city.php';
$city = load_city($conn);
$info = db_query($conn, 'SELECT brief_history FROM city_info WHERE city_id = ?', 'i', [$city['id']])->fetch_assoc();
$landmarks = db_query($conn, 'SELECT slug, name, summary FROM landmarks WHERE city_id = ?', 'i', [$city['id']])->fetch_all(MYSQLI_ASSOC);
$history = trim($info['brief_history'] ?? '');
city_header($city, 'about.php', trim($city['name']), $history);
?>
<div class="wrap article-layout">
    <article class="prose">
        <?php echo $history !== '' ? rich_text(split_paragraphs($history)) : '<p>لم نكتب عن هذه المدينة بعد. إن كنت من أهلها، <a href="sharing_history.php">شاركنا حكايتها</a>.</p>'; ?>
    </article>
    <aside>
        <?php echo city_map([$city['id'] => $city['name']], (int) $city['id']); ?>
        <?php echo video_link($city['video_link'], trim($city['video_title'] ?? '') ?: 'فيديو عن المدينة'); ?>
        <?php if ($landmarks): ?>
        <h2>من معالمها</h2>
        <ul class="link-list">
            <?php foreach ($landmarks as $landmark): ?>
            <li><a href="landmark.php?id=<?php echo e($landmark['slug']); ?>"><?php echo e($landmark['name']); ?></a><span><?php echo e($landmark['summary']); ?></span></li>
            <?php endforeach; ?>
        </ul>
        <?php endif; ?>
    </aside>
</div>
<?php city_footer($conn, $city, 'about.php');
