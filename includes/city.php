<?php
// الجزء المشترك بين صفحات المدينة الأربع: الغلاف والتبويبات والتنقل بين المدن.
require_once dirname(__DIR__) . '/connection.php';
require_once __DIR__ . '/layout.php';
require_once __DIR__ . '/map.php';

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
<section class="city-top">
    <div class="wrap">
        <div class="city-title">
            <?php echo emblem((int) $city['id']); ?>
            <div>
                <h1><?php echo text($city['name']); ?></h1>
                <p class="lead"><?php echo text($city['region']); ?></p>
            </div>
        </div>
        <?php echo str_replace('<img ', '<img class="city-photo" ', image('images/' . $city['cover_image'], 'مدينة ' . trim($city['name']), '(max-width: 620px) 92vw, 520px', true)); ?>
    </div>
    <nav class="wrap tabs" aria-label="أقسام المدينة">
        <?php foreach ($tabs as $href => $label): ?>
        <a href="<?php echo $href; ?>?id=<?php echo (int) $city['id']; ?>"<?php echo $href === $page ? ' aria-current="page"' : ''; ?>><?php echo $label; ?></a>
        <?php endforeach; ?>
    </nav>
</section>
<div class="city-body">
    <?php
}

function city_footer(mysqli $conn, array $city, string $page): void
{
    $next = db_query($conn, 'SELECT id, name FROM cities WHERE id = ?', 'i', [next_on_route((int) $city['id'])])->fetch_assoc();
    ?>
</div>
<?php if ($next): ?>
<a class="wrap next-city" href="<?php echo $page; ?>?id=<?php echo (int) $next['id']; ?>">
    <span><small>المحطة التالية على الطريق</small><b><?php echo text($next['name']); ?></b></span>
    <?php echo arrow(); ?>
</a>
<?php endif; ?>
    <?php
    page_footer();
}
