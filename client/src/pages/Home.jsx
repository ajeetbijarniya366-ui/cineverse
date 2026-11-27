import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clapperboard, Film, Layers, Sparkles, Sun, Zap } from 'lucide-react';
import Hero from '../components/Hero.jsx';
import MovieRow from '../components/MovieRow.jsx';
import { Loader } from '../components/Loader.jsx';
import api from '../lib/api.js';
import { getDemoHome } from '../data/demo.js';
import { useLibrary } from '../context/LibraryContext.jsx';

const iconMap = { Clapperboard, Film, Sparkles, Sun, Zap, Layers };

export default function Home() {
  const [content, setContent] = useState(null);
  const [offline, setOffline] = useState(false);
  const library = useLibrary();

  useEffect(() => {
    let active = true;
    api.get('/movies/home')
      .then(({ data }) => active && setContent(data.data))
      .catch(() => active && (setContent(getDemoHome()), setOffline(true)));
    return () => { active = false; };
  }, []);

  if (!content) return <Loader full />;

  return (
    <div className="animate-fade-in">
      <Hero movies={content.featured?.length ? content.featured : content.trending} />

      {offline && (
        <div className="container-x pt-6">
          <p className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            Demo mode: showing open-licensed sample titles because the API is not reachable. Start the backend to load the database.
          </p>
        </div>
      )}

      <MovieRow title="Trending now" subtitle="What everyone is watching this week" movies={content.trending} moreLink="/movies?sort=views" stats={library} onLibraryChange={library.refresh} />
      <MovieRow title="Latest releases" subtitle="Fresh stories, just added" movies={content.latest} moreLink="/movies?sort=newest" stats={library} onLibraryChange={library.refresh} />

      <section className="container-x py-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Browse by world</p>
            <h2 className="section-title">Explore categories</h2>
          </div>
          <Link to="/categories" className="hidden items-center gap-1 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-flame sm:flex">All categories <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {(content.categories || []).map((category, index) => {
            const Icon = iconMap[category.icon] || Film;
            return (
              <Link
                key={category._id || category.slug}
                to={category.slug === 'web-series' ? '/series' : `/movies?category=${category.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-line bg-panel p-5 transition duration-500 hover:-translate-y-1 hover:border-white/20"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-15 blur-2xl transition group-hover:opacity-30" style={{ background: category.accent }} />
                <Icon size={26} style={{ color: category.accent }} />
                <p className="mt-8 text-base font-bold text-white">{category.name}</p>
                <p className="mt-1 text-xs text-zinc-500">{category.movieCount ?? 'Discover'} titles</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-x py-8">
        <div className="relative overflow-hidden rounded-3xl border border-flame/20 bg-gradient-to-r from-flame/15 via-panel to-panel p-8 sm:p-12">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-flame/10 blur-3xl" />
          <div className="relative max-w-xl">
            <p className="eyebrow mb-3">Your personal cinema</p>
            <h2 className="font-display text-4xl tracking-wide sm:text-6xl">Keep every story close.</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400">Create a free account to build a watchlist, save favourites, resume playback exactly where you left off, and revisit your complete watch history.</p>
            <Link to={library.watchlist.length ? '/my-list' : '/register'} className="btn-primary mt-7">{library.watchlist.length ? 'Open my list' : 'Create free account'} <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}