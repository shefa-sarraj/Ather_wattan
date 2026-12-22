<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/cities.php';

$cities = cities_north_to_south($conn);
$first = max(0, (int) array_search(1, array_column($cities, 0), true)); // يفتح الكتاب على القدس
[$city_id, $city_name, $city_region] = $cities[$first];

$cloths = [
    ['توثيق التراث', 'أكلات المدن وأزياؤها وحرفها.', 'tatreez', 'قطعة قماش مطرّزة'],
    ['حفظ الذاكرة', 'نربط الأجيال الجديدة بتراث بلدهم.', 'dabka', 'امرأة بثوب مطرّز تصفّق، وخلفها عازف عود ورجال ونساء يحتفلون'],
    ['مصادر معتمدة', 'كتب ودراسات ومقابلات مع كبار السن.', 'man', 'رجل مسنّ بالكوفية بين أشجار الزيتون'],
];
$doors = [
    ['التطريز', 'about.php?id=1&s=heritage', 'tatreez', 'تطريز ملوّن على قماش كتان'],
    ['الحرف', 'about.php?id=4&s=heritage', 'craft', 'حرفي ينحت خشب الزيتون في مشغله'],
    ['الزي', 'about.php?id=1&s=heritage', 'dress', 'أثواب فلسطينية مطرزة معروضة في قاعة'],
    ['المطبخ', 'about.php?id=1&s=food', 'food', 'كعك بالسمسم أمام فرن حجري'],
    ['الدبكة', 'about.php?id=1&s=heritage', 'dabka', 'نساء بالثوب المطرز يصفقن في ساحة حجرية'],
    ['الموسيقى', 'about.php?id=1&s=heritage', 'oud', 'عود وناي ودربكة على بساط منسوج'],
];

page_header('تراث المدن الفلسطينية', 'index.php', own: 'home');
?>
<div class="home">
<section class="hero">
    <div class="photo"><img src="assets/home/hero.webp" alt="امرأة فلسطينية بثوب مطرّز تحمل جرّة فخار فيها أغصان زيتون" fetchpriority="high"></div>
    <div class="shade"></div>
    <div class="words">
        <h1><span><i>تراثنا</i></span> <span><i>حكاية وطن</i></span></h1>
        <p class="sub">فلنحفظها للأجيال</p>
        <p class="lead">منصة وطنية رقمية توثّق الذاكرة الفلسطينية، من غرزة التطريز إلى حكايا البيوت العتيقة وعبير بيارات البرتقال. نحمي هويتنا لنورثها حيّة.</p>
        <div class="acts"><a class="button light" href="city.php">اكتشف المدن</a><a class="button light quiet" href="#doors">تصفّح أبواب التراث</a></div>
    </div>
    <small class="credit">صورة توضيحية</small>
</section>

<section class="offer" id="offer"><div class="cloths">
    <div class="intro"><h2>ماذا نقدم؟</h2><p class="lead">نجمع التراث الفلسطيني ونحميه، ليكون مرجعًا رقميًا لكل فلسطيني.</p><small>صور المعلّقات توضيحية.</small></div>
    <?php foreach ($cloths as [$title, $line, $photo, $alt]): ?>
    <article class="cloth"><i></i><h3><?php echo $title; ?></h3><p><?php echo $line; ?></p><div class="win"><img src="assets/home/<?php echo $photo; ?>.webp" alt="<?php echo $alt; ?>" loading="lazy"></div></article>
    <?php endforeach; ?>
</div></section>

<section class="doors" id="doors">
    <div class="hd"><h2>أبواب التراث الفلسطيني</h2><small>الصور توضيحية.</small></div>
    <div class="six">
        <?php foreach ($doors as [$name, $href, $photo, $alt]): ?>
        <a href="<?php echo $href; ?>"><span class="gate"><span class="hole"><img src="assets/home/<?php echo $photo; ?>.webp" alt="<?php echo $alt; ?>" loading="lazy"><i class="leaf"></i><i class="leaf"></i></span></span><h3><span class="button wide"><?php echo $name; ?></span></h3></a>
        <?php endforeach; ?>
    </div>
</section>

<section class="album full" id="cities" aria-label="مدن فلسطين">
    <h2>كل مدينة تحمل وطنًا.. اختر رحلتك</h2>
    <div class="book" data-cities="<?php echo e(json_encode($cities, JSON_UNESCAPED_UNICODE)); ?>" data-first="<?php echo $first; ?>">
        <div class="leafp txt" aria-live="polite">
            <b><?php echo e($city_name); ?></b><p><?php echo e($city_region); ?></p>
            <div class="acts">
                <a class="button" href="about.php?id=<?php echo $city_id; ?>">ادخل المدينة</a>
                <button class="button quiet step" data-d="-1" type="button" aria-label="المدينة السابقة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
                <button class="button quiet step" data-d="1" type="button" aria-label="المدينة التالية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
            </div>
        </div>
        <div class="leafp img"><div class="photo9"><img src="assets/home/city-<?php echo $city_id; ?>.webp" alt="" loading="lazy"><i></i><i></i><i></i><i></i></div></div>
    </div>
    <small class="note">الصور توضيحية.</small>
</section>

<section class="wall5 full" id="share" aria-label="شارك حكايتك">
    <div class="col a"><div class="fr"><img src="assets/home/man.webp" alt="رجل مسنّ بالكوفية بين أشجار الزيتون" loading="lazy" style="object-position:60% 40%"></div><div class="fr"><img src="assets/home/tatreez.webp" alt="تطريز ملوّن على قماش كتان" loading="lazy"></div></div>
    <div class="fr big"><h2>هنا مكان حكايتك</h2><p>صورة عتيقة، قطعة تطريز، أو حكاية روتها جدتك.</p><a class="button" href="sharing_history.php">شاركنا حكايتك</a></div>
    <div class="col b"><div class="fr"><img src="assets/home/oud.webp" alt="عود وناي ودربكة على بساط منسوج" loading="lazy"></div><div class="fr"><img src="assets/home/craft.webp" alt="حرفي ينحت خشب الزيتون في مشغله" loading="lazy"></div></div>
    <small class="note">الصور توضيحية.</small>
</section>
</div>
<?php page_footer();
