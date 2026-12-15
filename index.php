<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$cities = db_query($conn, 'SELECT id, name, region, cover_image FROM cities WHERE id IN (1, 14, 2, 16, 15, 4, 3, 8) ORDER BY FIELD(id, 1, 14, 2, 16, 15, 4, 3, 8)')->fetch_all(MYSQLI_ASSOC);
$total = db_query($conn, 'SELECT COUNT(*) AS total FROM cities')->fetch_assoc()['total'];
$landmarks = db_query($conn, 'SELECT slug, name, place, model_image FROM landmarks WHERE id IN (1, 3, 7)')->fetch_all(MYSQLI_ASSOC);
page_header('تراث المدن الفلسطينية', 'index.php');
?>
<section class="hero">
    <?php echo image('media/Gemini_Generated_Image_l00rxjl00rxjl00r.png', 'قبة الصخرة وساحات المسجد الأقصى وقت الغروب', '100vw', true); ?>
    <div class="wrap">
        <h1>ادخل فلسطين من أبوابها</h1>
        <p>مدنها ومعالمها وأكلاتها وقصصها الشعبية، محفوظة هنا لمن عاش فيها ولمن لم يرها بعد.</p>
        <a class="button" href="#cities">اختر مدينة</a>
    </div>
</section>
<div class="tatreez" aria-hidden="true"></div>

<section class="wrap home-section" id="cities">
    <div class="section-head">
        <h2>من أي باب تبدأ؟</h2>
        <a href="city.php">كل المدن (<?php echo (int) $total; ?>)</a>
    </div>
    <ul class="arcade">
        <?php foreach ($cities as $city): ?>
        <li>
            <a href="about.php?id=<?php echo (int) $city['id']; ?>">
                <span class="arch"><?php echo image('images/' . $city['cover_image'], '', '(max-width: 700px) 45vw, 270px'); ?></span>
                <span class="city-name"><?php echo text($city['name']); ?></span>
                <span class="city-by"><?php echo text($city['region']); ?></span>
            </a>
        </li>
        <?php endforeach; ?>
    </ul>
</section>

<section class="stone">
    <div class="wrap">
        <div class="section-head">
            <h2>معالم تحفظ الحكاية</h2>
            <a href="landmarks.php">كل المعالم</a>
        </div>
        <ul class="models">
            <?php foreach ($landmarks as $landmark): ?>
            <li>
                <a href="landmark.php?id=<?php echo e($landmark['slug']); ?>">
                    <span class="plinth"><?php echo image($landmark['model_image'], '', '(max-width: 700px) 80vw, 360px'); ?></span>
                    <h3><?php echo e($landmark['name']); ?></h3>
                    <p class="place"><?php echo e($landmark['place']); ?></p>
                </a>
            </li>
            <?php endforeach; ?>
        </ul>
    </div>
</section>

<section class="wrap home-section split">
    <a class="film" href="https://www.youtube.com/watch?v=Rv8_LkqpkLA" target="_blank" rel="noopener">
        <?php echo image('images/athar.png', 'نساء ورجال بالثوب الفلسطيني يغنون في ساحة حجرية', '(max-width: 900px) 92vw, 640px'); ?>
        <span class="video-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>شاهد فيديو أثر وطن <small>(يفتح في يوتيوب)</small></span>
    </a>
    <div>
        <h2>التراث يعيش حين يُحكى</h2>
        <p>وصفة من جدتك، غرزة من ثوب قديم، قصة سمعتها في الحارة. اكتبها أو ارفع صورتها، وبعد مراجعتها تظهر للجميع باسمك.</p>
        <a class="button" href="sharing_history.php">شارك تراثك</a>
        <a class="text-link" href="shared_history.php">اقرأ مشاركات الناس</a>
    </div>
</section>
<?php page_footer();
