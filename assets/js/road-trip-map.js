// Road trip maps: shades states by visit badges and draws trip routes.
// Data comes from _data/maps/*.yml, printed into the page by _layouts/map.html.
import * as maplibregl from 'https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.mjs';

const config = window.ROAD_TRIP_MAP;
const { travelers, states, trips = [] } = config.data;
const nameOf = Object.fromEntries(travelers.map((t) => [t.id, t.name]));

const COLORS = { all: '#1a9641', some: '#66bd63', one: '#abdda4' };
const LOWER_48 = [[-125, 24], [-66.5, 49.5]];

function tierFor(badges) {
  if (badges.length === travelers.length) return 'all';
  if (badges.length > 1) return 'some';
  return 'one';
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// States are counted on their own; Washington, DC shows as "+ DC".
function badgeCounts() {
  const counts = Object.fromEntries(travelers.map((t) => [t.id, { states: 0, dc: false }]));
  Object.entries(states).forEach(([code, badges]) => badges.forEach((id) => {
    if (code === 'DC') counts[id].dc = true;
    else counts[id].states += 1;
  }));
  return travelers.map((t) => {
    const { states: n, dc } = counts[t.id];
    return `${t.name}: ${n} ${n === 1 ? 'state' : 'states'}${dc ? ' + DC' : ''}`;
  }).join(' · ');
}

// Uses the road-following line from scripts/build_routes.rb when there is one,
// and otherwise connects the trip's points with straight lines.
async function tripsToGeoJSON() {
  const routeFiles = config.routeFiles || {};
  const lines = await Promise.all(trips.map(async (trip, index) => {
    let coordinates = trip.route.map((p) => [p.lng, p.lat]);
    if (routeFiles[trip.id]) {
      try {
        const road = await fetch(routeFiles[trip.id]).then((r) => r.json());
        coordinates = road.geometry.coordinates;
      } catch (err) {
        console.warn(`Couldn't load the road line for ${trip.id}, using straight lines`, err);
      }
    }
    return {
      type: 'Feature',
      properties: { name: trip.name, color: trip.color || '#1f78b4', order: index + 1 },
      geometry: { type: 'LineString', coordinates },
    };
  }));
  const stops = [];
  trips.forEach((trip) => {
    trip.route.filter((p) => p.overnight).forEach((p) => {
      stops.push({
        type: 'Feature',
        properties: { name: p.name || 'Overnight stop', color: trip.color || '#1f78b4' },
        geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
      });
    });
  });
  return {
    lines: { type: 'FeatureCollection', features: lines },
    stops: { type: 'FeatureCollection', features: stops },
  };
}

async function init() {
  const container = document.getElementById('map');
  if (!container || !config) return;

  const countsEl = document.getElementById('map-counts');
  if (countsEl) countsEl.textContent = `Badges earned: ${badgeCounts()}`;

  const map = new maplibregl.Map({
    container,
    style: config.style,
    bounds: LOWER_48,
    fitBoundsOptions: { padding: 20 },
    cooperativeGestures: true,
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

  const statesGeoJSON = await fetch(config.statesUrl).then((r) => r.json());
  statesGeoJSON.features.forEach((f) => {
    const badges = states[f.properties.code] || [];
    f.properties.tier = badges.length ? tierFor(badges) : 'none';
    f.properties.badges = badges.map((id) => nameOf[id] || id).join(', ');
  });

  const tripData = trips.length ? await tripsToGeoJSON() : null;

  map.on('load', () => {
    // Put our layers under the base map's labels so city names stay readable.
    const firstLabel = map.getStyle().layers.find((l) => l.type === 'symbol');
    const before = firstLabel ? firstLabel.id : undefined;

    map.addSource('states', { type: 'geojson', data: statesGeoJSON });
    map.addLayer({
      id: 'state-badges',
      type: 'fill',
      source: 'states',
      paint: {
        // States with no badges stay clear but still answer clicks.
        'fill-color': ['match', ['get', 'tier'], 'all', COLORS.all, 'some', COLORS.some, 'one', COLORS.one, 'rgba(0, 0, 0, 0)'],
        'fill-opacity': 0.55,
      },
    }, before);
    map.addLayer({
      id: 'state-borders',
      type: 'line',
      source: 'states',
      paint: { 'line-color': '#ffffff', 'line-width': 1 },
    }, before);

    if (trips.length) {
      const { lines, stops } = tripData;
      map.addSource('trips', { type: 'geojson', data: lines });
      map.addSource('stops', { type: 'geojson', data: stops });
      map.addLayer({
        id: 'trip-casing',
        type: 'line',
        source: 'trips',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#ffffff', 'line-width': 6 },
      });
      map.addLayer({
        id: 'trip-lines',
        type: 'line',
        source: 'trips',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 3.5 },
      });
      map.addLayer({
        id: 'trip-stops',
        type: 'circle',
        source: 'stops',
        paint: {
          'circle-radius': 6,
          'circle-color': ['get', 'color'],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
        },
      });
    }

    const popup = (lngLat, html) => new maplibregl.Popup({ closeButton: false }).setLngLat(lngLat).setHTML(html).addTo(map);

    map.on('click', (e) => {
      const [stop] = map.queryRenderedFeatures(e.point, { layers: trips.length ? ['trip-stops'] : [] });
      if (stop) return popup(e.lngLat, `<strong>${escapeHtml(stop.properties.name)}</strong><br>Overnight stop`);
      const [trip] = map.queryRenderedFeatures(e.point, { layers: trips.length ? ['trip-lines'] : [] });
      if (trip) return popup(e.lngLat, `<strong>Trip ${trip.properties.order}</strong><br>${escapeHtml(trip.properties.name)}`);
      const [state] = map.queryRenderedFeatures(e.point, { layers: ['state-badges'] });
      if (state) {
        const badges = state.properties.badges || 'None yet';
        popup(e.lngLat, `<strong>${escapeHtml(state.properties.name)}</strong><br>Visit badges: ${escapeHtml(badges)}`);
      }
      return undefined;
    });

    ['state-badges', 'trip-lines', 'trip-stops'].forEach((layer) => {
      if (!map.getLayer(layer)) return;
      map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
    });
  });
}

init();
