import { useEffect, useState } from 'react';
import { Search, Shield, Trash2, UserCog } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api.js';
import { Loader } from '../../components/Loader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminUsers() {
  const { success, error } = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/users', { params: { search, page, limit: 10 } }).then(({ data }) => {
      setUsers(data.data);
      setPagination(data.pagination);
    }).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, [search, page]);

  const update = async (user, patch) => {
    try {
      const { data } = await api.put(`/admin/users/${user._id}`, patch);
      setUsers((items) => items.map((item) => (item._id === user._id ? { ...item, ...data.data.user } : item)));
      success('User updated.');
    } catch (err) { error(getErrorMessage(err)); }
  };

  const remove = async (user) => {
    if (!window.confirm(`Delete ${user.name}'s account?`)) return;
    try { await api.delete(`/admin/users/${user._id}`); success('User deleted.'); load(); }
    catch (err) { error(getErrorMessage(err)); }
  };

  return (
    <div>
      <div className="mb-6"><p className="eyebrow mb-2">Access control</p><h1 className="font-display text-4xl tracking-wide">MANAGE USERS</h1></div>
      <div className="panel mb-5 p-4">
        <div className="relative max-w-md"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search by name or email…" className="field pl-10" /></div>
      </div>
      {loading ? <Loader /> : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line text-[11px] uppercase tracking-wider text-zinc-600"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-line/60 hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-flame/40 to-purple-700/30 text-xs font-bold">{user.name?.[0]?.toUpperCase()}</span><div><p className="font-semibold text-white">{user.name}</p><p className="text-[11px] text-zinc-600">{user.email}</p></div></div></td>
                  <td className="px-4 py-3"><select value={user.role} onChange={(event) => update(user, { role: event.target.value })} className="rounded-lg border border-line bg-black/40 px-2.5 py-1.5 text-xs text-zinc-300"><option value="user">User</option><option value="admin">Admin</option></select></td>
                  <td className="px-4 py-3"><button onClick={() => update(user, { isActive: user.isActive === 'active' ? 'suspended' : 'active' })} className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${user.isActive === 'active' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>{user.isActive}</button></td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-1"><span className="grid h-8 w-8 place-items-center text-zinc-700" title="User details"><UserCog size={15} /></span><button disabled={user._id === currentUser?._id} onClick={() => remove(user)} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-20"><Trash2 size={15} /></button></div></td>
                </tr>
              ))}
              {!users.length && <tr><td colSpan={5} className="px-4 py-16 text-center text-sm text-zinc-600">No users found.</td></tr>}
            </tbody>
          </table>
          {pagination.pages > 1 && <div className="flex items-center justify-center gap-3 border-t border-line py-4"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-secondary !py-2 text-xs">Previous</button><span className="text-xs text-zinc-500">Page {page} / {pagination.pages}</span><button disabled={page >= pagination.pages} onClick={() => setPage(page + 1)} className="btn-secondary !py-2 text-xs">Next</button></div>}
        </div>
      )}
      <p className="mt-4 flex items-center gap-2 text-xs text-zinc-600"><Shield size={14} /> Role changes take effect on the user's next session check.</p>
    </div>
  );
}