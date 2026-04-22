<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Метод не поддерживается');
}

function clean($value) {
    return trim(strip_tags($value));
}

$name = isset($_POST['name']) ? clean($_POST['name']) : '';
$phone = isset($_POST['phone']) ? clean($_POST['phone']) : '';
$size = isset($_POST['size']) ? clean($_POST['size']) : '';
$qty = isset($_POST['qty']) ? clean($_POST['qty']) : '';
$shape = isset($_POST['shape']) ? clean($_POST['shape']) : '';
$delivery = isset($_POST['delivery']) ? clean($_POST['delivery']) : '';

// Простая проверка обязательных полей
if ($name === '' || $phone === '' || $size === '' || $qty === '' || $shape === '' || $delivery === '') {
    exit('Заполните все обязательные поля.');
}

// Защита от слишком длинных значений
if (
    mb_strlen($name, 'UTF-8') > 100 ||
    mb_strlen($phone, 'UTF-8') > 50 ||
    mb_strlen($size, 'UTF-8') > 100 ||
    mb_strlen($qty, 'UTF-8') > 20 ||
    mb_strlen($shape, 'UTF-8') > 100 ||
    mb_strlen($delivery, 'UTF-8') > 50
) {
    exit('Некорректные данные формы.');
}

$message =
    "📦 Новая заявка с сайта\n\n" .
    "👤 Имя: " . $name . "\n" .
    "📞 Телефон: " . $phone . "\n" .
    "📐 Габариты: " . $size . "\n" .
    "🔢 Количество: " . $qty . "\n" .
    "📁 Форма: " . $shape . "\n" .
    "🚚 Доставка: " . $delivery . "\n\n" .
    "🌐 Сайт: " . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '') . "\n" .
    "🕒 Время: " . date('d.m.Y H:i:s');

$url = 'https://api.telegram.org/bot' . BOT_TOKEN . '/sendMessage';

$postFields = array(
    'chat_id' => CHAT_ID,
    'text' => $message
);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postFields));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 20);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);

$result = curl_exec($ch);
$error = curl_error($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

curl_close($ch);

if ($result === false || $httpCode !== 200) {
    exit('Ошибка отправки заявки. Попробуйте позже.');
}

// Если есть thank-you.html — редиректим туда
header('Location: thank-you.html');
exit;