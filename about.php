<?php
// صفحة المدينة: كتاب واحد فيه حكايتها وأكلاتها وتراثها وقصصها.
require_once __DIR__ . '/includes/city.php';
$city = load_city($conn);
$id = (int) $city['id'];
$rows = fn (string $sql): array => db_query($conn, $sql, 'i', [$id])->fetch_all(MYSQLI_ASSOC);

$history = trim($rows('SELECT brief_history FROM city_info WHERE city_id = ?')[0]['brief_history'] ?? '');
$landmarks = $rows('SELECT slug, name, summary FROM landmarks WHERE city_id = ?');
$dishes = $rows('SELECT * FROM city_food WHERE city_id = ?');
$stories = $rows('SELECT * FROM city_stories WHERE city_id = ?');
$heritage = [];
foreach ($rows('SELECT * FROM city_heritage WHERE city_id = ? ORDER BY id') as $item) {
    $heritage[trim($item['page_title'])][] = $item;
}
$next = db_query($conn, 'SELECT id, name FROM cities WHERE id = ?', 'i', [next_on_route($id)])->fetch_assoc();

$name = trim($city['name']);
$sections = ['about' => 'عن المدينة', 'food' => 'أكلاتها', 'heritage' => 'تراثها', 'stories' => 'قصصها'];
$titles = ['about' => $name, 'food' => "أكلات $name", 'heritage' => "تراث $name", 'stories' => "قصص $name"];
$open = is_string($_GET['s'] ?? null) && isset($sections[$_GET['s']]) ? $_GET['s'] : 'about';
$hidden = fn (string $section): string => $section === $open ? '' : ' hidden';

page_header($titles[$open], 'city.php', mb_strimwidth(preg_replace('/\s+/u', ' ', $history), 0, 160, '…'), 'city-book');
?>
<section class="city-book"><div class="book">
    <nav class="marks" aria-label="أقسام المدينة">
        <?php foreach ($sections as $key => $label): ?>
        <a href="about.php?id=<?php echo $id, $key === 'about' ? '' : "&amp;s=$key"; ?>"<?php echo $key === $open ? ' aria-current="page"' : ''; ?>><?php echo $label; ?></a>
        <?php endforeach; ?>
    </nav>
    <span class="sheet right"></span><span class="sheet left"></span><span class="sheet flip"><i></i><i></i></span>
    <div class="win">
        <div class="sec"<?php echo $hidden('about'); ?>>
            <div class="cover">
                <span class="print"><img src="assets/home/city-<?php echo $id; ?>.webp" alt=""></span>
                <h1><?php echo text($name); ?></h1>
                <p><?php echo text($city['region']); ?></p>
            </div>
            <?php echo $history !== '' ? rich_text(split_paragraphs($history, 260)) : '<p>لم نكتب عن هذه المدينة بعد. إن كنت من أهلها، <a href="sharing_history.php">شاركنا حكايتها</a>.</p>'; ?>
            <?php echo video_link($city['video_link'], trim($city['video_title'] ?? '') ?: 'فيديو عن المدينة'); ?>
            <?php if ($landmarks): ?>
            <h2>من معالمها</h2>
            <?php foreach ($landmarks as $landmark): ?>
            <p><a href="landmark.php?id=<?php echo e($landmark['slug']); ?>"><?php echo e($landmark['name']); ?></a><br><?php echo e($landmark['summary']); ?></p>
            <?php endforeach; ?>
            <?php endif; ?>
        </div>
        <div class="sec"<?php echo $hidden('food'); ?>>
            <div class="lead-in"><h2><?php echo text($titles['food']); ?></h2>
            <p><?php echo $dishes ? text($dishes[0]['page_description']) : 'لا توجد أكلات مسجلة لهذه المدينة بعد. <a href="sharing_history.php">أضف وصفة من بيتكم</a>.'; ?></p></div>
            <?php echo book_entries($dishes, 'dish_name', 'dish_description'); ?>
        </div>
        <div class="sec"<?php echo $hidden('heritage'); ?>>
            <?php foreach ($heritage as $title => $items): ?>
            <div class="lead-in"><h2><?php echo text($title); ?></h2><p><?php echo text($items[0]['page_description']); ?></p></div>
            <?php echo book_entries($items, 'heritage_title', 'heritage_description'); ?>
            <?php endforeach; ?>
            <?php if (!$heritage): ?>
            <h2><?php echo text($titles['heritage']); ?></h2><p>لا توجد عناصر تراثية مسجلة لهذه المدينة بعد. <a href="sharing_history.php">شاركنا ما تعرفه</a>.</p>
            <?php endif; ?>
        </div>
        <div class="sec"<?php echo $hidden('stories'); ?>>
            <?php foreach ($stories as $story): ?>
            <div class="tale">
                <?php echo $story['image'] ? '<span class="print">' . image('images/' . $story['image'], '', '600px') . '</span>' : ''; ?>
                <h2><?php echo text($story['story_title']); ?></h2>
                <p><?php echo nl2br(text($story['story_text'])); ?></p>
            </div>
            <?php endforeach; ?>
            <?php if (!$stories): ?>
            <h2><?php echo text($titles['stories']); ?></h2><p>لا توجد قصص من هذه المدينة بعد. <a href="sharing_history.php">احكِ لنا أول قصة</a>.</p>
            <?php endif; ?>
        </div>
    </div>
    <div class="turns">
        <button class="back" type="button" aria-label="الصفحة السابقة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        <span aria-live="polite"></span>
        <button class="next" type="button" aria-label="الصفحة التالية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    </div>
</div></section>
<nav class="ways" aria-label="مدن أخرى">
    <a class="button quiet" href="city.php">كل المدن</a>
    <?php if ($next): ?><a class="button" href="about.php?id=<?php echo (int) $next['id']; ?>">المدينة التالية: <?php echo text($next['name']); ?></a><?php endif; ?>
</nav>
<?php page_footer();
