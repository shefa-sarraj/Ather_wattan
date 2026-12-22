<?php
/** المدن من الشمال إلى الجنوب: [الرقم، الاسم، اللقب]. لكل مدينة صورة في assets/home/city-<الرقم>.webp */
function cities_north_to_south(PDO $conn): array
{
    $cities = db_query($conn, 'SELECT id, name, region FROM cities ORDER BY CASE id WHEN 3 THEN 1 WHEN 5 THEN 2 WHEN 11 THEN 3 WHEN 16 THEN 4 WHEN 6 THEN 5 WHEN 7 THEN 6 WHEN 2 THEN 7 WHEN 10 THEN 8 WHEN 9 THEN 9 WHEN 8 THEN 10 WHEN 1 THEN 11 WHEN 13 THEN 12 WHEN 4 THEN 13 WHEN 12 THEN 14 WHEN 15 THEN 15 WHEN 14 THEN 16 ELSE 17 END')->fetch_all();
    $plain = fn ($value) => html_entity_decode(text($value), ENT_QUOTES);
    return array_map(fn ($city) => [(int) $city['id'], $plain($city['name']), $plain($city['region'])], $cities);
}
