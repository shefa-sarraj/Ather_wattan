<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
$landmarks = db_query($conn, 'SELECT * FROM landmarks ORDER BY id')->fetch_all(MYSQLI_ASSOC);
$kinds = array_unique(array_column($landmarks, 'kind'));
page_header('المعالم', 'landmarks.php', 'أبرز المعالم الدينية والتاريخية في المدن الفلسطينية.');
?>
<section class="page-top field edged">
    <div class="wrap">
        <h1 class="stitched">معالم فلسطين</h1>
        <p class="lead">مساجد وكنائس وقلاع وبلدات قديمة، كل واحد منها شاهد على زمن.</p>
        <div class="filters">
            <div><label for="landmark-search">ابحث عن معلم أو مدينة</label>
                <input id="landmark-search" type="search" name="q" data-filter="#landmarks" autocomplete="off" placeholder="مثال: القدس…"></div>
            <div><label for="landmark-kind">النوع</label>
                <select id="landmark-kind" name="kind" data-filter-kind="#landmarks">
                    <option value="">كل الأنواع</option>
                    <?php foreach ($kinds as $kind): ?>
                    <option><?php echo e($kind); ?></option>
                    <?php endforeach; ?>
                </select></div>
        </div>
    </div>
</section>
<div class="wrap after-field">
    <ul class="models" id="landmarks">
        <?php foreach ($landmarks as $landmark): ?>
        <li data-text="<?php echo e($landmark['name'] . ' ' . $landmark['place']); ?>" data-kind="<?php echo e($landmark['kind']); ?>">
            <a class="model" href="landmark.php?id=<?php echo e($landmark['slug']); ?>"<?php echo city_style($landmark['city_id']); ?>>
                <div class="model-stage"><?php echo $landmark['model_image'] ? image($landmark['model_image'], '', '(max-width: 620px) 80vw, 360px') : 'صورة المجسّم قيد الإضافة'; ?></div>
                <div class="model-text">
                    <h2><?php echo e($landmark['name']); ?></h2>
                    <p class="place"><?php echo e($landmark['place']); ?></p>
                    <p><?php echo e($landmark['summary']); ?></p>
                </div>
            </a>
        </li>
        <?php endforeach; ?>
    </ul>
    <p class="empty" data-empty="#landmarks" role="status" hidden>لا يوجد معلم مطابق. جرّب اسم مدينة أو اختر كل الأنواع.</p>
</div>
<?php page_footer();
