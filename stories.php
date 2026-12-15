<?php
require_once __DIR__ . '/includes/city.php';
$city = load_city($conn);
$stories = db_query($conn, 'SELECT * FROM city_stories WHERE city_id = ?', 'i', [$city['id']])->fetch_all(MYSQLI_ASSOC);
city_header($city, 'stories.php', 'قصص ' . trim($city['name']), 'قصص شعبية من ' . trim($city['name']));
?>
<section>
    <?php foreach ($stories as $story): ?>
    <article class="story">
        <?php echo $story['image'] ? image('images/' . $story['image'], '') : ''; ?>
        <div class="wrap"><h2 class="stitched"><?php echo text($story['story_title']); ?></h2><p><?php echo nl2br(text($story['story_text'])); ?></p></div>
    </article>
    <?php endforeach; ?>
    <?php if (!$stories): ?>
    <p class="wrap empty">لا توجد قصص من هذه المدينة بعد. <a href="sharing_history.php">احكِ لنا أول قصة</a>.</p>
    <?php endif; ?>
</section>
<?php city_footer($conn, $city, 'stories.php');
