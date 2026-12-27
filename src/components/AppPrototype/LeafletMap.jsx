import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function makePinIcon({ bg, border, label, pulse = false }) {
  return L.divIcon({
    className: 'hc-leaflet-div-icon',
    html: `<div class="hc-pin-wrap${pulse ? ' is-pulsing' : ''}">
      <span class="hc-pin-dot" style="background:${bg};border-color:${border};"></span>
      ${label ? `<span class="hc-pin-tag">${label}</span>` : ''}
    </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export default function LeafletMap({
  mode = 'dispatch',
  userLocation,
  vans = [],
  selectedVan,
  bookingStage = 'idle',
  onSelectVan,
  corridor,
  stationStatuses = {},
  routeResult,
  onToggleStation,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [16.5062, 80.648],
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Sync markers & polylines whenever props change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mode === 'dispatch' && userLocation) {
      const bounds = L.latLngBounds([[userLocation.lat, userLocation.lng]]);

      // User's real location pin
      const userMarker = L.marker([userLocation.lat, userLocation.lng], {
        icon: makePinIcon({
          bg: '#C8F34B',
          border: '#141619',
          label: 'Your EV',
          pulse: true,
        }),
        zIndexOffset: 500,
      }).bindPopup(
        `<strong>Your EV Location</strong><br/>${userLocation.label}<br/><small>${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}</small>`
      );
      userMarker.addTo(group);

      // Nearby simulated vans
      vans.forEach((van) => {
        const isAssigned = selectedVan?.id === van.id;
        let vLat = van.lat;
        let vLng = van.lng;

        if (isAssigned && bookingStage === 'enroute') {
          vLat = (van.lat + userLocation.lat) / 2;
          vLng = (van.lng + userLocation.lng) / 2;
        } else if (isAssigned && (bookingStage === 'charging' || bookingStage === 'done')) {
          vLat = userLocation.lat + 0.0008;
          vLng = userLocation.lng + 0.0008;
        }

        bounds.extend([vLat, vLng]);

        const vanMarker = L.marker([vLat, vLng], {
          icon: makePinIcon({
            bg: isAssigned ? '#06b6d4' : '#334155',
            border: isAssigned ? '#ffffff' : '#94a3b8',
            label: `${van.id} (${van.etaMin}m)`,
          }),
          zIndexOffset: isAssigned ? 400 : 200,
        }).bindPopup(
          `<strong>${van.id}</strong> · ${van.powerKw} kW DC<br/>${van.distanceKm} km away · ${van.etaMin} min ETA<br/>Reserve: ${van.reservePct}%`
        );

        vanMarker.on('click', () => {
          if (bookingStage === 'idle' && onSelectVan) {
            onSelectVan(van.id);
          }
        });
        vanMarker.addTo(group);

        if (isAssigned) {
          L.polyline(
            [
              [vLat, vLng],
              [userLocation.lat, userLocation.lng],
            ],
            {
              color: '#06b6d4',
              weight: 3.5,
              dashArray: bookingStage === 'charging' || bookingStage === 'done' ? undefined : '7 6',
              opacity: 0.9,
            }
          ).addTo(group);
        }
      });

      map.fitBounds(bounds, { padding: [42, 42], maxZoom: 14 });
    }

    if (mode === 'route' && corridor && routeResult) {
      const bounds = L.latLngBounds([corridor.fromCoords, corridor.toCoords]);

      // Origin & Destination
      L.marker(corridor.fromCoords, {
        icon: makePinIcon({ bg: '#C8F34B', border: '#141619', label: `Start: ${corridor.from}` }),
        zIndexOffset: 400,
      })
        .bindPopup(`<strong>Origin:</strong> ${corridor.from}`)
        .addTo(group);

      L.marker(corridor.toCoords, {
        icon: makePinIcon({ bg: '#10b981', border: '#ffffff', label: `End: ${corridor.to}` }),
        zIndexOffset: 400,
      })
        .bindPopup(`<strong>Destination:</strong> ${corridor.to}`)
        .addTo(group);

      // Stations along corridor
      corridor.stations.forEach((s) => {
        const status = stationStatuses[s.id] || s.defaultStatus;
        const isChosen = routeResult.stops.some((stop) => stop.station?.id === s.id);
        bounds.extend([s.lat, s.lng]);

        const bg =
          status === 'available' ? '#10b981' : status === 'busy' ? '#f59e0b' : '#f43f5e';
        const marker = L.marker([s.lat, s.lng], {
          icon: makePinIcon({
            bg,
            border: isChosen ? '#C8F34B' : '#141619',
            label: `${s.name.split(' ')[0]} (${status.toUpperCase()})`,
            pulse: isChosen,
          }),
          zIndexOffset: isChosen ? 450 : 250,
        }).bindPopup(
          `<strong>${s.name}</strong><br/>KM ${s.km} · ${s.powerKw} kW DC<br/>Status: <b>${status.toUpperCase()}</b> (click station card to toggle)`
        );

        marker.on('click', () => {
          if (onToggleStation) onToggleStation(s.id);
        });
        marker.addTo(group);
      });

      // Mobile Van Rendezvous marker if triggered
      if (routeResult.vanRendezvous) {
        const vr = routeResult.vanRendezvous;
        bounds.extend([vr.lat, vr.lng]);
        L.marker([vr.lat, vr.lng], {
          icon: makePinIcon({
            bg: '#06b6d4',
            border: '#ffffff',
            label: `⚡ ${vr.vanId} (KM ${vr.km})`,
            pulse: true,
          }),
          zIndexOffset: 500,
        })
          .bindPopup(
            `<strong>HoverCharge Mobile Van Rendezvous</strong><br/>${vr.vanId} at KM ${vr.km}`
          )
          .addTo(group);
      }

      // Dynamic route polyline
      if (routeResult.waypoints?.length >= 2) {
        L.polyline(routeResult.waypoints, {
          color: routeResult.vanRendezvous ? '#06b6d4' : '#C8F34B',
          weight: 4,
          dashArray: routeResult.vanRendezvous ? '8 6' : undefined,
          opacity: 0.92,
        }).addTo(group);
      }

      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [mode, userLocation, vans, selectedVan, bookingStage, onSelectVan, corridor, stationStatuses, routeResult, onToggleStation]);

  return (
    <div
      ref={containerRef}
      className="hc-leaflet-container"
      aria-label={mode === 'dispatch' ? 'Interactive Live Location & Van Dispatch Map' : 'Interactive Station-Aware Route Map'}
    />
  );
}
