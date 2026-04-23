// Haversine formula — calculates distance between two lat/lng points in km
const calcDistance = (lat1, lng1, lat2, lng2) => {
  if (!lat1 || !lng1 || !lat2 || !lng2) return null;

  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal
};

const toRad = (deg) => deg * (Math.PI / 180);

// Distance-based surcharge tiers (₹)
const getDistanceSurcharge = (distanceKm) => {
  if (distanceKm === null || distanceKm === undefined) return 0;
  if (distanceKm <= 5)  return 0;
  if (distanceKm <= 10) return 30;
  if (distanceKm <= 20) return 80;
  if (distanceKm <= 35) return 150;
  if (distanceKm <= 50) return 250;
  return 400; // 50+ km
};

// Human-readable distance label
const getDistanceLabel = (distanceKm) => {
  if (distanceKm === null || distanceKm === undefined) return null;
  if (distanceKm < 1) return 'Less than 1 km';
  if (distanceKm <= 5) return `${distanceKm} km — Nearby`;
  if (distanceKm <= 15) return `${distanceKm} km`;
  if (distanceKm <= 50) return `${distanceKm} km — Far`;
  return `${distanceKm} km — Very Far`;
};

module.exports = { calcDistance, getDistanceSurcharge, getDistanceLabel };
