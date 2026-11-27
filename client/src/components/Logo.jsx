import { Link } from 'react-router-dom';

export default function Logo({ compact = false }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="CINEVERSE home">
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-flame/50 bg-flame/10 transition group-hover:border-flame">
        <span className="absolute inset-0 bg-gradient-to-br from-flame/30 to-transparent" />
        <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.7" className="text-flame" />
          <path d="m10 9 5 3-5 3V9Z" fill="currentColor" className="text-white" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-2xl tracking-[0.12em] text-white transition group-hover:text-flame-light">
          CINE<span className="text-flame">VERSE</span>
        </span>
      )}
    </Link>
  );
}