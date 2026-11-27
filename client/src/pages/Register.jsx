import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../lib/api.js';

export default function Register() {
  const { register } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) return error('Passwords do not match.');
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      success('Your CINEVERSE account is ready.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="JOIN CINEVERSE"
      subtitle="Create your free account and start building your library."
      footer={<>Already a member? <Link to="/login" className="font-bold text-flame hover:text-flame-light">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <div className="relative"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" className="field pl-10" /></div>
        </div>
        <div>
          <label className="label">Email address</label>
          <div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" className="field pl-10" /></div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input type={showPassword ? 'text' : 'password'} required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" className="field px-10" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-white" aria-label="Toggle password">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
        </div>
        <div>
          <label className="label">Confirm password</label>
          <div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input type={showPassword ? 'text' : 'password'} required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} placeholder="Repeat your password" className="field pl-10" /></div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-5 text-center text-[11px] leading-5 text-zinc-600">By joining, you agree to use only authorized content and respect all licensing terms.</p>
    </AuthShell>
  );
}