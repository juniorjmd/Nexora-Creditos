<?php
declare(strict_types=1);

function loadEnvFile(string $path): array
{
    if (!is_file($path)) {
        return [];
    }

    $values = [];
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return [];
    }

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }

        $parts = explode('=', $line, 2);
        if (count($parts) !== 2) {
            continue;
        }

        $key = trim($parts[0]);
        $value = trim($parts[1]);
        $values[$key] = trim($value, "\"'");
    }

    return $values;
}

$root = dirname(__DIR__, 2);
$env = loadEnvFile($root . '/backend/.env');

$host = $env['DB_HOST'] ?? '127.0.0.1';
$port = $env['DB_PORT'] ?? '3306';
$database = $env['DB_DATABASE'] ?? 'nexora_creditos';
$username = $env['DB_USERNAME'] ?? 'root';
$password = $env['DB_PASSWORD'] ?? '';
$charset = $env['DB_CHARSET'] ?? 'utf8mb4';

$schemaPath = dirname(__DIR__) . '/database/schema.sql';
$schemaSql = file_get_contents($schemaPath);

if ($schemaSql === false) {
    fwrite(STDERR, "No se pudo leer el esquema SQL en {$schemaPath}\n");
    exit(1);
}

try {
    $dsnWithoutDb = sprintf('mysql:host=%s;port=%s;charset=%s', $host, $port, $charset);
    $pdo = new PDO($dsnWithoutDb, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $pdo->exec(sprintf(
        'CREATE DATABASE IF NOT EXISTS `%s` CHARACTER SET %s COLLATE %s_unicode_ci',
        $database,
        $charset,
        $charset
    ));

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=%s', $host, $port, $database, $charset);
    $pdo = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $pdo->exec($schemaSql);

    echo "schema-applied\n";
    echo "database={$database}\n";
    echo "host={$host}\n";
    echo "port={$port}\n";
} catch (Throwable $exception) {
    fwrite(STDERR, "Schema error: " . $exception->getMessage() . PHP_EOL);
    exit(1);
}
