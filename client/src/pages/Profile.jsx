import { useState } from 'react';
import { Camera, Lock, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api, { getErrorMessage } from '../lib/api.js';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { success, error } = useToast();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', avatar: user?.avatar || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profile);
      success('Profile updated successfully.');
    } catch (err) { error(getErrorMessage(err)); }
    finally { setSavingProfile(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setSavingPassword(true);
    try {
      const { data } = await api.post('/auth/change-password', passwords);
      success(data.message);
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) { error(getErrorMessage(err)); }
    finally { setSavingPassword(false); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="panel h-fit p-6">
        <h2 className="section-title mb-6">Profile details</h2>
        <div className="mb-7 flex items-center gap-4">
          <div className="relative grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-flame/30 bg-gradient-to-br from-flame/30 to-purple-700/30 text-2xl font-bold">
            {profile.avatar ? <img src={profile.avatar} alt="Avatar" className="h-full w-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
            <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-tl-lg bg-flame"><Camera size={14} /></span>
          </div>
          <div><p className="font-bold text-white">{user?.name}</p><p className="text-xs capitalize text-zinc-500">{user?.role} account</p></div>
        </div>
        <div className="space-y-4">
          <div><label className="label">Full name</label><input required value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="field" /></div>
          <div><label className="label">Email address</label><input type="email" required value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} className="field" /></div>
          <div><label className="label">Avatar URL</label><input value={profile.avatar} onChange={(event) => setProfile({ ...profile, avatar: event.target.value })} placeholder="https://…" className="field" /></div>
        </div>
        <button disabled={savingProfile} className="btn-primary mt-6"><Save size={16} /> {savingProfile ? 'Saving…' : 'Save changes'}</button>
      </form>

      <div className="space-y-6">
        <form onSubmit={savePassword} className="panel p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white"><Lock size={18} className="text-flame" /> Change password</h2>
          <p className="mt-2 text-sm text-zinc-500">Use a unique password you have not used elsewhere.</p>
          <div className="mt-5 space-y-4">
            <div><label className="label">Current password</label><input type="password" required value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} className="field" /></div>
            <div><label className="label">New password</label><input type="password" required minLength={8} value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} className="field" /></div>
          </div>
          <button disabled={savingPassword} className="btn-primary mt-6">{savingPassword ? 'Updating…' : 'Update password'}</button>
        </form>

        <div className="panel p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white"><ShieldCheck size={18} className="text-emerald-400" /> Account security</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-line pb-3"><span className="text-zinc-500">Account status</span><span className="font-semibold capitalize text-emerald-400">{user?.status || user?.isActive}</span></div>
            <div className="flex justify-between border-b border-line pb-3"><span className="text-zinc-500">Role</span><span className="font-semibold capitalize text-white">{user?.role}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Member since</span><span className="font-semibold text-white">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}