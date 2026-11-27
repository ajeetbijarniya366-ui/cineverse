import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Star, Bookmark, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../lib/api.js';

export default function MovieCard({ movie, stats, onLibraryChange }) {
  const { isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const [inWatchlist, setInWatchlist] = useState(Boolean(stats?.watchlist?.includes(movie._id)));
  const [isFavorite, setIsFavorite] = useState(Boolean(stats?.favorites?.includes(movie._id)));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setInWatchlist(Boolean(stats?.watchlist?.includes(movie._id)));
    setIsFavorite(Boolean(stats?.favorites?.includes(movie._id)));
  }, [stats, movie._id]);

  const toggle = async (kind, event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) return success('Sign in to save movies to your library.');
    if (busy) return;
    setBusy(true);
    try {
      const endpoint = kind === 'watchlist' ? 'watchlist' : 'favorites';
      const { data } = await api.post(`/library/${endpoint}/${movie._id}`);
      const active = data.data[kind === 'watchlist' ? 'inWatchlist' : 'isFavorite'];
      if (kind === 'watchlist') setInWatchlist(active);
      else setIsFavorite(active);
      success(active ? `Added to ${kind}.` : `Removed from ${kind}.`);
      onLibraryChange?.();
    } catch (err) {
      error(err.response?.data?.message || 'Could not update your library.');
    } finally {
      setBusy(false);
    }
  };

  const progress = stats?.history?.find((entry) => entry.movieId === movie._id);
  const progressPercent = progress?.durationSeconds
    ? Math.min(100, Math.round((progress.progressSeconds / progress.durationSeconds) * 100))
    : 0;

  return (
    <Link to={`/movie/${movie.slug}`} className="cine-card flex h-full flex-col">
      <div className="relative aspect-[2/3] overflow-hidden bg-panel-2">
        <img
          src={movie.poster?.url}
          alt={`${movie.title} poster`}
          loading="lazy"
          className="poster-fallback h-full w-full object-cover transition duration-700 group-hover:scale-110 group-hover:brightness-75"
          onError={(event) => { event.currentTarget.style.opacity = '0'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-80" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {movie.trending && <span className="rounded-md bg-flame px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider">Trending</span>}
          {movie.featured && <span className="rounded-md border border-white/20 bg-black/60 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur">Featured</span>}
        </div>
        <button
          onClick={(event) => toggle('watchlist', event)}
          aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
          className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg border backdrop-blur transition ${inWatchlist ? 'border-flame bg-flame text-white' : 'border-white/20 bg-black/50 text-white hover:border-flame'}`}
        >
          <Bookmark size={15} fill={inWatchlist ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={(event) => toggle('favorites', event)}
          aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
          className={`absolute right-3 top-12 grid h-8 w-8 place-items-center rounded-lg border backdrop-blur transition ${isFavorite ? 'border-rose-400 bg-rose-500 text-white' : 'border-white/20 bg-black/50 text-white hover:border-rose-400'}`}
        >
          <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <div className="absolute inset-x-0 bottom-0 translate-y-3 p-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="btn-primary w-full py-2 text-xs"><Play size={14} fill="currentColor" /> Watch now</span>
        </div>
        {progressPercent > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <div className="h-full bg-flame" style={{ width: `${progressPercent}%` }} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-bold text-white group-hover:text-flame-light">{movie.title}</h3>
          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-400"><Star size={12} fill="currentColor" />{Number(movie.rating || 0).toFixed(1)}</span>
        </div>
        <p className="text-[11px] font-medium text-zinc-500">
          {movie.releaseYear} · {movie.categoryInfo?.name || 'Movies'} · {movie.durationMinutes ? `${movie.durationMinutes} min` : 'Feature'}
        </p>
        <div className="mt-auto flex flex-wrap gap-1 pt-1">
          {movie.genres?.slice(0, 2).map((genre) => (
            <span key={genre} className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-zinc-400">{genre}</span>
          ))}
        </div>
      </div>
    </Link>
  );
}