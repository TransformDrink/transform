/**
 * Product page slider. Image slides carry a short headline overlay (Cadence-style) positioned
 * over the empty area of the artwork; `kind: 'facts'` renders the nutrition panel in HTML so the
 * numbers stay exact. Artwork lives in /public/assets/pdp/ (AI-generated from the real can shot).
 */
export const SLIDES = [
  { kind: 'img', src: '/assets/pdp/01-hero.webp', alt: 'Transform Citrus Blue can in a splash of water with blue citrus and ice.', label: 'Citrus Blue · 330 ml', title: 'Clean energy. Zero sugar.', sub: '330 ml · 100 mg caffeine · 100 mg L-Theanine', pos: 'top' },
  { kind: 'img', src: '/assets/pdp/02-ingredients.webp', alt: 'The can surrounded by its ingredients: coffee beans, green tea, citrus, salt and amino powders.', label: 'What’s in the can', title: 'Every ingredient has a purpose.', sub: 'Caffeine · L-Theanine · L-Citrulline · Beta-Alanine · L-Tyrosine · Taurine · Electrolytes', pos: 'left' },
  { kind: 'img', src: '/assets/pdp/03-ritual.webp', alt: 'An athlete lifting the can off a gym bench before training.', label: 'Pre-training ritual', title: 'Make preparation a ritual.', sub: 'One can, 20 to 30 minutes before you train.', pos: 'top-light' },
  { kind: 'facts', label: 'Nutrition facts' },
  { kind: 'img', src: '/assets/pdp/05-packs.webp', alt: 'Trays of 6, 12 and 24 cans.', label: 'Packs of 6 · 12 · 24', title: 'Pick your pack.', sub: 'Training Week · Performance · Athlete’s Monthly', pos: 'top' },
  { kind: 'img', src: '/assets/pdp/06-track.webp', alt: 'The can on an athletics track with a sprinter in the blocks behind.', label: 'Built around athletes', title: 'Performance over stimulation.', sub: 'Built around training, not around a rush.', pos: 'top-light' },
];

export const FACTS = [
  ['Caffeine', '100 mg'], ['L-Theanine', '100 mg'], ['L-Citrulline', '3 g'], ['Beta-Alanine', '2 g'],
  ['L-Tyrosine', '1 g'], ['Taurine', '660 mg'], ['Vitamin B6, B12', ''], ['Electrolytes (sodium + potassium)', '520 mg'], ['Sugar', '0 g'],
];
