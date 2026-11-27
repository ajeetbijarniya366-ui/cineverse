import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Film, FolderTree, Plus, TrendingUp, Users, Eye } from 'lucide-react';
import api from '../../lib/api.js';
import { Loader } from '../../components/Loader.jsx';

const cards = [
  { key: 'totalMovies', label: 'Total movies', icon: Film, tone: 'from-flame/25 to-flame/5 text-flame-light', to: '/admin/movies' },
  { key: 'totalUsers', label: 'Registered users', icon: Users, tone: 'from-sky-500/25 to-sky-500/5 text-sky-300', to: '/admin/users' },
  { key: 'totalCategories', label: 'Categories', icon: FolderTree, tone: 'from-emerald-500/25 to-emerald-500/5 text-emerald-300', to: '/admin/categories' },
  { key: 'totalViews', label: 'Total views', icon: Eye, tone: 'from-purple-500/25 to-purple-500/5 text-purple-300', to: '/admin/activity' },
];

export default function AdminOverview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/overview').then(({ data: response }) => setData(response.data)).catch(() => setData({ stats: {}, recentActivity: [], popular: [], watchStats: [] }));
  }, []);

  if (!data) return <Loader />;
  const stats = data.stats || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow mb-2">Control room</p><h1 className="font-display text-4xl tracking-wide sm:text-5xl">DASHBOARD OVERVIEW</h1></div>
        <Link to="/admin/movies" className="btn-primary"><Plus size={17} /> Add new movie</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ key, label, icon: Icon, tone, to }) => (
          <Link key={key} to={to} className={`group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br p-5 transition hover:-translate-y-1 hover:border-white/20 ${tone}`}>
            <Icon size={22} />
            <p className="mt-6 text-3xl font-bold text-white">{Number(stats[key] || 0).toLocaleString()}</p>
            <p className="mt-1 text-xs font-semibold text-zinc-400">{label}</p>
            <TrendingUp size={16} className="absolute right-4 top-4 opacity-20 transition group-hover:opacity-60" />
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="panel p-5">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white"><Activity size={16} className="text-flame" /> Recent activity</h2>
          {data.recentActivity?.length ? (
            <div className="space-y-1">
              {data.recentActivity.map((entry) => (
                <div key={entry._id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/[0.03]">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-xs font-bold text-flame-light">{entry.user?.name?.[0]?.toUpperCase() || '?'}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-zinc-200"><span className="text-white">{entry.user?.name || 'Deleted user'}</span> · {entry.type}</p><p className="truncate text-[11px] text-zinc-600">{entry.metadata?.title || JSON.stringify(entry.metadata || {})}</p></div>
                  <span className="shrink-0 text-[10px] text-zinc-600">{new Date(entry.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          ) : <p className="py-10 text-center text-sm text-zinc-600">No activity recorded yet.</p>}
        </section>

        <section className="panel p-5">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white"><TrendingUp size={16} className="text-flame" /> Most watched</h2>
          {data.popular?.length ? (
            <div className="space-y-3">
              {data.popular.map((movie, index) => (
                <div key={movie._id} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-bold text-zinc-600">{index + 1}</span>
                  <img src={movie.poster?.url} alt="" className="h-11 w-8 rounded object-cover" />
                  <p className="min-w-0 flex-1 truncate text-xs font-semibold text-zinc-200">{movie.title}</p>
                  <span className="text-xs font-bold text-amber-400">{Number(movie.views).toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : <p className="py-10 text-center text-sm text-zinc-600">No viewing data yet.</p>}
        </section>
      </div>
    </div>
  );
}