<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$cities = db_query($conn, 'SELECT id, name, region, cover_image FROM cities ORDER BY id')->fetch_all(MYSQLI_ASSOC);
page_header('المدن', 'city.php', 'مدن فلسطين: تاريخها وأكلاتها وتراثها وقصصها الشعبية.');
?>
<section class="page-top field edged">
    <div class="wrap">
        <h1 class="stitched">مدن فلسطين</h1>
        <p class="lead">اختر مدينة، وادخل إلى تاريخها وأكلاتها وتراثها وقصصها.</p>
        <div class="filters">
            <div><label for="city-search">ابحث عن مدينة</label>
                <input id="city-search" type="search" name="q" data-filter="#cities" autocomplete="off" placeholder="مثال: نابلس…"></div>
        </div>
    </div>
</section>
<div class="wrap after-field">
    <ul class="cities" id="cities">
        <?php foreach ($cities as $index => $city): ?>
        <li data-text="<?php echo text($city['name']) . ' ' . text($city['region']); ?>">
            <a class="city-tile" href="about.php?id=<?php echo (int) $city['id']; ?>"<?php echo city_style($city['id']); ?>>
                <?php echo image('images/' . $city['cover_image'], '', '(max-width: 1100px) 46vw, 310px', $index < 4); ?>
                <span><b class="stitched"><?php echo text($city['name']); ?></b><small><?php echo text($city['region']); ?></small><?php echo emblem((int) $city['id']); ?></span>
            </a>
        </li>
        <?php endforeach; ?>
    </ul>
    <p class="empty" data-empty="#cities" role="status" hidden>لا توجد مدينة بهذا الاسم. جرّب كتابة أول حروف منه.</p>
</div>
<?php page_footer();
