import { Link } from 'react-router-dom';
import { Github, Instagram, Twitter } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-black/40">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500">A cinematic universe of authorized stories. Discover, stream and keep the films that move you.</p>
          <div className="mt-5 flex gap-2">
            {[Twitter, Instagram, Github].map((Icon, index) => (
              <a key={index} href="#" aria-label="Social link" className="grid h-9 w-9 place-items-center rounded-lg border border-line text-zinc-500 transition hover:border-flame hover:text-flame"><Icon size={16} /></a>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white">Explore</p>
          <div className="flex flex-col gap-2.5 text-sm text-zinc-500">
            <Link to="/movies" className="hover:text-flame">All movies</Link>
            <Link to="/series" className="hover:text-flame">Web series</Link>
            <Link to="/categories" className="hover:text-flame">Categories</Link>
            <Link to="/my-list" className="hover:text-flame">My list</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white">Account</p>
          <div className="flex flex-col gap-2.5 text-sm text-zinc-500">
            <Link to="/profile" className="hover:text-flame">Profile</Link>
            <Link to="/dashboard" className="hover:text-flame">Dashboard</Link>
            <Link to="/login" className="hover:text-flame">Sign in</Link>
            <Link to="/register" className="hover:text-flame">Create account</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white">About</p>
          <p className="text-sm leading-relaxed text-zinc-500">Demo titles use open-licensed media. All other names and artwork remain the property of their owners.</p>
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="container-x flex flex-col justify-between gap-2 py-5 text-xs text-zinc-600 sm:flex-row">
          <p>© {new Date().getFullYear()} CINEVERSE. Crafted for story lovers.</p>
          <p>Privacy · Terms · Content licensing</p>
        </div>
      </div>
    </footer>
  );
}