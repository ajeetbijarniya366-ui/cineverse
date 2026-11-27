import { NavLink, Outlet } from 'react-router-dom';
import { Bookmark, Clock, Heart, LayoutDashboard, Settings, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/dashboard/favorites', label: 'Favourites', icon: Heart },
  { to: '/dashboard/history', label: 'Watch history', icon: Clock },
  { to: '/profile', label: 'Profile settings', icon: User },
];

export default function DashboardLayout() {
  const { user } = useAuth();
  return (
    <div className="container-x min-h-screen pt-[120px]">
      <div className="mb-8">
        <p className="eyebrow mb-2">Your space</p>
        <h1 className="font-display text-5xl tracking-wide sm:text-6xl">HELLO, {user?.name?.split(' ')[0]?.toUpperCase() || 'MOVIE LOVER'}</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="panel h-fit p-2">
          <nav className="flex flex-col gap-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-flame/15 text-flame-light' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}>
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}