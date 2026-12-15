<?php
// الأجزاء المشتركة بين الصفحات: الهيدر، الفوتر، والصور.

// ضع روابط حسابات الموقع هنا لتظهر في الفوتر، مثال: 'انستغرام' => 'https://instagram.com/...'
const SOCIAL_LINKS = [];

// لون كل مدينة. الرموز المطرّزة في tools/build-emblems.php بنفس الأرقام.
const CITY_COLORS = [
    1 => '#8c5c04', 2 => '#0a5f86', 3 => '#1f6347', 4 => '#233a7a', 5 => '#55691d', 6 => '#2f6f3a', 7 => '#b84a00', 8 => '#513f8f',
    9 => '#a8285a', 10 => '#5d6118', 11 => '#8a6410', 12 => '#642a62', 13 => '#3a5f7d', 14 => '#a03c26', 15 => '#0b6b74', 16 => '#b1151c',
];

/** خاصية style تلوّن العنصر بلون مدينته. */
function city_style($id): string
{
    return isset(CITY_COLORS[(int) $id]) ? ' style="--c:' . CITY_COLORS[(int) $id] . '"' : '';
}

/** رمز المدينة المطرّز. */
function emblem(int $city_id): string
{
    return '<svg class="emblem" viewBox="0 0 170 170" fill="none" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><use href="' . asset('assets/emblems.svg') . '#c' . $city_id . '"/></svg>';
}

/** العرض الأصلي للصورة بالبكسل، لنعرض الصغيرة بحجم يناسبها. */
function image_width(string $path): int
{
    static $manifest = null;
    $manifest ??= require __DIR__ . '/images.php';
    return $manifest[$path][1] ?? 0;
}

function date_tag(string $date): string
{
    $time = strtotime($date);
    return '<time datetime="' . date('Y-m-d', $time) . '">' . date('d/m/Y', $time) . '</time>';
}

function arabic_quotes(string $value): string
{
    $value = preg_replace('/"\s*([^"]*?)\s*"/u', ' «$1» ', $value);
    // بلا فراغ قبل الترقيم أو بعد التطويل
    return preg_replace(['/» +(?=[.،؛:!؟)])/u', '/(?<=[ـ(]) +«/u', '/ {2,}/'], ['»', '«', ' '], $value);
}

function asset(string $path): string
{
    return $path . '?v=' . filemtime(dirname(__DIR__) . '/' . $path);
}

/** رابط لأكبر نسخة من الصورة لا تتجاوز العرض المطلوب. */
function image_url(string $path, int $max = 1600): string
{
    static $manifest = null;
    $manifest ??= require __DIR__ . '/images.php';
    if (!isset($manifest[$path])) {
        return implode('/', array_map('rawurlencode', explode('/', $path)));
    }
    [$slug, , , $sizes] = $manifest[$path];
    $fitting = array_filter($sizes, fn ($w) => $w <= $max) ?: [$sizes[0]];
    return "assets/img/$slug-" . max($fitting) . '.webp';
}

