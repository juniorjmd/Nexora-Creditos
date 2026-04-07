<?php
declare(strict_types=1);

namespace App\Http;

final class Response
{
    public static function initCors(): void
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
        $allowed = array_filter(array_map('trim', explode(',', $_ENV['APP_CORS_ALLOWED_ORIGINS'] ?? 'http://localhost:4200,http://localhost:8000')));

        if ($origin !== '' && in_array($origin, $allowed, true)) {
            header("Access-Control-Allow-Origin: {$origin}");
        } else {
            header('Access-Control-Allow-Origin: *');
        }

        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Content-Type: application/json; charset=utf-8');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }

    public static function json(array $payload, int $status = 200): void
    {
        http_response_code($status);
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
