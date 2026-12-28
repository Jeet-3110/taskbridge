<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    protected $fillable = [
        'customer_id',
        'provider_id',
        'service_id',
        'booking_id',
        'rating',
        'comment',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::saved(function (Review $review) {
            static::calcAverageRating($review->provider_id);
            static::calcServiceAverageRating($review->service_id);
        });

        static::deleted(function (Review $review) {
            static::calcAverageRating($review->provider_id);
            static::calcServiceAverageRating($review->service_id);
        });
    }

    public static function calcAverageRating(int $providerId): void
    {
        $stats = static::where('provider_id', $providerId)
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total_reviews')
            ->first();

        User::where('id', $providerId)->update([
            'avg_rating' => $stats && $stats->total_reviews > 0 ? round((float) $stats->avg_rating, 1) : 0,
            'total_reviews' => $stats ? (int) $stats->total_reviews : 0,
        ]);
    }

    public static function calcServiceAverageRating(int $serviceId): void
    {
        $stats = static::where('service_id', $serviceId)
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total_reviews')
            ->first();

        Service::where('id', $serviceId)->update([
            'avg_rating' => $stats && $stats->total_reviews > 0 ? round((float) $stats->avg_rating, 1) : 0,
            'total_reviews' => $stats ? (int) $stats->total_reviews : 0,
        ]);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'service_id');
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class, 'booking_id');
    }

    public function toApiArray(bool $includeService = false): array
    {
        $data = [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'customer' => $this->relationLoaded('customer') && $this->customer
                ? $this->customer->toSummaryArray(['name', 'avatar'])
                : (string) $this->customer_id,
            'provider' => (string) $this->provider_id,
            'service' => $includeService && $this->relationLoaded('service') && $this->service
                ? $this->service->toSummaryArray(['title', 'category'])
                : (string) $this->service_id,
            'booking' => (string) $this->booking_id,
            'rating' => (int) $this->rating,
            'comment' => $this->comment,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];

        return $data;
    }
}
