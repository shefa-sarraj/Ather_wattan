<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/map.php';
$names = array_column(db_query($conn, 'SELECT id, name FROM cities')->fetch_all(MYSQLI_ASSOC), 'name', 'id');
$cities = db_query($conn, 'SELECT id, name, region, cover_image FROM cities WHERE id IN (1, 2, 16, 3) ORDER BY FIELD(id, 1, 2, 16, 3)')->fetch_all(MYSQLI_ASSOC);
$landmarks = db_query($conn, 'SELECT slug, name, place, summary, model_image FROM landmarks WHERE id IN (1, 3, 7)')->fetch_all(MYSQLI_ASSOC);
$story_count = (int) db_query($conn, 'SELECT COUNT(*) AS total FROM city_stories')->fetch_assoc()['total'];
$stories = db_query(
    $conn,
    "SELECT s.story_title, s.image, s.city_id, c.name AS city_name FROM city_stories s JOIN cities c ON c.id = s.city_id
     WHERE s.image <> '' AND s.id IN (SELECT MIN(id) FROM city_stories WHERE city_id IN (2, 3, 6, 8, 9) GROUP BY city_id)
     ORDER BY FIELD(s.city_id, 3, 6, 2, 9, 8)"
)->fetch_all(MYSQLI_ASSOC);
page_header('تراث المدن الفلسطينية', 'index.php');
?>
<section class="hero">
    <div class="hero-photo"><?php echo image('media/Gemini_Generated_Image_l00rxjl00rxjl00r.png', 'قبة الصخرة وساحات المسجد الأقصى وقت الغروب', '(max-width: 860px) 100vw, 70vw', true); ?></div>
    <div class="wrap">
        <h1>أثر وطن <span>تراث فلسطين،<br>مدينةً مدينة</span></h1>
        <a class="excerpt" href="stories.php?id=2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zm0 0v14M6 8.5c1.2 0 2.2.2 3 .5M6 12c1.2 0 2.2.2 3 .5m9-4c-1.2 0-2.2.2-3 .5m3 3c-1.2 0-2.2.2-3 .5"/></svg>
            <span><b>من حكايات يافا</b>يُحكى أن صخرة على ساحلها رُبطت عليها أميرة، فجاء بطل وواجه وحش البحر وأنقذها. <small>أسطورة صخرة أندروميدا</small></span>
        </a>
        <a class="button" href="#map">ابدأ الرحلة <?php echo arrow(); ?></a>
        <p class="hand">لكل حجر حكاية<br>ولكل بيت أثر<span class="seal"><?php echo emblem(4); ?></span></p>
    </div>
</section>

<div class="wrap sources">
    <a class="source" href="stories.php?id=1">
        <?php echo image('images/' . $stories[0]['image'], '', '500px'); ?>
        <div><h2>حكايات شعبية</h2><p><?php echo $story_count; ?> حكاية من مدن فلسطين، كما تناقلها الناس.</p></div>
    </a>
    <a class="source" href="shared_history.php">
        <?php echo image('images/athar.png', '', '170px'); ?>
        <div><h2>من بيوت أصحابها</h2><p>وصفات وصور وقصص يشاركها الناس، وتُراجع قبل النشر.</p></div>
    </a>
</div>

<section class="wrap section">
    <div class="section-head">
        <div><h2>مدن لكل منها حكاية</h2><p>تاريخها وأكلاتها وتراثها وقصصها.</p></div>
        <a href="city.php">كل المدن</a>
    </div>
    <ul class="cards">
        <?php foreach ($cities as $city): ?>
        <li><a class="card" href="about.php?id=<?php echo (int) $city['id']; ?>">
            <?php echo image('images/' . $city['cover_image'], '', '(max-width: 1080px) 46vw, 280px'); ?>
            <div class="card-text"><h3><?php echo text($city['name']); ?></h3><p><?php echo text($city['region']); ?></p><?php echo arrow(); ?></div>
        </a></li>
        <?php endforeach; ?>
    </ul>
</section>

<section class="wrap section" id="map">
    <div class="atlas">
        <div class="atlas-text">
            <h2>من حيفا إلى غزة</h2>
            <p class="lead">امشِ على الطريق بين ست عشرة مدينة. اضغط على أي مدينة لتدخل إليها.</p>
            <a class="button" href="city.php">تصفّح المدن <?php echo arrow(); ?></a>
        </div>
        <?php echo city_map($names); ?>
        <?php echo olive('atlas-olive'); ?>
        <svg class="compass" viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="38" stroke-dasharray="1 5"/><path fill="currentColor" stroke="none" d="M60 4l7 49-7 7-7-7zM60 116l7-49-7-7-7 7z"/><path d="M4 60l49-7 7 7-7 7zM116 60l-49-7-7 7 7 7zM30 30l24 18M90 30L66 48M30 90l24-18M90 90L66 72"/></svg>
    </div>
</section>

<section class="wrap section">
    <div class="section-head">
        <div><h2>حجر يحفظ الذاكرة</h2><p>معالم وقفت شاهدة على زمنها.</p></div>
        <a href="landmarks.php">كل المعالم</a>
    </div>
    <ul class="cards three">
        <?php foreach ($landmarks as $landmark): ?>
        <li><a class="card" href="landmark.php?id=<?php echo e($landmark['slug']); ?>">
            <div class="sketch"><?php echo image($landmark['model_image'], '', '(max-width: 620px) 90vw, 360px'); ?></div>
            <div class="card-text"><h3><?php echo e($landmark['name']); ?></h3><p class="place"><?php echo e($landmark['place']); ?></p><p><?php echo e($landmark['summary']); ?></p><?php echo arrow(); ?></div>
        </a></li>
        <?php endforeach; ?>
    </ul>
</section>

<section class="wrap section tales">
    <div>
        <div class="section-head"><h2>حكايات على الطريق</h2></div>
        <ol class="timeline">
            <?php foreach ($stories as $story): ?>
            <li><a class="tale" href="stories.php?id=<?php echo (int) $story['city_id']; ?>">
                <?php echo image('images/' . $story['image'], '', '500px'); ?>
                <span><b><?php echo text($story['city_name']); ?></b><strong><?php echo text($story['story_title']); ?></strong></span>
            </a></li>
            <?php endforeach; ?>
        </ol>
    </div>
    <div class="memory">
        <a class="video" href="https://www.youtube.com/watch?v=Rv8_LkqpkLA" target="_blank" rel="noopener">
            <?php echo image('images/athar.png', 'نساء ورجال بالثوب الفلسطيني يغنون في ساحة حجرية', '(max-width: 860px) 92vw, 600px'); ?>
            <span class="video-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>شاهد فيديو أثر وطن <small>(يفتح في يوتيوب)</small></span>
        </a>
        <div>
            <h2>ذاكرة تعيش بيننا</h2>
            <p class="lead">وصفة من جدتك، غرزة من ثوب قديم، قصة سمعتها في الحارة. اكتبها أو ارفع صورتها، وبعد مراجعتها تظهر للجميع باسمك.</p>
            <a class="button" href="sharing_history.php">شارك تراثك <?php echo arrow(); ?></a>
            <a class="text-link" href="shared_history.php">اقرأ المشاركات</a>
        </div>
    </div>
</section>
<?php page_footer();
