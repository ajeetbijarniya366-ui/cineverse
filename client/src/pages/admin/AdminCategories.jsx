import { useEffect, useState } from 'react';
import { Edit, FolderTree, Plus, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api.js';
import { Loader } from '../../components/Loader.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const empty = { name: '', slug: '', description: '', icon: 'Film', accent: '#ef4444', isActive: true };

export default function AdminCategories() {
  const { success, error } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/admin/categories', { params: { includeInactive: 'true' } }).then(({ data }) => setCategories(data.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) await api.put(`/admin/categories/${editing._id}`, form);
      else await api.post('/admin/categories', form);
      success(editing ? 'Category updated.' : 'Category created.');
      setFormOpen(false);
      load();
    } catch (err) { error(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete category “${category.name}”?`)) return;
    try { await api.delete(`/admin/categories/${category._id}`); success('Category deleted.'); load(); }
    catch (err) { error(getErrorMessage(err)); }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow mb-2">Organization</p><h1 className="font-display text-4xl tracking-wide">MANAGE CATEGORIES</h1></div>
        <button onClick={() => { setEditing(null); setForm(empty); setFormOpen(true); }} className="btn-primary"><Plus size={17} /> Add category</button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div key={category._id} className="panel p-5">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: `${category.accent}22`, color: category.accent }}><FolderTree size={20} /></span>
                <div className="flex gap-1"><button onClick={() => { setEditing(category); setForm({ ...category }); setFormOpen(true); }} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:text-flame"><Edit size={15} /></button><button onClick={() => remove(category)} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:text-red-400"><Trash2 size={15} /></button></div>
              </div>
              <h3 className="mt-5 text-lg font-bold text-white">{category.name}</h3>
              <p className="mt-1 text-xs text-zinc-600">/{category.slug}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-500">{category.description || 'No description provided.'}</p>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs"><span className="text-zinc-500">{category.movieCount ?? 0} movies</span><span className={category.isActive ? 'text-emerald-400' : 'text-zinc-600'}>{category.isActive ? 'Active' : 'Inactive'}</span></div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-[160] grid place-items-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md animate-fade-in">
          <form onSubmit={submit} className="w-full max-w-lg rounded-2xl border border-line bg-panel p-6 shadow-2xl animate-fade-up">
            <div className="mb-6 flex items-center justify-between"><h2 className="font-display text-3xl tracking-wide">{editing ? 'EDIT CATEGORY' : 'ADD CATEGORY'}</h2><button type="button" onClick={() => setFormOpen(false)} className="text-zinc-500 hover:text-white"><X size={22} /></button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Name</label><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field" /></div>
              <div><label className="label">Slug</label><input value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} placeholder="auto-generated" className="field" /></div>
              <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="field resize-none" /></div>
              <div><label className="label">Icon name</label><input value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })} className="field" /></div>
              <div><label className="label">Accent colour</label><input type="color" value={form.accent} onChange={(event) => setForm({ ...form, accent: event.target.value })} className="field !h-12 !p-1" /></div>
              <label className="flex items-center gap-2 text-xs font-semibold text-zinc-300 sm:col-span-2"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="accent-red-500" /> Active</label>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5"><button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">Cancel</button><button disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save category'}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}