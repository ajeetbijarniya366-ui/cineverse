import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, LoaderCircle, ShieldCheck } from 'lucide-react';
import api from '../lib/api.js';
import { demoMovies } from '../data/demo.js';
import { useLibrary } from '../context/LibraryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const FALLBACK_VIDEO = 'https://media.w3.org/2010/05/sintel/trailer.webm';
const FALLBACK_VIDEO_2 = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm';

export default function Watch() {
  const { slug } = useParams();
  const library = useLibrary();
  const { error } = useToast();
  const videoRef = useRef(null);
  const savedRef = useRef(0);
  const [movie, setMovie] = useState(null);
  const [stream, setStream] = useState(null);
  const [sourceUrl, setSourceUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      let found;
      try {
        const { data } = await api.get(`/movies/${slug}`);
        found = data.data.movie;
      } catch {
        found = demoMovies.find((item) => item.slug === slug);
      }
      if (!active) return;
      setMovie(found);

      if (found?._id) {
        try {
          const { data } = await api.get(`/stream/${found._id}`);
          if (active) setStream(data.data.playback);
          api.post(`/movies/${found._id}/view`).catch(() => {});
        } catch {
          if (active) setStream({ url: found.videoUrl, provider: found.videoProvider, title: found.title });
        }
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    setSourceUrl(stream?.url || null);
  }, [stream?.url]);

  const handleVideoError = () => {
    const code = videoRef.current?.error?.code;
    const candidates = [stream?.url, FALLBACK_VIDEO, FALLBACK_VIDEO_2].filter(Boolean);
    const next = candidates.slice(candidates.indexOf(sourceUrl) + 1).find((url) => url !== sourceUrl);
    if (next) {
      setSourceUrl(next);
      return;
    }
    error(`Video load failed${code ? ` (code ${code})` : ''}. Try another title.`);
  };

  const saveProgress = useCallback(async (force = false) => {
    const video = videoRef.current;
    if (!video || !movie?._id || !Number.isFinite(video.currentTime)) return;
    if (!force && Date.now() - savedRef.current < 10000) return;
    savedRef.current = Date.now();
    await api.post(`/library/history/${movie._id}/progress`, {
      progressSeconds: Math.floor(video.currentTime),
      durationSeconds: Math.floor(video.duration || 0),
    }).catch(() => {});
    library.refresh();
  }, [movie?._id, library]);

  useEffect(() => {
    if (!stream || !movie) return undefined;
    const history = library.history.find((entry) => entry.movieId === movie._id);
    if (history?.progressSeconds && !history.completed) {
      const onLoaded = () => {
        if (videoRef.current && history.progressSeconds < videoRef.current.duration - 10) {
          videoRef.current.currentTime = history.progressSeconds;
        }
      };
      videoRef.current?.addEventListener('loadedmetadata', onLoaded);
      return () => videoRef.current?.removeEventListener('loadedmetadata', onLoaded);
    }
    return undefined;
  }, [stream, movie, library.history]);

  if (loading) return <div className="min-h-screen pt-24"><LoaderCircle className="mx-auto animate-spin text-flame" size={32} /></div>;
  if (!movie) return <div className="container-x min-h-screen pt-32 text-center"><p className="text-xl">Movie not found.</p><Link to="/movies" className="btn-primary mt-5">Browse movies</Link></div>;

  const progress = library.history.find((entry) => entry.movieId === movie._id);
  const progressPercent = progress?.durationSeconds ? Math.round((progress.progressSeconds / progress.durationSeconds) * 100) : 0;

  return (
    <div className="container-x min-h-screen pt-[105px]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to={`/movie/${movie.slug}`} className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-flame"><ArrowLeft size={14} /> Back to details</Link>
          <h1 className="font-display text-3xl tracking-wide sm:text-4xl">{movie.title}</h1>
        </div>
        <p className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300"><ShieldCheck size={14} /> Authorized stream</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-black shadow-[0_30px_80px_-30px_rgba(239,68,68,0.3)]">
        {sourceUrl ? (
          <video
            key={sourceUrl}
            ref={videoRef}
            controls
            playsInline
            className="aspect-video w-full bg-black"
            poster={movie.poster?.url}
            src={sourceUrl}
            onTimeUpdate={() => saveProgress(false)}
            onPause={() => saveProgress(true)}
            onEnded={() => saveProgress(true)}
            onError={handleVideoError}
          />
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center gap-3 text-center">
            <p className="text-lg font-bold text-white">Video not available</p>
            <p className="max-w-md text-sm text-zinc-500">No authorized streaming source has been configured for this title yet.</p>
          </div>
        )}
      </div>

      {progressPercent > 0 && progressPercent < 95 && (
        <p className="mt-3 text-xs text-zinc-500">Resume point saved at {progressPercent}%.</p>
      )}
      <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-500">{movie.description}</p>
      <p className="mt-6 text-[11px] leading-6 text-zinc-700">
        Playback sources are access-controlled and expire automatically. Only open-licensed or authorized media may be added to CINEVERSE.
      </p>
    </div>
  );
}