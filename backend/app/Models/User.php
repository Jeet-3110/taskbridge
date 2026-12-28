<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'city',
        'state',
        'pincode',
        'lat',
        'lng',
        'avatar',
        'skills',
        'bio',
        'avg_rating',
        'total_reviews',
        'is_verified',
        'is_active',
    ];

    protected $hidden = [
        'password',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'skills' => 'array',
            'lat' => 'float',
            'lng' => 'float',
            'avg_rating' => 'float',
            'total_reviews' => 'integer',
            'is_verified' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class, 'provider_id');
    }

    public function customerBookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'customer_id');
    }

    public function providerBookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'provider_id');
    }

    public function reviewsWritten(): HasMany
    {
        return $this->hasMany(Review::class, 'customer_id');
    }

    public function reviewsReceived(): HasMany
    {
        return $this->hasMany(Review::class, 'provider_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'customer_id');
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

    public function toApiArray(bool $includeExtended = true): array
    {
        $data = [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'phone' => $this->phone ?? '',
            'location' => $this->location,
            'avatar' => $this->avatar ?? '',
            'skills' => $this->skills ?? [],
            'bio' => $this->bio ?? '',
            'avgRating' => round((float) ($this->avg_rating ?? 0), 1),
            'totalReviews' => (int) ($this->total_reviews ?? 0),
        ];

        if ($includeExtended) {
            $data['isVerified'] = (bool) $this->is_verified;
            $data['isActive'] = (bool) $this->is_active;
            $data['createdAt'] = $this->created_at?->toISOString();
            $data['updatedAt'] = $this->updated_at?->toISOString();
        }

        return $data;
    }

    public function toSummaryArray(array $fields = []): array
    {
        if (empty($fields)) {
            $fields = ['name', 'avatar', 'avgRating', 'totalReviews', 'location'];
        }

        $map = [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone ?? '',
            'avatar' => $this->avatar ?? '',
            'bio' => $this->bio ?? '',
            'skills' => $this->skills ?? [],
            'avgRating' => round((float) ($this->avg_rating ?? 0), 1),
            'totalReviews' => (int) ($this->total_reviews ?? 0),
            'location' => $this->location,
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
