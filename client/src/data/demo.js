const BASE = 'https://media.w3.org/2010/05';
const mediaFor = (asset) => (/Sintel|Tears|Steel|Neon|Signal/i.test(asset)
  ? { video: `${BASE}/sintel/trailer.webm`, image: `${BASE}/sintel/poster.png` }
  : { video: 'https://test-videos.co.uk/vids/bigbuckbunny/webm/vp8/360/Big_Buck_Bunny_360_10s_1MB.webm', image: `${BASE}/bunny/poster.png` });

const item = (id, title, asset, category, extra = {}) => {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const media = mediaFor(asset);
  return {
    _id: id,
    slug,
    title,
    tagline: extra.tagline || 'A story worth staying for.',
    description: extra.description || 'An authorized open movie presented as demo content in CINEVERSE.',
    poster: { url: media.image },
    backdrop: { url: media.image },
    categoryInfo: category,
    genres: extra.genres || ['Drama'],
    language: extra.language || 'English',
    languages: extra.languages || ['English'],
    releaseYear: extra.year || 2024,
    durationMinutes: extra.duration || 15,
    rating: extra.rating || 8,
    maturityRating: 'UA-13+',
    cast: extra.cast || ['CINEVERSE Originals'],
    director: extra.director || 'CINEVERSE Studios',
    trailerUrl: media.video,
    videoUrl: media.video,
    videoProvider: 'hosted',
    featured: Boolean(extra.featured),
    trending: Boolean(extra.trending),
    views: extra.views || 1000,
  };
};

export const demoCategories = [
  { _id: 'c1', name: 'Hollywood', slug: 'hollywood', accent: '#ef4444', movieCount: 4 },
  { _id: 'c2', name: 'Bollywood', slug: 'bollywood', accent: '#f59e0b', movieCount: 2 },
  { _id: 'c3', name: 'South Indian', slug: 'south-indian', accent: '#22c55e', movieCount: 2 },
  { _id: 'c4', name: 'Anime', slug: 'anime', accent: '#a855f7', movieCount: 3 },
  { _id: 'c5', name: 'Web Series', slug: 'web-series', accent: '#38bdf8', movieCount: 3 },
];

