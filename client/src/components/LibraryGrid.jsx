import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from './MovieCard.jsx';
import { Loader } from './Loader.jsx';
import api from '../lib/api.js';
import { useLibrary } from '../context/LibraryContext.jsx';

export default function LibraryGrid({ endpoint, title, emptyText }) {
  const library = useLibrary();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get(endpoint)
      .then(({ data }) => setItems(data.data.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, [endpoint]);

  if (loading) return <Loader />;
  if (!items.length) return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
      <p className="text-base font-bold text-white">Nothing here yet</p>
      <p className="text-sm text-zinc-500">{emptyText}</p>
      <Link to="/movies" className="btn-primary mt-2">Explore movies</Link>
    </div>
  );

  const movies = items.map((item) => item.movie || item);

  return (
    <div>
      <h2 className="section-title mb-5">{title} <span className="text-base font-sans font-normal text-zinc-600">({movies.length})</span></h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {movies.map((movie) => <MovieCard key={itemId(movie)} movie={movie} stats={library} onLibraryChange={() => { library.refresh(); load(); }} />)}
      </div>
    </div>
  );
}

const itemId = (movie) => movie._id || movie.id || movie.slug;