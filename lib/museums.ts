// A starter list of museums for "I'm at a museum". Coordinates are approximate (good to ~200 m).
// Add more any time: name (short), full name, city, lat, lng.
export type KnownMuseum = { name: string; full: string; city: string; lat: number; lng: number };

export const MUSEUMS: KnownMuseum[] = [
  // New York City
  { name: "The Met", full: "The Metropolitan Museum of Art", city: "New York", lat: 40.7794, lng: -73.9632 },
  { name: "MoMA", full: "The Museum of Modern Art", city: "New York", lat: 40.7614, lng: -73.9776 },
  { name: "Guggenheim", full: "Solomon R. Guggenheim Museum", city: "New York", lat: 40.783, lng: -73.959 },
  { name: "Whitney", full: "Whitney Museum of American Art", city: "New York", lat: 40.7396, lng: -74.0089 },
  { name: "AMNH", full: "American Museum of Natural History", city: "New York", lat: 40.7813, lng: -73.974 },
  { name: "The Met Cloisters", full: "The Met Cloisters", city: "New York", lat: 40.8649, lng: -73.9319 },
  { name: "Brooklyn Museum", full: "Brooklyn Museum", city: "New York", lat: 40.6712, lng: -73.9636 },
  { name: "The Frick", full: "The Frick Collection", city: "New York", lat: 40.7712, lng: -73.9673 },
  { name: "Neue Galerie", full: "Neue Galerie New York", city: "New York", lat: 40.7813, lng: -73.9602 },
  { name: "New Museum", full: "New Museum", city: "New York", lat: 40.7224, lng: -73.9929 },
  { name: "MoMA PS1", full: "MoMA PS1", city: "New York", lat: 40.7455, lng: -73.9474 },
  { name: "The Morgan", full: "The Morgan Library & Museum", city: "New York", lat: 40.7492, lng: -73.9814 },
  { name: "Cooper Hewitt", full: "Cooper Hewitt, Smithsonian Design Museum", city: "New York", lat: 40.7843, lng: -73.9578 },
  { name: "The Jewish Museum", full: "The Jewish Museum", city: "New York", lat: 40.7853, lng: -73.9572 },
  { name: "El Museo del Barrio", full: "El Museo del Barrio", city: "New York", lat: 40.7931, lng: -73.9516 },
  { name: "Museum of the City of New York", full: "Museum of the City of New York", city: "New York", lat: 40.7924, lng: -73.9519 },
  { name: "Noguchi Museum", full: "The Noguchi Museum", city: "New York", lat: 40.7677, lng: -73.9381 },
  { name: "MAD", full: "Museum of Arts and Design", city: "New York", lat: 40.7672, lng: -73.9822 },
  { name: "Asia Society", full: "Asia Society and Museum", city: "New York", lat: 40.7697, lng: -73.9642 },
  { name: "Studio Museum in Harlem", full: "The Studio Museum in Harlem", city: "New York", lat: 40.8083, lng: -73.9478 },
  { name: "Queens Museum", full: "Queens Museum", city: "New York", lat: 40.7458, lng: -73.8467 },
  { name: "Museum of the Moving Image", full: "Museum of the Moving Image", city: "New York", lat: 40.7563, lng: -73.9239 },
  { name: "Bronx Museum", full: "The Bronx Museum of the Arts", city: "New York", lat: 40.8306, lng: -73.9196 },
  { name: "ICP", full: "International Center of Photography", city: "New York", lat: 40.7202, lng: -73.9896 },
  { name: "Dia Beacon", full: "Dia Beacon", city: "Beacon", lat: 41.5003, lng: -73.9839 },
  // Rest of the US
  { name: "Art Institute of Chicago", full: "The Art Institute of Chicago", city: "Chicago", lat: 41.8796, lng: -87.6237 },
  { name: "MFA Boston", full: "Museum of Fine Arts, Boston", city: "Boston", lat: 42.3394, lng: -71.094 },
  { name: "Gardner Museum", full: "Isabella Stewart Gardner Museum", city: "Boston", lat: 42.3382, lng: -71.0991 },
  { name: "Philadelphia Museum of Art", full: "Philadelphia Museum of Art", city: "Philadelphia", lat: 39.9656, lng: -75.181 },
  { name: "National Gallery of Art", full: "National Gallery of Art", city: "Washington, DC", lat: 38.8913, lng: -77.0199 },
  { name: "SAAM", full: "Smithsonian American Art Museum", city: "Washington, DC", lat: 38.8978, lng: -77.023 },
  { name: "SFMOMA", full: "San Francisco Museum of Modern Art", city: "San Francisco", lat: 37.7857, lng: -122.4011 },
  { name: "de Young", full: "de Young Museum", city: "San Francisco", lat: 37.7715, lng: -122.4687 },
  { name: "The Getty", full: "The Getty Center", city: "Los Angeles", lat: 34.078, lng: -118.4741 },
  { name: "LACMA", full: "Los Angeles County Museum of Art", city: "Los Angeles", lat: 34.0639, lng: -118.3592 },
  { name: "The Broad", full: "The Broad", city: "Los Angeles", lat: 34.0544, lng: -118.25 },
  // Mexico City
  { name: "Museo Nacional de Antropología", full: "Museo Nacional de Antropología", city: "Mexico City", lat: 19.426, lng: -99.1863 },
  { name: "Museo Frida Kahlo", full: "Museo Frida Kahlo (Casa Azul)", city: "Mexico City", lat: 19.3551, lng: -99.1625 },
  { name: "Palacio de Bellas Artes", full: "Palacio de Bellas Artes", city: "Mexico City", lat: 19.4352, lng: -99.1412 },
  { name: "Museo Soumaya", full: "Museo Soumaya", city: "Mexico City", lat: 19.4406, lng: -99.2047 },
  // Europe and Asia
  { name: "The Louvre", full: "Musée du Louvre", city: "Paris", lat: 48.8606, lng: 2.3376 },
  { name: "Musée d’Orsay", full: "Musée d’Orsay", city: "Paris", lat: 48.86, lng: 2.3266 },
  { name: "Centre Pompidou", full: "Centre Pompidou", city: "Paris", lat: 48.8607, lng: 2.3522 },
  { name: "British Museum", full: "The British Museum", city: "London", lat: 51.5194, lng: -0.127 },
  { name: "National Gallery", full: "The National Gallery", city: "London", lat: 51.5089, lng: -0.1283 },
  { name: "Tate Modern", full: "Tate Modern", city: "London", lat: 51.5076, lng: -0.0994 },
  { name: "Rijksmuseum", full: "Rijksmuseum", city: "Amsterdam", lat: 52.36, lng: 4.8852 },
  { name: "Van Gogh Museum", full: "Van Gogh Museum", city: "Amsterdam", lat: 52.3584, lng: 4.8811 },
  { name: "Prado", full: "Museo Nacional del Prado", city: "Madrid", lat: 40.4138, lng: -3.6921 },
  { name: "Uffizi", full: "Uffizi Galleries", city: "Florence", lat: 43.7678, lng: 11.2553 },
  { name: "Vatican Museums", full: "Vatican Museums", city: "Vatican City", lat: 41.9065, lng: 12.4536 },
  { name: "The Palace Museum", full: "The Palace Museum", city: "Beijing", lat: 39.9163, lng: 116.3972 },
  { name: "Shanghai Museum", full: "Shanghai Museum", city: "Shanghai", lat: 31.2286, lng: 121.4752 },
  { name: "M+", full: "M+", city: "Hong Kong", lat: 22.3009, lng: 114.1594 },
  { name: "Tokyo National Museum", full: "Tokyo National Museum", city: "Tokyo", lat: 35.7188, lng: 139.7765 },
];

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearbyMuseums(lat: number, lng: number, maxKm = 1.2, limit = 3) {
  return MUSEUMS.map((m) => ({ ...m, km: distanceKm(lat, lng, m.lat, m.lng) }))
    .filter((m) => m.km <= maxKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}

export function searchMuseums(q: string, limit = 5) {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return [];
  return MUSEUMS.filter((m) => m.name.toLowerCase().includes(s) || m.full.toLowerCase().includes(s)).slice(0, limit);
}
