export const getCoordinates = (location) => {
  if (!location || location.lat == null || location.lng == null || location.lat === '' || location.lng === '') {
    return null;
  }

  const lat = Number(location.lat);
  const lng = Number(location.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }

  return [lat, lng];
};

export const getDirectionsUrl = (destination, origin) => {
  const destinationCoordinates = getCoordinates(destination);
  const destinationText = [destination?.city, destination?.state, destination?.pincode]
    .filter(Boolean)
    .join(', ');
  const destinationValue = destinationCoordinates
    ? destinationCoordinates.join(',')
    : destinationText;

  if (!destinationValue) return null;

  const directionsUrl = new URL('https://www.google.com/maps/dir/');
  directionsUrl.searchParams.set('api', '1');
  directionsUrl.searchParams.set('destination', destinationValue);
  directionsUrl.searchParams.set('travelmode', 'driving');

  const originCoordinates = getCoordinates(origin);
  if (originCoordinates) {
    directionsUrl.searchParams.set('origin', originCoordinates.join(','));
  }

  return directionsUrl.toString();
};
