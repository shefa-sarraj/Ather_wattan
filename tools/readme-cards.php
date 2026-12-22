<?php
// يبني بطاقات README (docs/readme/*.svg) بنفس هوية بروفايل GitHub: برجندي وكحلي وبيج.
// الاستعمال: php tools/readme-cards.php <مجلد صور الشاشة>  (home.png, cities.png, book.png, map.png, scroll.png, login.png, phone.png)
if (PHP_SAPI !== 'cli') { exit; }
$shots = rtrim($argv[1] ?? '', '/\\');
$out = dirname(__DIR__) . '/docs/readme';
@mkdir($out, 0777, true);

const SANS = "'Segoe UI', Inter, Helvetica, Arial, sans-serif";
const BLACK = "'Segoe UI Black', 'Arial Black', sans-serif";
const SITE = 'athar-wattan.onrender.com';

function shot(string $file, int $w, int $h): string
{
    $s = imagecreatefrompng($file);
    $d = imagecreatetruecolor($w, $h);
    $sh = (int) round(imagesx($s) * $h / $w); // يقص من فوق بنفس نسبة الإطار
    imagecopyresampled($d, $s, 0, 0, 0, 0, $w, $h, imagesx($s), min($sh, imagesy($s)));
    ob_start();
    imagejpeg($d, null, 74);
    return 'data:image/jpeg;base64,' . base64_encode(ob_get_clean());
}

function defs(int $w, int $h): string
{
    return <<<S
  <defs>
    <radialGradient id="velvet" cx="0.2" cy="0" r="1.25" fx="0.2" fy="0"><stop offset="0" stop-color="#3A5285"/><stop offset="0.55" stop-color="#1B2A4A"/><stop offset="1" stop-color="#121D35"/></radialGradient>
    <filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    <clipPath id="card"><rect width="$w" height="$h" rx="16"/></clipPath>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#2A0610" flood-opacity="0.55"/></filter>
  </defs>
S;
}

function card(int $w, int $h, string $label, string $num, string $body, int $numX = -16, string $anchor = 'start'): string
{
    $label = htmlspecialchars($label);
    $y = $h + 30;
    return <<<S
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 $w $h" width="$w" height="$h" role="img" aria-label="$label">
{$GLOBALS['__defs']($w, $h)}
  <g clip-path="url(#card)">
    <rect width="$w" height="$h" fill="#681228"/>
    <rect width="$w" height="$h" filter="url(#noise)" opacity="0.07"/>
    <text x="$numX" y="$y" text-anchor="$anchor" font-family="BLACKF" font-size="330" font-weight="900" fill="none" stroke="#EFE6DF" stroke-opacity="0.12" stroke-width="1.5">$num</text>
$body
  </g>
  <rect x="0.5" y="0.5" width="{$GLOBALS['__a']($w - 1)}" height="{$GLOBALS['__a']($h - 1)}" rx="16" fill="none" stroke="#EFE6DF" stroke-opacity="0.14"/>
</svg>
S;
}
$GLOBALS['__defs'] = 'defs';

function appear(float $at, string $inner, int $dy = 10): string
{
    return "  <g opacity=\"0\"><animate attributeName=\"opacity\" from=\"0\" to=\"1\" begin=\"{$at}s\" dur=\"0.9s\" fill=\"freeze\"/><animateTransform attributeName=\"transform\" type=\"translate\" from=\"0 $dy\" to=\"0 0\" begin=\"{$at}s\" dur=\"0.9s\" fill=\"freeze\"/>\n$inner\n  </g>";
}

