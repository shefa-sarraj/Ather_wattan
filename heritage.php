<?php
require_once __DIR__ . '/includes/city.php';
$city = load_city($conn);
$groups = [];
$shown = []; // بعض العناصر تشترك في صورة واحدة، فتظهر مع أولها فقط
foreach (db_query($conn, 'SELECT * FROM city_heritage WHERE city_id = ? ORDER BY id', 'i', [$city['id']]) as $item) {
    $key = trim($item['page_title']);
    $groups[$key]['description'] ??= $item['page_description'];
    $path = $item['image'] && !isset($shown[$item['image']]) ? 'images/' . $item['image'] : '';
    $shown[$item['image']] = true;
    $groups[$key]['small'] = ($groups[$key]['small'] ?? false) || $path === '' || image_width($path) < 600;
    $groups[$key]['items'][] = ['path' => $path] + $item;
}
city_header($city, 'heritage.php', 'تراث ' . trim($city['name']), (string) (reset($groups)['description'] ?? ''));
?>
<?php foreach ($groups as $title => $group): ?>
<section class="wrap heritage-group">
    <h2><?php echo text($title); ?></h2>
    <p class="lead"><?php echo text($group['description']); ?></p>
    <div class="things">
        <?php foreach ($group['items'] as $item): ?>
        <article class="thing<?php echo $group['small'] ? ' small' : ''; ?>">
            <?php echo $item['path'] !== '' ? image($item['path'], trim($item['heritage_title']), '(max-width: 620px) 92vw, 640px') : ''; ?>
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
