<?php
require_once __DIR__ . '/includes/bootstrap.php';
start_session();
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !csrf_valid()) {
    header('Location: index.php');
    exit();
}
$_SESSION = [];
$cookie = session_get_cookie_params();
setcookie(session_name(), '', [
    'expires' => time() - 3600,
    'path' => $cookie['path'],
    'httponly' => true,
    'secure' => $cookie['secure'],
    'samesite' => 'Lax',
]);
session_destroy();
header('Location: index.php');
exit();
