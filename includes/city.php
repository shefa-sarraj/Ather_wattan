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
<section class="city-top wrap">
    <div class="arch"><?php echo image('images/' . $city['cover_image'], 'مدينة ' . trim($city['name']), '(max-width: 700px) 60vw, 300px', true); ?></div>
    <div>
        <h1><?php echo text($city['name']); ?></h1>
        <p class="lead"><?php echo text($city['region']); ?></p>
        <nav class="tabs" aria-label="أقسام المدينة">
            <?php foreach ($tabs as $href => $label): ?>
            <a href="<?php echo $href; ?>?id=<?php echo (int) $city['id']; ?>"<?php echo $href === $page ? ' aria-current="page"' : ''; ?>><?php echo $label; ?></a>
            <?php endforeach; ?>
        </nav>
    </div>
</section>
    <?php
}

function city_footer(mysqli $conn, array $city, string $page): void
{
    $next = db_query($conn, 'SELECT id, name FROM cities ORDER BY id <= ?, id LIMIT 1', 'i', [$city['id']])->fetch_assoc();
    echo '<p class="wrap next-city"><a href="' . $page . '?id=' . (int) $next['id'] . '">المدينة التالية: ' . text($next['name']) . '</a></p>';
    page_footer();
}
