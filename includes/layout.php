<?php
// الأجزاء المشتركة بين الصفحات: الهيدر، الفوتر، والصور.

// ضع روابط حسابات الموقع هنا لتظهر في الفوتر، مثال: 'انستغرام' => 'https://instagram.com/...'
const SOCIAL_LINKS = [];

/** رمز المدينة المطرّز. */
function emblem(int $city_id): string
{
    return '<svg class="emblem" viewBox="0 0 170 170" fill="none" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><use href="' . asset('assets/emblems.svg') . '#c' . $city_id . '"/></svg>';
}

function arrow(): string
{
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12H3m6-6-6 6 6 6"/></svg>';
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

// $own: اسم ملفات خاصة بالصفحة داخل assets، مثل home أي home.css و home.js
function page_header(string $title, string $active = '', string $description = '', string $own = ''): void
{
    start_session();
    $links = ['index.php' => 'الرئيسية', 'city.php' => 'المدن', 'landmarks.php' => 'المعالم', 'sharing_history.php' => 'شارك تراثك'];
    $description = $description !== '' ? $description : 'موقع يوثّق مدن فلسطين ومعالمها وأكلاتها وتراثها وقصصها الشعبية.';
    ?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo e($title); ?> | أثر وطن</title>
    <meta name="description" content="<?php echo e(mb_strimwidth($description, 0, 160, '…')); ?>">
    <meta name="theme-color" content="#fefcf8">
    <link rel="icon" type="image/webp" href="<?php echo e(image_url('images/logos.png', 480)); ?>">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Beiruti:wght@400..800&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Tajawal:wght@400;500;700;800;900&display=swap">
    <link rel="stylesheet" href="<?php echo asset('assets/buttons.css'); ?>">
    <link rel="stylesheet" href="<?php echo asset('assets/app.css'); ?>">
    <script src="<?php echo asset('assets/app.js'); ?>" defer></script>
    <?php if ($own): ?>
    <link rel="stylesheet" href="<?php echo asset("assets/$own.css"); ?>">
    <?php if (is_file(dirname(__DIR__) . "/assets/$own.js")): ?><script src="<?php echo asset("assets/$own.js"); ?>" type="module"></script><?php endif; ?>
    <?php endif; ?>
</head>
<body>
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="site-header">
    <div class="wrap">
        <a class="brand" href="index.php"><?php echo image('images/logos.png', 'أثر وطن', '110px', true); ?></a>
        <button class="button quiet small menu-button" type="button" aria-expanded="false" aria-controls="site-nav">القائمة</button>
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
                <li><a class="button small" href="#contact">تواصل معنا</a></li>
            </ul>
        </nav>
    </div>
    <span class="tassel" aria-hidden="true"><svg viewBox="0 0 34 92" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M17 0V30"/><circle cx="17" cy="35" r="6" fill="currentColor" stroke="none"/><path d="M15 41Q6 52 5 82M15.5 41Q10 54 9.5 85M16 41Q13.5 56 13.5 87M17 41V88M18 41Q20.5 56 20.5 87M18.5 41Q24 54 24.5 85M19 41Q28 52 29 82"/><path d="M11.5 45h11" stroke="#d7a646" stroke-width="3.5"/></svg></span>
</header>
<main id="main">
    <?php
}

function page_footer(): void
{
    ?>
</main>
<footer class="site-footer" id="contact">
    <a class="footer-logo" href="index.php"><?php echo image('images/logos.png', 'أثر وطن', '170px'); ?></a>
    <nav aria-label="روابط الفوتر">
        <a href="city.php">المدن</a><a href="landmarks.php">المعالم</a><a href="shared_history.php">مشاركات الناس</a><a href="sharing_history.php">شارك تراثك</a>
    </nav>
    <div class="social">
        تواصل معنا على إنستغرام وفيسبوك<bdi>athar-waten</bdi>
        <?php foreach (SOCIAL_LINKS as $label => $url): ?>
        <a href="<?php echo e(safe_url($url)); ?>" target="_blank" rel="noopener"><?php echo e($label); ?></a>
        <?php endforeach; ?>
    </div>
    <small>بعض صور الموقع توضيحية ومولّدة بالذكاء الاصطناعي. © 2026 أثر وطن</small>
</footer>
</body>
</html>
    <?php
}

function not_found(string $message, string $back, string $label): void
{
    http_response_code(404);
    page_header($message);
    echo '<section class="wrap empty page-body"><h1>' . e($message) . '</h1><p>ربما تغيّر الرابط أو كُتب بشكل غير صحيح.</p><a class="button" href="' . e($back) . '">' . e($label) . '</a></section>';
    page_footer();
    exit;
}

// باب صفحتي الدخول والتسجيل: قوس حجري وباب خشب مسكّر، ووراه صورة بتبيّن لما ينفتح (assets/account.css)
function gate_door(string $photo): void
{
    ?>
    <div class="gate" aria-hidden="true">
        <span class="key"></span>
        <div class="door"><img src="<?php echo e($photo); ?>" alt="" loading="lazy"><span class="light"></span><span class="leaf r"></span><span class="leaf l"></span></div>
    </div>
    <?php
}
