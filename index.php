<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$cities = db_query($conn, 'SELECT id, name FROM cities ORDER BY id')->fetch_all(MYSQLI_ASSOC);
$landmarks = db_query($conn, 'SELECT slug, name, place, city_id, model_image FROM landmarks WHERE id IN (1, 3, 7)')->fetch_all(MYSQLI_ASSOC);
$crafts = db_query($conn, "SELECT heritage_title, image FROM city_heritage WHERE city_id = 1 AND image <> '' ORDER BY id LIMIT 5")->fetch_all(MYSQLI_ASSOC);
$crafts = array_values(array_intersect_key($crafts, [0 => 1, 3 => 1, 4 => 1])); // الثوب والحلي والخزف
$stories = db_query(
    $conn,
    "SELECT s.story_title, s.image, s.city_id, c.name AS city_name FROM city_stories s JOIN cities c ON c.id = s.city_id
     WHERE s.image <> '' AND s.id IN (SELECT MIN(id) FROM city_stories WHERE city_id IN (2, 6, 8) GROUP BY city_id)"
)->fetch_all(MYSQLI_ASSOC);
page_header('تراث المدن الفلسطينية', 'index.php');
?>
<section class="hero field">
    <h1 class="stitched wrap">لكل مدينة خيط</h1>
    <div class="hero-body">
        <div>
            <p class="lead">ست عشرة مدينة فلسطينية، لكل واحدة لونها وحكاياتها وأكلاتها. اختر مدينتك، وامشِ مع خيطها.</p>
            <a class="button" href="#cities">اختر مدينة</a>
        </div>
        <?php echo image('media/Gemini_Generated_Image_l00rxjl00rxjl00r.png', 'قبة الصخرة وساحات المسجد الأقصى وقت الغروب', '(max-width: 860px) 100vw, 66vw', true); ?>
    </div>
</section>

<section id="cities" aria-label="المدن">
    <ul class="quilt">
        <?php foreach ($cities as $city): ?>
        <li><a class="patch" href="about.php?id=<?php echo (int) $city['id']; ?>"<?php echo city_style($city['id']); ?>><?php echo emblem((int) $city['id']); ?><span><?php echo text($city['name']); ?></span></a></li>
        <?php endforeach; ?>
    </ul>
</section>

<section class="wrap section">
    <div class="section-head">
        <h2 class="stitched">حجر يحفظ الحكاية</h2>
        <a href="landmarks.php">كل المعالم</a>
    </div>
    <ul class="models home-models">
        <?php foreach ($landmarks as $landmark): ?>
        <li>
            <a class="model" href="landmark.php?id=<?php echo e($landmark['slug']); ?>"<?php echo city_style($landmark['city_id']); ?>>
                <div class="model-stage"><?php echo image($landmark['model_image'], '', '(max-width: 620px) 80vw, 500px'); ?></div>
                <div class="model-text">
                    <h3><?php echo e($landmark['name']); ?></h3>
                    <p class="place"><?php echo e($landmark['place']); ?></p>
                </div>
            </a>
        </li>
        <?php endforeach; ?>
    </ul>
</section>

<section class="wrap section">
    <div class="section-head">
        <h2 class="stitched">من بيوت القدس وأسواقها</h2>
        <a href="heritage.php?id=1">تراث القدس</a>
    </div>
    <div class="weave">
        <?php foreach ($crafts as $index => $craft): ?>
        <a href="heritage.php?id=1"><?php echo image('images/' . $craft['image'], '', $index ? '(max-width: 620px) 92vw, 440px' : '(max-width: 620px) 92vw, 880px'); ?><span><?php echo text($craft['heritage_title']); ?></span></a>
        <?php endforeach; ?>
    </div>
</section>

<section aria-labelledby="tales-title">
    <div class="field"><h2 class="stitched wrap tales-head" id="tales-title">احكيلي يا ستي</h2></div>
    <?php foreach ($stories as $story): ?>
    <a class="tale" href="stories.php?id=<?php echo (int) $story['city_id']; ?>">
        <?php echo image('images/' . $story['image'], ''); ?>
        <div class="wrap">
            <b>من <?php echo text($story['city_name']); ?></b>
            <h3 class="stitched"><?php echo text($story['story_title']); ?></h3>
        </div>
    </a>
    <?php endforeach; ?>
</section>

<section class="field red">
    <div class="wrap share">
        <div>
            <h2 class="stitched">أضف غرزتك</h2>
            <p class="lead">وصفة من جدتك، غرزة من ثوب قديم، قصة سمعتها في الحارة. اكتبها أو ارفع صورتها، وبعد مراجعتها تظهر للجميع باسمك.</p>
            <a class="button" href="sharing_history.php">شارك تراثك</a>
            <a class="text-link" href="shared_history.php">اقرأ مشاركات الناس</a>
        </div>
        <a class="video" href="https://www.youtube.com/watch?v=Rv8_LkqpkLA" target="_blank" rel="noopener">
            <?php echo image('images/athar.png', 'نساء ورجال بالثوب الفلسطيني يغنون في ساحة حجرية', '(max-width: 860px) 92vw, 640px'); ?>
            <span class="video-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>شاهد فيديو أثر وطن <small>(يفتح في يوتيوب)</small></span>
        </a>
    </div>
</section>
<?php page_footer();
