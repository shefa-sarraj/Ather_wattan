<?php
/** المدن من الشمال إلى الجنوب: [الرقم، الاسم، اللقب]. لكل مدينة صورة في assets/home/city-<الرقم>.webp */
function cities_north_to_south(mysqli $conn): array
{
    $cities = db_query($conn, 'SELECT id, name, region FROM cities ORDER BY FIELD(id, 3, 5, 11, 16, 6, 7, 2, 10, 9, 8, 1, 13, 4, 12, 15, 14)')->fetch_all(MYSQLI_ASSOC);
    $plain = fn ($value) => html_entity_decode(text($value), ENT_QUOTES);
    return array_map(fn ($city) => [(int) $city['id'], $plain($city['name']), $plain($city['region'])], $cities);
}