/** وسم صورة بمقاسات متعددة. $sizes يصف عرض الصورة على الشاشة. */
function image(string $path, string $alt, string $sizes = '100vw', bool $eager = false): string
{
    static $manifest = null;
    $manifest ??= require __DIR__ . '/images.php';
    $attributes = 'alt="' . e($alt) . '" ' . ($eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"');
    if (!isset($manifest[$path])) {
        return '<img src="' . e(image_url($path)) . '" ' . $attributes . '>';
    }
    [$slug, $width, $height, $widths] = $manifest[$path];
    $srcset = implode(', ', array_map(fn ($w) => "assets/img/$slug-$w.webp {$w}w", $widths));
    return '<img src="' . e(image_url($path, 960)) . '" srcset="' . $srcset . '" sizes="' . e($sizes) . '" width="' . $width . '" height="' . $height . '" ' . $attributes . '>';
}

/** نص من قاعدة البيانات بعد إزالة الفراغات وعلامات الاقتباس المحيطة به. */
function text($value): string
{
    $value = trim((string) $value);
    if (preg_match('/^"([^"]*)"$/u', $value, $match)) {
        $value = trim($match[1]);
    }
    return e(trim(arabic_quotes($value)));
}

/** تحويل نص متعدد الأسطر إلى فقرات: ## عنوان، - عنصر قائمة. */
function rich_text(string $value): string
{
    $html = '';
    $in_list = false;
    foreach (preg_split('/\R+/u', trim(arabic_quotes($value))) as $line) {
        $line = trim($line);
        if ($line === '') {
            continue;
        }
        $is_item = str_starts_with($line, '- ');
        if ($is_item !== $in_list) {
            $html .= $is_item ? '<ul>' : '</ul>';
            $in_list = $is_item;
        }
        if ($is_item) {
            $item = e(substr($line, 2));
            $html .= '<li>' . preg_replace('/^([^:]{2,60}):/u', '<strong>$1:</strong>', $item) . '</li>';
        } elseif (str_starts_with($line, '## ')) {
            $html .= '<h2>' . e(substr($line, 3)) . '</h2>';
        } else {
            $html .= '<p>' . e($line) . '</p>';
        }
    }
    return $html . ($in_list ? '</ul>' : '');
}

/** تقسيم النصوص الطويلة المكتوبة كتلة واحدة إلى فقرات عند نهايات الجمل. */
function split_paragraphs(string $value, int $length = 420): string
{
    $paragraphs = [''];
    foreach (preg_split('/(?<=[.؟!])\s+/u', trim($value)) as $sentence) {
        if (mb_strlen(end($paragraphs)) >= $length) {
            $paragraphs[] = '';
        }
        $paragraphs[array_key_last($paragraphs)] .= $sentence . ' ';
    }
    return implode("\n", $paragraphs);
}

function youtube_id($url): string
{
    return preg_match('~(?:youtu\.be/|[?&]v=|embed/)([\w-]{11})~', (string) $url, $match) ? $match[1] : '';
}

/** بطاقة فيديو تفتح يوتيوب، ولا تحمّل أي شيء منه قبل الضغط سوى الصورة. */
function video_link($url, string $title): string
{
    $id = youtube_id($url);
    if ($id === '') {
        return '';
    }
    return '<a class="video" href="https://www.youtube.com/watch?v=' . $id . '" target="_blank" rel="noopener">'
        . '<img src="https://i.ytimg.com/vi/' . $id . '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy">'
        . '<span class="video-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
        . e($title) . ' <small>(يفتح في يوتيوب)</small></span></a>';
}

function page_header(string $title, string $active = '', string $description = ''): void
{
    start_session();
    $links = ['index.php' => 'الرئيسية', 'city.php' => 'المدن', 'landmarks.php' => 'المعالم', 'shared_history.php' => 'مشاركات الناس'];
    $description = $description !== '' ? $description : 'موقع يوثّق مدن فلسطين ومعالمها وأكلاتها وتراثها وقصصها الشعبية.';
    ?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo e($title); ?> | أثر وطن</title>
    <meta name="description" content="<?php echo e(mb_strimwidth($description, 0, 160, '…')); ?>">
    <meta name="theme-color" content="#ffffff">
    <link rel="icon" type="image/webp" href="<?php echo e(image_url('images/logos.png', 480)); ?>">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Handjet:wght,ELGR,ELSH@700,1,2&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap">
    <link rel="stylesheet" href="<?php echo asset('assets/app.css'); ?>">
    <script src="<?php echo asset('assets/app.js'); ?>" defer></script>
</head>
<body>
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="site-header">
    <div class="wrap">
        <a class="brand" href="index.php"><?php echo image('images/logos.png', 'أثر وطن', '100px', true); ?></a>
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav">القائمة</button>
        <nav id="site-nav" aria-label="القائمة الرئيسية">
            <ul>
                <?php foreach ($links as $href => $label): ?>
                <li><a href="<?php echo $href; ?>"<?php echo $active === $href ? ' aria-current="page"' : ''; ?>><?php echo $label; ?></a></li>
                <?php endforeach; ?>
                <?php if (($_SESSION['role'] ?? '') === 'admin'): ?>
                <li><a href="admin.php"<?php echo $active === 'admin.php' ? ' aria-current="page"' : ''; ?>>الإدارة</a></li>
                <?php endif; ?>
                <?php if (isset($_SESSION['user_id'])): ?>
                <li>
                    <form class="logout" action="logout.php" method="POST">
                        <?php echo csrf_field(); ?>
                        <button type="submit">خروج (<?php echo e($_SESSION['username']); ?>)</button>
                    </form>
                </li>
                <?php else: ?>
                <li><a href="login.php"<?php echo $active === 'login.php' ? ' aria-current="page"' : ''; ?>>دخول</a></li>
                <?php endif; ?>
                <li><a class="button" href="sharing_history.php">شارك تراثك</a></li>
            </ul>
        </nav>
    </div>
</header>
<main id="main">
    <?php
}

function page_footer(): void
{
    ?>
</main>
<footer class="site-footer field">
    <div class="wrap">
        <div>
            <p class="footer-title stitched" translate="no">أثر وطن</p>
            <p>نجمع حكايات المدن الفلسطينية ومعالمها وأكلاتها وحرفها في مكان واحد.</p>
        </div>
        <nav aria-label="روابط الفوتر">
            <ul>
                <li><a href="city.php">المدن</a></li>
                <li><a href="landmarks.php">المعالم</a></li>
                <li><a href="shared_history.php">مشاركات الناس</a></li>
                <li><a href="sharing_history.php">شارك تراثك</a></li>
                <?php foreach (SOCIAL_LINKS as $label => $url): ?>
                <li><a href="<?php echo e(safe_url($url)); ?>" target="_blank" rel="noopener"><?php echo e($label); ?></a></li>
                <?php endforeach; ?>
            </ul>
        </nav>
        <p class="fine">بعض صور الموقع توضيحية ومولّدة بالذكاء الاصطناعي. © 2026 أثر وطن</p>
    </div>
</footer>
</body>
</html>
    <?php
}

function not_found(string $message, string $back, string $label): void
{
    http_response_code(404);
    page_header($message);
    echo '<section class="wrap empty after-field"><h1 class="stitched">' . e($message) . '</h1><p>ربما تغيّر الرابط أو كُتب بشكل غير صحيح.</p><a class="button" href="' . e($back) . '">' . e($label) . '</a></section>';
    page_footer();
    exit;
}
