<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    public const METHODS = ['card', 'upi', 'net_banking', 'wallet', 'cash'];

    public const STATUSES = ['pending', 'completed', 'failed', 'refunded'];

    protected $fillable = [
        'booking_id',
        'customer_id',
        'amount',
        'method',
        'status',
        'transaction_id',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Payment $payment) {
            if (empty($payment->transaction_id)) {
                $payment->transaction_id = 'TXN_'.strtoupper(bin2hex(random_bytes(8)));
            }
        });
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class, 'booking_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function toApiArray(?string $partyRelation = null): array
    {
        $bookingData = (string) $this->booking_id;

        if ($this->relationLoaded('booking') && $this->booking) {
            $bookingData = [
                '_id' => (string) $this->booking->id,
                'id' => $this->booking->id,
                'service' => $this->booking->relationLoaded('service') && $this->booking->service
                    ? $this->booking->service->toSummaryArray(['title', 'category'])
                    : (string) $this->booking->service_id,
            ];

            if ($partyRelation === 'provider' && $this->booking->relationLoaded('provider') && $this->booking->provider) {
                $bookingData['provider'] = $this->booking->provider->toSummaryArray(['name']);
            }

            if ($partyRelation === 'customer' && $this->booking->relationLoaded('customer') && $this->booking->customer) {
                $bookingData['customer'] = $this->booking->customer->toSummaryArray(['name']);
            }
        }

        return [
            '_id' => (string) $this->id,
            'id' => $this->id,
            'booking' => $bookingData,
            'customer' => (string) $this->customer_id,
            'amount' => (float) $this->amount,
            'method' => $this->method,
            'status' => $this->status,
            'transactionId' => $this->transaction_id,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
