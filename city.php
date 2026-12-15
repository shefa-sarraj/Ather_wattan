<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$cities = db_query($conn, 'SELECT id, name, region, cover_image FROM cities ORDER BY id')->fetch_all(MYSQLI_ASSOC);
page_header('المدن', 'city.php', 'مدن فلسطين: تاريخها وأكلاتها وتراثها وقصصها الشعبية.');
?>
<section class="page-top">
    <div class="wrap">
        <?php echo olive('page-olive'); ?>
        <h1>مدن فلسطين</h1>
        <p class="lead">اختر مدينة، وادخل إلى تاريخها وأكلاتها وتراثها وقصصها.</p>
        <div class="filters">
            <div><label for="city-search">ابحث عن مدينة</label>
                <input id="city-search" type="search" name="q" data-filter="#cities" autocomplete="off" placeholder="مثال: نابلس…"></div>
        </div>
    </div>
</section>
<div class="wrap page-body">
    <ul class="cards" id="cities">
        <?php foreach ($cities as $index => $city): ?>
        <li data-text="<?php echo text($city['name']) . ' ' . text($city['region']); ?>">
            <a class="card" href="about.php?id=<?php echo (int) $city['id']; ?>">
                <?php echo image('images/' . $city['cover_image'], '', '(max-width: 1080px) 46vw, 280px', $index < 4); ?>
                <div class="card-text"><h2><?php echo text($city['name']); ?></h2><p><?php echo text($city['region']); ?></p><?php echo arrow(); ?></div>
            </a>
        </li>
        <?php endforeach; ?>
    </ul>
    <p class="empty" data-empty="#cities" role="status" hidden>لا توجد مدينة بهذا الاسم. جرّب كتابة أول حروف منه.</p>
</div>
<?php page_footer();
