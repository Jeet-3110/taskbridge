<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Booking extends Model
{
    public const TIME_SLOTS = [
        '08:00 AM - 10:00 AM',
        '10:00 AM - 12:00 PM',
        '12:00 PM - 02:00 PM',
        '02:00 PM - 04:00 PM',
        '04:00 PM - 06:00 PM',
        '06:00 PM - 08:00 PM',
    ];

    public const STATUSES = [
        'pending',
        'confirmed',
        'in_progress',
        'completed',
        'cancelled',
    ];

    protected $fillable = [
        'customer_id',
        'provider_id',
        'service_id',
        'date',
        'time_slot',
        'status',
        'total_price',
        'notes',
        'address',
        'is_paid',
        'distance',
        'distance_surcharge',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'total_price' => 'float',
            'is_paid' => 'boolean',
            'distance' => 'float',
            'distance_surcharge' => 'float',
        ];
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

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'booking_id');
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class, 'booking_id');
    }

    public function toApiArray(
        array $serviceFields = ['title', 'category', 'price', 'image'],
        array $providerFields = ['name', 'phone', 'avatar', 'avgRating'],
        array $customerFields = ['name', 'phone', 'avatar']
    ): array {
        return [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'customer' => $this->relationLoaded('customer') && $this->customer
                ? $this->customer->toSummaryArray($customerFields)
                : (string) $this->customer_id,
            'provider' => $this->relationLoaded('provider') && $this->provider
                ? $this->provider->toSummaryArray($providerFields)
                : (string) $this->provider_id,
            'service' => $this->relationLoaded('service') && $this->service
                ? $this->service->toSummaryArray($serviceFields)
                : (string) $this->service_id,
            'date' => $this->date?->toISOString(),
            'timeSlot' => $this->time_slot,
            'status' => $this->status,
            'totalPrice' => (float) $this->total_price,
            'notes' => $this->notes ?? '',
            'address' => $this->address ?? '',
            'isPaid' => (bool) $this->is_paid,
            'distance' => $this->distance !== null ? (float) $this->distance : null,
            'distanceSurcharge' => (float) ($this->distance_surcharge ?? 0),
            'hasReview' => $this->relationLoaded('review') ? $this->review !== null : false,
            'canCustomerEdit' => in_array($this->status, ['pending', 'confirmed'], true) && (bool) $this->created_at?->isSameDay(now()),
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
