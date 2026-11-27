import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, CalendarDays, Clock, Heart, Play, Share2, Star, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api.js';
import MovieCard from '../components/MovieCard.jsx';
import { Loader } from '../components/Loader.jsx';
import { demoMovies } from '../data/demo.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLibrary } from '../context/LibraryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function MovieDetails() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const library = useLibrary();
  const { success, error } = useToast();
  const [movie, setMovie] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get(`/movies/${slug}`)
      .then(({ data }) => {
        if (!active) return;
        setMovie(data.data.movie);
        setRelated(data.data.related || []);
      })
      .catch(() => {
        if (!active) return;
        const fallback = demoMovies.find((item) => item.slug === slug);
        setMovie(fallback || null);
        setRelated(demoMovies.filter((item) => item.slug !== slug).slice(0, 6));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [slug]);

  if (loading) return <Loader full />;
  if (!movie) return (
    <div className="container-x flex min-h-screen flex-col items-center justify-center gap-4 pt-24 text-center">
      <p className="font-display text-5xl">TITLE NOT FOUND</p>
      <Link to="/movies" className="btn-primary">Browse movies</Link>
    </div>
  );

  const inWatchlist = library.watchlist.includes(movie._id);
  const isFavorite = library.favorites.includes(movie._id);

  const toggle = async (kind) => {
    if (!isAuthenticated) return success('Sign in to save this title.');
    setBusy(true);
    try {
      const endpoint = kind === 'watchlist' ? 'watchlist' : 'favorites';
      const { data } = await api.post(`/library/${endpoint}/${movie._id}`);
      success(data.message);
      await library.refresh();
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      success('Link copied to clipboard.');
    } catch {
      error('Could not copy the link.');
    }
  };

  return (
    <div className="animate-fade-in">
      <section className="relative min-h-[620px] pt-[72px]">
        <div className="absolute inset-0">
          <img src={movie.backdrop?.url || movie.poster?.url} alt="" className="h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent" />
        </div>
        <div className="container-x relative flex min-h-[548px] items-end pb-12 pt-20">
          <div className="max-w-3xl animate-fade-up">
            <Link to="/movies" className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-flame"><ArrowLeft size={14} /> Back to movies</Link>
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-md bg-flame px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider">{movie.categoryInfo?.name || 'Movie'}</span>
              {movie.genres?.slice(0, 3).map((genre) => <span key={genre} className="rounded-md border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-300">{genre}</span>)}
            </div>
            <h1 className="font-display text-6xl leading-none tracking-wide sm:text-8xl">{movie.title}</h1>
            {movie.tagline && <p className="mt-3 text-lg font-semibold text-flame-light">{movie.tagline}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-300">
              <span className="flex items-center gap-1.5 font-bold text-amber-400"><Star size={16} fill="currentColor" />{Number(movie.rating).toFixed(1)}</span>
              <span className="flex items-center gap-1.5"><CalendarDays size={15} /> {movie.releaseYear}</span>
              <span className="flex items-center gap-1.5"><Clock size={15} /> {movie.durationMinutes} min</span>
              <span className="rounded border border-white/20 px-1.5 py-0.5 text-xs">{movie.maturityRating || 'UA-13+'}</span>
              <span>{movie.language}</span>
            </div>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">{movie.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/watch/${movie.slug}`} className="btn-primary px-7"><Play size={18} fill="currentColor" /> Watch now</Link>
              {movie.trailerUrl && <button onClick={() => setTrailerOpen(true)} className="btn-secondary"><Play size={16} /> Trailer</button>}
              <button disabled={busy} onClick={() => toggle('watchlist')} aria-label="Toggle watchlist" className={`btn-secondary ${inWatchlist ? '!border-flame !text-flame-light' : ''}`}><Bookmark size={16} fill={inWatchlist ? 'currentColor' : 'none'} /> {inWatchlist ? 'In list' : 'Watchlist'}</button>
              <button disabled={busy} onClick={() => toggle('favorites')} aria-label="Toggle favourites" className={`btn-secondary ${isFavorite ? '!border-rose-400 !text-rose-300' : ''}`}><Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} /> Favourite</button>
              <button onClick={share} aria-label="Share" className="btn-secondary !px-3"><Share2 size={16} /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
        <div>
          <h2 className="section-title mb-4">About the story</h2>
          <p className="max-w-3xl text-sm leading-8 text-zinc-400">{movie.description}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="panel p-5">
              <p className="label">Cast</p>
              <p className="text-sm leading-7 text-zinc-300">{movie.cast?.length ? movie.cast.join(', ') : 'Not available'}</p>
            </div>
            <div className="panel p-5">
              <p className="label">Direction</p>
              <p className="text-sm text-zinc-300">{movie.director || 'Not available'}</p>
              <p className="label mt-4">Available in</p>
              <p className="text-sm text-zinc-300">{(movie.languages?.length ? movie.languages : [movie.language]).join(', ')}</p>
            </div>
          </div>
        </div>
        <aside className="panel h-fit p-5">
          <img src={movie.poster?.url} alt={`${movie.title} poster`} className="w-full rounded-xl border border-line object-cover" />
          <div className="mt-5 space-y-3 text-xs">
            <div className="flex justify-between"><span className="text-zinc-600">Release</span><span className="font-semibold text-zinc-300">{movie.releaseYear}</span></div>
            <div className="flex justify-between"><span className="text-zinc-600">Duration</span><span className="font-semibold text-zinc-300">{movie.durationMinutes} minutes</span></div>
            <div className="flex justify-between"><span className="text-zinc-600">Rating</span><span className="font-semibold text-amber-400">{Number(movie.rating).toFixed(1)} / 10</span></div>
            <div className="flex justify-between"><span className="text-zinc-600">Views</span><span className="font-semibold text-zinc-300">{Number(movie.views || 0).toLocaleString()}</span></div>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="container-x py-8">
          <h2 className="section-title mb-6">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {related.slice(0, 6).map((item) => <MovieCard key={item._id} movie={item} stats={library} onLibraryChange={library.refresh} />)}
          </div>
        </section>
      )}

      {trailerOpen && (
        <div className="fixed inset-0 z-[150] grid place-items-center bg-black/90 p-4 backdrop-blur-md animate-fade-in" onClick={() => setTrailerOpen(false)}>
          <div className="w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-2xl tracking-wide">OFFICIAL TRAILER · {movie.title}</p>
              <button onClick={() => setTrailerOpen(false)} className="text-zinc-400 hover:text-white"><X size={22} /></button>
            </div>
            <video controls autoPlay className="w-full rounded-2xl border border-line bg-black" src={movie.trailerUrl} />
          </div>
        </div>
      )}
    </div>
  );
}