import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Loader } from '../components/Loader.jsx';
import api from '../lib/api.js';
import { useLibrary } from '../context/LibraryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function History() {
  const library = useLibrary();
  const { success, error } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/library/history').then(({ data }) => setItems(data.data.items || [])).catch(() => setItems([])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const clear = async () => {
    try {
      await api.delete('/library/history');
      success('Watch history cleared.');
      load();
      library.refresh();
    } catch (err) { error(err.response?.data?.message || 'Could not clear history.'); }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="section-title">Watch history</h2>
        {items.length > 0 && <button onClick={clear} className="btn-secondary !py-2 text-xs text-red-300"><Trash2 size={14} /> Clear all</button>}
      </div>
      {items.length ? (
        <div className="space-y-3">
          {items.map(({ movie, progressSeconds, durationSeconds, completed, lastWatchedAt }) => {
            const percent = durationSeconds ? Math.min(100, Math.round((progressSeconds / durationSeconds) * 100)) : 0;
            return (
              <div key={movie._id} className="panel flex items-center gap-4 p-3">
                <img src={movie.poster?.url} alt="" className="h-20 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <Link to={`/movie/${movie.slug}`} className="truncate text-sm font-bold text-white hover:text-flame">{movie.title}</Link>
                  <p className="mt-1 text-xs text-zinc-500">{new Date(lastWatchedAt).toLocaleString()} · {completed ? 'Completed' : `${percent}% watched`}</p>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-flame" style={{ width: `${completed ? 100 : percent}%` }} /></div>
                </div>
                <Link to={`/watch/${movie.slug}`} className="btn-secondary !px-3 !py-2 text-xs">Resume</Link>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="panel px-6 py-16 text-center">
          <p className="text-base font-bold text-white">No watch history yet</p>
          <p className="mt-2 text-sm text-zinc-500">Start watching to build your history and resume points.</p>
          <Link to="/movies" className="btn-primary mt-5">Browse movies</Link>
        </div>
      )}
    </div>
  );
}