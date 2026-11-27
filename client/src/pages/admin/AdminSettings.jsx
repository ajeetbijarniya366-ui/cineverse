import { useEffect, useState } from 'react';
import { CheckCircle2, Cloud, KeyRound, Mail, Server, XCircle } from 'lucide-react';
import api from '../../lib/api.js';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => setSettings(data.data)).catch(() => setSettings({}));
  }, []);

  const rows = [
    { icon: Cloud, label: 'Cloudinary media uploads', value: settings?.cloudinaryConfigured, hint: 'Add credentials in server/.env to enable poster and backdrop uploads.' },
    { icon: Mail, label: 'Password reset email', value: settings?.smtpConfigured, hint: 'Add SMTP credentials in server/.env to send reset links.' },
    { icon: Server, label: 'Runtime environment', value: true, hint: settings?.nodeEnv || 'development' },
    { icon: KeyRound, label: 'JWT authentication', value: true, hint: 'Set a strong JWT_SECRET before deployment.' },
  ];

  return (
    <div>
      <div className="mb-6"><p className="eyebrow mb-2">Platform</p><h1 className="font-display text-4xl tracking-wide">SETTINGS</h1></div>
      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map(({ icon: Icon, label, value, hint }) => (
          <div key={label} className="panel p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-flame-light"><Icon size={18} /></span><p className="text-sm font-bold text-white">{label}</p></div>
              {value ? <CheckCircle2 size={18} className="text-emerald-400" /> : <XCircle size={18} className="text-zinc-600" />}
            </div>
            <p className="mt-4 text-xs leading-6 text-zinc-500">{hint}</p>
          </div>
        ))}
      </div>
      <div className="panel mt-6 p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-white">Deployment checklist</h2>
        <ul className="mt-4 space-y-2 text-sm leading-7 text-zinc-500">
          <li>• Set MONGODB_URI to your MongoDB Atlas cluster.</li>
          <li>• Generate a long random JWT_SECRET and set NODE_ENV=production.</li>
          <li>• Configure Cloudinary and a licensed video CDN.</li>
          <li>• Set CLIENT_URL to your Vercel domain for CORS and cookies.</li>
          <li>• Add custom domain DNS records and enforce HTTPS.</li>
        </ul>
      </div>
    </div>
  );
}