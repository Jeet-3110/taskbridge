<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Service;
use App\Support\DistanceHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'serviceId' => ['required'],
            'date' => ['required', 'date', 'after:today'],
            'timeSlot' => ['required', 'string', Rule::in(Booking::TIME_SLOTS)],
            'notes' => ['sometimes', 'nullable', 'string', 'max:500'],
            'address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'userLat' => ['sometimes', 'nullable', 'numeric'],
            'userLng' => ['sometimes', 'nullable', 'numeric'],
        ]);

        $service = Service::find($validated['serviceId']);
        if (! $service) {
            return response()->json([
                'success' => false,
                'message' => 'Service not found',
            ], 404);
        }

        if ((int) $service->provider_id === (int) $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot book your own service',
            ], 400);
        }

        $distance = null;
        $distanceSurcharge = 0;
        $userLat = $validated['userLat'] ?? null;
        $userLng = $validated['userLng'] ?? null;

        if ($userLat && $userLng && $service->lat && $service->lng) {
            $distance = DistanceHelper::calcDistance((float) $userLat, (float) $userLng, $service->lat, $service->lng);
            $distanceSurcharge = DistanceHelper::getDistanceSurcharge($distance);
        }

        $totalPrice = (float) $service->price + $distanceSurcharge;

        $booking = Booking::create([
            'customer_id' => $request->user()->id,
            'provider_id' => $service->provider_id,
            'service_id' => $service->id,
            'date' => $validated['date'],
            'time_slot' => $validated['timeSlot'],
            'status' => 'pending',
            'total_price' => $totalPrice,
            'notes' => $validated['notes'] ?? '',
            'address' => $validated['address'] ?? '',
            'is_paid' => false,
            'distance' => $distance,
            'distance_surcharge' => $distanceSurcharge,
        ]);

        $booking->load(['service', 'provider', 'customer']);

        return response()->json([
            'success' => true,
            'booking' => $booking->toApiArray(
                ['title', 'category', 'price', 'image'],
                ['name', 'phone'],
                ['name', 'phone'],
            ),
        ], 201);
    }

    public function myBookings(Request $request): JsonResponse
    {
        $bookings = Booking::with(['service', 'provider', 'review'])
            ->where('customer_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Booking $booking) => $booking->toApiArray(
                ['title', 'category', 'price', 'image'],
                ['name', 'phone', 'avatar', 'avgRating'],
                ['name', 'phone', 'avatar'],
            ))
            ->values();

        return response()->json([
            'success' => true,
            'count' => $bookings->count(),
            'bookings' => $bookings,
        ], 200);
    }

    public function providerBookings(Request $request): JsonResponse
    {
        $bookings = Booking::with(['service', 'customer'])
            ->where('provider_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Booking $booking) => $booking->toApiArray(
                ['title', 'category', 'price', 'image'],
                ['name', 'phone', 'avatar'],
                ['name', 'phone', 'avatar'],
            ))
            ->values();

        return response()->json([
            'success' => true,
            'count' => $bookings->count(),
            'bookings' => $bookings,
        ], 200);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $booking = Booking::with(['service', 'provider', 'customer'])->find($id);

        if (! $booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found',
            ], 404);
        }

        $isProvider = (int) $booking->provider_id === (int) $request->user()->id;
        $isCustomer = (int) $booking->customer_id === (int) $request->user()->id;

        if (! $isProvider && ! $isCustomer) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'booking' => $booking->toApiArray(
                ['title', 'category', 'price', 'image', 'description'],
                ['name', 'phone', 'avatar', 'email', 'avgRating'],
                ['name', 'phone', 'avatar', 'email'],
            ),
        ], 200);
    }

    public function updateDetails(Request $request, string $id): JsonResponse
    {
        $booking = Booking::find($id);

        if (! $booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found',
            ], 404);
        }

        $isProvider = (int) $booking->provider_id === (int) $request->user()->id;
        $isCustomer = (int) $booking->customer_id === (int) $request->user()->id;

        if (! $isProvider && ! $isCustomer) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized',
            ], 403);
        }

        if (! in_array($booking->status, ['pending', 'confirmed'], true)) {
            return response()->json([
                'success' => false,
                'message' => "Cannot edit a booking with status '{$booking->status}'",
            ], 400);
        }

        if ($isCustomer && ! $isProvider && ! $booking->created_at?->isSameDay(now())) {
            return response()->json([
                'success' => false,
                'message' => 'Bookings can only be edited on the day the request was created.',
            ], 403);
        }

        $validated = $request->validate([
            'date' => ['required', 'date', 'after:today'],
            'timeSlot' => ['required', 'string', Rule::in(Booking::TIME_SLOTS)],
            'address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $booking->date = $validated['date'];
        $booking->time_slot = $validated['timeSlot'];
        $booking->address = $validated['address'] ?? '';
        $booking->notes = $validated['notes'] ?? '';
        $booking->save();
        $booking->load(['service', 'provider', 'customer']);

        return response()->json([
            'success' => true,
            'booking' => $booking->toApiArray(
                ['title', 'category', 'price', 'image'],
                ['name', 'phone', 'avatar'],
                ['name', 'phone', 'avatar'],
            ),
        ], 200);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(Booking::STATUSES)],
        ]);

        $status = $validated['status'];
        $booking = Booking::find($id);

        if (! $booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found',
            ], 404);
        }

        $isProvider = (int) $booking->provider_id === (int) $request->user()->id;
        $isCustomer = (int) $booking->customer_id === (int) $request->user()->id;

        if (! $isProvider && ! $isCustomer) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized',
            ], 403);
        }

        if (in_array($status, ['confirmed', 'in_progress', 'completed'], true) && ! $isProvider) {
            return response()->json([
                'success' => false,
                'message' => 'Only provider can update this status',
            ], 403);
        }

        $allowedTransitions = [
            'pending' => ['confirmed', 'cancelled'],
            'confirmed' => ['in_progress', 'cancelled'],
            'in_progress' => ['completed', 'cancelled'],
            'completed' => [],
            'cancelled' => [],
        ];

        if (! in_array($status, $allowedTransitions[$booking->status] ?? [], true)) {
            return response()->json([
                'success' => false,
                'message' => "Cannot change booking status from '{$booking->status}' to '{$status}'",
            ], 400);
        }

        $booking->status = $status;
        $booking->save();

        $booking->load(['service', 'provider', 'customer']);

        return response()->json([
            'success' => true,
            'booking' => $booking->toApiArray(
                ['title', 'category', 'price', 'image'],
                ['name', 'phone', 'avatar'],
                ['name', 'phone', 'avatar'],
            ),
        ], 200);
    }
}
