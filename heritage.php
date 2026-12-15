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
    <div class="heritage-head">
        <h2><?php echo text($title); ?></h2>
        <p><?php echo text($group['description']); ?></p>
    </div>
    <div class="heritage-items">
        <?php foreach ($group['items'] as $item): ?>
        <figure>
            <?php echo $item['image'] ? image('images/' . $item['image'], trim($item['heritage_title']), '(max-width: 700px) 90vw, 380px') : ''; ?>
            <figcaption>
                <h3><?php echo text($item['heritage_title']); ?></h3>
                <p><?php echo text($item['heritage_description']); ?></p>
            </figcaption>
        </figure>
        <?php endforeach; ?>
    </div>
</section>
<?php endforeach; ?>
<?php if (!$groups): ?>
<p class="wrap empty">لا توجد عناصر تراثية مسجلة لهذه المدينة بعد. <a href="sharing_history.php">شاركنا ما تعرفه</a>.</p>
<?php endif; ?>
<?php city_footer($conn, $city, 'heritage.php');