// نافذة متصفح مايلة فيها صورة الشاشة، ووراها ظل كحلي مايل للجهة التانية
function window_shot(int $x, int $y, int $w, string $img, string $path, float $tilt): string
{
    $ih = (int) round($w * 900 / 1440);
    $h = $ih + 30;
    $cx = $x + $w / 2; $cy = $y + $h / 2;
    $url = htmlspecialchars(SITE . $path);
    $bx = $x + 40; $by = $y + 38; $back = -$tilt;
    return <<<S
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="0.2s" dur="0.9s" fill="freeze"/><rect x="$bx" y="$by" width="$w" height="$h" rx="14" fill="url(#velvet)" transform="rotate($back $cx $cy)"/></g>
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="0.4s" dur="0.9s" fill="freeze"/>
    <g transform="rotate($tilt $cx $cy)">
      <clipPath id="win"><rect x="$x" y="$y" width="$w" height="$h" rx="12"/></clipPath>
      <g filter="url(#shadow)"><rect x="$x" y="$y" width="$w" height="$h" rx="12" fill="#1B2A4A"/></g>
      <g clip-path="url(#win)">
        <rect x="$x" y="$y" width="$w" height="30" fill="url(#velvet)"/>
        <circle cx="{$GLOBALS['__a']($x + 18)}" cy="{$GLOBALS['__a']($y + 15)}" r="4.5" fill="#EFE6DF" fill-opacity="0.55"/><circle cx="{$GLOBALS['__a']($x + 33)}" cy="{$GLOBALS['__a']($y + 15)}" r="4.5" fill="#EFE6DF" fill-opacity="0.35"/><circle cx="{$GLOBALS['__a']($x + 48)}" cy="{$GLOBALS['__a']($y + 15)}" r="4.5" fill="#EFE6DF" fill-opacity="0.2"/>
        <rect x="{$GLOBALS['__a']($cx - 150)}" y="{$GLOBALS['__a']($y + 7)}" width="300" height="16" rx="8" fill="#FFFFFF" fill-opacity="0.08"/>
        <text x="$cx" y="{$GLOBALS['__a']($y + 19)}" text-anchor="middle" font-family="SANSF" font-size="10" fill="#D9CCC4">$url</text>
        <image x="$x" y="{$GLOBALS['__a']($y + 30)}" width="$w" height="$ih" preserveAspectRatio="xMidYMin slice" href="$img"/>
      </g>
      <rect x="$x" y="$y" width="$w" height="$h" rx="12" fill="none" stroke="#EFE6DF" stroke-opacity="0.3"/>
    </g>
  </g>
S;
}
$GLOBALS['__a'] = fn ($v) => $v;
$GLOBALS['__p'] = fn ($v) => $v;

function pills(int $x, int $y, array $items, bool $filled = false, int $gap = 8): string
{
    $s = '';
    foreach ($items as $t) {
        $w = (int) round(mb_strlen($t) * 8 + 30);
        $fill = $filled ? 'url(#velvet)' : 'none';
        $s .= "<rect x=\"$x\" y=\"$y\" width=\"$w\" height=\"32\" rx=\"16\" fill=\"$fill\" stroke=\"#EFE6DF\" stroke-opacity=\"0.3\"/><text x=\"" . ($x + $w / 2) . "\" y=\"" . ($y + 21) . "\" text-anchor=\"middle\" font-family=\"SANSF\" font-size=\"14\" fill=\"#D9CCC4\">" . htmlspecialchars($t) . "</text>";
        $x += $w + $gap;
    }
    return $s;
}

function arrow(int $x, int $y, string $label): string
{
    $lx = $x + 380;
    return "<line x1=\"$x\" y1=\"$y\" x2=\"$lx\" y2=\"$y\" stroke=\"#EFE6DF\" stroke-opacity=\"0.3\"/>"
        . "<text x=\"$x\" y=\"" . ($y - 11) . "\" font-family=\"SANSF\" font-size=\"16\" font-weight=\"600\" fill=\"#EFE6DF\">$label</text>"
        . "<circle cx=\"" . ($lx + 18) . "\" cy=\"$y\" r=\"17\" fill=\"none\" stroke=\"#EFE6DF\" stroke-opacity=\"0.6\" stroke-width=\"1.3\"/><path d=\"M" . ($lx + 12) . " $y H" . ($lx + 24) . " M" . ($lx + 20) . " " . ($y - 4) . " L" . ($lx + 24) . " $y L" . ($lx + 20) . " " . ($y + 4) . "\" stroke=\"#EFE6DF\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
}

function save(string $name, string $svg): void
{
    global $out;
    $svg = str_replace(['SANSF', 'BLACKF'], [SANS, BLACK], $svg);
    file_put_contents("$out/$name.svg", $svg);
    echo "$name.svg " . round(strlen($svg) / 1024) . " KB\n";
}

// 1. البانر
$phone = (function () use ($shots) {
    $s = imagecreatefrompng("$shots/m-scroll.png");
    $d = imagecreatetruecolor(300, 650);
    imagecopyresampled($d, $s, 0, 0, 0, 0, 300, 650, imagesx($s), imagesy($s));
    ob_start(); imagejpeg($d, null, 76);
    return 'data:image/jpeg;base64,' . base64_encode(ob_get_clean());
})();
$banner = window_shot(560, 70, 520, shot("$shots/home.png", 1040, 650), '', -3)
    . <<<S

  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="0.9s" dur="0.9s" fill="freeze"/>
    <g transform="rotate(5 1075 280)">
      <clipPath id="phone"><rect x="1000" y="118" width="150" height="325" rx="20"/></clipPath>
      <g filter="url(#shadow)"><rect x="992" y="110" width="166" height="341" rx="26" fill="#1B2A4A"/></g>
      <image x="1000" y="118" width="150" height="325" clip-path="url(#phone)" preserveAspectRatio="xMidYMin slice" href="$phone"/>
      <rect x="992" y="110" width="166" height="341" rx="26" fill="none" stroke="#EFE6DF" stroke-opacity="0.35"/>
    </g>
  </g>
