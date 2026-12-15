<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$cities = db_query($conn, 'SELECT id, name, region, cover_image FROM cities ORDER BY id')->fetch_all(MYSQLI_ASSOC);
page_header('المدن', 'city.php', 'مدن فلسطين: تاريخها وأكلاتها وتراثها وقصصها الشعبية.');
?>
<section class="wrap page-head">
    <h1>مدن فلسطين</h1>
    <p class="lead">لكل مدينة باب. ادخل منه إلى تاريخها وأكلاتها وتراثها وقصصها.</p>
    <div class="filters">
        <label for="city-search">ابحث عن مدينة</label>
        <input id="city-search" type="search" data-filter="#cities" placeholder="مثال: نابلس">
    </div>
</section>
<ul class="wrap arcade" id="cities">
    <?php foreach ($cities as $index => $city): ?>
    <li data-text="<?php echo text($city['name']) . ' ' . text($city['region']); ?>">
        <a href="about.php?id=<?php echo (int) $city['id']; ?>">
            <span class="arch"><?php echo image('images/' . $city['cover_image'], '', '(max-width: 700px) 45vw, 270px', $index < 4); ?></span>
            <span class="city-name"><?php echo text($city['name']); ?></span>
            <span class="city-by"><?php echo text($city['region']); ?></span>
        </a>
    </li>
    <?php endforeach; ?>
</ul>
<p class="wrap empty" data-empty="#cities" hidden>لا توجد مدينة بهذا الاسم. جرّب كتابة أول حروف منه.</p>
<?php page_footer();
