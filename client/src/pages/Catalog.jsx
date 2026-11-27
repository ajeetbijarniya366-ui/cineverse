import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import MovieCard from '../components/MovieCard.jsx';
import { Loader } from '../components/Loader.jsx';
import api from '../lib/api.js';
import { demoCategories, demoMovies } from '../data/demo.js';
import { useLibrary } from '../context/LibraryContext.jsx';

const genres = ['Action', 'Adventure', 'Animation', 'Comedy', 'Drama', 'Family', 'Fantasy', 'Mystery', 'Romance', 'Science Fiction', 'Thriller'];
const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Japanese'];

export default function Catalog({ seriesOnly = false }) {
  const [params, setParams] = useSearchParams();
  const library = useLibrary();
  const [movies, setMovies] = useState([]);
  const [categories, setCategories] = useState(demoCategories);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [offline, setOffline] = useState(false);

  const filters = useMemo(() => ({
    search: params.get('search') || '',
    category: seriesOnly ? 'web-series' : params.get('category') || '',
    genre: params.get('genre') || '',
    language: params.get('language') || '',
    year: params.get('year') || '',
    minRating: params.get('minRating') || '',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page') || 1),
  }), [params, seriesOnly]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = { ...filters, limit: 18 };
    api.get('/movies', { params: query })
      .then(({ data }) => {
        if (!active) return;
        setMovies(data.data);
        setPagination(data.pagination);
        setOffline(false);
      })
      .catch(() => {
        if (!active) return;
        let list = [...demoMovies];
        if (seriesOnly) list = list.filter((movie) => movie.categoryInfo?.slug === 'web-series');
        if (query.category) list = list.filter((movie) => movie.categoryInfo?.slug === query.category);
        if (query.genre) list = list.filter((movie) => movie.genres?.includes(query.genre));
        if (query.language) list = list.filter((movie) => movie.languages?.includes(query.language));
        if (query.year) list = list.filter((movie) => String(movie.releaseYear) === query.year);
        if (query.minRating) list = list.filter((movie) => movie.rating >= Number(query.minRating));
        if (query.search) list = list.filter((movie) => movie.title.toLowerCase().includes(query.search.toLowerCase()));
        list.sort((a, b) => {
          if (query.sort === 'rating') return b.rating - a.rating;
          if (query.sort === 'views') return b.views - a.views;
          if (query.sort === 'year') return b.releaseYear - a.releaseYear;
          if (query.sort === 'title') return a.title.localeCompare(b.title);
          return b.releaseYear - a.releaseYear;
        });
        setMovies(list);
        setPagination({ page: 1, pages: 1, total: list.length });
        setOffline(true);
      })
      .finally(() => active && setLoading(false));

    api.get('/categories').then(({ data }) => active && setCategories(data.data)).catch(() => {});
    return () => { active = false; };
  }, [filters, seriesOnly]);

  const activeCount = [filters.genre, filters.language, filters.year, filters.minRating].filter(Boolean).length;

  return (
    <div className="container-x min-h-screen pt-[130px]">
      <div className="mb-8">
        <p className="eyebrow mb-2">{seriesOnly ? 'Binge-worthy originals' : 'The complete collection'}</p>
        <h1 className="font-display text-5xl tracking-wide sm:text-7xl">{seriesOnly ? 'WEB SERIES' : 'EXPLORE MOVIES'}</h1>
        <p className="mt-3 text-sm text-zinc-500">{seriesOnly ? 'Serialized stories made for long nights.' : 'Find your next favourite from our growing library.'}</p>
      </div>

      {!seriesOnly && (
        <div className="scrollbar-hide -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
          <button onClick={() => setFilter('category', '')} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${!filters.category ? 'border-flame bg-flame text-white' : 'border-line bg-white/5 text-zinc-400 hover:border-white/25'}`}>All</button>
          {categories.map((category) => (
            <button key={category._id || category.slug} onClick={() => setFilter('category', category.slug)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${filters.category === category.slug ? 'border-flame bg-flame text-white' : 'border-line bg-white/5 text-zinc-400 hover:border-white/25'}`}>{category.name}</button>
          ))}
        </div>
      )}

      <div className="panel mb-8 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input value={filters.search} onChange={(event) => setFilter('search', event.target.value)} placeholder="Search by title, cast or keyword…" className="field pl-10" />
          </div>
          <button onClick={() => setFiltersOpen((open) => !open)} className="btn-secondary justify-center sm:w-auto">
            <SlidersHorizontal size={16} /> Filters {activeCount > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-flame text-[10px]">{activeCount}</span>}
          </button>
        </div>

        {filtersOpen && (
          <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-5 animate-fade-in">
            <select value={filters.genre} onChange={(event) => setFilter('genre', event.target.value)} className="field"><option value="">All genres</option>{genres.map((genre) => <option key={genre}>{genre}</option>)}</select>
            <select value={filters.language} onChange={(event) => setFilter('language', event.target.value)} className="field"><option value="">All languages</option>{languages.map((language) => <option key={language}>{language}</option>)}</select>
            <select value={filters.year} onChange={(event) => setFilter('year', event.target.value)} className="field"><option value="">Any year</option>{['2025', '2024', '2023', '2022', '2021', '2020', '2012', '2010', '2008', '2006'].map((year) => <option key={year}>{year}</option>)}</select>
            <select value={filters.minRating} onChange={(event) => setFilter('minRating', event.target.value)} className="field"><option value="">Any rating</option><option value="8">8.0+</option><option value="7">7.0+</option><option value="6">6.0+</option></select>
            <select value={filters.sort} onChange={(event) => setFilter('sort', event.target.value)} className="field"><option value="newest">Newest first</option><option value="rating">Top rated</option><option value="views">Most watched</option><option value="year">Release year</option><option value="title">Title A-Z</option></select>
            {activeCount > 0 && <button onClick={() => setParams(seriesOnly ? {} : { category: filters.category })} className="text-xs font-bold text-flame sm:col-span-5">Clear all filters</button>}
          </div>
        )}
      </div>

      {offline && <p className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">Demo mode: showing open-licensed sample titles while the API is offline.</p>}

      <div className="mb-5 flex items-center justify-between text-xs text-zinc-600">
        <p>{pagination.total} {pagination.total === 1 ? 'title' : 'titles'} found</p>
        {(filters.search || filters.genre || filters.language) && <button onClick={() => setParams({})} className="flex items-center gap-1 text-flame hover:text-flame-light"><X size={13} /> Clear search</button>}
      </div>

      {loading ? <Loader /> : movies.length ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => <MovieCard key={movie._id} movie={movie} stats={library} onLibraryChange={library.refresh} />)}
          </div>
          {pagination.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button disabled={filters.page <= 1} onClick={() => setFilter('page', String(filters.page - 1))} className="btn-secondary px-4 py-2 disabled:opacity-30">Previous</button>
              <span className="px-3 text-sm text-zinc-400">Page {filters.page} of {pagination.pages}</span>
              <button disabled={filters.page >= pagination.pages} onClick={() => setFilter('page', String(filters.page + 1))} className="btn-secondary px-4 py-2 disabled:opacity-30">Next</button>
            </div>
          )}
        </>
      ) : (
        <div className="panel flex flex-col items-center gap-3 px-6 py-20 text-center">
          <Search size={32} className="text-zinc-700" />
          <h2 className="text-lg font-bold text-white">No titles found</h2>
          <p className="text-sm text-zinc-500">Try a different search or clear your filters.</p>
          <button onClick={() => setParams({})} className="btn-primary mt-2">Reset filters</button>
        </div>
      )}
    </div>
  );
}