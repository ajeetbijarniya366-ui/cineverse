import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard.jsx';

export default function MovieRow({ title, subtitle, movies = [], moreLink, stats, onLibraryChange }) {
  const trackRef = useRef(null);

  const scroll = (direction) => {
    trackRef.current?.scrollBy({ left: direction * (trackRef.current.clientWidth * 0.82), behavior: 'smooth' });
  };

  if (!movies.length) return null;

  return (
    <section className="container-x py-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {moreLink && <Link to={moreLink} className="hidden text-xs font-bold uppercase tracking-wider text-zinc-500 transition hover:text-flame sm:block">View all</Link>}
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white/5 text-zinc-400 transition hover:border-flame hover:text-white"><ChevronLeft size={17} /></button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white/5 text-zinc-400 transition hover:border-flame hover:text-white"><ChevronRight size={17} /></button>
        </div>
      </div>
      <div ref={trackRef} className="scrollbar-hide -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3">
        {movies.map((movie) => (
          <div key={movie._id} className="w-[158px] shrink-0 snap-start sm:w-[185px] lg:w-[205px]">
            <MovieCard movie={movie} stats={stats} onLibraryChange={onLibraryChange} />
          </div>
        ))}
      </div>
    </section>
  );
}