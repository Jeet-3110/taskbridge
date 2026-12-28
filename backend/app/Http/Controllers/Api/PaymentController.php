<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bookingId' => ['required'],
            'method' => ['sometimes', 'string', Rule::in(Payment::METHODS)],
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
                'message' => 'Not authorized',
            ], 403);
        }

        if ($booking->is_paid) {
            return response()->json([
                'success' => false,
                'message' => 'Booking is already paid',
            ], 400);
        }

        try {
            $payment = DB::transaction(function () use ($booking, $request, $validated) {
                $lockedBooking = Booking::whereKey($booking->id)->lockForUpdate()->first();

                if ($lockedBooking->is_paid) {
                    throw new \DomainException('Booking is already paid');
                }

                $payment = Payment::create([
                    'booking_id' => $lockedBooking->id,
                    'customer_id' => $request->user()->id,
                    'amount' => $lockedBooking->total_price,
                    'method' => $validated['method'] ?? 'card',
                    'status' => 'completed',
                ]);

                $lockedBooking->update(['is_paid' => true]);

                return $payment;
            });
        } catch (\DomainException $exception) {
            return response()->json([
                'success' => false,
                'message' => $exception->getMessage(),
            ], 400);
        }

        return response()->json([
            'success' => true,
            'payment' => $payment->toApiArray(),
            'message' => 'Payment completed successfully!',
        ], 201);
    }

    public function history(Request $request): JsonResponse
    {
        $payments = Payment::with(['booking.service', 'booking.provider'])
            ->where('customer_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Payment $payment) => $payment->toApiArray('provider'))
            ->values();

        return response()->json([
            'success' => true,
            'count' => $payments->count(),
            'payments' => $payments,
        ], 200);
    }

    public function earnings(Request $request): JsonResponse
    {
        $bookingIds = Booking::where('provider_id', $request->user()->id)
            ->where('is_paid', true)
            ->pluck('id');

        $payments = Payment::with(['booking.service', 'booking.customer'])
            ->whereIn('booking_id', $bookingIds)
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Payment $payment) => $payment->toApiArray('customer'))
            ->values();

        $totalEarnings = (float) $payments->sum('amount');

        return response()->json([
            'success' => true,
            'totalEarnings' => $totalEarnings,
            'count' => $payments->count(),
            'payments' => $payments,
        ], 200);
    }
}
