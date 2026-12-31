<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ApiEndpointsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_health_and_platform_stats(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJson(['status' => 'OK', 'message' => 'TaskBridge API is running']);

        $this->getJson('/api/dashboard/platform-stats')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('stats.totalUsers', 8)
            ->assertJsonPath('stats.totalProviders', 31)
            ->assertJsonPath('stats.totalServices', 55)
            ->assertJsonPath('stats.totalBookings', 4);

        $this->getJson('/api/services/category-counts')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('counts.Electrician', 7)
            ->assertJsonPath('counts.Plumber', 6)
            ->assertJsonPath('counts.Other', 0);
    }

    public function test_seeded_ahmedabad_services_have_distinct_provider_names(): void
    {
        $services = Service::where('city', 'Ahmedabad')->get();
        $providerNames = User::whereIn('id', $services->pluck('provider_id'))->pluck('name');

        $this->assertCount(10, $services);
        $this->assertCount(10, $providerNames->unique());
    }

    public function test_auth_register_login_me_and_profile_update(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Invalid Phone',
            'email' => 'invalid-phone@example.com',
            'password' => 'secret123',
            'phone' => 'not-a-phone',
        ])->assertStatus(400)
            ->assertJsonPath('errors.0.path', 'phone');

        // Register new user
        $register = $this->postJson('/api/auth/register', [
            'name' => 'Test Customer',
            'email' => 'TESTUSER@EXAMPLE.COM',
            'password' => 'secret123',
            'role' => 'user',
            'phone' => '+91 90000 00000',
            'location' => ['city' => 'Surat', 'state' => 'Gujarat'],
        ]);

        $register->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('user.email', 'testuser@example.com')
            ->assertJsonPath('user.location.city', 'Surat');

        $token = $register->json('token');
        $this->assertNotEmpty($token);

        // Duplicate email returns 400
        $this->postJson('/api/auth/register', [
            'name' => 'Dup',
            'email' => 'testuser@example.com',
            'password' => 'secret123',
        ])->assertStatus(400)->assertJsonPath('message', 'Email already registered');

        // Unauthenticated /me returns 401
        $this->getJson('/api/auth/me')
            ->assertStatus(401)
            ->assertJsonPath('success', false);

        // Authenticated /me works
        $this->withToken($token)->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.name', 'Test Customer')
            ->assertJsonStructure(['success', 'user' => ['_id', 'name', 'email', 'role', 'location']]);

        // Update profile
        $this->withToken($token)->putJson('/api/auth/profile', [
            'name' => 'Updated Customer',
            'location' => ['city' => 'Vadodara', 'state' => 'Gujarat'],
        ])->assertOk()
            ->assertJsonPath('user.name', 'Updated Customer')
            ->assertJsonPath('user.location.city', 'Vadodara');

        $this->withToken($token)->putJson('/api/auth/profile', [
            'phone' => 'invalid',
        ])->assertStatus(400)
            ->assertJsonPath('errors.0.path', 'phone');

        // Login with seeded demo user
        $this->postJson('/api/auth/login', [
            'email' => 'rahul@demo.com',
            'password' => 'demo123',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('user.email', 'rahul@demo.com');

        // Wrong password returns 401
        $this->postJson('/api/auth/login', [
            'email' => 'rahul@demo.com',
            'password' => 'wrong',
        ])->assertStatus(401);
    }

    public function test_services_search_filters_geo_sorting_and_crud(): void
    {
        // Search + category filter + geo sorting (Mumbai coords)
        $res = $this->getJson('/api/services?lat=19.0760&lng=72.8777&sort=nearby&limit=20');
        $res->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('total', 55)
            ->assertJsonPath('services.0.location.city', 'Mumbai')
            ->assertJsonPath('services.0._isLocal', true)
            ->assertJsonPath('services.0.distanceSurcharge', 0);
        $this->assertGreaterThan(0, $res->json('localCount'));

        // Category + city filter
        $this->getJson('/api/services?category=Electrician&city=Ahmedabad')
            ->assertOk()
            ->assertJsonPath('total', 2);

        // Single service with distance
        $service = Service::where('city', 'Delhi')->first();
        $this->getJson("/api/services/{$service->id}?lat=19.0760&lng=72.8777")
            ->assertOk()
            ->assertJsonPath('service._id', (string) $service->id)
            ->assertJsonPath('service.distanceSurcharge', 400);

        // Customer forbidden from creating service
        $customerToken = $this->postJson('/api/auth/login', [
            'email' => 'rahul@demo.com', 'password' => 'demo123',
        ])->json('token');

        $this->withToken($customerToken)->postJson('/api/services', [
            'title' => 'Test',
            'description' => 'Desc',
            'category' => 'Other',
            'price' => 100,
            'location' => ['city' => 'Mumbai'],
        ])->assertStatus(403);

        // Provider can CRUD their own service
        $providerLogin = $this->postJson('/api/auth/login', [
            'email' => 'rajesh@demo.com', 'password' => 'demo123',
        ]);
        $providerToken = $providerLogin->json('token');

        $created = $this->withToken($providerToken)->postJson('/api/services', [
            'title' => 'Solar Panel Setup',
            'description' => 'Full rooftop solar setup',
            'category' => 'Electrician',
            'price' => 15000,
            'priceUnit' => 'per_job',
            'location' => ['city' => 'Mumbai', 'state' => 'Maharashtra'],
        ]);
        $created->assertCreated()
            ->assertJsonPath('service.title', 'Solar Panel Setup');

        $newId = $created->json('service._id');

        $this->withToken($providerToken)->getJson('/api/services/my/list')
            ->assertOk()
            ->assertJsonPath('count', 4);

        $this->withToken($providerToken)->putJson("/api/services/{$newId}", [
            'price' => 18000,
        ])->assertOk()->assertJsonPath('service.price', 18000);

        // Another provider cannot update/delete it
        $otherProviderToken = $this->postJson('/api/auth/login', [
            'email' => 'suresh@demo.com', 'password' => 'demo123',
        ])->json('token');

        $this->withToken($otherProviderToken)->deleteJson("/api/services/{$newId}")
            ->assertStatus(403);

        $this->withToken($providerToken)->deleteJson("/api/services/{$newId}")
            ->assertOk()
            ->assertJsonPath('message', 'Service deleted');
    }

    public function test_full_booking_payment_review_and_dashboard_flow(): void
    {
        $customerToken = $this->postJson('/api/auth/login', [
            'email' => 'rahul@demo.com', 'password' => 'demo123',
        ])->json('token');

        $provider = User::where('email', 'suresh@demo.com')->first();
        $providerLogin = $this->postJson('/api/auth/login', [
            'email' => 'suresh@demo.com', 'password' => 'demo123',
        ]);
        $providerToken = $providerLogin->json('token');

        $service = Service::where('provider_id', $provider->id)->first();

        // Prevent self-booking
        $this->withToken($providerToken)->postJson('/api/bookings', [
            'serviceId' => $service->id,
            'date' => now()->addDays(2)->toDateString(),
            'timeSlot' => '10:00 AM - 12:00 PM',
        ])->assertStatus(400)->assertJsonPath('message', 'You cannot book your own service');

        // Customer creates booking with distant coords (surcharge = 400)
        $bookingRes = $this->withToken($customerToken)->postJson('/api/bookings', [
            'serviceId' => $service->id,
            'date' => now()->addDays(2)->toDateString(),
            'timeSlot' => '10:00 AM - 12:00 PM',
            'address' => 'Test Address',
            'notes' => 'Please call first',
            'userLat' => 28.7041,
            'userLng' => 77.1025,
        ]);
        $bookingRes->assertCreated()
            ->assertJsonPath('booking.status', 'pending')
            ->assertJsonPath('booking.distanceSurcharge', 400)
            ->assertJsonPath('booking.totalPrice', (int) ($service->price + 400));

        $bookingId = $bookingRes->json('booking._id');

        // Customer cannot confirm booking
        $this->withToken($customerToken)->putJson("/api/bookings/{$bookingId}/status", [
            'status' => 'confirmed',
        ])->assertStatus(403);

        // Provider transitions pending -> confirmed -> in_progress -> completed
        foreach (['confirmed', 'in_progress', 'completed'] as $status) {
            $this->withToken($providerToken)->putJson("/api/bookings/{$bookingId}/status", [
                'status' => $status,
            ])->assertOk()->assertJsonPath('booking.status', $status);
        }

        // Customer pays
        $payRes = $this->withToken($customerToken)->postJson('/api/payments/create', [
            'bookingId' => $bookingId,
            'method' => 'upi',
        ])->assertCreated()
            ->assertJsonPath('payment.status', 'completed')
            ->assertJsonPath('payment.method', 'upi');
        $this->assertStringStartsWith('TXN_', $payRes->json('payment.transactionId'));

        // Duplicate payment blocked
        $this->withToken($customerToken)->postJson('/api/payments/create', [
            'bookingId' => $bookingId,
            'method' => 'card',
        ])->assertStatus(400);

        // Payment history & provider earnings
        $this->withToken($customerToken)->getJson('/api/payments/history')
            ->assertOk()
            ->assertJsonPath('count', 2);

        $this->withToken($providerToken)->getJson('/api/payments/earnings')
            ->assertOk()
            ->assertJsonPath('count', 1)
            ->assertJsonPath('totalEarnings', (int) ($service->price + 400));

        // Review submission & duplicate prevention
        $this->withToken($customerToken)->postJson('/api/reviews', [
            'bookingId' => $bookingId,
            'rating' => 5,
            'comment' => 'Great plumber!',
        ])->assertCreated()
            ->assertJsonPath('review.rating', 5);

        $this->withToken($customerToken)->postJson('/api/reviews', [
            'bookingId' => $bookingId,
            'rating' => 4,
            'comment' => 'Duplicate review',
        ])->assertStatus(400);

        $this->getJson("/api/reviews/service/{$service->id}")
            ->assertOk()
            ->assertJsonPath('count', 1);

        $this->getJson("/api/reviews/provider/{$provider->id}")
            ->assertOk()
            ->assertJsonPath('count', 1);

        // Dashboards
        $this->withToken($customerToken)->getJson('/api/dashboard/user-stats')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('stats.totalBookings', 3);

        $this->withToken($providerToken)->getJson('/api/dashboard/provider-stats')
            ->assertOk()
            ->assertJsonPath('stats.completedJobs', 1)
            ->assertJsonPath('stats.totalReviews', 1);
    }

    public function test_booking_participants_can_edit_and_cancel_booking(): void
    {
        $customerToken = $this->postJson('/api/auth/login', [
            'email' => 'rahul@demo.com', 'password' => 'demo123',
        ])->json('token');

        $provider = User::where('email', 'suresh@demo.com')->firstOrFail();
        $providerToken = $this->postJson('/api/auth/login', [
            'email' => 'suresh@demo.com', 'password' => 'demo123',
        ])->json('token');

        $service = Service::where('provider_id', $provider->id)->firstOrFail();
        $this->withToken($customerToken)->postJson('/api/bookings', [
            'serviceId' => $service->id,
            'date' => now()->subDay()->toDateString(),
            'timeSlot' => '10:00 AM - 12:00 PM',
        ])->assertStatus(400)
            ->assertJsonPath('errors.0.path', 'date');

        $this->withToken($customerToken)->postJson('/api/bookings', [
            'serviceId' => $service->id,
            'date' => now()->addDays(3)->toDateString(),
            'timeSlot' => '10:00 AM - 12:00 PM',
            'address' => str_repeat('a', 501),
        ])->assertStatus(400)
            ->assertJsonPath('errors.0.path', 'address');

        $bookingId = $this->withToken($customerToken)->postJson('/api/bookings', [
            'serviceId' => $service->id,
            'date' => now()->addDays(3)->toDateString(),
            'timeSlot' => '10:00 AM - 12:00 PM',
        ])->assertCreated()->json('booking._id');

        $details = [
            'date' => now()->addDays(5)->toDateString(),
            'timeSlot' => '02:00 PM - 04:00 PM',
            'address' => 'Updated service address',
            'notes' => 'Please call on arrival',
        ];

        $this->withToken($customerToken)->putJson("/api/bookings/{$bookingId}", $details)
            ->assertOk()
            ->assertJsonPath('booking.address', $details['address'])
            ->assertJsonPath('booking.notes', $details['notes'])
            ->assertJsonPath('booking.timeSlot', $details['timeSlot']);

        $this->withToken($providerToken)->putJson("/api/bookings/{$bookingId}", $details)
            ->assertOk();

        $otherProviderToken = $this->postJson('/api/auth/login', [
            'email' => 'rajesh@demo.com', 'password' => 'demo123',
        ])->json('token');

        $this->withToken($otherProviderToken)->putJson("/api/bookings/{$bookingId}", $details)
            ->assertForbidden();

        $this->withToken($providerToken)->putJson("/api/bookings/{$bookingId}/status", [
            'status' => 'confirmed',
        ])->assertOk();

        $this->withToken($customerToken)->putJson("/api/bookings/{$bookingId}/status", [
            'status' => 'cancelled',
        ])->assertOk()
            ->assertJsonPath('booking.status', 'cancelled');

        $this->withToken($customerToken)->putJson("/api/bookings/{$bookingId}", $details)
            ->assertStatus(400);
    }

    public function test_ai_chat_endpoint(): void
    {
        $aiToken = $this->postJson('/api/auth/login', [
            'email' => 'rahul@demo.com',
            'password' => 'demo123',
        ])->json('token');

        // Validation error
        $this->withToken($aiToken)->postJson('/api/ai/chat', [])
            ->assertStatus(400)
            ->assertJsonPath('message', 'The messages field is required.');

        // Missing API key
        config(['services.groq.key' => null]);
        $this->withToken($aiToken)->postJson('/api/ai/chat', [
            'messages' => [['role' => 'user', 'content' => 'Need a plumber']],
        ])
            ->assertStatus(500)
            ->assertJsonPath('message', 'AI Service configuration missing');

        // Mocked Groq response
        config(['services.groq.key' => 'test-key']);
        Http::fake([
            'https://api.groq.com/*' => Http::response([
                'choices' => [[
                    'message' => ['role' => 'assistant', 'content' => 'Try browsing the Plumber category!'],
                ]],
            ], 200),
        ]);

        $this->withToken($aiToken)->postJson('/api/ai/chat', [
            'messages' => [['role' => 'user', 'content' => 'Need a plumber']],
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.role', 'assistant')
            ->assertJsonPath('data.content', 'Try browsing the Plumber category!');
    }
}
