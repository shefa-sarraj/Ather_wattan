<?php
require_once __DIR__ . '/includes/city.php';
$city = load_city($conn);
$dishes = db_query($conn, 'SELECT * FROM city_food WHERE city_id = ?', 'i', [$city['id']])->fetch_all(MYSQLI_ASSOC);
city_header($city, 'food.php', 'أكلات ' . trim($city['name']), trim($dishes[0]['page_description'] ?? ''));
?>
<section class="wrap">
    <?php if ($dishes): ?>
    <p class="section-intro"><?php echo text($dishes[0]['page_description']); ?></p>
    <ul class="dishes">
        <?php foreach ($dishes as $dish): ?>
        <li>
            <?php echo $dish['image'] ? image('images/' . $dish['image'], trim($dish['dish_name']), '(max-width: 700px) 40vw, 220px') : ''; ?>
            <div>
                <h2><?php echo text($dish['dish_name']); ?></h2>
                <p><?php echo text($dish['dish_description']); ?></p>
            </div>
        </li>
        <?php endforeach; ?>
    </ul>
    <?php else: ?>
    <p class="empty">لا توجد أكلات مسجلة لهذه المدينة بعد. <a href="sharing_history.php">أضف وصفة من بيتكم</a>.</p>
    <?php endif; ?>
</section>
<?php city_footer($conn, $city, 'food.php');
