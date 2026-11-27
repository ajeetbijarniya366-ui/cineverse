import { Link } from 'react-router-dom';
import { Clapperboard, Sparkles } from 'lucide-react';
import Logo from './Logo.jsx';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-28">
      <div className="absolute inset-0">
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-flame/10 blur-[120px]" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />
        <Clapperboard size={520} className="absolute -right-24 top-1/4 rotate-12 text-white/[0.015]" strokeWidth={0.5} />
        <Sparkles size={280} className="absolute left-1/4 top-10 text-white/[0.02]" strokeWidth={0.5} />
      </div>
      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-7 text-center"><div className="inline-block"><Logo /></div></div>
        <div className="panel p-6 shadow-2xl sm:p-8">
          <h1 className="font-display text-4xl tracking-wide text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-6 text-zinc-500">{subtitle}</p>}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 border-t border-line pt-5 text-center text-sm text-zinc-500">{footer}</div>}
        </div>
      </div>
    </div>
  );
}