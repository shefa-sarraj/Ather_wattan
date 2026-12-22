<?php
// الخريطة القديمة في صفحة المعالم: فلسطين كاملة من إحداثيات حقيقية، بخطوط كأنها مرسومة باليد.
require_once __DIR__ . '/map.php';

function map_sheet_point(array $point): array
{
    return [round(($point[0] - 34.15) * 289, 1), round((33.35 - $point[1]) * 340, 1)];
}

/** مسار ناعم يمر من كل النقاط [خط الطول، خط العرض]. */
function smooth_path(array $points, bool $close = true): string
{
    $points = array_map(map_sheet_point(...), $points);
    $count = count($points);
    $at = fn (int $i) => $close ? $points[($i + $count) % $count] : $points[max(0, min($count - 1, $i))];
    $path = 'M' . implode(' ', $points[0]);
    for ($i = 0; $i < ($close ? $count : $count - 1); $i++) {
        [$a, $b, $c, $d] = [$at($i - 1), $at($i), $at($i + 1), $at($i + 2)];
        $path .= sprintf('C%.1F %.1F %.1F %.1F %.1F %.1F', $b[0] + ($c[0] - $a[0]) / 8, $b[1] + ($c[1] - $a[1]) / 8, $c[0] - ($d[0] - $b[0]) / 8, $c[1] - ($d[1] - $b[1]) / 8, $c[0], $c[1]);
    }
    return $path . ($close ? 'Z' : '');
}

/** $pins: الاسم المختصر => [خط الطول، خط العرض، اسم المكان، جهة الاسم west أو east، نزول الاسم]. */
function old_map(array $pins): void
{
    $land = smooth_path(MAP_BORDER);
    $coast = smooth_path(array_slice(MAP_BORDER, 0, 16), false);
    $lake = smooth_path([[35.53, 32.89], [35.60, 32.89], [35.64, 32.82], [35.62, 32.73], [35.57, 32.70], [35.54, 32.77], [35.51, 32.84]]); // بحيرة طبريا
    $dead = smooth_path([[35.50, 31.76], [35.57, 31.75], [35.59, 31.62], [35.56, 31.48], [35.55, 31.34], [35.46, 31.36], [35.44, 31.27], [35.50, 31.22], [35.46, 31.05], [35.39, 31.06], [35.37, 31.22], [35.40, 31.42], [35.46, 31.60]]); // البحر الميت
    $river = smooth_path([[35.62, 33.20], [35.60, 33.05], [35.62, 32.95], [35.61, 32.89]], false)
        . smooth_path([[35.57, 32.70], [35.56, 32.58], [35.57, 32.42], [35.55, 32.25], [35.54, 32.08], [35.52, 31.95], [35.55, 31.84], [35.54, 31.76]], false); // نهر الأردن
    ?>
<svg class="geo" viewBox="0 50 434 1312" role="img" aria-label="خريطة فلسطين"><defs>
<filter id="rough" x="-30%" y="-5%" width="160%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<mask id="sea" maskUnits="userSpaceOnUse" x="-400" y="0" width="1200" height="1500"><rect x="-400" width="1200" height="1500" fill="#fff"/><path d="<?php echo $land; ?>" fill="#000"/></mask>
<clipPath id="in"><path d="<?php echo $land; ?>"/></clipPath></defs>
<g filter="url(#rough)">
 <g mask="url(#sea)" fill="none" stroke="#3F6660"><?php foreach ([[64, .16], [46, .22], [30, .3], [16, .42]] as [$w, $o]): ?><path d="<?php echo $coast; ?>" stroke-width="<?php echo $w+3; ?>" stroke-opacity="<?php echo $o*.35; ?>"/><?php endforeach; ?></g>
 <path d="<?php echo $land; ?>" fill="#D9B77C" fill-opacity=".55"/>
 <g clip-path="url(#in)"><path d="<?php echo $land; ?>" fill="none" stroke="#8A1F30" stroke-opacity=".34" stroke-width="26"/></g>
 <path d="<?php echo $land; ?>" fill="none" stroke="#4A2A18" stroke-width="5" stroke-linejoin="round"/>
 <path d="<?php echo $river; ?>" fill="none" stroke="#3F6660" stroke-width="5" stroke-linecap="round"/>
 <path d="<?php echo $lake; ?>" fill="#8FB0A6" stroke="#3F6660" stroke-width="4"/><path d="<?php echo $dead; ?>" fill="#8FB0A6" stroke="#3F6660" stroke-width="4"/>
</g>
<text transform="translate(52 300) rotate(-74)" font-size="40" text-anchor="middle" fill-opacity=".8" letter-spacing="0">البحر المتوسط</text>
<text transform="translate(208 900)" font-size="38" text-anchor="middle" fill-opacity=".75">النقب</text>
<g transform="translate(368 1215) scale(.9)" fill="none" stroke="#5B3A22" stroke-width="3"><circle r="64"/><circle r="56" stroke-width="1.5"/><g fill="#5B3A22" stroke="none"><?php for($i=0;$i<4;$i++): ?><path transform="rotate(<?php echo $i*90; ?>)" d="M0-80L13-13L0 0Z"/><path transform="rotate(<?php echo $i*90; ?>)" d="M0-80L-13-13L0 0Z" fill-opacity=".45"/><path transform="rotate(<?php echo $i*90+45; ?>) scale(.62)" d="M0-80L13-13L0 0L-13-13Z" fill-opacity=".6"/><?php endfor; ?></g><text y="-94" font-size="40" text-anchor="middle" stroke="none">ش</text></g>
<?php foreach ($pins as $id => [$longitude, $latitude, $name, $side, $drop]): [$x, $y] = map_sheet_point([$longitude, $latitude]); ?>
<circle data-pt="<?php echo e($id); ?>" cx="<?php echo $x; ?>" cy="<?php echo $y; ?>" r="3" fill="#4A2A18"/><text class="pl" x="<?php echo $x + ($side === 'west' ? -30 : 30); ?>" y="<?php echo $y + $drop; ?>" direction="rtl" text-anchor="<?php echo $side === 'west' ? 'start' : 'end'; ?>"><?php echo e($name); ?></text>
<?php endforeach; ?>
</svg>
    <?php
}
