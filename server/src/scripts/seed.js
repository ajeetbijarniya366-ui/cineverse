import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Movie from '../models/Movie.js';
import { connectDatabase, stopDatabase } from '../config/database.js';
import { slugify } from '../utils/slug.js';

dotenv.config();

const VIDEO_BASE = 'https://media.w3.org/2010/05';
const media = (name) => (/Sintel|Tears|Steel|Neon|Signal/i.test(name)
  ? { url: `${VIDEO_BASE}/sintel/trailer.webm`, image: `${VIDEO_BASE}/sintel/poster.png` }
  : { url: 'https://test-videos.co.uk/vids/bigbuckbunny/webm/vp8/360/Big_Buck_Bunny_360_10s_1MB.webm', image: `${VIDEO_BASE}/bunny/poster.png` });

const categories = [
  { name: 'Hollywood', slug: 'hollywood', description: 'Feature films and original shorts from the West.', icon: 'Film', accent: '#ef4444' },
  { name: 'Bollywood', slug: 'bollywood', description: 'Indian feature films and independent cinema.', icon: 'Sparkles', accent: '#f59e0b' },
  { name: 'South Indian', slug: 'south-indian', description: 'Telugu, Tamil, Malayalam and Kannada cinema.', icon: 'Sun', accent: '#22c55e' },
  { name: 'Anime', slug: 'anime', description: 'Animation and anime-inspired storytelling.', icon: 'Zap', accent: '#a855f7' },
  { name: 'Web Series', slug: 'web-series', description: 'Episodic originals and serialized stories.', icon: 'Layers', accent: '#38bdf8' },
];

const demoMovies = [
  {
    title: 'Big Buck Bunny', category: 'anime', tagline: 'Nature has a dark side.',
    description: 'A gentle giant rabbit seeks peaceful days in the forest until three mischievous rodents turn his life upside down. A beautifully animated open movie about patience, friendship and delightful revenge.',
    genres: ['Animation', 'Comedy', 'Family'], language: 'English', languages: ['English', 'Hindi'], year: 2008, duration: 10, rating: 8.2,
    cast: ['Open Movie Project'], director: 'Sacha Goedegebure', asset: 'BigBuckBunny', featured: true, trending: true,
  },
  {
    title: 'Sintel', category: 'hollywood', tagline: 'A journey through ice and grief.',
    description: 'A young woman searches the frozen north for the dragon she once befriended. An epic fantasy short film blending breathtaking landscapes with a haunting score.',
    genres: ['Fantasy', 'Adventure', 'Drama'], language: 'English', languages: ['English'], year: 2010, duration: 15, rating: 8.7,
    cast: ['Blender Foundation'], director: 'Colin Levy', asset: 'Sintel', featured: true, trending: true,
  },
  {
    title: 'Elephants Dream', category: 'hollywood', tagline: 'Two dreamers. One impossible machine.',
    description: 'Two strange characters explore a surreal, ever-shifting mechanical world. A groundbreaking open movie that pushes the boundaries of computer animation.',
    genres: ['Science Fiction', 'Animation', 'Mystery'], language: 'English', languages: ['English'], year: 2006, duration: 11, rating: 7.8,
    cast: ['Open Movie Project'], director: 'Bassam Kurdali', asset: 'ElephantsDream', trending: true,
  },
  {
    title: 'Tears of Steel', category: 'hollywood', tagline: 'The future is borrowed time.',
    description: 'In a war-torn Amsterdam, a ragtag group of scientists and soldiers attempt a dangerous journey to the moon to activate a device that could change humanity.',
    genres: ['Science Fiction', 'Action', 'Adventure'], language: 'English', languages: ['English'], year: 2012, duration: 12, rating: 7.6,
    cast: ['Blender Foundation'], director: 'Ian Hubert', asset: 'TearsOfSteel', featured: true, trending: true,
  },
  {
    title: 'Midnight Courier', category: 'bollywood', tagline: 'Every city keeps a secret.',
    description: 'A night-shift courier in Mumbai discovers that a single undelivered parcel can unravel a family secret years in the making. A warm, rhythmic drama about coincidence and courage.',
    genres: ['Drama', 'Thriller'], language: 'Hindi', languages: ['Hindi', 'English'], year: 2024, duration: 24, rating: 8.1,
    cast: ['CINEVERSE Originals'], director: 'Aarav Mehta', asset: 'ForBiggerEscapes', trending: true,
  },
  {
    title: 'The Last Monsoon', category: 'bollywood', tagline: 'Love arrives with the rain.',
    description: 'When an old letter resurfaces during monsoon season, two strangers are drawn back to the neighbourhood where their families once belonged.',
    genres: ['Romance', 'Drama'], language: 'Hindi', languages: ['Hindi', 'Tamil'], year: 2023, duration: 21, rating: 7.9,
    cast: ['CINEVERSE Originals'], director: 'Ira Sharma', asset: 'ForBiggerJoyrides',
  },
  {
    title: 'Coastal Lines', category: 'south-indian', tagline: 'The sea remembers everything.',
    description: 'A young cartographer returns to her coastal village and uncovers a story hidden in an old set of maps. A vibrant tale of heritage, family and the ocean.',
    genres: ['Drama', 'Adventure'], language: 'Tamil', languages: ['Tamil', 'Telugu', 'English'], year: 2024, duration: 26, rating: 8.4,
    cast: ['CINEVERSE Originals'], director: 'Karthik Rao', asset: 'ForBiggerFun', trending: true,
  },
  {
    title: 'Golden Hour', category: 'south-indian', tagline: 'One hour can change a life.',
    description: 'A aspiring filmmaker and a retired theatre actor spend a single golden hour together, and discover that the best stories are the ones we have not told yet.',
    genres: ['Drama', 'Music'], language: 'Telugu', languages: ['Telugu', 'Hindi'], year: 2022, duration: 19, rating: 7.7,
    cast: ['CINEVERSE Originals'], director: 'Divya Nair', asset: 'ForBiggerBlazes',
  },
  {
    title: 'Pixel Hearts', category: 'anime', tagline: 'Friendship rendered in colour.',
    description: 'Four friends build a game together in a summer that feels endless. When the servers go dark, they discover what their shared world really meant.',
    genres: ['Animation', 'Adventure', 'Family'], language: 'Japanese', languages: ['Japanese', 'English'], year: 2025, duration: 22, rating: 8.6,
    cast: ['CINEVERSE Originals'], director: 'Mika Tanaka', asset: 'ForBiggerMeltdowns', featured: true,
  },
  {
    title: 'Neon Runner', category: 'anime', tagline: 'Outrun the city.',
    description: 'In a neon-soaked metropolis, a courier with an impossible memory races against time to deliver a package that could rewrite the city.',
    genres: ['Animation', 'Action', 'Science Fiction'], language: 'Japanese', languages: ['Japanese', 'English'], year: 2025, duration: 18, rating: 8.0,
    cast: ['CINEVERSE Originals'], director: 'Ren Sato', asset: 'SubaruOutbackOnStreetAndDirt', trending: true,
  },
  {
    title: 'The Green Room', category: 'web-series', tagline: 'Every episode starts backstage.',
    description: 'An ensemble comedy following the chaotic crew of a small independent theatre. Each episode reveals a new backstage secret and a new reason to keep going.',
    genres: ['Comedy', 'Drama'], language: 'English', languages: ['English'], year: 2025, duration: 16, rating: 7.5,
    cast: ['CINEVERSE Originals'], director: 'Nora Bell', asset: 'VolkswagenGTIReview',
  },
  {
    title: 'Signal Lost', category: 'web-series', tagline: 'Some frequencies should stay quiet.',
    description: 'A late-night radio host begins receiving calls from listeners who describe tomorrows that have not happened yet. A suspenseful serialized mystery.',
    genres: ['Mystery', 'Thriller'], language: 'English', languages: ['English', 'Hindi'], year: 2024, duration: 20, rating: 8.3,
    cast: ['CINEVERSE Originals'], director: 'Owen Price', asset: 'WeAreGoingOnBullrun', trending: true,
  },
  {
    title: 'Open Road', category: 'web-series', tagline: 'The journey is the destination.',
    description: 'Three friends document a cross-country road trip in a van held together by hope and duct tape. A feel-good travel series about the people met along the way.',
    genres: ['Travel', 'Comedy'], language: 'English', languages: ['English'], year: 2023, duration: 14, rating: 7.2,
    cast: ['CINEVERSE Originals'], director: 'Sam Rivera', asset: 'WhatCarCanYouGetForAGrand',
  },
  {
    title: 'Steel Horizon', category: 'hollywood', tagline: 'Courage has no altitude limit.',
    description: 'A test pilot and an engineer risk everything to prove that a radical new aircraft can reach the edge of the atmosphere. Inspired by open cinematic shorts.',
    genres: ['Action', 'Drama'], language: 'English', languages: ['English'], year: 2021, duration: 17, rating: 7.4,
    cast: ['CINEVERSE Originals'], director: 'Alex Morgan', asset: 'ForBiggerJoyrides',
  },
];

