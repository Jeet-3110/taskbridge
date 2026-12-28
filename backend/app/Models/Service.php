<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    public const CATEGORIES = [
        'Electrician',
        'Plumber',
        'Carpenter',
        'Cleaner',
        'Tutor',
        'Mechanic',
        'Painter',
        'Gardener',
        'Cook',
        'Driver',
        'Pest Control',
        'AC Repair',
        'Appliance Repair',
        'Beauty & Salon',
        'Fitness Trainer',
        'Other',
    ];

    public const PRICE_UNITS = [
        'per_hour',
        'per_visit',
        'per_job',
    ];

    protected $fillable = [
        'provider_id',
        'title',
        'description',
        'category',
        'price',
        'price_unit',
        'city',
        'state',
        'pincode',
        'lat',
        'lng',
        'image',
        'avg_rating',
        'total_reviews',
        'is_active',
        'tags',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'float',
            'lat' => 'float',
            'lng' => 'float',
            'avg_rating' => 'float',
            'total_reviews' => 'integer',
            'is_active' => 'boolean',
            'tags' => 'array',
        ];
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'service_id');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class, 'service_id');
    }

    public function getLocationAttribute(): array
    {
        return [
            'city' => $this->city ?? '',
            'state' => $this->state ?? '',
            'pincode' => $this->pincode ?? '',
            'lat' => $this->lat !== null ? (float) $this->lat : null,
            'lng' => $this->lng !== null ? (float) $this->lng : null,
        ];
    }

    public function toApiArray(array $providerFields = ['name', 'avatar', 'avgRating', 'totalReviews', 'location']): array
    {
        $provider = $this->relationLoaded('provider') && $this->provider
            ? $this->provider->toSummaryArray($providerFields)
            : (string) $this->provider_id;

        return [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'provider' => $provider,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category,
            'price' => (float) $this->price,
            'priceUnit' => $this->price_unit,
            'location' => $this->location,
            'image' => $this->image ?? '',
            'avgRating' => round((float) ($this->avg_rating ?? 0), 1),
            'totalReviews' => (int) ($this->total_reviews ?? 0),
            'isActive' => (bool) $this->is_active,
            'tags' => $this->tags ?? [],
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }

    public function toSummaryArray(array $fields = ['title', 'category', 'price', 'image']): array
    {
        $map = [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category,
            'price' => (float) $this->price,
            'priceUnit' => $this->price_unit,
            'image' => $this->image ?? '',
            'description' => $this->description,
        ];

        $result = ['_id' => $map['_id'], 'id' => $map['id']];
        foreach ($fields as $field) {
            if (array_key_exists($field, $map)) {
                $result[$field] = $map[$field];
            }
        }

        return $result;
    }
}
