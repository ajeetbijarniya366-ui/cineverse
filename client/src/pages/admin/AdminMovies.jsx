import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Eye, Film, Plus, Search, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api.js';
import { Loader } from '../../components/Loader.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const emptyForm = {
  title: '', description: '', tagline: '', category: '', genres: '', language: 'English',
  posterUrl: '', backdropUrl: '',
  languages: 'English', releaseYear: String(new Date().getFullYear()), durationMinutes: '120',
  rating: '8', cast: '', director: '', trailerUrl: '', videoUrl: '', videoProvider: 'hosted',
  maturityRating: 'UA-13+', featured: false, trending: false, status: 'published',
};

export default function AdminMovies() {
  const { success, error } = useToast();
  const [movies, setMovies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [poster, setPoster] = useState(null);
  const [backdrop, setBackdrop] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [uploadConfig, setUploadConfig] = useState({ directUpload: false, maxDirectUploadMb: 450 });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/movies', { params: { search, page, limit: 10, includeDrafts: 'true', sort: 'newest' } }),
      api.get('/admin/categories', { params: { includeInactive: 'true' } }),
    ]).then(([movieResponse, categoryResponse]) => {
      setMovies(movieResponse.data.data);
      setPagination(movieResponse.data.pagination);
      setCategories(categoryResponse.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(load, [page, search]);

  useEffect(() => {
    api.get('/uploads/config').then(({ data }) => setUploadConfig(data.data)).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, category: categories[0]?._id || '' });
    setPoster(null);
    setBackdrop(null);
    setVideoFile(null);
    setFormOpen(true);
  };

  const openEdit = (movie) => {
    setEditing(movie);
    setForm({
      title: movie.title || '', description: movie.description || '', tagline: movie.tagline || '',
      posterUrl: movie.poster?.url || '', backdropUrl: movie.backdrop?.url || '',
      category: typeof movie.category === 'object' ? movie.category?._id : movie.category || '',
      genres: movie.genres?.join(', ') || '', language: movie.language || '',
      languages: movie.languages?.join(', ') || '', releaseYear: String(movie.releaseYear || ''),
      durationMinutes: String(movie.durationMinutes || ''), rating: String(movie.rating || ''),
      cast: movie.cast?.join(', ') || '', director: movie.director || '',
      trailerUrl: movie.trailerUrl || '', videoUrl: movie.videoUrl || '', videoProvider: movie.videoProvider || 'hosted',
      maturityRating: movie.maturityRating || 'UA-13+', featured: Boolean(movie.featured),
      trending: Boolean(movie.trending), status: movie.status || 'published',
    });
    setPoster(null);
    setBackdrop(null);
    setVideoFile(null);
    setFormOpen(true);
  };

  const uploadVideoDirect = async (file) => {
    const { data } = await api.post('/uploads/presign-video', {
      fileName: file.name,
      contentType: file.type || 'video/mp4',
      size: file.size,
    });
    const { uploadUrl, publicUrl, headers } = data.data;
    const response = await fetch(uploadUrl, { method: 'PUT', headers, body: file });
    if (!response.ok) throw new Error(`Video upload failed (${response.status}). Check the R2 bucket CORS settings.`);
    return publicUrl;
  };

  const uploadVideoChunked = async (file) => {
    const started = await api.post('/uploads/video/start', {
      fileName: file.name,
      contentType: file.type || 'video/mp4',
      size: file.size,
    });
    const { uploadId, chunkSize } = started.data.data;
    let uploadUrl = null;

    try {
      for (let offset = 0; offset < file.size; offset += chunkSize) {
        const end = Math.min(offset + chunkSize, file.size);
        const chunk = file.slice(offset, end);
        const response = await api.post(`/uploads/video/chunk/${uploadId}`, chunk, {
          headers: { 'Content-Type': 'application/octet-stream' },
        });
        setUploadProgress(response.data.data.progress || Math.round((end / file.size) * 100));
      }
      const completed = await api.post(`/uploads/video/complete/${uploadId}`, {});
      uploadUrl = completed.data.data.url;
      setUploadProgress(100);
      return uploadUrl;
    } catch (err) {
      await api.delete(`/uploads/video/${uploadId}`).catch(() => {});
      throw err;
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setUploadProgress(0);
    try {
      let finalForm = form;
      if (videoFile) {
        const remoteUrl = uploadConfig.directUpload
          ? await uploadVideoDirect(videoFile)
          : await uploadVideoChunked(videoFile);
        finalForm = { ...form, videoUrl: remoteUrl, videoProvider: 'hosted' };
      }

      const data = new FormData();
      Object.entries(finalForm).forEach(([key, value]) => data.append(key, String(value)));
      if (poster) data.append('poster', poster);
      if (backdrop) data.append('backdrop', backdrop);
      if (editing) await api.put(`/admin/movies/${editing._id}`, data);
      else await api.post('/admin/movies', data);
      success(editing ? 'Movie updated.' : 'Movie created.');
      setFormOpen(false);
      load();
    } catch (err) { error(getErrorMessage(err)); }
    finally { setSaving(false); setUploadProgress(0); }
  };

  const remove = async (movie) => {
    if (!window.confirm(`Delete “${movie.title}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/movies/${movie._id}`);
      success('Movie deleted.');
      load();
    } catch (err) { error(getErrorMessage(err)); }
  };

  const field = (key, label, extra = {}) => (
    <div><label className="label">{label}</label><input value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className="field" {...extra} /></div>
  );

  const inlineMaxMb = Number(import.meta.env.VITE_MAX_UPLOAD_MB || 450);
  const videoMaxMb = uploadConfig.directUpload ? uploadConfig.maxDirectUploadMb : inlineMaxMb;
  const videoHint = uploadConfig.directUpload
    ? 'Large files upload directly from your browser to Cloudflare R2. A 1–2 GB movie will not pass through Render or MongoDB.'
    : `Choose a file to upload (max ${inlineMaxMb} MB). It uploads in small parts, so large files do not time out. This overrides the video URL above.`;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow mb-2">Content library</p><h1 className="font-display text-4xl tracking-wide">MANAGE MOVIES</h1></div>
        <button onClick={openCreate} className="btn-primary"><Plus size={17} /> Add new movie</button>
      </div>

      <div className="panel mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" /><input value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search movies…" className="field pl-10" /></div>
        <span className="text-xs text-zinc-600">{pagination.total} movies</span>
      </div>

      {loading ? <Loader /> : (
        <>
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-[11px] uppercase tracking-wider text-zinc-600"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Year</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Flags</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody>
                {movies.map((movie) => (
                  <tr key={movie._id} className="border-b border-line/60 transition hover:bg-white/[0.02]">
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={movie.poster?.url} alt="" className="h-12 w-9 rounded object-cover" /><div><p className="font-semibold text-white">{movie.title}</p><p className="text-[11px] text-zinc-600">{movie.slug}</p></div></div></td>
                    <td className="px-4 py-3 text-zinc-400">{movie.categoryInfo?.name || movie.category?.name || '—'}</td>
                    <td className="px-4 py-3 text-zinc-400">{movie.releaseYear}</td>
                    <td className="px-4 py-3 font-bold text-amber-400">{Number(movie.rating).toFixed(1)}</td>
                    <td className="px-4 py-3"><div className="flex gap-1">{movie.featured && <span className="rounded bg-flame/15 px-1.5 py-0.5 text-[10px] font-bold text-flame-light">Featured</span>}{movie.trending && <span className="rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-bold text-purple-300">Trending</span>}{movie.status === 'draft' && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-zinc-400">Draft</span>}</div></td>
                    <td className="px-4 py-3"><div className="flex justify-end gap-1"><Link to={`/movie/${movie.slug}`} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-white" title="View"><Eye size={15} /></Link><button onClick={() => openEdit(movie)} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-flame" title="Edit"><Edit size={15} /></button><button onClick={() => remove(movie)} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-red-500/10 hover:text-red-400" title="Delete"><Trash2 size={15} /></button></div></td>
                  </tr>
                ))}
                {!movies.length && <tr><td colSpan={6} className="px-4 py-16 text-center text-sm text-zinc-600">No movies found.</td></tr>}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && <div className="mt-5 flex items-center justify-center gap-3"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-secondary !py-2 text-xs">Previous</button><span className="text-xs text-zinc-500">Page {page} / {pagination.pages}</span><button disabled={page >= pagination.pages} onClick={() => setPage(page + 1)} className="btn-secondary !py-2 text-xs">Next</button></div>}
        </>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-[160] flex items-start justify-center overflow-y-auto bg-black/85 p-4 py-10 backdrop-blur-md animate-fade-in">
          <form onSubmit={submit} className="w-full max-w-4xl rounded-2xl border border-line bg-panel p-6 shadow-2xl animate-fade-up">
            <div className="mb-6 flex items-center justify-between"><div><p className="eyebrow mb-1">{editing ? 'Edit title' : 'New title'}</p><h2 className="font-display text-3xl tracking-wide">{editing ? editing.title : 'ADD MOVIE'}</h2></div><button type="button" onClick={() => setFormOpen(false)} className="text-zinc-500 hover:text-white"><X size={22} /></button></div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {field('title', 'Title *', { required: true })}
              {field('tagline', 'Tagline')}
              <div><label className="label">Category *</label><select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="field"><option value="">Select…</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></div>
              <div className="sm:col-span-2 lg:col-span-3"><label className="label">Description</label><textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="field resize-none" /></div>
              {field('genres', 'Genres (comma separated)')}
              {field('language', 'Primary language')}
              {field('languages', 'All languages (comma separated)')}
              {field('releaseYear', 'Release year *', { type: 'number', required: true })}
              {field('durationMinutes', 'Duration (minutes)', { type: 'number' })}
              {field('rating', 'Rating (0-10)', { type: 'number', step: '0.1', min: '0', max: '10' })}
              {field('cast', 'Cast (comma separated)')}
              {field('director', 'Director')}
              {field('trailerUrl', 'Trailer URL')}
              {field('videoUrl', 'Authorized video URL')}
              <div>
                <label className="label">Upload video file</label>
                <input type="file" accept="video/mp4,video/webm,video/quicktime,video/x-matroska" onChange={(event) => setVideoFile(event.target.files?.[0] || null)} className="field !py-2" />
                <p className="mt-1 text-[10px] text-zinc-600">
                  {videoFile
                    ? `Selected: ${videoFile.name} (${(videoFile.size / 1024 / 1024).toFixed(1)} MB) — ${uploadConfig.directUpload ? 'uploads directly on submit' : 'uploads in 8 MB parts on submit'} (max ${videoMaxMb} MB).`
                    : videoHint}
                </p>
              </div>
              <div><label className="label">Video provider</label><select value={form.videoProvider} onChange={(event) => setForm({ ...form, videoProvider: event.target.value })} className="field"><option value="hosted">Hosted / CDN</option><option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="external">External</option></select></div>
              {field('maturityRating', 'Maturity rating')}
              <div><label className="label">Status</label><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="field"><option value="published">Published</option><option value="draft">Draft</option></select></div>
              {field('posterUrl', 'Poster image URL')}
              {field('backdropUrl', 'Backdrop image URL')}
              <div><label className="label">Upload poster</label><input type="file" accept="image/*" onChange={(event) => setPoster(event.target.files?.[0] || null)} className="field !py-2" /><p className="mt-1 text-[10px] text-zinc-600">Stored in MongoDB. Overrides the poster URL above.</p></div>
              <div><label className="label">Upload backdrop</label><input type="file" accept="image/*" onChange={(event) => setBackdrop(event.target.files?.[0] || null)} className="field !py-2" /></div>
              <div className="flex items-end gap-5 pb-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-zinc-300"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} className="accent-red-500" /> Featured</label>
                <label className="flex items-center gap-2 text-xs font-semibold text-zinc-300"><input type="checkbox" checked={form.trending} onChange={(event) => setForm({ ...form, trending: event.target.checked })} className="accent-red-500" /> Trending</label>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
              {saving && uploadProgress > 0 && <span className="mr-auto text-xs font-semibold text-amber-400">Uploading video… {uploadProgress}%</span>}
              <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">Cancel</button>
              <button disabled={saving} className="btn-primary"><Film size={16} /> {saving ? (uploadProgress > 0 ? `Uploading… ${uploadProgress}%` : 'Saving…') : editing ? 'Update movie' : 'Create movie'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}