export const seedDatabase = async () => {
  await Promise.all([
    Category.bulkWrite(categories.map((category) => ({
      updateOne: { filter: { slug: category.slug }, update: { $set: category }, upsert: true },
    }))),
  ]);

  const categoryDocs = await Category.find().lean();
  const categoryBySlug = Object.fromEntries(categoryDocs.map((category) => [category.slug, category]));

  await Movie.bulkWrite(demoMovies.map((item) => {
    const mediaItem = media(item.asset);
    return {
      updateOne: {
        filter: { slug: slugify(item.title) },
        update: {
          $set: {
            title: item.title,
            slug: slugify(item.title),
            tagline: item.tagline,
            description: item.description,
            poster: { url: mediaItem.image, publicId: '' },
            backdrop: { url: mediaItem.image, publicId: '' },
            category: categoryBySlug[item.category]._id,
            genres: item.genres,
            language: item.language,
            languages: item.languages,
            releaseYear: item.year,
            durationMinutes: item.duration,
            rating: item.rating,
            maturityRating: 'UA-13+',
            cast: item.cast,
            director: item.director,
            trailerUrl: mediaItem.url,
            videoUrl: mediaItem.url,
            videoProvider: 'hosted',
            featured: Boolean(item.featured),
            trending: Boolean(item.trending),
            status: 'published',
          },
        },
        upsert: true,
      },
    };
  }));

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@cineverse.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    await User.create({ name: 'CINEVERSE Admin', email: adminEmail, password: adminPassword, role: 'admin' });
  }

  return { categories: categoryDocs.length, movies: demoMovies.length };
};

const runStandalone = async () => {
  await connectDatabase();
  const result = await seedDatabase();
  console.info(`[seed] Seeded ${result.categories} categories and ${result.movies} movies.`);
  console.info(`[seed] Admin: ${process.env.ADMIN_EMAIL || 'admin@cineverse.local'} / ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);
  await stopDatabase();
};

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  runStandalone().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

export default seedDatabase;