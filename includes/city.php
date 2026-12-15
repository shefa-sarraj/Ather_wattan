<?php
// الجزء المشترك بين صفحات المدينة الأربع: الغلاف والتبويبات والتنقل بين المدن.
require_once dirname(__DIR__) . '/connection.php';
require_once __DIR__ . '/layout.php';

function load_city(mysqli $conn): array
{
    $city = db_query($conn, 'SELECT * FROM cities WHERE id = ?', 'i', [(int) ($_GET['id'] ?? 0)])->fetch_assoc();
    if (!$city) {
        not_found('المدينة غير موجودة', 'city.php', 'كل المدن');
    }
    return $city;
}

function city_header(array $city, string $page, string $title, string $description = ''): void
{
    $tabs = ['about.php' => 'عن المدينة', 'food.php' => 'أكلاتها', 'heritage.php' => 'تراثها', 'stories.php' => 'قصصها'];
    page_header($title, 'city.php', $description);
    ?>
<section class="field edged"<?php echo city_style($city['id']); ?>>
    <div class="wrap">
        <div class="city-top">
            <div>
                <h1 class="stitched"><?php echo text($city['name']); ?></h1>
                <p class="lead"><?php echo text($city['region']); ?></p>
            </div>
            <?php echo emblem((int) $city['id']); ?>
            <?php echo image('images/' . $city['cover_image'], 'مدينة ' . trim($city['name']), '(max-width: 620px) 92vw, 380px', true); ?>
        </div>
        <nav class="tabs" aria-label="أقسام المدينة">
            <?php foreach ($tabs as $href => $label): ?>
            <a href="<?php echo $href; ?>?id=<?php echo (int) $city['id']; ?>"<?php echo $href === $page ? ' aria-current="page"' : ''; ?>><?php echo $label; ?></a>
            <?php endforeach; ?>
        </nav>
    </div>
</section>
<div class="after-field"<?php echo city_style($city['id']); ?>>
    <?php
}

function city_footer(mysqli $conn, array $city, string $page): void
{
    $next = db_query($conn, 'SELECT id, name FROM cities ORDER BY id <= ?, id LIMIT 1', 'i', [$city['id']])->fetch_assoc();
    ?>
</div>
<div class="field"<?php echo city_style($next['id']); ?>>
    <a class="wrap next-city" href="<?php echo $page; ?>?id=<?php echo (int) $next['id']; ?>">
        <?php echo emblem((int) $next['id']); ?>
        <span><small>المدينة التالية</small><b class="stitched"><?php echo text($next['name']); ?></b></span>
    </a>
</div>
    <?php
    page_footer();
}