export const demoMovies = [
  item('m1', 'Big Buck Bunny', 'BigBuckBunny', demoCategories[3], { tagline: 'Nature has a dark side.', description: 'A gentle giant rabbit seeks peaceful days until three mischievous rodents turn his life upside down.', genres: ['Animation', 'Comedy', 'Family'], language: 'English', year: 2008, duration: 10, rating: 8.2, cast: ['Open Movie Project'], director: 'Sacha Goedegebure', featured: true, trending: true, views: 98500 }),
  item('m2', 'Sintel', 'Sintel', demoCategories[0], { tagline: 'A journey through ice and grief.', description: 'A young woman searches the frozen north for the dragon she once befriended in this epic animated fantasy.', genres: ['Fantasy', 'Adventure', 'Drama'], year: 2010, duration: 15, rating: 8.7, cast: ['Blender Foundation'], director: 'Colin Levy', featured: true, trending: true, views: 88120 }),
  item('m3', 'Elephants Dream', 'ElephantsDream', demoCategories[0], { description: 'Two strange characters explore a surreal, ever-shifting mechanical world.', genres: ['Science Fiction', 'Animation'], year: 2006, duration: 11, rating: 7.8, trending: true, views: 64200 }),
  item('m4', 'Tears of Steel', 'TearsOfSteel', demoCategories[0], { tagline: 'The future is borrowed time.', description: 'A ragtag group attempts a dangerous journey to the moon to activate a device that could change humanity.', genres: ['Science Fiction', 'Action'], year: 2012, duration: 12, rating: 7.6, featured: true, trending: true, views: 71900 }),
  item('m5', 'Midnight Courier', 'ForBiggerEscapes', demoCategories[1], { tagline: 'Every city keeps a secret.', description: 'A night-shift courier in Mumbai discovers that a single undelivered parcel can unravel a family secret.', genres: ['Drama', 'Thriller'], language: 'Hindi', languages: ['Hindi', 'English'], year: 2024, duration: 24, rating: 8.1, director: 'Aarav Mehta', trending: true, views: 55200 }),
  item('m6', 'The Last Monsoon', 'ForBiggerJoyrides', demoCategories[1], { tagline: 'Love arrives with the rain.', description: 'An old letter resurfaces during monsoon season, drawing two strangers back to their old neighbourhood.', genres: ['Romance', 'Drama'], language: 'Hindi', year: 2023, duration: 21, rating: 7.9, director: 'Ira Sharma', views: 43800 }),
  item('m7', 'Coastal Lines', 'ForBiggerFun', demoCategories[2], { tagline: 'The sea remembers everything.', description: 'A young cartographer returns to her coastal village and uncovers a story hidden in an old set of maps.', genres: ['Drama', 'Adventure'], language: 'Tamil', languages: ['Tamil', 'Telugu', 'English'], year: 2024, duration: 26, rating: 8.4, director: 'Karthik Rao', trending: true, views: 69300 }),
  item('m8', 'Golden Hour', 'ForBiggerBlazes', demoCategories[2], { description: 'An aspiring filmmaker and a retired theatre actor spend a single golden hour together.', genres: ['Drama', 'Music'], language: 'Telugu', year: 2022, duration: 19, rating: 7.7, director: 'Divya Nair', views: 31400 }),
  item('m9', 'Pixel Hearts', 'ForBiggerMeltdowns', demoCategories[3], { tagline: 'Friendship rendered in colour.', description: 'Four friends build a game together in a summer that feels endless.', genres: ['Animation', 'Adventure'], language: 'Japanese', year: 2025, duration: 22, rating: 8.6, director: 'Mika Tanaka', featured: true, views: 78900 }),
  item('m10', 'Neon Runner', 'SubaruOutbackOnStreetAndDirt', demoCategories[3], { tagline: 'Outrun the city.', description: 'In a neon-soaked metropolis, a courier with an impossible memory races against time.', genres: ['Animation', 'Action'], language: 'Japanese', year: 2025, duration: 18, rating: 8, director: 'Ren Sato', trending: true, views: 61100 }),
  item('m11', 'The Green Room', 'VolkswagenGTIReview', demoCategories[4], { description: 'An ensemble comedy following the chaotic crew of a small independent theatre.', genres: ['Comedy', 'Drama'], year: 2025, duration: 16, rating: 7.5, views: 28700 }),
  item('m12', 'Signal Lost', 'WeAreGoingOnBullrun', demoCategories[4], { tagline: 'Some frequencies should stay quiet.', description: 'A late-night radio host receives calls from listeners who describe tomorrows that have not happened yet.', genres: ['Mystery', 'Thriller'], year: 2024, duration: 20, rating: 8.3, trending: true, views: 74400 }),
  item('m13', 'Open Road', 'WhatCarCanYouGetForAGrand', demoCategories[4], { description: 'Three friends document a cross-country road trip in a van held together by hope.', genres: ['Travel', 'Comedy'], year: 2023, duration: 14, rating: 7.2, views: 22100 }),
  item('m14', 'Steel Horizon', 'ForBiggerJoyrides', demoCategories[0], { description: 'A test pilot and an engineer risk everything to reach the edge of the atmosphere.', genres: ['Action', 'Drama'], year: 2021, duration: 17, rating: 7.4, views: 39800 }),
];

export const getDemoHome = () => ({
  featured: demoMovies.filter((movie) => movie.featured),
  trending: demoMovies.filter((movie) => movie.trending),
  latest: [...demoMovies].sort((a, b) => b.releaseYear - a.releaseYear).slice(0, 12),
  categories: demoCategories,
});