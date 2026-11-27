import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LayoutDashboard, LogOut, Menu, Search, User, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../lib/api.js';
import { demoMovies } from '../data/demo.js';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/series', label: 'Web Series' },
  { to: '/categories', label: 'Categories' },
  { to: '/my-list', label: 'My List' },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const searchRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    searchRef.current?.focus();
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) return setResults([]);
      try {
        const { data } = await api.get('/movies', { params: { search: query, limit: 6 } });
        setResults(data.data);
      } catch {
        const term = query.toLowerCase();
        setResults(demoMovies.filter((movie) => movie.title.toLowerCase().includes(term)).slice(0, 6));
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const navClass = ({ isActive }) => `relative px-1 py-2 text-sm font-semibold transition ${isActive ? 'text-white' : 'text-zinc-400 hover:text-white'}`;

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition duration-500 ${scrolled ? 'border-b border-white/5 bg-ink/90 backdrop-blur-xl' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
        <div className="container-x flex h-[72px] items-center gap-8">
          <Logo />

          <nav className="hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {({ isActive }) => <>
                  {link.label}
                  {isActive && <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-flame" />}
                </>}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 transition hover:border-flame hover:text-white"><Search size={18} /></button>

            {isAuthenticated ? (
              <div className="relative hidden sm:block">
                <button onClick={() => setUserOpen((open) => !open)} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1 pl-2 transition hover:border-white/25">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-flame to-red-700 text-xs font-bold text-white">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
                  <span className="hidden max-w-24 truncate text-xs font-semibold text-zinc-200 md:block">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} className="text-zinc-500" />
                </button>
                {userOpen && (
                  <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-line bg-panel p-1.5 shadow-2xl animate-fade-in">
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="truncate text-sm font-bold">{user?.name}</p>
                      <p className="truncate text-xs text-zinc-500">{user?.email}</p>
                    </div>
                    <Link to="/dashboard" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5 hover:text-white"><LayoutDashboard size={16} /> Dashboard</Link>
                    <Link to="/profile" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5 hover:text-white"><User size={16} /> My profile</Link>
                    {isAdmin && <Link to="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-flame-light hover:bg-flame/10"><Bell size={16} /> Admin panel</Link>}
                    <button onClick={logout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-zinc-300 hover:bg-white/5 hover:text-white"><LogOut size={16} /> Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="px-3 text-sm font-semibold text-zinc-300 transition hover:text-white">Sign in</Link>
                <Link to="/register" className="btn-primary px-4 py-2.5">Get started</Link>
              </div>
            )}

            <button onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle menu" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white lg:hidden">
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/5 bg-ink/98 px-4 py-4 lg:hidden animate-fade-in">
            <nav className="flex flex-col gap-1">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `rounded-lg px-3 py-3 text-sm font-semibold ${isActive ? 'bg-flame/10 text-flame-light' : 'text-zinc-400'}`}>{link.label}</NavLink>
              ))}
              {isAdmin && <Link to="/admin" className="rounded-lg px-3 py-3 text-sm font-semibold text-flame-light">Admin panel</Link>}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className="btn-secondary">Profile</Link>
                  <button onClick={logout} className="btn-primary">Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary">Sign in</Link>
                  <Link to="/register" className="btn-primary">Get started</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {searchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/80 px-4 pt-24 backdrop-blur-md animate-fade-in" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <Search size={20} className="text-flame" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setSearchOpen(false);
                  if (event.key === 'Enter' && results[0]) navigate(`/movie/${results[0].slug}`);
                }}
                placeholder="Search movies, genres, cast…"
                className="flex-1 bg-transparent text-base text-white placeholder:text-zinc-600"
              />
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="text-zinc-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {query.length < 2 ? (
                <p className="px-4 py-10 text-center text-sm text-zinc-600">Start typing to discover something great.</p>
              ) : results.length ? (
                results.map((movie) => (
                  <Link key={movie._id} to={`/movie/${movie.slug}`} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-white/5">
                    <img src={movie.poster?.url} alt="" className="h-14 w-10 rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{movie.title}</p>
                      <p className="text-xs text-zinc-500">{movie.releaseYear} · {movie.categoryInfo?.name}</p>
                    </div>
                    <span className="text-xs font-bold text-amber-400">★ {Number(movie.rating).toFixed(1)}</span>
                  </Link>
                ))
              ) : (
                <p className="px-4 py-10 text-center text-sm text-zinc-500">No titles matched “{query}”.</p>
              )}
            </div>
            <div className="border-t border-line px-5 py-3 text-[11px] text-zinc-600">Press Enter to open the first result · Esc to close</div>
          </div>
        </div>
      )}
    </>
  );
}