S
    . "\n" . appear(0.6, <<<S
    <g transform="rotate(-6 150 92)"><rect x="80" y="76" width="150" height="30" rx="15" fill="url(#velvet)"/><text x="155" y="96" text-anchor="middle" font-family="SANSF" font-size="14" font-weight="600" fill="#EFE6DF">Heritage website</text></g>
    <text x="40" y="215" font-family="BLACKF" font-size="120" font-weight="900" fill="#9FB0D0">“</text>
    <rect x="94" y="134" width="0" height="74" rx="6" fill="url(#velvet)"><animate attributeName="width" from="0" to="300" begin="1s" dur="0.7s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1" keyTimes="0;1"/></rect>
    <text x="100" y="200" font-family="BLACKF" font-size="78" font-weight="900" fill="#EFE6DF">ATHER</text>
    <text x="100" y="285" font-family="BLACKF" font-size="78" font-weight="900" fill="#EFE6DF">WATTAN<tspan fill="#9FB0D0">.</tspan></text>
    <text x="100" y="335" font-family="SANSF" font-size="20" fill="#D9CCC4">Palestinian heritage, displayed like a museum.</text>
    <text x="100" y="395" font-family="SANSF" font-size="14" fill="#D9CCC4" fill-opacity="0.85">Arabic · Right to left · Mobile first</text>
S);
save('banner', card(1200, 460, 'Ather Wattan: Palestinian heritage, displayed like a museum. Screenshots of the home page on a laptop and of the Dome of the Rock page on a phone.', '', $banner));

// 2. عن المشروع
$about = appear(0.2, <<<S
    <text x="70" y="72" font-family="SANSF" font-size="13" letter-spacing="3" fill="#D9CCC4">ABOUT</text><line x1="130" y1="68" x2="1080" y2="68" stroke="#EFE6DF" stroke-opacity="0.25"/>
    <circle cx="1100" cy="68" r="12" fill="none" stroke="#EFE6DF" stroke-opacity="0.6"/><path d="M1095 68H1105M1101 64L1105 68L1101 72" stroke="#EFE6DF" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="64" y="150" font-family="BLACKF" font-size="64" font-weight="900" fill="#9FB0D0">“</text>
    <rect x="104" y="108" width="0" height="50" rx="5" fill="url(#velvet)"><animate attributeName="width" from="0" to="292" begin="0.6s" dur="0.7s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1" keyTimes="0;1"/></rect>
    <text x="110" y="150" font-family="BLACKF" font-size="46" font-weight="900" fill="#EFE6DF">THE IDEA<tspan fill="#9FB0D0">.</tspan></text>
    <text x="70" y="205" font-family="SANSF" font-size="18" fill="#EFE6DF">Ather Wattan walks visitors through Palestinian heritage</text>
    <text x="70" y="233" font-family="SANSF" font-size="18" fill="#EFE6DF">as if they were in a museum: 16 cities with their history,</text>
    <text x="70" y="261" font-family="SANSF" font-size="18" fill="#EFE6DF">food, crafts and folk stories, 9 landmarks on an old map,</text>
    <text x="70" y="289" font-family="SANSF" font-size="18" fill="#EFE6DF">and a wall where visitors share their own heritage.</text>
    <text x="70" y="340" font-family="SANSF" font-size="14" fill="#D9CCC4">No framework · Real old objects as the interface · Reviewed contributions</text>
    <text x="700" y="160" font-family="SANSF" font-size="13" letter-spacing="3" fill="#D9CCC4">STACK</text>
S
    . "\n    " . pills(700, 180, ['PHP 8', 'PostgreSQL', 'MySQL'], true)
    . "\n    " . pills(700, 224, ['JavaScript', 'CSS', 'PDO'], true)
    . "\n    " . pills(700, 268, ['Docker', 'Render', 'Aiven'])
);
save('about', card(1200, 380, 'About: Ather Wattan walks visitors through Palestinian heritage as if they were in a museum: 16 cities, 9 landmarks on an old map, and a wall of shared heritage. Stack: PHP 8, PostgreSQL, MySQL, JavaScript, CSS, PDO, Docker, Render, Aiven.', '02', $about, 1215, 'end'));

