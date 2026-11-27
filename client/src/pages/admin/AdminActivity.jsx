import { useEffect, useState } from 'react';
import { Activity, Clock, Monitor, User } from 'lucide-react';
import api from '../../lib/api.js';
import { Loader } from '../../components/Loader.jsx';

export default function AdminActivity() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/activity', { params: { limit: 100 } }).then(({ data }) => setItems(data.data.items)).catch(() => setItems([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6"><p className="eyebrow mb-2">Audit trail</p><h1 className="font-display text-4xl tracking-wide">USER ACTIVITY</h1></div>
      {loading ? <Loader /> : items.length ? (
        <div className="panel divide-y divide-line/60">
          {items.map((entry) => (
            <div key={entry._id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-flame/10 text-flame-light"><Activity size={16} /></span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white"><span className="capitalize">{entry.type}</span> · {entry.user?.name || 'Deleted user'}</p>
                  <p className="mt-1 break-all text-xs text-zinc-600">{entry.metadata?.title || Object.entries(entry.metadata || {}).map(([key, value]) => `${key}: ${value}`).join(', ') || 'No details'}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-700"><span className="flex items-center gap-1"><User size={12} /> {entry.user?.email || '—'}</span><span className="flex items-center gap-1"><Monitor size={12} /> {(entry.userAgent || 'Unknown').slice(0, 70)}</span></div>
                </div>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-zinc-600 sm:justify-end"><Clock size={12} /> {new Date(entry.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      ) : <div className="panel px-6 py-20 text-center text-sm text-zinc-600">No activity recorded yet.</div>}
    </div>
  );
}