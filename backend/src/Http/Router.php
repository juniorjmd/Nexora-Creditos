<?php
declare(strict_types=1);

namespace App\Http;

use Closure;

final class Router
{
    /** @var array<string, array<int, array{pattern:string, handler:Closure}>> */
    private array $routes = [];

    public function get(string $path, Closure $handler): void
    {
        $this->add('GET', $path, $handler);
    }

    public function post(string $path, Closure $handler): void
    {
        $this->add('POST', $path, $handler);
    }

    public function dispatch(string $method, string $uri): void
    {
        $path = parse_url($uri, PHP_URL_PATH) ?: '/';
        $apiPosition = strpos($path, '/api/');
        if ($apiPosition !== false) {
            $path = substr($path, $apiPosition) ?: '/';
        } elseif ($path === '/index.php' || str_ends_with($path, '/index.php')) {
            $path = '/';
        }

        foreach ($this->routes[$method] ?? [] as $route) {
            $pattern = preg_replace('#\{([a-zA-Z_][a-zA-Z0-9_]*)\}#', '(?P<$1>\d+)', $route['pattern']);
            $pattern = '#^' . $pattern . '$#';

            if (preg_match($pattern, $path, $matches) === 1) {
                $params = array_filter($matches, static fn ($key): bool => !is_int($key), ARRAY_FILTER_USE_KEY);
                $route['handler']($params);
                return;
            }
        }

        Response::json(['message' => 'Ruta no encontrada.'], 404);
    }

    private function add(string $method, string $path, Closure $handler): void
    {
        $this->routes[$method][] = [
            'pattern' => $path,
            'handler' => $handler,
        ];
    }
}
