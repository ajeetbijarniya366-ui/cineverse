import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import api, { getErrorMessage } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) return error('Passwords do not match.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token: params.get('token'), password: form.password });
      success(data.message);
      navigate('/login', { replace: true });
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="NEW PASSWORD" subtitle="Choose a strong password for your account." footer={<Link to="/login" className="font-bold text-flame hover:text-flame-light">Back to sign in</Link>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">New password</label>
          <div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input type="password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="field pl-10" placeholder="At least 8 characters" /></div>
        </div>
        <div>
          <label className="label">Confirm password</label>
          <div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input type="password" required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} className="field pl-10" placeholder="Repeat new password" /></div>
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Updating…' : 'Set new password'}</button>
      </form>
    </AuthShell>
  );
}