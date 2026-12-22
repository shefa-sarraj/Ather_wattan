<?php
// المشترك بين صفحة المدينة والروابط القديمة لأقسامها.
require_once dirname(__DIR__) . '/connection.php';
require_once __DIR__ . '/layout.php';
require_once __DIR__ . '/map.php';

function load_city(mysqli $conn): array
{
    $city = db_query($conn, 'SELECT * FROM cities WHERE id = ?', 'i', [(int) ($_GET['id'] ?? 0)])->fetch_assoc();
    if (!$city) {
        not_found('المدينة غير موجودة', 'city.php', 'كل المدن');
    }
    return $city;
}

/** أكلات المدينة وتراثها وقصصها كانت صفحات منفصلة، وصارت أقساماً في كتابها. */
function open_city_section(string $section): never
{
    header('Location: about.php?id=' . (int) ($_GET['id'] ?? 0) . '&s=' . $section, true, 301);
    exit;
}

/** أكلات أو قطع تراث داخل الكتاب. الصورة المشتركة بين أكثر من عنصر تظهر مع أولها فقط. */
function book_entries(array $rows, string $title, string $text): string
{
    $html = '';
    $shown = [];
    foreach ($rows as $row) {
        $photo = $row['image'] && !isset($shown[$row['image']]) ? image('images/' . $row['image'], '', '260px') : '';
        $shown[$row['image']] = true;
        $html .= '<div class="entry' . ($photo ? '' : ' plain') . '">' . ($photo ? '<span class="print">' . $photo . '</span>' : '')
            . '<div><h3>' . text($row[$title]) . '</h3><p>' . text($row[$text]) . '</p></div></div>';
    }
    return $html;
}
