// Mirrors the Service catalog seeded on the backend (apps/services fixtures).
// Kept here as display metadata (icon/label) only — price and availability
// always come from the API, never hardcoded on the client.
export const SERVICE_CATEGORIES = [
  { slug: 'flat-tire-repair', label: 'Flat Tire Repair', icon: 'tire' },
  { slug: 'tire-replacement', label: 'Tire Replacement', icon: 'tire' },
  { slug: 'battery-jump-start', label: 'Battery Jump Start', icon: 'battery' },
  { slug: 'fuel-delivery', label: 'Fuel Delivery', icon: 'fuel' },
  { slug: 'engine-repair', label: 'Engine Repair', icon: 'engine' },
  { slug: 'vehicle-towing', label: 'Vehicle Towing', icon: 'tow' },
  { slug: 'lockout-assistance', label: 'Lockout Assistance', icon: 'lock' },
  { slug: 'oil-change', label: 'Oil Change', icon: 'oil' },
  { slug: 'minor-mechanical-repairs', label: 'Minor Mechanical Repairs', icon: 'wrench' },
  { slug: 'emergency-assistance', label: 'Emergency Assistance', icon: 'sos' },
]
