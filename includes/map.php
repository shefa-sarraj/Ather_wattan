<?php
// خريطة فلسطين المرسومة: الحدود والمدن من إحداثيات حقيقية، ومسار منقّط يمر على المدن بالترتيب.

// رقم المدينة => [خط الطول، خط العرض، جهة الاسم]. ترتيب المصفوفة هو ترتيب المسار.
const CITY_ROUTE = [
    3 => [34.99, 32.80, 'west'],
    5 => [35.30, 32.46, 'east'],
    11 => [35.37, 32.32, 'east'],
    16 => [35.26, 32.22, 'east'],
    6 => [35.03, 32.31, 'west'],
    7 => [34.97, 32.19, 'west'],
    2 => [34.752, 32.053, 'west'],
    10 => [35.18, 32.085, 'east'],
    9 => [35.205, 31.90, 'west'],
    8 => [35.45, 31.86, 'east'],
    1 => [35.235, 31.778, 'east'],
    13 => [35.225, 31.70, 'list'],
    4 => [35.203, 31.705, 'list'],
    12 => [35.187, 31.715, 'list'],
    15 => [35.10, 31.53, 'west'],
    14 => [34.45, 31.505, 'west'],
];

const MAP_BORDER = [
    [35.10, 33.09], [35.07, 32.98], [35.07, 32.92], [35.04, 32.83], [34.96, 32.83], [34.93, 32.60], [34.89, 32.48], [34.85, 32.32],
    [34.78, 32.10], [34.75, 32.04], [34.64, 31.82], [34.54, 31.66], [34.43, 31.53], [34.22, 31.32], [34.27, 31.21], [34.40, 30.83],
    [34.55, 30.40], [34.90, 29.49], [34.97, 29.55], [35.02, 29.95], [35.17, 30.45], [35.39, 30.95], [35.45, 31.25], [35.48, 31.50],
    [35.55, 31.77], [35.53, 31.95], [35.56, 32.20], [35.57, 32.45], [35.57, 32.68], [35.65, 32.74], [35.65, 32.90], [35.62, 33.05],
    [35.63, 33.24], [35.57, 33.28], [35.53, 33.11], [35.33, 33.06],
];

function map_point(float $longitude, float $latitude): array
{
    return [round(($longitude - 34.15) * 288.7), round((33.35 - $latitude) * 340)];
}

/** $names: أرقام المدن وأسماؤها. $active: مدينة تُبرز على الخريطة. */
function city_map(array $names, int $active = 0): string
{
    $line = fn (array $points) => implode(' L', array_map(fn ($p) => implode(' ', map_point($p[0], $p[1])), $points));
    $svg = '<svg class="map" viewBox="-110 60 660 700" role="group" aria-label="خريطة مدن فلسطين"><defs><linearGradient id="map-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="map-mask"><rect x="-110" y="60" width="660" height="700" fill="url(#map-fade)"/></mask></defs>'
        . '<g mask="url(#map-mask)" aria-hidden="true"><path class="map-land" d="M' . $line(MAP_BORDER) . 'Z"/>'
        . '<text class="map-sea" transform="translate(52 330) rotate(-72)">البحر المتوسط</text></g>'
        . '<path class="map-route" aria-hidden="true" d="M' . $line(CITY_ROUTE) . '"/>';
    $row = 0;
    foreach (CITY_ROUTE as $id => [$longitude, $latitude, $side]) {
        if (!isset($names[$id])) {
            continue;
        }
        [$x, $y] = map_point($longitude, $latitude);
        $label_x = $side === 'west' ? $x - 14 : $x + 14;
        $label_y = $y + 8;
        $leader = '';
        if ($side === 'list') { // ثلاث مدن متلاصقة، فأسماؤها بعيدة عنها بخط
            $label_x = 410;
            $label_y = 574 + 31 * $row++;
            $leader = '<path class="map-leader" d="M' . $x . ' ' . $y . 'L404 ' . ($label_y - 8) . '"/>';
        }
        $svg .= '<a href="about.php?id=' . $id . '"' . ($id === $active ? ' aria-current="page"' : '') . '>' . $leader
            . '<circle cx="' . $x . '" cy="' . $y . '" r="' . ($side === 'list' ? 5 : 7) . '"/>'
            . '<text x="' . $label_x . '" y="' . $label_y . '" text-anchor="' . ($side === 'west' ? 'end' : 'start') . '">' . text($names[$id]) . '</text></a>';
    }
    return $svg . '</svg>';
}

/** المدينة التالية على المسار. */
function next_on_route(int $id): int
{
    $stops = array_keys(CITY_ROUTE);
    return $stops[(array_search($id, $stops, true) + 1) % count($stops)];
}
