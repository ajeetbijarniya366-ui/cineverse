import { Link } from 'react-router-dom';
import { Bookmark, Clock, Film, Heart, Play, Sparkles } from 'lucide-react';
import LibraryGrid from '../components/LibraryGrid.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLibrary } from '../context/LibraryContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const library = useLibrary();

  const cards = [
    { label: 'Watchlist', value: library.watchlist.length, icon: Bookmark, to: '/dashboard/watchlist', tone: 'text-flame' },
    { label: 'Favourites', value: library.favorites.length, icon: Heart, to: '/dashboard/favorites', tone: 'text-rose-400' },
    { label: 'Titles watched', value: library.history.length, icon: Film, to: '/dashboard/history', tone: 'text-sky-400' },
    { label: 'Continue watching', value: library.history.filter((entry) => !entry.completed && entry.progressSeconds > 0).length, icon: Play, to: '/dashboard/history', tone: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, to, tone }) => (
          <Link key={label} to={to} className="panel group flex items-center gap-4 p-5 transition hover:border-flame/30">
            <span className={`grid h-11 w-11 place-items-center rounded-xl bg-white/5 ${tone}`}><Icon size={20} /></span>
            <div><p className="text-2xl font-bold text-white">{value}</p><p className="text-xs text-zinc-500">{label}</p></div>
          </Link>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-flame/20 bg-gradient-to-r from-flame/10 to-transparent p-6">
        <Sparkles className="absolute right-6 top-6 text-flame/30" size={40} />
        <p className="eyebrow mb-2">Member since {new Date(user?.createdAt || Date.now()).getFullYear()}</p>
        <p className="text-sm leading-7 text-zinc-400">Pick up where you left off or discover something new. Your library travels with you across every device.</p>
        <Link to="/movies" className="btn-primary mt-4">Discover titles</Link>
      </div>

      <LibraryGrid endpoint="/library/history" title="Recently watched" emptyText="Titles you watch will appear here so you can resume anytime." />
    </div>
  );
}