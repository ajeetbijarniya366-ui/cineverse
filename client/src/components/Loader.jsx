import { Film } from 'lucide-react';

export function Loader({ label = 'Loading the reel…', full = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-4 text-center ${full ? 'min-h-[60vh]' : 'py-14'}`}>
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-flame/20" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-flame/30 bg-flame/10">
          <Film className="animate-pulse text-flame" size={24} />
        </div>
      </div>
      <p className="text-sm tracking-wide text-zinc-500">{label}</p>
    </div>
  );
}

export const PageLoader = () => <Loader full />;

export default Loader;