<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$landmarks = db_query($conn, 'SELECT * FROM landmarks ORDER BY id')->fetch_all(MYSQLI_ASSOC);
$kinds = array_unique(array_column($landmarks, 'kind'));
page_header('المعالم', 'landmarks.php', 'أبرز المعالم الدينية والتاريخية في المدن الفلسطينية.');
?>
<section class="wrap page-head">
    <h1>معالم فلسطين</h1>
    <p class="lead">مساجد وكنائس وقلاع وبلدات قديمة، كل واحد منها شاهد على زمن.</p>
    <div class="filters">
        <label for="landmark-search">ابحث عن معلم أو مدينة</label>
        <input id="landmark-search" type="search" data-filter="#landmarks" placeholder="مثال: القدس">
        <label for="landmark-kind">النوع</label>
        <select id="landmark-kind" data-filter-kind="#landmarks">
            <option value="">كل الأنواع</option>
            <?php foreach ($kinds as $kind): ?>
            <option><?php echo e($kind); ?></option>
            <?php endforeach; ?>
        </select>
    </div>
</section>
<ul class="wrap models" id="landmarks">
    <?php foreach ($landmarks as $landmark): ?>
    <li data-text="<?php echo e($landmark['name'] . ' ' . $landmark['place']); ?>" data-kind="<?php echo e($landmark['kind']); ?>">
        <a href="landmark.php?id=<?php echo e($landmark['slug']); ?>">
            <span class="plinth"><?php echo $landmark['model_image'] ? image($landmark['model_image'], '', '(max-width: 700px) 80vw, 360px') : '<span class="no-model">صورة المجسّم قيد الإضافة</span>'; ?></span>
            <h2><?php echo e($landmark['name']); ?></h2>
            <p class="place"><?php echo e($landmark['place']); ?></p>
            <p><?php echo e($landmark['summary']); ?></p>
        </a>
    </li>
    <?php endforeach; ?>
</ul>
<p class="wrap empty" data-empty="#landmarks" hidden>لا يوجد معلم مطابق. جرّب اسم مدينة أو اختر كل الأنواع.</p>
<?php page_footer();
