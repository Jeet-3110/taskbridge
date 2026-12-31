<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['sometimes', 'in:user,provider'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30', 'regex:/^\+?(?=(?:\D*\d){7,15}\D*$)[0-9\s().-]+$/'],
            'location' => ['sometimes', 'nullable', 'array'],
            'location.city' => ['sometimes', 'nullable', 'string', 'max:100'],
            'location.state' => ['sometimes', 'nullable', 'string', 'max:100'],
            'location.pincode' => ['sometimes', 'nullable', 'string', 'regex:/^\d{6}$/'],
            'location.lat' => ['sometimes', 'nullable', 'numeric'],
            'location.lng' => ['sometimes', 'nullable', 'numeric'],
            'skills' => ['sometimes', 'nullable', 'array'],
            'skills.*' => ['string'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:500'],
        ], [
            'name.required' => 'Name is required',
            'email.required' => 'Please include a valid email',
            'email.email' => 'Please include a valid email',
            'password.min' => 'Password must be at least 6 characters',
            'phone.regex' => 'Phone number must contain 7 to 15 digits (optional leading +, spaces, hyphens, or parentheses).',
            'location.pincode.regex' => 'Pincode must be a 6-digit number.',
        ]);

        $email = strtolower(trim($validated['email']));

        if (User::where('email', $email)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Email already registered',
            ], 400);
        }

        $location = $validated['location'] ?? [];

        $user = User::create([
            'name' => trim($validated['name']),
            'email' => $email,
            'password' => $validated['password'],
            'role' => $validated['role'] ?? 'user',
            'phone' => $validated['phone'] ?? '',
            'city' => $location['city'] ?? '',
            'state' => $location['state'] ?? '',
            'pincode' => $location['pincode'] ?? '',
            'lat' => $location['lat'] ?? null,
            'lng' => $location['lng'] ?? null,
            'skills' => $validated['skills'] ?? [],
            'bio' => $validated['bio'] ?? '',
        ]);

        $token = $user->createToken('auth_token', ['*'], now()->addDays(7))->plainTextToken;

        return response()->json([
            'success' => true,
            'token' => $token,
            'user' => $user->toApiArray(false),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $email = $request->input('email');
        $password = $request->input('password');

        if (! $email || ! $password) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide email and password',
            ], 400);
        }

        $user = User::where('email', strtolower(trim($email)))->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials',
            ], 401);
        }

        $token = $user->createToken('auth_token', ['*'], now()->addDays(7))->plainTextToken;

        return response()->json([
            'success' => true,
            'token' => $token,
            'user' => $user->toApiArray(false),
        ], 200);
    }

    public function me(Request $request): JsonResponse
    {
        $user = User::find($request->user()->id);

        return response()->json([
            'success' => true,
            'user' => $user->toApiArray(),
        ], 200);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:50'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30', 'regex:/^\+?(?=(?:\D*\d){7,15}\D*$)[0-9\s().-]+$/'],
            'location' => ['sometimes', 'nullable', 'array'],
            'location.city' => ['sometimes', 'nullable', 'string', 'max:100'],
            'location.state' => ['sometimes', 'nullable', 'string', 'max:100'],
            'location.pincode' => ['sometimes', 'nullable', 'string', 'regex:/^\d{6}$/'],
            'location.lat' => ['sometimes', 'nullable', 'numeric'],
            'location.lng' => ['sometimes', 'nullable', 'numeric'],
            'skills' => ['sometimes', 'nullable', 'array'],
            'skills.*' => ['string'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:500'],
        ], [
            'phone.regex' => 'Phone number must contain 7 to 15 digits (optional leading +, spaces, hyphens, or parentheses).',
            'location.pincode.regex' => 'Pincode must be a 6-digit number.',
        ]);

        $user = $request->user();
        $updateData = [];

        if (array_key_exists('name', $validated) && $validated['name']) {
            $updateData['name'] = trim($validated['name']);
        }
        if (array_key_exists('phone', $validated) && $validated['phone'] !== null) {
            $updateData['phone'] = $validated['phone'];
        }
        if (array_key_exists('location', $validated) && is_array($validated['location'])) {
            $loc = $validated['location'];
            if (array_key_exists('city', $loc)) {
                $updateData['city'] = $loc['city'] ?? '';
            }
            if (array_key_exists('state', $loc)) {
                $updateData['state'] = $loc['state'] ?? '';
            }
            if (array_key_exists('pincode', $loc)) {
                $updateData['pincode'] = $loc['pincode'] ?? '';
            }
            if (array_key_exists('lat', $loc)) {
                $updateData['lat'] = $loc['lat'];
            }
            if (array_key_exists('lng', $loc)) {
                $updateData['lng'] = $loc['lng'];
            }
        }
        if (array_key_exists('skills', $validated) && $validated['skills'] !== null) {
            $updateData['skills'] = $validated['skills'];
        }
        if (array_key_exists('bio', $validated) && $validated['bio'] !== null) {
            $updateData['bio'] = $validated['bio'];
        }

        $user->update($updateData);
        $user->refresh();

        return response()->json([
            'success' => true,
            'user' => $user->toApiArray(),
        ], 200);
    }
}
