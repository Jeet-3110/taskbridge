<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Review;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function userStats(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $totalBookings = Booking::where('customer_id', $userId)->count();
        $activeBookings = Booking::where('customer_id', $userId)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->count();
        $completedBookings = Booking::where('customer_id', $userId)
            ->where('status', 'completed')
            ->count();
        $totalSpent = (float) Payment::where('customer_id', $userId)
            ->where('status', 'completed')
            ->sum('amount');

        return response()->json([
            'success' => true,
            'stats' => [
                'totalBookings' => $totalBookings,
                'activeBookings' => $activeBookings,
                'completedBookings' => $completedBookings,
                'totalSpent' => $totalSpent,
            ],
        ], 200);
    }

    public function providerStats(Request $request): JsonResponse
    {
        $providerId = $request->user()->id;

        $totalServices = Service::where('provider_id', $providerId)->count();
        $totalBookings = Booking::where('provider_id', $providerId)->count();
        $pendingRequests = Booking::where('provider_id', $providerId)
            ->where('status', 'pending')
            ->count();
        $completedJobs = Booking::where('provider_id', $providerId)
            ->where('status', 'completed')
            ->count();

        $paidBookingIds = Booking::where('provider_id', $providerId)
            ->where('is_paid', true)
            ->pluck('id');
        $totalEarnings = (float) Payment::whereIn('booking_id', $paidBookingIds)
            ->where('status', 'completed')
            ->sum('amount');

        $totalReviews = Review::where('provider_id', $providerId)->count();
        $avgRating = $totalReviews > 0
            ? round((float) Review::where('provider_id', $providerId)->avg('rating'), 1)
            : 0;

        return response()->json([
            'success' => true,
            'stats' => [
                'totalServices' => $totalServices,
                'totalBookings' => $totalBookings,
                'pendingRequests' => $pendingRequests,
                'completedJobs' => $completedJobs,
                'totalEarnings' => $totalEarnings,
                'totalReviews' => $totalReviews,
                'avgRating' => $avgRating,
            ],
        ], 200);
    }

    public function platformStats(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'stats' => [
                'totalProviders' => User::where('role', 'provider')->count(),
                'totalServices' => Service::where('is_active', true)->count(),
                'totalBookings' => Booking::count(),
                'totalUsers' => User::where('role', 'user')->count(),
            ],
        ], 200);
    }
}
