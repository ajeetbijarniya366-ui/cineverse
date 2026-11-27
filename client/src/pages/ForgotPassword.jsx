import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import api, { getErrorMessage } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ForgotPassword() {
  const { success, error } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      success(data.message);
      if (data.data?.devToken) setDevToken(data.data.devToken);
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="RESET PASSWORD" subtitle="Enter your email and we'll send you a secure reset link." footer={<Link to="/login" className="inline-flex items-center gap-1.5 text-flame hover:text-flame-light"><ArrowLeft size={14} /> Back to sign in</Link>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="field pl-10" /></div>
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Sending…' : 'Send reset link'}</button>
      </form>
      {devToken && (
        <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] leading-5 text-amber-200">
          Development mode reset link: <Link className="break-all font-bold underline" to={`/reset-password?token=${devToken}`}>Open reset page</Link>
        </div>
      )}
    </AuthShell>
  );
}