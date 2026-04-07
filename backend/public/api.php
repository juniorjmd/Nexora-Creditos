<?php
declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

use App\Http\Response;
use App\Http\Router;
use App\Repositories\CheckRepository;
use App\Repositories\ClientRepository;
use App\Repositories\DashboardRepository;
use App\Repositories\LoanRepository;
use App\Repositories\TransactionRepository;

$router = new Router();
$clientRepository = new ClientRepository();
$loanRepository = new LoanRepository();
$checkRepository = new CheckRepository();
$transactionRepository = new TransactionRepository();
$dashboardRepository = new DashboardRepository();

$router->get('/api/health', static function (): void {
    $payload = [
        'status' => 'ok',
        'service' => 'nexora-creditos-backend',
        'timestamp' => date(DATE_ATOM),
    ];

    if (filter_var($_ENV['APP_DEBUG'] ?? false, FILTER_VALIDATE_BOOL)) {
        $payload['environment'] = 'development';
        $payload['endpoints'] = [
            ['method' => 'GET', 'path' => '/api/health', 'description' => 'Estado del servicio'],
            ['method' => 'GET', 'path' => '/api/docs', 'description' => 'Listado de endpoints disponibles en desarrollo'],
            ['method' => 'GET', 'path' => '/api/dashboard/summary', 'description' => 'Resumen operativo del dashboard'],
            ['method' => 'GET', 'path' => '/api/clients', 'description' => 'Listado de clientes'],
            ['method' => 'POST', 'path' => '/api/clients', 'description' => 'Crear nuevo cliente'],
            ['method' => 'GET', 'path' => '/api/clients/{id}', 'description' => 'Detalle de cliente'],
            ['method' => 'GET', 'path' => '/api/loans', 'description' => 'Listado de prestamos'],
            ['method' => 'GET', 'path' => '/api/checks', 'description' => 'Listado de cheques'],
            ['method' => 'GET', 'path' => '/api/transactions', 'description' => 'Listado de transacciones'],
            ['method' => 'POST', 'path' => '/api/transactions', 'description' => 'Crear transaccion'],
        ];
    }

    Response::json($payload);
});

$router->get('/api/docs', static function (): void {
    $isDebug = filter_var($_ENV['APP_DEBUG'] ?? false, FILTER_VALIDATE_BOOL);
    if (!$isDebug) {
        Response::json(['message' => 'Ruta no encontrada.'], 404);
        return;
    }

    Response::json([
        'service' => 'nexora-creditos-backend',
        'environment' => 'development',
        'endpoints' => [
            ['method' => 'GET', 'path' => '/api/health', 'description' => 'Estado del servicio'],
            ['method' => 'GET', 'path' => '/api/docs', 'description' => 'Listado de endpoints disponibles en desarrollo'],
            ['method' => 'GET', 'path' => '/api/dashboard/summary', 'description' => 'Resumen operativo del dashboard'],
            ['method' => 'GET', 'path' => '/api/clients', 'description' => 'Listado de clientes'],
            ['method' => 'POST', 'path' => '/api/clients', 'description' => 'Crear nuevo cliente'],
            ['method' => 'GET', 'path' => '/api/clients/{id}', 'description' => 'Detalle de cliente'],
            ['method' => 'GET', 'path' => '/api/loans', 'description' => 'Listado de prestamos'],
            ['method' => 'GET', 'path' => '/api/checks', 'description' => 'Listado de cheques'],
            ['method' => 'GET', 'path' => '/api/transactions', 'description' => 'Listado de transacciones'],
            ['method' => 'POST', 'path' => '/api/transactions', 'description' => 'Crear transaccion'],
        ],
    ]);
});

$router->get('/api/dashboard/summary', static function () use ($dashboardRepository): void {
    Response::json($dashboardRepository->summary());
});

$router->get('/api/clients', static function () use ($clientRepository): void {
    Response::json($clientRepository->all());
});

