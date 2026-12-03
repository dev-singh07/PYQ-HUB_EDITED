// src/components/ResourceCard.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toggleUpvote, toggleBookmark, deleteResource, incrementDownload } from '../api/resources.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { timeAgo, TYPE_STYLES, TYPE_LABELS } from '../utils/format.js';
import { getServerOrigin, getApiBaseUrl } from '../api/client.js';
import ConfirmModal from './ui/ConfirmModal.jsx';

const ResourceCard = ({
  resource,
  onUpvoted,
  onBookmarkToggled,
  onDeleted,
  showSubject = false,
}) => {
  const { user } = useAuth();
  const toast    = useToast();

  const [upvoted,       setUpvoted]       = useState(resource.hasUpvoted);
  const [count,         setCount]         = useState(resource.upvoteCount ?? 0);
  const [bookmarked,    setBookmarked]    = useState(resource.isBookmarked ?? false);
  const [downloads,     setDownloads]     = useState(resource.downloadCount ?? 0);
  const [busy,          setBusy]          = useState(false);
  const [bmBusy,        setBmBusy]        = useState(false);
  const [delBusy,       setDelBusy]       = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [viewerOpen,    setViewerOpen]    = useState(false);

  const isOwner = user && String(user._id) === String(resource.uploadedBy?._id);
  const isAdmin = user?.isAdmin;

  // ── Upvote ────────────────────────────────────────────────────
  const handleUpvote = async () => {
    if (!user || busy) return;
    setBusy(true);
    const nextUpvoted = !upvoted;
    setUpvoted(nextUpvoted);
    setCount((c) => c + (nextUpvoted ? 1 : -1));
    try {
      const res = await toggleUpvote(resource._id);
      setUpvoted(res.upvoted);
      setCount(res.upvoteCount);
      onUpvoted?.(resource._id, res);
    } catch {
      setUpvoted(!nextUpvoted);
      setCount((c) => c + (nextUpvoted ? -1 : 1));
      toast.error('Failed to upvote');
    } finally {
      setBusy(false);
    }
  };

  // ── Bookmark ──────────────────────────────────────────────────
  const handleBookmark = async () => {
    if (!user || bmBusy) return;
    setBmBusy(true);
    const next = !bookmarked;
    setBookmarked(next);
    try {
      await toggleBookmark(resource._id);
      toast.success(next ? 'Saved to bookmarks' : 'Removed from bookmarks');
      onBookmarkToggled?.(resource._id, next);
    } catch {
      setBookmarked(!next);
      toast.error('Failed to update bookmark');
    } finally {
      setBmBusy(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDelBusy(true);
    try {
      await deleteResource(resource._id);
      toast.success('Resource deleted');
      setConfirmDelete(false);
      onDeleted?.(resource._id);
    } catch {
      toast.error('Failed to delete resource');
    } finally {
      setDelBusy(false);
    }
  };

  // ── Download ──────────────────────────────────────────────────
  const handleDownload = async () => {
    try {
      const res = await incrementDownload(resource._id);
      setDownloads(res.downloadCount ?? downloads + 1);
    } catch { /* silent */ }
  };

  const origin = getServerOrigin();
  const apiBase = getApiBaseUrl();
  const fileAccessUrl = resource.fileAccessUrl
    ? (resource.fileAccessUrl.startsWith('http')
        ? resource.fileAccessUrl
        : `${origin}${resource.fileAccessUrl.startsWith('/') ? '' : '/'}${resource.fileAccessUrl}`)
    : `${apiBase}/resources/${resource._id}/file`;

  const isPdf = resource.fileFormat === 'pdf' || resource.fileUrl?.endsWith('.pdf');

  return (
    <>
      <article className="card group p-4 sm:p-5 transition-all duration-200 hover:border-[#18181B]/40 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {/* ── Type badge + category + year ── */}
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span className={`chip ${TYPE_STYLES[resource.type] ?? 'bg-stone-100 text-stone-700'}`}>
                {TYPE_LABELS[resource.type] ?? resource.type}
              </span>
              {resource.category && (
                <span className="chip bg-[#FEF9C3] text-[#18181B] ring-1 ring-[#FDE047]">
                  {resource.category}
                </span>
              )}
              {resource.year && (
                <span className="chip bg-[#F5F3EE] text-stone-700 ring-1 ring-[#E7E4DC]">
                  {resource.year}
                </span>
              )}
            </div>

            {/* ── Title ── */}
            <h3
              className="line-clamp-2 text-base font-bold leading-snug text-[#111113]"
              title={resource.title}
            >
              {resource.title}
            </h3>

            {/* ── Subject / Branch / Semester ── */}
            {showSubject && resource.subject && (
              <p className="mt-1 truncate text-xs font-medium text-stone-600">
                <span className="font-bold text-[#18181B]">{resource.subject.code}</span>
                {' · '}
                {resource.subject.name}
                {resource.subject.branch && resource.subject.semester && (
                  <span className="text-stone-400">
                    {' '}({resource.subject.branch} · Sem {resource.subject.semester})
                  </span>
                )}
              </p>
            )}

            {/* ── Tags ── */}
            {resource.tags?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {resource.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#F5F3EE] px-2 py-0.5 text-[11px] font-medium text-stone-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* ── Meta ── */}
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
              <span>
                By{' '}
                {resource.uploadedBy?._id ? (
                  <Link
                    to={`/u/${resource.uploadedBy._id}`}
                    className="font-semibold text-[#18181B] hover:underline"
                  >
                    {resource.uploadedBy.name}
                  </Link>
                ) : (
                  'Unknown'
                )}
              </span>
              <span>·</span>
              <span>{timeAgo(resource.createdAt)}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-medium text-stone-600 tabular-nums">
                <svg className="h-3.5 w-3.5 text-stone-400" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
                  <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
                </svg>
                {downloads}
              </span>
            </p>
          </div>

          {/* ── Upvote button ── */}
          <button
            type="button"
            onClick={handleUpvote}
            disabled={!user || busy}
            aria-pressed={upvoted}
            aria-label={upvoted ? 'Remove upvote' : 'Upvote'}
            className={`flex min-h-[52px] min-w-[48px] shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-2 transition-all duration-150 ${
              upvoted
                ? 'border-[#EAB308] bg-[#FEF9C3] text-[#09090B]'
                : 'border-[#E7E4DC] bg-white text-stone-500 hover:border-[#18181B] hover:text-[#111113]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2.5 3.5 9.5h3.25v8h6.5v-8h3.25L10 2.5Z" />
            </svg>
            <span className="mt-0.5 text-xs font-bold tabular-nums">{count}</span>
          </button>
        </div>

        {/* ── Action row ── */}
        <div className="mt-4 flex items-center gap-2">
          {/* Open / download */}
          <a
            href={fileAccessUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleDownload}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#18181B] px-4 text-xs sm:text-sm font-semibold text-[#FAF9F5] transition hover:bg-[#09090B] active:scale-[0.99]"
          >
            <svg className="h-4 w-4 text-[#FACC15]" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
              <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
            </svg>
            Open / Download
          </a>

          {/* In-app PDF viewer */}
          {isPdf && (
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              title="Preview PDF in app"
              aria-label="Preview PDF"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E7E4DC] bg-white px-3 text-xs font-semibold text-[#18181B] transition hover:border-[#18181B] hover:bg-[#F5F3EE]"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
              </svg>
              <span className="ml-1.5 hidden sm:inline">Preview</span>
            </button>
          )}

          {/* Bookmark */}
          {user && (
            <button
              type="button"
              onClick={handleBookmark}
              disabled={bmBusy}
              title={bookmarked ? 'Remove bookmark' : 'Save'}
              aria-label={bookmarked ? 'Remove bookmark' : 'Save bookmark'}
              aria-pressed={bookmarked}
              className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border transition-all duration-150 ${
                bookmarked
                  ? 'border-[#EAB308] bg-[#FACC15] text-[#09090B]'
                  : 'border-[#E7E4DC] bg-white text-stone-500 hover:border-[#18181B] hover:text-[#111113]'
              } disabled:opacity-60`}
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={bookmarked ? 0 : 1.7}>
                <path d="M5 4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14l-5-2.5L5 18V4Z" />
              </svg>
            </button>
          )}

          {/* Delete (owner or admin) */}
          {(isOwner || isAdmin) && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={delBusy}
              title="Delete resource"
              aria-label="Delete resource"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E7E4DC] bg-white text-red-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>
      </article>

      {/* ── Delete confirmation modal ── */}
      <ConfirmModal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={delBusy}
        title="Delete resource"
        description={`Are you sure you want to delete "${resource.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />

      {/* ── In-app PDF viewer modal ── */}
      {viewerOpen && (
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center bg-[#09090B]/75 p-2 sm:p-4 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setViewerOpen(false); }}
        >
          <div className="relative flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#27272A] bg-[#FFFDF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#27272A] bg-[#09090B] px-4 py-3 text-white">
              <div className="min-w-0 flex-1 pr-3">
                <p className="truncate text-sm font-bold text-white">{resource.title}</p>
                <p className="text-xs text-zinc-400">Secure Document Viewer</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={fileAccessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDownload}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#FACC15] px-3 py-1.5 text-xs font-bold text-[#09090B] transition hover:bg-[#EAB308]"
                >
                  Open in New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setViewerOpen(false)}
                  aria-label="Close viewer"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                </button>
              </div>
            </div>
            <iframe
              src={`${fileAccessUrl}#toolbar=1`}
              title={resource.title}
              className="w-full flex-1 border-none bg-white"
              allow="fullscreen"
            />
            <div className="border-t border-[#E7E4DC] bg-[#F5F3EE] px-4 py-2 text-center text-xs text-stone-600">
              PDF preview not rendering?{' '}
              <a
                href={fileAccessUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDownload}
                className="font-bold text-[#111113] underline hover:text-[#EAB308]"
              >
                Click here to open directly
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ResourceCard;
