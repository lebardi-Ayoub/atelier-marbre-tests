<?php

$dir = __DIR__ . '/config/jwt';

if (!is_dir($dir)) {
    mkdir($dir, 0777, true);
}

$config = [
    "private_key_bits" => 2048,
    "private_key_type" => OPENSSL_KEYTYPE_RSA,
];

$res = openssl_pkey_new($config);

if (!$res) {
    die("❌ ERROR: OpenSSL cannot generate key\n");
}

openssl_pkey_export($res, $privateKey);

$details = openssl_pkey_get_details($res);

file_put_contents($dir.'/private.pem', $privateKey);
file_put_contents($dir.'/public.pem', $details['key']);

echo "JWT keys created successfully\n";