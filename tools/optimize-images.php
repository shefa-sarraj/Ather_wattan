<?php
/**
 * يحوّل الصور المستخدمة في الموقع إلى WebP بعدة مقاسات، ويكتب قائمتها في includes/images.php
 * التشغيل بعد إضافة صور جديدة: php tools/optimize-images.php
 */
if (PHP_SAPI !== 'cli') {
    exit;
}
ini_set('memory_limit', '2G');
chdir(dirname(__DIR__));
require 'connection.php';

const WIDTHS = [480, 960, 1600];

$paths = ['images/logos.png', 'media/Gemini_Generated_Image_l00rxjl00rxjl00r.png', 'images/athar.png', 'images/tatreas.png', 'images/dress.png', 'images/logo.jpeg'];
foreach (['cities' => 'cover_image', 'city_food' => 'image', 'city_heritage' => 'image', 'city_stories' => 'image'] as $table => $column) {
    foreach (db_query($conn, "SELECT DISTINCT $column AS f FROM $table WHERE $column <> ''") as $row) {
        $paths[] = 'images/' . $row['f'];
    }
}
foreach (db_query($conn, 'SELECT model_image AS f FROM landmarks WHERE model_image IS NOT NULL UNION SELECT path FROM landmark_images') as $row) {
    $paths[] = $row['f'];
}

@mkdir('assets/img', 0777, true);
$manifest = [];
$bytes = 0;
foreach (array_unique($paths) as $path) {
    if (!is_file($path) || !($source = @imagecreatefromstring(file_get_contents($path)))) {
        echo "skipped: $path\n";
        continue;
    }
    imagepalettetotruecolor($source);
    imagealphablending($source, false);
    imagesavealpha($source, true);
    $width = imagesx($source);
    $height = imagesy($source);
    $slug = substr(sha1_file($path), 0, 12);
    $sizes = array_filter(WIDTHS, fn ($w) => $w < $width);
    if (count($sizes) < count(WIDTHS)) {
        $sizes[] = $width;
    }
    foreach ($sizes as $w) {
        $target = "assets/img/$slug-$w.webp";
        if (!is_file($target)) {
            $scaled = imagecreatetruecolor($w, (int) round($height * $w / $width));
            imagealphablending($scaled, false);
            imagesavealpha($scaled, true);
            imagecopyresampled($scaled, $source, 0, 0, 0, 0, $w, imagesy($scaled), $width, $height);
            imagewebp($scaled, $target, 78);
        }
        $bytes += filesize($target);
    }
    $manifest[$path] = [$slug, $width, $height, array_values($sizes)];
}
ksort($manifest);
file_put_contents('includes/images.php', "<?php\n// ملف مولّد من tools/optimize-images.php\nreturn " . var_export($manifest, true) . ";\n");
printf("%d images, %.1f MB\n", count($manifest), $bytes / 1048576);
