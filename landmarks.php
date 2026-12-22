<?php
require_once __DIR__ . '/connection.php';
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/old-map.php';

// المعلم => [مكانه الحقيقي: خط الطول، خط العرض، جهة الاسم، نزوله]، [مكان المجسّم على الورقة بالمئة: من الشمال، من فوق، العرض، الطول]، أين يُربط الخيط
const LANDMARK_SPOTS = [
    'nablus-old-city' => [[35.26, 32.22, 'east', 12], [50, 4.5, 20.5, 28.5], 'l'],
    'tell-es-sultan' => [[35.444, 31.871, 'east', 0], [74.5, 4.5, 20.5, 28.5], 'b'],
    'holy-sepulchre' => [[35.235, 31.778, 'west', 12], [50, 35.5, 20.5, 28.5], 'l'],
    'dome-of-the-rock' => [[35.235, 31.778, 'west', 12], [74.5, 34, 20.5, 30], 't'],
    'ibrahimi-mosque' => [[35.11, 31.525, 'west', 12], [50, 67.5, 20.5, 28.5], 'l'],
    'nativity-church' => [[35.207, 31.704, 'east', 24], [74.5, 67.5, 20.5, 28.5], 't'],
    'old-jaffa' => [[34.752, 32.053, 'east', 12], [3.6, 32.5, 21, 30], 'r'],
    'omari-mosque' => [[34.464, 31.504, 'west', 12], [3.6, 66, 21, 30], 'r'],
    'acre-citadel' => [[35.07, 32.92, 'east', 12], [5, 9, 17, 13], 'r'],
];

$landmarks = array_column(db_query($conn, 'SELECT slug, name, place, kind, summary FROM landmarks')->fetch_all(MYSQLI_ASSOC), null, 'slug');
$spots = array_intersect_key(LANDMARK_SPOTS, $landmarks);
$pins = [];
$pin_of_place = [];
$pin_of = []; // معالم المدينة الواحدة على دبوس واحد
foreach ($spots as $slug => [$spot]) {
    $place = $landmarks[$slug]['place'];
    $pin_of[$slug] = $pin_of_place[$place] ??= $slug;
    $pins[$pin_of[$slug]] = [$spot[0], $spot[1], $place, $spot[2], $spot[3]];
}
page_header('المعالم', 'landmarks.php', 'أبرز المعالم الدينية والتاريخية في المدن الفلسطينية.', 'landmarks');
?>
<div class="ttl">
    <div>
        <h1>معالم فلسطين</h1>
        <p>مساجد وكنائس وقلاع وبلدات قديمة، كل واحد منها شاهد على زمن.</p>
    </div>
    <div>
        <label for="landmark-search">ابحث عن معلم أو مدينة</label>
        <input id="landmark-search" type="search" name="q" autocomplete="off" placeholder="معلم، مدينة، أو نوع…">
        <p class="none" role="status" hidden>لا يوجد معلم مطابق.</p>
    </div>
</div>
<section class="table" aria-label="خريطة المعالم"><div class="sheet">
    <?php old_map($pins); ?>
    <svg class="threads" aria-hidden="true"></svg>
    <ul>
        <?php foreach ($spots as $slug => [, $box, $side]): $landmark = $landmarks[$slug]; $image = "assets/landmarks/$slug.webp"; $ready = is_file(__DIR__ . "/$image"); ?>
        <li data-id="<?php echo e($slug); ?>" data-pin="<?php echo e($pin_of[$slug]); ?>" data-side="<?php echo $side; ?>" data-text="<?php echo e("{$landmark['name']} {$landmark['place']} {$landmark['kind']}"); ?>" data-place="<?php echo e($landmark['place']); ?>" data-summary="<?php echo e($landmark['summary']); ?>" style="--x:<?php echo $box[0]; ?>%;--y:<?php echo $box[1]; ?>%;--w:<?php echo $box[2]; ?>%;--h:<?php echo $box[3]; ?>%">
            <a href="landmark.php?id=<?php echo e($slug); ?>">
                <span class="m<?php echo $ready ? '' : ' no'; ?>"><?php if ($ready): ?><img src="<?php echo asset($image); ?>" alt=""><?php else: ?>المجسّم قيد الإضافة<?php endif; ?></span>
                <b><?php echo e($landmark['name']); ?></b>
                <i><?php echo e($landmark['place']); ?></i>
            </a>
        </li>
        <?php endforeach; ?>
    </ul>
</div></section>
<div class="gapb"></div>
<?php page_footer();
