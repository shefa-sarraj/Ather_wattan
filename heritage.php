<?php
require_once __DIR__ . '/includes/city.php';
$city = load_city($conn);
$groups = [];
foreach (db_query($conn, 'SELECT * FROM city_heritage WHERE city_id = ? ORDER BY id', 'i', [$city['id']]) as $item) {
    $key = trim($item['page_title']);
    $groups[$key]['description'] ??= $item['page_description'];
    $groups[$key]['items'][] = $item;
}
city_header($city, 'heritage.php', 'تراث ' . trim($city['name']), (string) (reset($groups)['description'] ?? ''));
?>
<?php foreach ($groups as $title => $group): ?>
<section class="wrap heritage-group">
    <h2 class="stitched"><?php echo text($title); ?></h2>
    <p class="lead"><?php echo text($group['description']); ?></p>
    <div class="things">
        <?php foreach ($group['items'] as $item): ?>
        <?php $path = $item['image'] ? 'images/' . $item['image'] : ''; ?>
        <article class="thing<?php echo $path !== '' && image_width($path) < 600 ? ' small' : ''; ?>">
            <?php echo $path !== '' ? image($path, trim($item['heritage_title']), '(max-width: 620px) 92vw, 640px') : ''; ?>
            <div>
                <h3><?php echo text($item['heritage_title']); ?></h3>
                <p><?php echo text($item['heritage_description']); ?></p>
            </div>
        </article>
        <?php endforeach; ?>
    </div>
</section>
<?php endforeach; ?>
<?php if (!$groups): ?>
<p class="wrap empty">لا توجد عناصر تراثية مسجلة لهذه المدينة بعد. <a href="sharing_history.php">شاركنا ما تعرفه</a>.</p>
<?php endif; ?>
<?php city_footer($conn, $city, 'heritage.php');
