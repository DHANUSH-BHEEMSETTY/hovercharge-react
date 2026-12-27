// Simulation data, geocoding helpers & deterministic routing/dispatch logic for HoverCharge Working App Prototype

export const EV_MODELS = [
  { id: 'nexon', name: 'Tata Nexon EV (LR)', batteryKwh: 40.5, rangeKm: 325, maxDcKw: 50, connector: 'CCS2' },
  { id: 'zs', name: 'MG ZS EV', batteryKwh: 50.3, rangeKm: 380, maxDcKw: 50, connector: 'CCS2' },
  { id: 'xuv400', name: 'Mahindra XUV400', batteryKwh: 39.4, rangeKm: 310, maxDcKw: 50, connector: 'CCS2' },
  { id: 'atto3', name: 'BYD Atto 3', batteryKwh: 60.5, rangeKm: 440, maxDcKw: 80, connector: 'CCS2' },
  { id: 'tiago', name: 'Tata Tiago EV', batteryKwh: 24.0, rangeKm: 210, maxDcKw: 25, connector: 'CCS2' },
  { id: 'ather', name: 'Ather 450X (2W)', batteryKwh: 3.7, rangeKm: 110, maxDcKw: 3.3, connector: 'Ather Grid' },
];

export const DEFAULT_FALLBACK_LOCATION = {
  lat: 16.5062,
  lng: 80.648,
  label: 'Vijayawada, Andhra Pradesh, India',
  source: 'default',
};

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Generates simulated nearby HoverCharge Mobile Charging Vans around ANY real user coordinate.
 */
export function generateNearbyVans(lat, lng) {
  const offsets = [
    { id: 'HC-VAN-01', dLat: 0.011, dLng: 0.014, powerKw: 50, reservePct: 92 },
    { id: 'HC-VAN-04', dLat: -0.016, dLng: 0.019, powerKw: 60, reservePct: 88 },
    { id: 'HC-VAN-07', dLat: 0.022, dLng: -0.018, powerKw: 50, reservePct: 79 },
    { id: 'HC-VAN-09', dLat: -0.027, dLng: -0.021, powerKw: 60, reservePct: 95 },
  ];

  return offsets
    .map((o) => {
      const vLat = Number((lat + o.dLat).toFixed(5));
      const vLng = Number((lng + o.dLng).toFixed(5));
      const distanceKm = Number(haversineKm(lat, lng, vLat, vLng).toFixed(1));
      const etaMin = Math.max(4, Math.round(distanceKm * 2.8 + 2));
      return {
        id: o.id,
        lat: vLat,
        lng: vLng,
        powerKw: o.powerKw,
        reservePct: o.reservePct,
        distanceKm,
        etaMin,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Search any city/address worldwide using Google Maps Geocoding (if key present) or OpenStreetMap Nominatim.
 */
export async function searchLocations(query, googleApiKey) {
  const q = query.trim();
  if (!q) return [];

  if (googleApiKey) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(q)}&key=${encodeURIComponent(googleApiKey)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'OK' && Array.isArray(data.results)) {
          return data.results.slice(0, 5).map((r) => ({
            lat: r.geometry.location.lat,
            lng: r.geometry.location.lng,
            label: r.formatted_address,
          }));
        }
      }
    } catch {
      // fall through to Nominatim
    }
  }

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!res.ok) throw new Error('Location search failed');
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map((item) => ({
    lat: Number(item.lat),
    lng: Number(item.lon),
    label: item.display_name,
  }));
}

/**
 * Reverse geocode coordinates to a readable city/area label.
 */
export async function reverseGeocode(lat, lng, googleApiKey) {
  if (googleApiKey) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${encodeURIComponent(googleApiKey)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'OK' && data.results?.[0]?.formatted_address) {
          return data.results[0].formatted_address;
        }
      }
    } catch {
      // fall through to Nominatim
    }
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      { headers: { Accept: 'application/json' } }
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const parts = [
        addr.suburb || addr.neighbourhood || addr.road,
        addr.city || addr.town || addr.village || addr.county,
        addr.state,
        addr.country,
      ].filter(Boolean);
      if (parts.length > 0) return parts.slice(0, 3).join(', ');
      if (data?.display_name) return data.display_name;
    }
  } catch {
    // ignore network failure
  }

  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

