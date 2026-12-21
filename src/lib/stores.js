/**
 * Store locator data. Edit this list to add or remove stockists; the /stores page reads from it.
 * SAMPLE ENTRIES: everything except Transform HQ is a placeholder to be replaced with the client's
 * confirmed stockist list (name, address, phone, hours, lat/lng from Google Maps "share" coordinates).
 */
export const STORES = [
  { id: 'amd-hq', name: 'Transform HQ', type: 'Brand office · pickup by appointment', address: 'B-33 Suryavan Flats, Near Mother Dairy, Judges Bunglow Road, Bodakdev', area: 'Bodakdev', city: 'Ahmedabad', state: 'Gujarat', pincode: '380054', phone: '', hours: 'Mon–Sat 10:00–19:00', lat: 23.0395, lng: 72.5095 },
  { id: 'amd-sg', name: 'Nutrition Point', type: 'Nutrition store', address: 'Shop 4, Shilp Corporate Park, SG Highway, Thaltej', area: 'Thaltej', city: 'Ahmedabad', state: 'Gujarat', pincode: '380059', phone: '', hours: 'Mon–Sun 10:00–22:00', lat: 23.0511, lng: 72.5133 },
  { id: 'amd-satellite', name: 'Iron Temple Gym', type: 'Gym', address: 'Prahladnagar Road, Satellite', area: 'Satellite', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015', phone: '', hours: 'Mon–Sat 06:00–22:00', lat: 23.0131, lng: 72.5120 },
  { id: 'gnr-sector', name: 'Daily Fresh Supermart', type: 'Supermarket', address: 'Sector 11, Near Pathikashram', area: 'Sector 11', city: 'Gandhinagar', state: 'Gujarat', pincode: '382011', phone: '', hours: 'Mon–Sun 09:00–21:30', lat: 23.2232, lng: 72.6505 },
  { id: 'sur-vesu', name: 'FitFuel Store', type: 'Nutrition store', address: 'VIP Road, Vesu', area: 'Vesu', city: 'Surat', state: 'Gujarat', pincode: '395007', phone: '', hours: 'Mon–Sat 10:00–21:00', lat: 21.1452, lng: 72.7718 },
  { id: 'vad-alkapuri', name: 'Peak Performance Nutrition', type: 'Nutrition store', address: 'R.C. Dutt Road, Alkapuri', area: 'Alkapuri', city: 'Vadodara', state: 'Gujarat', pincode: '390007', phone: '', hours: 'Mon–Sat 10:00–21:00', lat: 22.3119, lng: 73.1720 },
  { id: 'mum-bandra', name: 'The Protein Bar', type: 'Nutrition store', address: 'Linking Road, Bandra West', area: 'Bandra', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', phone: '', hours: 'Mon–Sun 10:00–22:00', lat: 19.0607, lng: 72.8362 },
  { id: 'pun-kp', name: 'Pulse Fitness Hub', type: 'Gym', address: 'North Main Road, Koregaon Park', area: 'Koregaon Park', city: 'Pune', state: 'Maharashtra', pincode: '411001', phone: '', hours: 'Mon–Sat 06:00–22:00', lat: 18.5362, lng: 73.8939 },
];

export const CITIES = [...new Set(STORES.map((s) => s.city))];

/** Great-circle distance in km. */
export function distanceKm(a, b) {
  const R = 6371, d = Math.PI / 180;
  const dLat = (b.lat - a.lat) * d, dLng = (b.lng - a.lng) * d;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * d) * Math.cos(b.lat * d) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const mapsUrl = (s) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
export const embedUrl = (s) => `https://maps.google.com/maps?q=${s.lat},${s.lng}&z=15&hl=en&output=embed`;
