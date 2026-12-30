/**
 * Customer feedback clips shown on the home page under "In their words".
 * Source: client's Drive folder "feedbacks" (7 vertical phone clips (two duplicates dropped: fb-06, and fb-07 which is the uncaptioned long cut of fb-05), captions burned in). No names are shown.
 * Files: public/video/feedback/<slug>.mp4 (540x960, 30fps) and public/assets/feedback/<slug>.webp posters.
 * `line` is the caption burned into the clip (used as the accessible label); the raw clips have none.
 */
export const FEEDBACK = [
  { slug: 'fb-01', line: 'No peaks. No crashes. Just performance.' },
  { slug: 'fb-02', line: 'Perfect taste. Clean energy. No crash.' },
  { slug: 'fb-03', line: 'Sustained energy. Crash proof.' },
  { slug: 'fb-04', line: 'Quality ingredients.' },
  { slug: 'fb-05', line: 'More caffeine isn’t always better.' },
  { slug: 'fb-08', line: '' },
  { slug: 'fb-09', line: '' },
].map((c) => ({ ...c, video: `/video/feedback/${c.slug}.mp4`, img: `/assets/feedback/${c.slug}.webp` }));
