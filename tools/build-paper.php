<?php
// يولّد خلفية الورق القديم assets/paper.webp وغصن الزيتون assets/olive.svg.
// التشغيل: php tools/build-paper.php
if (PHP_SAPI !== 'cli') {
    exit;
}
mt_srand(1948);
$assets = dirname(__DIR__) . '/assets/';

// الورق: بقع ناعمة بثلاثة مقاسات فوق حبيبات خفيفة، والحواف متصلة حتى يتكرر بلا خطوط
$size = 600;
$layers = [];
foreach ([4 => 8, 12 => 5, 60 => 3.5] as $cells => $strength) {
    $grid = [];
    for ($i = 0; $i < $cells * $cells; $i++) {
        $grid[] = mt_rand(-1000, 1000) / 1000;
    }
    $layers[] = [$cells, $strength, $grid];
}
$paper = imagecreatetruecolor($size, $size);
$smooth = fn ($t) => $t * $t * (3 - 2 * $t);
for ($y = 0; $y < $size; $y++) {
    for ($x = 0; $x < $size; $x++) {
        $tone = mt_rand(-100, 100) / 100 * 5;
        foreach ($layers as [$cells, $strength, $grid]) {
            $gx = $x / $size * $cells;
            $gy = $y / $size * $cells;
            $x0 = (int) $gx;
            $y0 = (int) $gy;
            $x1 = ($x0 + 1) % $cells;
            $y1 = ($y0 + 1) % $cells;
            $tx = $smooth($gx - $x0);
            $ty = $smooth($gy - $y0);
            $top = $grid[$y0 * $cells + $x0] * (1 - $tx) + $grid[$y0 * $cells + $x1] * $tx;
            $bottom = $grid[$y1 * $cells + $x0] * (1 - $tx) + $grid[$y1 * $cells + $x1] * $tx;
            $tone += ($top * (1 - $ty) + $bottom * $ty) * $strength;
        }
        $channel = fn ($base, $weight) => max(0, min(255, (int) round($base + $tone * $weight)));
        imagesetpixel($paper, $x, $y, ($channel(243, .8) << 16) | ($channel(234, 1) << 8) | $channel(217, 1.35));
    }
}
imagewebp($paper, $assets . 'paper.webp', 88);

// غصن الزيتون بأسلوب الحبر: ساق منحنية، وأوراق متقابلة بدرجات مختلفة، وحبّات
$shapes = '<path d="M20 470C90 330 190 190 380 40" fill="none" stroke="#3a3026" stroke-width="3" stroke-linecap="round"/>';
$point = function (float $t): array {
    $u = 1 - $t;
    return [
        $u ** 3 * 20 + 3 * $u * $u * $t * 90 + 3 * $u * $t * $t * 190 + $t ** 3 * 380,
        $u ** 3 * 470 + 3 * $u * $u * $t * 330 + 3 * $u * $t * $t * 190 + $t ** 3 * 40,
    ];
};
for ($i = 0; $i < 19; $i++) {
    $t = .1 + $i * .049;
    [$x, $y] = $point($t);
    $length = (1 - abs($t - .45) * .7) * mt_rand(88, 122);
    $width = $length * .1;
    $side = $i % 2 ? 1 : -1;
    $angle = round(-48 + $side * mt_rand(30, 58) + $t * 8);
    $opacity = mt_rand(45, 92) / 100;
    $shapes .= sprintf(
        '<g transform="translate(%.0f %.0f) rotate(%d)" opacity="%.2f"><path d="M0 0C%.0f %.0f %.0f %.0f %.0f 0C%.0f %.0f %.0f %.0f 0 0Z" fill="#3a3026"/><path d="M4 0H%.0f" stroke="#f3ead9" stroke-width="1" opacity=".5"/></g>',
        $x, $y, $angle, $opacity, $length * .3, -$width, $length * .7, -$width, $length, $length * .7, $width * .8, $length * .3, $width * .8, $length * .85
    );
    if (in_array($i, [3, 6, 9, 12], true)) {
        $shapes .= sprintf(
            '<path d="M%.0f %.0fq%d 14 %d 26" fill="none" stroke="#3a3026" stroke-width="1.6"/><ellipse cx="%.0f" cy="%.0f" rx="10" ry="14" fill="#3a3026" opacity=".85"/>',
            $x, $y, $side * 4, $side * 9, $x + $side * 9, $y + 38
        );
    }
}
file_put_contents($assets . 'olive.svg', "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 440 500\">$shapes</svg>\n");
echo round(filesize($assets . 'paper.webp') / 1024) . " كيلوبايت للورق\n";
