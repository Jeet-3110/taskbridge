<?php

use App\Http\Middleware\EnsureRole;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'role' => EnsureRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->is('api/*')) {
                $hasToken = (bool) $request->bearerToken();

                return response()->json([
                    'success' => false,
                    'message' => $hasToken ? 'Not authorized - invalid token' : 'Not authorized - no token',
                ], 401);
            }
        });

        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->is('api/*')) {
                $formattedErrors = [];
                foreach ($e->errors() as $field => $messages) {
                    foreach ($messages as $message) {
                        $formattedErrors[] = [
                            'path' => $field,
                            'msg' => $message,
                        ];
                    }
                }

                return response()->json([
                    'success' => false,
                    'message' => $formattedErrors[0]['msg'] ?? 'Validation failed',
                    'errors' => $formattedErrors,
                ], 400);
            }
        });
    })->create();
