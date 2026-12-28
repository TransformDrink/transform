/** Transform Athletes roster. Edit names, events and bios here; the home strip and /athletes read from it. */
export const ATHLETES = [
  { slug: 'athlete-1', img: '/assets/ath-track-pushup.webp', sport: 'Track', name: 'Athlete name', event: '1500 m', city: 'Ahmedabad', bio: 'Middle-distance runner. Early sessions, long tempo days, one goal a season.', pos: '50% 30%' },
  { slug: 'athlete-2', img: '/assets/ath-gym-bench.webp', sport: 'Strength', name: 'Athlete name', event: 'Powerlifting', city: 'Ahmedabad', bio: 'Squat, bench, deadlift. Trains for the number on the bar, not the mirror.', pos: '50% 20%' },
  { slug: 'athlete-3', img: '/assets/ath-track-run.webp', sport: 'Track', name: 'Athlete name', event: '400 m', city: 'Ahmedabad', bio: 'One lap, flat out. Speed work in the morning, recovery by the book.', pos: '50% 30%' },
  { slug: 'athlete-4', img: '/assets/ath-bag.webp', sport: 'MMA', name: 'Athlete name', event: 'Featherweight', city: 'Ahmedabad', bio: 'Two sessions a day in fight camp. Focus is the whole game.', pos: '50% 25%' },
  { slug: 'athlete-5', img: '/assets/ath-court.webp', sport: 'Basketball', name: 'Athlete name', event: 'Point guard', city: 'Ahmedabad', bio: 'Runs the floor. Film in the morning, court at night.', pos: '50% 30%' },
  { slug: 'athlete-6', img: '/assets/ban-turf.webp', sport: 'Football', name: 'Athlete name', event: 'Winger', city: 'Ahmedabad', bio: 'Pace on the flank. Pre-season is where the season is won.', pos: '70% 50%' },
  { slug: 'athlete-7', img: '/assets/ath-hyrox.webp', sport: 'Functional', name: 'Athlete name', event: 'Hyrox', city: 'Ahmedabad', bio: 'Strength, engine, skill. A different test every day.', pos: '40% 40%' },
];

export const SPORTS = [...new Set(ATHLETES.map((a) => a.sport))];