export const ROUTE_CORRIDORS = [
  {
    id: 'blr-mys',
    name: 'Bengaluru → Mysuru Expressway',
    from: 'Bengaluru',
    to: 'Mysuru',
    fromCoords: [12.9716, 77.5946],
    toCoords: [12.2958, 76.6394],
    distanceKm: 148,
    baseDurationMin: 145,
    stations: [
      { id: 's1', name: 'Bidadi Zeon 60kW Hub', km: 34, powerKw: 60, lat: 12.7972, lng: 77.3826, defaultStatus: 'available', waitMin: 0 },
      { id: 's2', name: 'Ramanagara Tata Power EZ', km: 52, powerKw: 30, lat: 12.7209, lng: 77.2812, defaultStatus: 'busy', waitMin: 28 },
      { id: 's3', name: 'Channapatna Highway Plaza', km: 66, powerKw: 50, lat: 12.6518, lng: 77.2067, defaultStatus: 'available', waitMin: 0 },
      { id: 's4', name: 'Mandya Statiq Fast Charge', km: 102, powerKw: 60, lat: 12.5218, lng: 76.8951, defaultStatus: 'available', waitMin: 5 },
    ],
  },
  {
    id: 'hyd-vja',
    name: 'Hyderabad → Vijayawada (NH-65)',
    from: 'Hyderabad',
    to: 'Vijayawada',
    fromCoords: [17.385, 78.4867],
    toCoords: [16.5062, 80.648],
    distanceKm: 274,
    baseDurationMin: 270,
    stations: [
      { id: 'h1', name: 'Choutuppal ChargeZone 60kW', km: 58, powerKw: 60, lat: 17.252, lng: 78.898, defaultStatus: 'available', waitMin: 0 },
      { id: 'h2', name: 'Suryapet Food Court Fast Hub', km: 136, powerKw: 60, lat: 17.1415, lng: 79.6236, defaultStatus: 'available', waitMin: 0 },
      { id: 'h3', name: 'Kodad Highway Charger', km: 182, powerKw: 30, lat: 16.9967, lng: 79.9693, defaultStatus: 'busy', waitMin: 35 },
      { id: 'h4', name: 'Nandigama Express DC', km: 228, powerKw: 50, lat: 16.7717, lng: 80.2856, defaultStatus: 'available', waitMin: 0 },
    ],
  },
  {
    id: 'bom-pun',
    name: 'Mumbai → Pune Expressway',
    from: 'Mumbai',
    to: 'Pune',
    fromCoords: [19.076, 72.8777],
    toCoords: [18.5204, 73.8567],
    distanceKm: 152,
    baseDurationMin: 165,
    stations: [
      { id: 'm1', name: 'Khalapur Food Mall 60kW', km: 68, powerKw: 60, lat: 18.8295, lng: 73.284, defaultStatus: 'available', waitMin: 0 },
      { id: 'm2', name: 'Lonavala Jio-bp Pulse', km: 86, powerKw: 50, lat: 18.7557, lng: 73.4091, defaultStatus: 'busy', waitMin: 22 },
      { id: 'm3', name: 'Talegaon Fast Charge', km: 118, powerKw: 60, lat: 18.7351, lng: 73.6756, defaultStatus: 'available', waitMin: 0 },
    ],
  },
];

/**
 * Builds a dynamic 150 km highway corridor starting from the user's real GPS / searched location
 * so any evaluator anywhere in the world can test dynamic station rerouting near them.
 */
export function buildLocalCorridor(lat, lng, label) {
  const shortCity = (label || 'Your Location').split(',')[0].trim();
  const destLat = Number((lat + 0.95).toFixed(4));
  const destLng = Number((lng + 0.85).toFixed(4));

  const lerp = (f, dLat = 0, dLng = 0) => [
    Number((lat + (destLat - lat) * f + dLat).toFixed(4)),
    Number((lng + (destLng - lng) * f + dLng).toFixed(4)),
  ];

  const s1 = lerp(0.24, 0.04, -0.03);
  const s2 = lerp(0.4, -0.05, 0.04);
  const s3 = lerp(0.58, 0.03, 0.02);
  const s4 = lerp(0.76, -0.02, -0.03);

  return {
    id: 'local-gps',
    name: `${shortCity} → Regional Highway (150 km)`,
    from: shortCity,
    to: `${shortCity} North Hub`,
    fromCoords: [lat, lng],
    toCoords: [destLat, destLng],
    distanceKm: 150,
    baseDurationMin: 150,
    stations: [
      { id: 'l1', name: `${shortCity} Corridor Hub A`, km: 36, powerKw: 60, lat: s1[0], lng: s1[1], defaultStatus: 'available', waitMin: 0 },
      { id: 'l2', name: 'Midway Express DC 30kW', km: 60, powerKw: 30, lat: s2[0], lng: s2[1], defaultStatus: 'busy', waitMin: 26 },
      { id: 'l3', name: 'Highway Plaza Fast 50kW', km: 87, powerKw: 50, lat: s3[0], lng: s3[1], defaultStatus: 'available', waitMin: 0 },
      { id: 'l4', name: 'North Junction Statiq 60kW', km: 114, powerKw: 60, lat: s4[0], lng: s4[1], defaultStatus: 'available', waitMin: 4 },
    ],
  };
}

/**
 * Station-aware EV route planner:
 * Calculates whether the EV can complete the trip on current battery,
 * picks the best AVAILABLE station(s), or dynamically reroutes / dispatches
 * a HoverCharge Mobile Van if all reachable stations are offline or out of range.
 */
