import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Film, FolderTree, LayoutDashboard, Menu, Settings, Users, Activity, X, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/movies', label: 'Movies', icon: Film },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/activity', label: 'Activity', icon: Activity },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink pt-[72px]">
      <div className="flex min-h-[calc(100vh-72px)]">
        <aside className={`fixed bottom-0 left-0 top-[72px] z-40 w-64 border-r border-line bg-panel/95 p-4 backdrop-blur-xl transition-transform lg:sticky lg:top-[72px] lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="mb-6 flex items-center justify-between px-2">
            <div>
              <p className="font-display text-xl tracking-wider text-white">ADMIN CONSOLE</p>
              <p className="text-[11px] text-zinc-600">CINEVERSE control room</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-zinc-500 lg:hidden"><X size={18} /></button>
          </div>
          <nav className="flex flex-col gap-1">
            {nav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-flame/15 text-flame-light' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon size={17} /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="absolute inset-x-4 bottom-4 rounded-xl border border-line bg-black/30 p-3">
            <p className="truncate text-xs font-bold text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-zinc-600">{user?.email}</p>
          </div>
        </aside>

        {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

        <main className="min-w-0 flex-1">
          <div className="sticky top-[72px] z-20 flex items-center gap-3 border-b border-line bg-ink/90 px-4 py-3 backdrop-blur-xl sm:px-6">
            <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-zinc-300 lg:hidden"><Menu size={17} /></button>
            <p className="text-sm font-semibold text-zinc-400">Content & platform management</p>
            <Link to="/" className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-white"><ArrowLeft size={14} /> Back to site</Link>
          </div>
          <div className="p-4 sm:p-6 lg:p-8"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}