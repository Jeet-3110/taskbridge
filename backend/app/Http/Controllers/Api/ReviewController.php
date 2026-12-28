<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReviewController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bookingId' => ['required'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'max:500'],
        ]);

        $booking = Booking::find($validated['bookingId']);
        if (! $booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found',
            ], 404);
        }

        if ((int) $booking->customer_id !== (int) $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Only the customer can review this booking',
            ], 403);
        }

        if ($booking->status !== 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Can only review completed bookings',
            ], 400);
        }

        if (! $booking->is_paid) {
            return response()->json([
                'success' => false,
                'message' => 'Can only review paid bookings',
            ], 400);
        }

        $existing = Review::where('customer_id', $request->user()->id)
            ->where('booking_id', $booking->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You have already reviewed this booking',
            ], 400);
        }

        try {
            $review = DB::transaction(function () use ($booking, $request, $validated) {
                $lockedBooking = Booking::whereKey($booking->id)->lockForUpdate()->first();
                $existing = Review::where('booking_id', $lockedBooking->id)->lockForUpdate()->exists();

                if ($existing) {
                    throw new \DomainException('You have already reviewed this booking');
                }

                return Review::create([
                    'customer_id' => $request->user()->id,
                    'provider_id' => $lockedBooking->provider_id,
                    'service_id' => $lockedBooking->service_id,
                    'booking_id' => $lockedBooking->id,
                    'rating' => $validated['rating'],
                    'comment' => trim($validated['comment']),
                ]);
            });
        } catch (\DomainException $exception) {
            return response()->json([
                'success' => false,
                'message' => $exception->getMessage(),
            ], 400);
        }

        $review->load('customer');

        return response()->json([
            'success' => true,
            'review' => $review->toApiArray(),
        ], 201);
    }

    public function providerReviews(string $providerId): JsonResponse
    {
        $reviews = Review::with(['customer', 'service'])
            ->where('provider_id', $providerId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Review $review) => $review->toApiArray(true))
            ->values();

        return response()->json([
            'success' => true,
            'count' => $reviews->count(),
            'reviews' => $reviews,
        ], 200);
    }

    public function serviceReviews(string $serviceId): JsonResponse
    {
        $reviews = Review::with('customer')
            ->where('service_id', $serviceId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Review $review) => $review->toApiArray())
            ->values();

        return response()->json([
            'success' => true,
            'count' => $reviews->count(),
            'reviews' => $reviews,
        ], 200);
    }
}