// 3. عنوان الجولة
$tour = <<<S
    <text x="600" y="128" text-anchor="middle" font-family="BLACKF" font-size="110" font-weight="900" fill="none" stroke="#EFE6DF" stroke-opacity="0.12" stroke-width="1.5">THE TOUR</text>
S . "\n" . appear(0.2, <<<S
    <text x="388" y="112" font-family="BLACKF" font-size="64" font-weight="900" fill="#9FB0D0">“</text>
    <text x="428" y="106" font-family="BLACKF" font-size="46" font-weight="900" fill="#EFE6DF">THE</text>
    <rect x="552" y="64" width="0" height="54" rx="5" fill="url(#velvet)"><animate attributeName="width" from="0" to="232" begin="0.6s" dur="0.7s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1" keyTimes="0;1"/></rect>
    <text x="562" y="106" font-family="BLACKF" font-size="46" font-weight="900" fill="#EFE6DF">TOUR<tspan fill="#9FB0D0">.</tspan></text>
S);
save('tour', card(1200, 170, 'The tour', '03', $tour, -40, 'start'));

// 4. الصفحات
$pages = [
    ['home', '', 'The entrance', ['A burgundy hero opens the visit, then', 'doors lead to cities, landmarks and stories.'], ['Hero', 'Motion', 'RTL']],
    ['cities', '/city.php', 'The city gate', ['Pick a key from the wooden board', 'and the stone gate opens onto the city.'], ['Keys', 'Gate', 'Search']],
    ['book', '/about.php?id=1', 'The city book', ['Every city is an old book. Leather tabs', 'open its story, food, heritage and tales.'], ['Book', 'Tabs', 'Pages']],
    ['map', '/landmarks.php', 'The old map', ['Landmarks stand as models on an aged', 'map of Palestine, each tied to its place.'], ['Map', 'Models', 'Search']],
    ['scroll', '/landmark.php?id=dome-of-the-rock', 'The scroll', ['Each landmark unrolls as a manuscript', 'with its model, its story and its photos.'], ['Scroll', 'Gallery']],
    ['login', '/login.php', 'The door', ['The door stays shut until sign-in works,', 'then the key turns and it lets you in.'], ['Auth', 'Animation', 'CSRF']],
];
foreach ($pages as $i => [$name, $path, $title, $lines, $tags]) {
    $n = sprintf('%02d', $i + 1);
    $right = $i % 2 === 0; // الصورة يمين بالفردي، شمال بالزوجي
    $tx = $right ? 70 : 690;
    $wx = $right ? 610 : 70;
    $tilt = $right ? -3 : 3;
    $tw = (int) round(mb_strlen($title) * 21 + 18);
    $t = htmlspecialchars($title);
    $text = appear(0.8, <<<S
    <text x="$tx" y="96" font-family="BLACKF" font-size="44" font-weight="900" fill="#9FB0D0">$n<tspan dx="10" font-family="SANSF" font-size="13" font-weight="400" letter-spacing="3" fill="#D9CCC4">/ PAGE</tspan></text>
    <rect x="{$GLOBALS['__a']($tx - 6)}" y="134" width="0" height="26" rx="4" fill="url(#velvet)"><animate attributeName="width" from="0" to="$tw" begin="1.1s" dur="0.7s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1" keyTimes="0;1"/></rect>
    <text x="$tx" y="160" font-family="SANSF" font-size="38" font-weight="700" fill="#EFE6DF">$t<tspan fill="#9FB0D0">.</tspan></text>
    <text x="$tx" y="206" font-family="SANSF" font-size="18" fill="#D9CCC4">{$lines[0]}</text>
    <text x="$tx" y="232" font-family="SANSF" font-size="18" fill="#D9CCC4">{$lines[1]}</text>
    {$GLOBALS['__p'](pills($tx, 262, $tags))}
    {$GLOBALS['__p'](arrow($tx, 358, 'Open the page'))}
S);
    $ring = $right ? '<circle cx="620" cy="70" r="120" fill="none" stroke="#EFE6DF" stroke-opacity="0.25"/>' : '<circle cx="580" cy="70" r="120" fill="none" stroke="#EFE6DF" stroke-opacity="0.25"/>';
    $body = "    $ring\n" . window_shot($wx, 58, 520, shot("$shots/$name.png", 1040, 650), $path, $tilt) . "\n" . $text;
    save("page-$n", card(1200, 440, "Page $n, $title. " . implode(' ', $lines) . ' Screenshot of the page.', $n, $body, $right ? -16 : 1216, $right ? 'start' : 'end'));
}
