import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clapperboard, Film, Layers, Sparkles, Sun, Zap } from 'lucide-react';
import api from '../lib/api.js';
import { demoCategories } from '../data/demo.js';

const icons = [Film, Sparkles, Sun, Zap, Layers, Clapperboard];

export default function Categories() {
  const [categories, setCategories] = useState(demoCategories);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
  }, []);

  return (
    <div className="container-x min-h-screen pt-[130px]">
      <p className="eyebrow mb-2">Pick your universe</p>
      <h1 className="font-display text-5xl tracking-wide sm:text-7xl">CATEGORIES</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-500">From blockbuster worlds to intimate originals, explore stories by the place they call home.</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => {
          const Icon = icons[index % icons.length];
          return (
            <Link
              key={category._id || category.slug}
              to={category.slug === 'web-series' ? '/series' : `/movies?category=${category.slug}`}
              className="group relative min-h-[210px] overflow-hidden rounded-3xl border border-line bg-panel p-7 transition duration-500 hover:-translate-y-1.5 hover:border-white/20"
            >
              <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-20 blur-3xl transition duration-500 group-hover:opacity-40" style={{ background: category.accent }} />
              <Icon size={32} style={{ color: category.accent }} />
              <h2 className="mt-10 font-display text-3xl tracking-wide text-white">{category.name}</h2>
              <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-500">{category.description || 'Explore a curated collection of stories.'}</p>
              <span className="mt-5 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-zinc-500 transition group-hover:text-flame">{category.movieCount ?? 0} titles <ArrowRight size={14} /></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}