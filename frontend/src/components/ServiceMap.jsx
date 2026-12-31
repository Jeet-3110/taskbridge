import { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getCoordinates, getDirectionsUrl } from '../utils/mapLinks';

const serviceIcon = (count) => L.divIcon({
  className: 'service-map-pin',
  html: `<span>${count}</span>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const userIcon = L.divIcon({
  className: 'service-map-user-pin',
  html: '<span></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

const createPopup = (services, userLocation, navigate) => {
  const content = document.createElement('div');
  content.className = 'service-map-popup';

  const heading = document.createElement('strong');
  heading.textContent = services.length === 1 ? 'Service details' : `${services.length} services in this area`;
  content.append(heading);

  services.forEach((service) => {
    const item = document.createElement('div');
    item.className = 'service-map-popup-item';

    const title = document.createElement('strong');
    title.textContent = service.title || 'Local service';
    item.append(title);

    const provider = document.createElement('span');
    provider.textContent = service.provider?.name || 'Local service provider';
    item.append(provider);

    if (service.location?.city) {
      const location = document.createElement('span');
      location.textContent = `${service.location.city}${service.location.state ? `, ${service.location.state}` : ''}`;
      item.append(location);
    }

    if (service.price != null) {
      const price = document.createElement('span');
      price.textContent = `₹${service.price}`;
      item.append(price);
    }

    const actions = document.createElement('div');
    actions.className = 'service-map-popup-actions';

    const viewLink = document.createElement('a');
    viewLink.href = `/services/${encodeURIComponent(service._id)}`;
    viewLink.textContent = 'View service';
    viewLink.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(viewLink.pathname);
    });
    actions.append(viewLink);

    const directionsUrl = getDirectionsUrl(service.location, userLocation);
    if (directionsUrl) {
      const directionsLink = document.createElement('a');
      directionsLink.href = directionsUrl;
      directionsLink.target = '_blank';
      directionsLink.rel = 'noopener noreferrer';
      directionsLink.textContent = 'Directions';
      actions.append(directionsLink);
    }

    item.append(actions);
    content.append(item);
  });

  return content;
};

const ServiceMap = ({ services, userLocation }) => {
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(null);
  const navigate = useNavigate();

  const mappedServices = useMemo(
    () => services
      .map((service) => ({ service, coordinates: getCoordinates(service.location) }))
      .filter((entry) => entry.coordinates),
    [services]
  );
  const serviceGroups = useMemo(() => {
    const groups = new Map();
    mappedServices.forEach((entry) => {
      const key = entry.coordinates.map((value) => value.toFixed(5)).join(',');
      const group = groups.get(key) || { coordinates: entry.coordinates, services: [] };
      group.services.push(entry.service);
      groups.set(key, group);
    });
    return [...groups.values()];
  }, [mappedServices]);
  const userCoordinates = useMemo(() => getCoordinates(userLocation), [userLocation]);
  const positions = useMemo(() => [
    ...serviceGroups.map(({ coordinates }) => coordinates),
    ...(userCoordinates ? [userCoordinates] : [])
  ], [serviceGroups, userCoordinates]);

  useEffect(() => {
    if (!mapElementRef.current) return undefined;

    const map = L.map(mapElementRef.current, { scrollWheelZoom: true })
      .setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);
    const resizeFrame = requestAnimationFrame(() => map.invalidateSize());

    return () => {
      cancelAnimationFrame(resizeFrame);
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markers = markersRef.current;
    if (!map || !markers) return undefined;

    markers.clearLayers();
    serviceGroups.forEach((group) => {
      L.marker(group.coordinates, { icon: serviceIcon(group.services.length) })
        .bindPopup(createPopup(group.services, userLocation, navigate))
        .addTo(markers);
    });

    if (userCoordinates) {
      L.marker(userCoordinates, { icon: userIcon })
        .bindPopup('Your location')
        .addTo(markers);
    }

    if (positions.length === 1) {
      map.setView(positions[0], 13);
    } else if (positions.length > 1) {
      map.fitBounds(L.latLngBounds(positions), { padding: [36, 36], maxZoom: 12 });
    } else {
      map.setView([20.5937, 78.9629], 5);
    }
    const resizeFrame = requestAnimationFrame(() => map.invalidateSize());

    return () => cancelAnimationFrame(resizeFrame);
  }, [navigate, positions, serviceGroups, userCoordinates, userLocation]);

  return (
    <section className="service-map-card" aria-label="Service provider map">
      <div className="service-map-heading">
        <div>
          <h2>Service locations</h2>
          <p>
            {mappedServices.length
              ? `${mappedServices.length} listed service${mappedServices.length === 1 ? '' : 's'} with map locations`
              : 'No providers in these results have map coordinates yet.'}
          </p>
        </div>
        <span className="service-map-attribution-note">Map data © OpenStreetMap contributors</span>
      </div>
      <div className="service-map-frame">
        <div ref={mapElementRef} className="service-map" />
      </div>
    </section>
  );
};

export default ServiceMap;
