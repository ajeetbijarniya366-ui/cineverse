import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Plus, Star } from 'lucide-react';

export default function Hero({ movies = [] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (movies.length < 2) return undefined;
    const timer = setInterval(() => setActive((index) => (index + 1) % movies.length), 7000);
    return () => clearInterval(timer);
  }, [movies.length]);

  if (!movies.length) return null;
  const movie = movies[active % movies.length];
  const move = (direction) => setActive((index) => (index + direction + movies.length) % movies.length);

  return (
    <section className="relative min-h-[680px] overflow-hidden pt-[72px] sm:min-h-[720px]">
      <div className="absolute inset-0">
        {movies.map((item, index) => (
          <img
            key={item._id}
            src={item.backdrop?.url || item.poster?.url}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${index === active ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_45%,transparent,rgba(7,7,10,0.6))]" />
      </div>

      <div className="container-x relative flex min-h-[608px] flex-col justify-center py-16 sm:min-h-[648px]">
        <div key={movie._id} className="max-w-2xl animate-fade-up">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full border border-flame/40 bg-flame/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-flame-light"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flame" /> Featured</span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">{movie.categoryInfo?.name || 'Cinema'}</span>
          </div>
          <h1 className="font-display text-6xl leading-[0.92] tracking-wide text-white drop-shadow-2xl sm:text-8xl lg:text-[104px]">{movie.title}</h1>
          {movie.tagline && <p className="mt-3 text-lg font-semibold text-flame-light sm:text-xl">{movie.tagline}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-300">
            <span className="flex items-center gap-1 font-bold text-amber-400"><Star size={15} fill="currentColor" /> {Number(movie.rating).toFixed(1)}</span>
            <span>{movie.releaseYear}</span>
            <span className="h-1 w-1 rounded-full bg-zinc-600" />
            <span>{movie.durationMinutes} min</span>
            <span className="h-1 w-1 rounded-full bg-zinc-600" />
            <span>{movie.maturityRating || 'UA-13+'}</span>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-300 sm:text-base">{movie.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/watch/${movie.slug}`} className="btn-primary px-7"><Play size={18} fill="currentColor" /> Watch now</Link>
            <Link to={`/movie/${movie.slug}`} className="btn-secondary px-6"><Plus size={18} /> More details</Link>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between pt-14">
          <div className="flex gap-2">
            {movies.map((item, index) => (
              <button
                key={item._id}
                onClick={() => setActive(index)}
                aria-label={`Show ${item.title}`}
                className={`h-1 rounded-full transition-all duration-500 ${index === active ? 'w-10 bg-flame' : 'w-5 bg-white/25 hover:bg-white/50'}`}
              />
            ))}
          </div>
          <div className="hidden gap-2 sm:flex">
            <button onClick={() => move(-1)} aria-label="Previous" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition hover:border-flame"><ChevronLeft size={18} /></button>
            <button onClick={() => move(1)} aria-label="Next" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition hover:border-flame"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}