<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/cities.php';

$cities = cities_north_to_south($conn);
$first = max(0, (int) array_search(1, array_column($cities, 0), true)); // الصورة الأولى للقدس
[$shown_id, $shown_name, $shown_region] = $cities[$first];
$keys = [1, 3, 2, 4, 2, 1, 4, 3]; // أشكال المفاتيح بالتناوب

page_header('المدن', 'city.php', 'مدن فلسطين: تاريخها وأكلاتها وتراثها وقصصها الشعبية.', 'cities');
?>
<section class="seen">
    <div class="over">
        <h1>مدن فلسطين</h1>
        <div class="name" aria-live="polite"><strong><?php echo e($shown_name); ?></strong><span><?php echo e($shown_region); ?></span></div>
        <div class="find"><label for="city-search">ابحث عن مدينة</label><input id="city-search" type="search" name="q" autocomplete="off" placeholder="ابحث عن مدينة…"></div>
    </div>
    <div class="gate"><div class="hole">
        <img src="assets/home/city-<?php echo $shown_id; ?>.webp" alt="" fetchpriority="high">
        <i class="leaf right"></i><i class="leaf left"></i>
    </div></div>
</section>
<p class="keys-none" role="status" hidden>لا توجد مدينة بهذا الاسم. جرّب كتابة أول حروف منه.</p>
<ul class="board">
    <?php foreach ($cities as $index => [$id, $name, $region]): ?>
    <li data-text="<?php echo e("$name $region"); ?>"><a href="about.php?id=<?php echo $id; ?>" data-id="<?php echo $id; ?>" data-name="<?php echo e($name); ?>" data-region="<?php echo e($region); ?>"<?php echo $index === $first ? ' class="on"' : ''; ?>><i class="key-<?php echo $keys[$index % 8]; ?>"></i><b><?php echo e($name); ?></b></a></li>
    <?php endforeach; ?>
</ul>
<small class="keys-note">الصور توضيحية.</small>
<?php page_footer();