$router->post('/api/clients', static function () use ($clientRepository): void {
    $payload = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($payload)) {
        Response::json(['message' => 'JSON invalido.'], 422);
        return;
    }

    $required = ['clientId', 'name', 'phone'];
    foreach ($required as $field) {
        if (!isset($payload[$field]) || trim((string) $payload[$field]) === '') {
            Response::json(['message' => "El campo {$field} es obligatorio."], 422);
            return;
        }
    }

    $created = $clientRepository->create([
        'client_code' => trim((string) $payload['clientId']),
        'full_name' => trim((string) $payload['name']),
        'phone' => trim((string) $payload['phone']),
        'email' => isset($payload['email']) ? trim((string) $payload['email']) : null,
        'address' => isset($payload['address']) ? trim((string) $payload['address']) : null,
        'status' => isset($payload['status']) && trim((string) $payload['status']) !== ''
            ? trim((string) $payload['status'])
            : 'active',
    ]);

    Response::json($created, 201);
});

$router->get('/api/clients/{id}', static function (array $params) use ($clientRepository): void {
    $client = $clientRepository->find((int) ($params['id'] ?? 0));
    if ($client === null) {
        Response::json(['message' => 'Cliente no encontrado.'], 404);
        return;
    }

    Response::json($client);
});

$router->get('/api/loans', static function () use ($loanRepository): void {
    Response::json($loanRepository->all());
});

$router->get('/api/checks', static function () use ($checkRepository): void {
    Response::json($checkRepository->all());
});

$router->get('/api/transactions', static function () use ($transactionRepository): void {
    Response::json($transactionRepository->all());
});

$router->post('/api/transactions', static function () use ($transactionRepository): void {
    $payload = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($payload)) {
        Response::json(['message' => 'JSON invalido.'], 422);
        return;
    }

    $required = ['type', 'title', 'amount', 'transaction_date'];
    foreach ($required as $field) {
        if (!isset($payload[$field]) || trim((string) $payload[$field]) === '') {
            Response::json(['message' => "El campo {$field} es obligatorio."], 422);
            return;
        }
    }

    $created = $transactionRepository->create([
        'type' => (string) $payload['type'],
        'title' => (string) $payload['title'],
        'amount' => (float) $payload['amount'],
        'transaction_date' => (string) $payload['transaction_date'],
        'notes' => isset($payload['notes']) ? (string) $payload['notes'] : null,
    ]);

    Response::json($created, 201);
});

try {
    $requestMethod = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $requestUri = $_SERVER['REQUEST_URI'] ?? '/';
    $requestPath = parse_url($requestUri, PHP_URL_PATH) ?: '/';
    $scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
    $basePath = rtrim(str_replace('/api.php', '', str_replace('/index.php', '', $scriptName)), '/');

    if ($basePath !== '' && $basePath !== '/' && str_starts_with($requestPath, $basePath)) {
        $requestPath = substr($requestPath, strlen($basePath)) ?: '/';
        $query = parse_url($requestUri, PHP_URL_QUERY);
        $requestUri = $requestPath . ($query !== null ? '?' . $query : '');
    }

    $apiPosition = strpos($requestPath, '/api/');
    if ($apiPosition !== false) {
        $requestPath = substr($requestPath, $apiPosition) ?: '/';
        $query = parse_url($requestUri, PHP_URL_QUERY);
        $requestUri = $requestPath . ($query !== null ? '?' . $query : '');
    } elseif ($requestPath === '/index.php' || str_ends_with($requestPath, '/index.php') || $requestPath === '/api.php' || str_ends_with($requestPath, '/api.php')) {
        $requestUri = '/';
    }

    $router->dispatch($requestMethod, $requestUri);
} catch (Throwable $exception) {
    Response::json([
        'message' => 'Error interno del servidor.',
        'detail' => $_ENV['APP_DEBUG'] ?? false ? $exception->getMessage() : null,
    ], 500);
}
