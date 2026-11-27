import { Link } from 'react-router-dom';
import { ArrowLeft, Clapperboard } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-screen flex-col items-center justify-center text-center">
      <Clapperboard size={72} className="text-flame/40" strokeWidth={1} />
      <p className="mt-6 font-display text-8xl tracking-wider text-white">404</p>
      <h1 className="mt-2 text-xl font-bold text-zinc-300">This scene doesn't exist.</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-600">The page you're looking for may have been moved, deleted, or never made it past the editing room.</p>
      <Link to="/" className="btn-primary mt-7"><ArrowLeft size={16} /> Back to home</Link>
    </div>
  );
}