<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIController extends Controller
{
    public function chat(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'messages' => ['required', 'array', 'min:1', 'max:30'],
            'messages.*.role' => ['required', 'string', 'in:user,assistant'],
            'messages.*.content' => ['required', 'string', 'max:4000'],
        ]);

        $messages = $validated['messages'];

        $apiKey = config('services.groq.key');

        if (! $apiKey) {
            return response()->json([
                'success' => false,
                'message' => 'AI Service configuration missing',
            ], 500);
        }

        $systemPrompt = [
            'role' => 'system',
            'content' => <<<'PROMPT'
You are the Local Skills Assistant, a helpful and friendly AI for a platform called "Local Skills".
Local Skills connects users with trusted local professionals in India.
Categories available: Electrician, Plumber, Carpenter, Cleaner, Tutor, Mechanic, Painter, AC Repair, Cook, Beauty & Salon, Fitness Trainer, Gardener.
Key features:
- Search for services by category or location.
- View provider profiles, ratings, and reviews.
- Book services instantly.
- Secure payments.
Your goal is to help users find the right service, explain how the platform works, and answer general questions about local services.
Keep responses concise and professional. If you don't know something about a specific provider, suggest the user check their profile.
PROMPT,
        ];

        try {
            $response = Http::withToken($apiKey)
                ->timeout(30)
                ->post('https://api.groq.com/openai/v1/chat/completions', [
                    'model' => config('services.groq.model', 'llama-3.3-70b-versatile'),
                    'messages' => array_merge([$systemPrompt], $messages),
                    'stream' => false,
                ]);

            if ($response->failed()) {
                Log::error('AI Error (Groq)', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Failed to get response from AI Assistant',
                ], 500);
            }

            $aiMessage = $response->json('choices.0.message');

            return response()->json([
                'success' => true,
                'data' => $aiMessage,
            ], 200);
        } catch (\Throwable $e) {
            Log::error('AI Error (Groq)', ['error' => $e->getMessage()]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to get response from AI Assistant',
            ], 500);
        }
    }
}
