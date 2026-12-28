<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Support\DistanceHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ServiceController extends Controller
{
    public function categoryCounts(): JsonResponse
    {
        $counts = Service::query()
            ->where('is_active', true)
            ->selectRaw('category, COUNT(*) as service_count')
            ->groupBy('category')
            ->pluck('service_count', 'category');

        $categoryCounts = collect(Service::CATEGORIES)->mapWithKeys(
            fn (string $category) => [$category => (int) ($counts[$category] ?? 0)]
        );

        return response()->json([
            'success' => true,
            'counts' => $categoryCounts,
        ], 200);
    }

    public function index(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $category = $request->query('category');
        $city = $request->query('city');
        $minPrice = $request->query('minPrice');
        $maxPrice = $request->query('maxPrice');
        $rating = $request->query('rating');
        $sort = $request->query('sort', 'newest');
        $page = max(1, (int) $request->query('page', 1));
        $limit = max(1, min(100, (int) $request->query('limit', 12)));

        $userLat = $request->query('lat') !== null && $request->query('lat') !== ''
            ? (float) $request->query('lat')
            : null;
        $userLng = $request->query('lng') !== null && $request->query('lng') !== ''
            ? (float) $request->query('lng')
            : null;

        $query = Service::query()
            ->where('is_active', true)
            ->with('provider');

        if ($search) {
            $term = '%'.strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(title) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(description) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(category) LIKE ?', [$term]);
            });
        }

        if ($category && $category !== 'All') {
            $query->where('category', $category);
        }

        if ($city) {
            $query->whereRaw('LOWER(city) LIKE ?', ['%'.strtolower($city).'%']);
        }

        if ($minPrice !== null && $minPrice !== '') {
            $query->where('price', '>=', (float) $minPrice);
        }

        if ($maxPrice !== null && $maxPrice !== '') {
            $query->where('price', '<=', (float) $maxPrice);
        }

        if ($rating !== null && $rating !== '') {
            $query->where('avg_rating', '>=', (float) $rating);
        }

        if ($userLat && $userLng) {
            $services = $query->get()->map(function (Service $service) use ($userLat, $userLng) {
                $data = $service->toApiArray(['name', 'avatar', 'avgRating', 'totalReviews', 'location']);
                $dist = DistanceHelper::calcDistance($userLat, $userLng, $service->lat, $service->lng);
                $data['distance'] = $dist;
                $data['distanceSurcharge'] = DistanceHelper::getDistanceSurcharge($dist);
                $data['_isLocal'] = $dist !== null && $dist <= DistanceHelper::LOCAL_RADIUS_KM;
                $data['_sortTimestamp'] = $service->created_at?->getTimestampMs() ?? 0;

                return $data;
            })->all();

            $totalAll = count($services);
            $localCount = count(array_filter($services, fn (array $s) => $s['_isLocal']));

            usort($services, function (array $a, array $b) use ($sort) {
                if ($a['_isLocal'] && ! $b['_isLocal']) {
                    return -1;
                }
                if (! $a['_isLocal'] && $b['_isLocal']) {
                    return 1;
                }
                if ($sort === 'nearby') {
                    if ($a['distance'] === null && $b['distance'] === null) {
                        return 0;
                    }
                    if ($a['distance'] === null) {
                        return 1;
                    }
                    if ($b['distance'] === null) {
                        return -1;
                    }

                    return $a['distance'] <=> $b['distance'];
                }

                return match ($sort) {
                    'price_low' => $a['price'] <=> $b['price'],
                    'price_high' => $b['price'] <=> $a['price'],
                    'rating' => $b['avgRating'] <=> $a['avgRating'],
                    default => $b['_sortTimestamp'] <=> $a['_sortTimestamp'],
                };
            });

            $services = array_map(function (array $s) {
                unset($s['_sortTimestamp']);

                return $s;
            }, $services);

            $total = count($services);
            $offset = ($page - 1) * $limit;
            $paged = array_slice($services, $offset, $limit);

            return response()->json([
                'success' => true,
                'count' => count($paged),
                'total' => $total,
                'totalAll' => $totalAll,
                'localCount' => $localCount,
                'totalPages' => (int) ceil($total / $limit),
                'currentPage' => $page,
                'services' => array_values($paged),
            ], 200);
        }

        match ($sort) {
            'price_low' => $query->orderBy('price', 'asc'),
            'price_high' => $query->orderBy('price', 'desc'),
            'rating' => $query->orderBy('avg_rating', 'desc'),
            default => $query->orderBy('created_at', 'desc'),
        };

        $total = $query->count();
        $services = $query->skip(($page - 1) * $limit)
            ->take($limit)
            ->get()
            ->map(fn (Service $service) => $service->toApiArray(['name', 'avatar', 'avgRating', 'totalReviews', 'location']))
            ->values();

        return response()->json([
            'success' => true,
            'count' => $services->count(),
            'total' => $total,
            'totalAll' => $total,
            'localCount' => 0,
            'totalPages' => (int) ceil($total / $limit),
            'currentPage' => $page,
            'services' => $services,
        ], 200);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $service = Service::with('provider')->find($id);

        if (! $service) {
            return response()->json([
                'success' => false,
                'message' => 'Service not found',
            ], 404);
        }

        $serviceData = $service->toApiArray([
            'name', 'email', 'avatar', 'phone', 'bio', 'avgRating', 'totalReviews', 'location', 'skills',
        ]);

        $lat = $request->query('lat');
        $lng = $request->query('lng');

        if ($lat !== null && $lng !== null && $lat !== '' && $lng !== '') {
            $dist = DistanceHelper::calcDistance((float) $lat, (float) $lng, $service->lat, $service->lng);
            $serviceData['distance'] = $dist;
            $serviceData['distanceSurcharge'] = DistanceHelper::getDistanceSurcharge($dist);
        }

        return response()->json([
            'success' => true,
            'service' => $serviceData,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:1000'],
            'category' => ['required', 'string', Rule::in(Service::CATEGORIES)],
            'price' => ['required', 'numeric', 'min:0'],
            'priceUnit' => ['sometimes', 'string', Rule::in(Service::PRICE_UNITS)],
            'location' => ['required', 'array'],
            'location.city' => ['required', 'string', 'max:100'],
            'location.state' => ['sometimes', 'nullable', 'string', 'max:100'],
            'location.pincode' => ['sometimes', 'nullable', 'string', 'max:20'],
            'location.lat' => ['sometimes', 'nullable', 'numeric'],
            'location.lng' => ['sometimes', 'nullable', 'numeric'],
            'image' => ['sometimes', 'nullable', 'string'],
            'tags' => ['sometimes', 'nullable', 'array'],
            'tags.*' => ['string'],
            'isActive' => ['sometimes', 'boolean'],
        ]);

        $loc = $validated['location'];

        $service = Service::create([
            'provider_id' => $request->user()->id,
            'title' => trim($validated['title']),
            'description' => $validated['description'],
            'category' => $validated['category'],
            'price' => $validated['price'],
            'price_unit' => $validated['priceUnit'] ?? 'per_visit',
            'city' => $loc['city'],
            'state' => $loc['state'] ?? '',
            'pincode' => $loc['pincode'] ?? '',
            'lat' => $loc['lat'] ?? null,
            'lng' => $loc['lng'] ?? null,
            'image' => $validated['image'] ?? '',
            'tags' => $validated['tags'] ?? [],
            'is_active' => $validated['isActive'] ?? true,
        ]);

        return response()->json([
            'success' => true,
            'service' => $service->toApiArray(),
        ], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $service = Service::find($id);

        if (! $service) {
            return response()->json([
                'success' => false,
                'message' => 'Service not found',
            ], 404);
        }

        if ((int) $service->provider_id !== (int) $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized to update this service',
            ], 403);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:100'],
            'description' => ['sometimes', 'string', 'max:1000'],
            'category' => ['sometimes', 'string', Rule::in(Service::CATEGORIES)],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'priceUnit' => ['sometimes', 'string', Rule::in(Service::PRICE_UNITS)],
            'location' => ['sometimes', 'array'],
            'location.city' => ['sometimes', 'string', 'max:100'],
            'location.state' => ['sometimes', 'nullable', 'string', 'max:100'],
            'location.pincode' => ['sometimes', 'nullable', 'string', 'max:20'],
            'location.lat' => ['sometimes', 'nullable', 'numeric'],
            'location.lng' => ['sometimes', 'nullable', 'numeric'],
            'image' => ['sometimes', 'nullable', 'string'],
            'tags' => ['sometimes', 'nullable', 'array'],
            'tags.*' => ['string'],
            'isActive' => ['sometimes', 'boolean'],
        ]);

        $updateData = [];
        foreach (['title', 'description', 'category', 'price', 'image', 'tags'] as $field) {
            if (array_key_exists($field, $validated)) {
                $updateData[$field] = $validated[$field];
            }
        }
        if (array_key_exists('priceUnit', $validated)) {
            $updateData['price_unit'] = $validated['priceUnit'];
        }
        if (array_key_exists('isActive', $validated)) {
            $updateData['is_active'] = $validated['isActive'];
        }
        if (array_key_exists('location', $validated)) {
            $loc = $validated['location'];
            foreach (['city', 'state', 'pincode', 'lat', 'lng'] as $locField) {
                if (array_key_exists($locField, $loc)) {
                    $updateData[$locField] = $loc[$locField];
                }
            }
        }

        $service->update($updateData);
        $service->refresh();

        return response()->json([
            'success' => true,
            'service' => $service->toApiArray(),
        ], 200);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $service = Service::find($id);

        if (! $service) {
            return response()->json([
                'success' => false,
                'message' => 'Service not found',
            ], 404);
        }

        if ((int) $service->provider_id !== (int) $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized to delete this service',
            ], 403);
        }

        $service->delete();

        return response()->json([
            'success' => true,
            'message' => 'Service deleted',
        ], 200);
    }

    public function providerServices(string $providerId): JsonResponse
    {
        $services = Service::with('provider')
            ->where('provider_id', $providerId)
            ->where('is_active', true)
            ->get()
            ->map(fn (Service $service) => $service->toApiArray(['name', 'avatar', 'avgRating']))
            ->values();

        return response()->json([
            'success' => true,
            'count' => $services->count(),
            'services' => $services,
        ], 200);
    }

    public function myServices(Request $request): JsonResponse
    {
        $services = Service::where('provider_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Service $service) => $service->toApiArray())
            ->values();

        return response()->json([
            'success' => true,
            'count' => $services->count(),
            'services' => $services,
        ], 200);
    }
}
