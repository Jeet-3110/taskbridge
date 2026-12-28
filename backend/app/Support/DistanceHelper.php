<?php

namespace App\Support;

class DistanceHelper
{
    public const LOCAL_RADIUS_KM = 15;

    /**
     * Haversine formula — calculates distance between two lat/lng points in km.
     */
    public static function calcDistance(?float $lat1, ?float $lng1, ?float $lat2, ?float $lng2): ?float
    {
        if (! $lat1 || ! $lng1 || ! $lat2 || ! $lng2) {
            return null;
        }

        $earthRadiusKm = 6371;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2))
            * sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return round($earthRadiusKm * $c, 1);
    }

    /**
     * Distance-based surcharge tiers (₹).
     */
    public static function getDistanceSurcharge(?float $distanceKm): int
    {
        if ($distanceKm === null) {
            return 0;
        }
        if ($distanceKm <= 5) {
            return 0;
        }
        if ($distanceKm <= 10) {
            return 30;
        }
        if ($distanceKm <= 20) {
            return 80;
        }
        if ($distanceKm <= 35) {
            return 150;
        }
        if ($distanceKm <= 50) {
            return 250;
        }

        return 400;
    }
}
