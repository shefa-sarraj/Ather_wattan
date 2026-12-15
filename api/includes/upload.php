<?php
// رفع صور المشاركات.

const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

/**
 * يحفظ الصورة المرفوعة باسم عشوائي ويرجع مسارها، أو '' إذا لم ترفع صورة.
 * يرمي RuntimeException برسالة مناسبة للمستخدم إذا كان الملف غير مقبول.
 */
function save_uploaded_image(?array $file): string
{
    $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
    if ($error === UPLOAD_ERR_NO_FILE) {
        return '';
    }
    if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) {
        throw new RuntimeException('حجم الصورة أكبر من 5 ميغابايت');
    }
    if ($error !== UPLOAD_ERR_OK) {
        throw new RuntimeException('تعذر رفع الصورة، يرجى المحاولة مرة أخرى');
    }
    if ($file['size'] > UPLOAD_MAX_BYTES) {
        throw new RuntimeException('حجم الصورة أكبر من 5 ميغابايت');
    }

    // النوع من محتوى الملف نفسه، وليس من اسمه أو مما يرسله المتصفح
    $info = @getimagesize($file['tmp_name']);
    $extension = UPLOAD_TYPES[$info['mime'] ?? ''] ?? null;
    if ($extension === null) {
        throw new RuntimeException('نوع الملف غير مسموح، الأنواع المقبولة: JPG و PNG و WebP');
    }

    $name = bin2hex(random_bytes(16)) . '.' . $extension;
    if (!move_uploaded_file($file['tmp_name'], dirname(__DIR__) . '/uploads/' . $name)) {
        error_log('Could not move uploaded file');
        throw new RuntimeException('تعذر حفظ الصورة، يرجى المحاولة لاحقاً');
    }
    return 'uploads/' . $name;
}