export function computeSmartRoute({ corridor, ev, startBatteryPct, stationStatuses }) {
  const usableRangeKm = (ev.rangeKm * startBatteryPct) / 100;
  const safetyBufferKm = 25;
  const effectiveRangeKm = Math.max(0, usableRangeKm - safetyBufferKm);

  const stops = [];
  let currentKm = 0;
  let currentPct = startBatteryPct;
  let vanRendezvous = null;
  let reroutedReason = null;

  if (effectiveRangeKm < corridor.distanceKm) {
    const reachableStations = corridor.stations.filter((s) => s.km <= effectiveRangeKm + 10);
    const availableReachable = reachableStations.filter((s) => stationStatuses[s.id] === 'available');
    const busyReachable = reachableStations.filter((s) => stationStatuses[s.id] === 'busy');

    if (availableReachable.length > 0) {
      const chosen = availableReachable[availableReachable.length - 1];
      const arrivalPct = Math.max(8, Math.round(currentPct - (chosen.km / ev.rangeKm) * 100));
      const chargeToPct = 85;
      const kwhAdded = ((chargeToPct - arrivalPct) / 100) * ev.batteryKwh;
      const chargeMin = Math.max(12, Math.round((kwhAdded / Math.min(ev.maxDcKw, chosen.powerKw)) * 60));

      const skipped = reachableStations.filter(
        (s) => s.id !== chosen.id && stationStatuses[s.id] !== 'available'
      );
      if (skipped.length > 0) {
        reroutedReason = `Bypassed ${skipped.map((s) => s.name).join(', ')} (${stationStatuses[skipped[0].id]}) → dynamically routed to ${chosen.name}.`;
      }

      stops.push({
        type: 'station',
        station: chosen,
        lat: chosen.lat,
        lng: chosen.lng,
        arrivalPct,
        departPct: chargeToPct,
        chargeMin,
        waitMin: 0,
        costInr: Math.round(kwhAdded * 18),
      });
      currentKm = chosen.km;
      currentPct = chargeToPct;
    } else if (busyReachable.length > 0) {
      const chosen = busyReachable[busyReachable.length - 1];
      const arrivalPct = Math.max(8, Math.round(currentPct - (chosen.km / ev.rangeKm) * 100));
      const chargeToPct = 85;
      const kwhAdded = ((chargeToPct - arrivalPct) / 100) * ev.batteryKwh;
      const chargeMin = Math.max(12, Math.round((kwhAdded / Math.min(ev.maxDcKw, chosen.powerKw)) * 60));

      reroutedReason = `All reachable stations have queues or are offline. Selected ${chosen.name} (${chosen.waitMin}m queue) — or switch to HoverCharge Van Rendezvous.`;
      stops.push({
        type: 'station',
        station: chosen,
        lat: chosen.lat,
        lng: chosen.lng,
        arrivalPct,
        departPct: chargeToPct,
        chargeMin,
        waitMin: chosen.waitMin,
        costInr: Math.round(kwhAdded * 18),
      });
      currentKm = chosen.km;
      currentPct = chargeToPct;
    } else {
      const rendezvousKm = Math.max(15, Math.min(corridor.distanceKm - 20, Math.round(effectiveRangeKm)));
      const arrivalPct = Math.max(6, Math.round(currentPct - (rendezvousKm / ev.rangeKm) * 100));
      const kwhAdded = ((80 - arrivalPct) / 100) * ev.batteryKwh;
      const chargeMin = Math.max(15, Math.round((kwhAdded / Math.min(ev.maxDcKw, 50)) * 60));

      const frac = Math.min(0.88, Math.max(0.12, rendezvousKm / corridor.distanceKm));
      const rLat = corridor.fromCoords[0] + (corridor.toCoords[0] - corridor.fromCoords[0]) * frac;
      const rLng = corridor.fromCoords[1] + (corridor.toCoords[1] - corridor.fromCoords[1]) * frac;

      vanRendezvous = {
        km: rendezvousKm,
        vanId: 'HC-VAN-HWY-02',
        lat: Number(rLat.toFixed(4)),
        lng: Number(rLng.toFixed(4)),
        arrivalPct,
        departPct: 80,
        chargeMin,
        costInr: Math.round(kwhAdded * 22 + 149),
      };
      reroutedReason = `No available fixed chargers within ${Math.round(effectiveRangeKm)} km range. HoverCharge AI scheduled a Mobile Van Rendezvous at KM ${rendezvousKm}!`;
      stops.push({
        type: 'van',
        ...vanRendezvous,
      });
      currentKm = rendezvousKm;
      currentPct = 80;
    }
  }

  const remainingKm = corridor.distanceKm - currentKm;
  const arrivalDestPct = Math.max(5, Math.round(currentPct - (remainingKm / ev.rangeKm) * 100));
  const extraMin = stops.reduce((acc, s) => acc + s.chargeMin + (s.waitMin || 0), 0);

  const waypoints = [
    corridor.fromCoords,
    ...stops.map((s) => [s.lat, s.lng]),
    corridor.toCoords,
  ];

  return {
    canFinishDirect: stops.length === 0,
    stops,
    vanRendezvous,
    reroutedReason,
    arrivalDestPct,
    totalDurationMin: corridor.baseDurationMin + extraMin,
    totalCostInr: stops.reduce((acc, s) => acc + s.costInr, 0),
    waypoints,
  };
}
