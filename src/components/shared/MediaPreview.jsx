import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Film,
  Image as ImageIcon,
  Maximize2,
  Download,
  RefreshCw,
  AlertCircle,
  X,
} from 'lucide-react';
import { getSignedMediaUrl, downloadMediaFile } from '../../services/mediaService';
import { formatFileSize } from '../../utils/formatters';

export function MediaPreview({ item, className = 'w-full h-48', allowDownload = true }) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const loadSignedUrl = useCallback(async () => {
    setLoading(true);
    setError('');
    const { url: signed, error: err } = await getSignedMediaUrl(
      item.bucket_name || 'athlete-media',
      item.storage_path,
      3600
    );
    if (err || !signed) {
      setError(err || 'Signed preview URL unavailable.');
      setUrl(null);
    } else {
      setUrl(signed);
    }
    setLoading(false);
  }, [item.bucket_name, item.storage_path]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    getSignedMediaUrl(item.bucket_name || 'athlete-media', item.storage_path, 3600).then(
      ({ url: signed, error: err }) => {
        if (!mounted) return;
        if (err || !signed) {
          setError(err || 'Signed preview URL unavailable.');
          setUrl(null);
        } else {
          setUrl(signed);
        }
        setLoading(false);
      }
    );
    return () => {
      mounted = false;
    };
  }, [item.bucket_name, item.storage_path]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const handleDownload = async (e) => {
    e?.stopPropagation();
    setDownloading(true);
    try {
      await downloadMediaFile(
        item.bucket_name || 'athlete-media',
        item.storage_path,
        item.storage_path?.split('/').pop()
      );
    } catch (err) {
      setError(err.message || 'Download failed.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div
        className={`${className} rounded-2xl bg-white/[0.04] border border-white/10 animate-pulse flex flex-col items-center justify-center gap-2`}
      >
        {item.media_type === 'video' ? (
          <Film className="w-6 h-6 text-white/30" />
        ) : (
          <ImageIcon className="w-6 h-6 text-white/30" />
        )}
        <span className="text-[11px] text-white/35">Loading secure preview…</span>
      </div>
    );
  }

  if (error || !url) {
    return (
      <div
        className={`${className} rounded-2xl bg-[#08111E] border border-[#2563EB]/35 flex flex-col items-center justify-center gap-2 p-4 text-center`}
      >
        <AlertCircle className="w-5 h-5 text-[#2563EB]" />
        <p className="text-xs text-white/75 leading-snug max-w-[220px]">
          {error || 'Preview unavailable or link expired.'}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <button
            type="button"
            onClick={loadSignedUrl}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[11px] text-white cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
          {allowDownload && (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#2563EB]/20 hover:bg-[#2563EB]/35 text-[11px] text-white cursor-pointer transition-colors"
            >
              <Download className="w-3 h-3" /> Download
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="relative group rounded-2xl overflow-hidden border border-white/10 bg-[#070B10]">
        {item.media_type === 'video' ? (
          <video
            src={url}
            controls
            playsInline
            preload="metadata"
            onError={() =>
              setError('This video could not be played in the browser. Try downloading it or retrying.')
            }
            className={`${className} w-full object-contain bg-black`}
          />
        ) : (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="block w-full text-left cursor-zoom-in"
            aria-label="Open full-screen image preview"
          >
            <img
              src={url}
              alt={item.caption || 'Athlete media'}
              onError={() => setError('Image failed to load. The signed link may have expired.')}
              className={`${className} w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]`}
              loading="lazy"
            />
          </button>
        )}

        {/* Overlay quick actions */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            title="Full-screen preview"
            className="w-8 h-8 rounded-full bg-[#08111E]/80 hover:bg-[#2563EB] border border-white/20 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          {allowDownload && (
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              title="Download file"
              className="w-8 h-8 rounded-full bg-[#08111E]/80 hover:bg-[#2563EB] border border-white/20 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-colors disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Full-Screen Glassmorphic Lightbox Modal (portaled to document.body) */}
      {lightboxOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="w-full max-w-5xl rounded-3xl glass-panel overflow-hidden flex flex-col max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {item.caption || `${item.media_type === 'video' ? 'Video' : 'Image'} Preview`}
                  </p>
                  <p className="text-[11px] text-white/50 truncate">
                    {item.athlete_name ? `${item.athlete_name} · ` : ''}
                    {item.mime_type || item.media_type} · {formatFileSize(item.file_size_bytes)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {allowDownload && (
                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={downloading}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#2563EB] text-[#08111E] hover:text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloading ? 'Preparing…' : 'Download'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close preview"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-black/75 flex items-center justify-center p-4 overflow-auto">
                {item.media_type === 'video' ? (
                  <video
                    src={url}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[74vh] w-auto max-w-full rounded-xl bg-black"
                  />
                ) : (
                  <img
                    src={url}
                    alt={item.caption || 'Full-screen athlete media'}
                    className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain"
                  />
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
