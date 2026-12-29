<?php
/* Local stand-in for the host, with working rooms: PHP_CLI_SERVER_WORKERS=8 php -S localhost:8771 -t public scripts/siren/router.php  (rooms go to CODERAMA_ROOMS or the temp folder) */
$u = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH); $d = $_SERVER['DOCUMENT_ROOT'];
if (preg_match('~^/([0-9]{4})/?$~', $u, $m)) { header("Location: /?room=$m[1]", true, 302); return true; }
if ($u !== '/' && !is_file($d . $u) && is_file("$d$u.html")) { header('Content-Type: text/html; charset=utf-8'); readfile("$d$u.html"); return true; }
return false;
