// src/pages/SavedPapers.jsx
import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyBookmarks } from '../api/users.js';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import ResourceCard from '../components/ResourceCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';
import { SkeletonList } from '../components/ui/Loader.jsx';

const SavedPapers = () => {
  const { user } = useAuth();
  const { data, loading, error, refetch, setData } = useApi(fetchMyBookmarks, []);

  // Optimistic bookmark removal when user un-bookmarks from this page
  const handleBookmarkToggled = useCallback(
    (id, isBookmarked) => {
      if (!isBookmarked) {
        setData((prev) =>
          prev
            ? { ...prev, resources: prev.resources.filter((r) => String(r._id) !== String(id)) }
            : prev
        );
      }
    },
    [setData]
  );

  const handleUpvoted = useCallback(
    (id, res) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              resources: prev.resources.map((r) =>
                String(r._id) === String(id)
                  ? { ...r, upvoteCount: res.upvoteCount, hasUpvoted: res.upvoted }
                  : r
              ),
            }
          : prev
      );
    },
    [setData]
  );

  const savedResources = data?.resources ?? [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111113]">Saved Papers</h1>
          <p className="mt-0.5 text-sm text-stone-500">
            {loading
              ? 'Loading your bookmarks…'
              : `${savedResources.length} saved resource${savedResources.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {user && (
          <Link to={`/semester/${user.branch}/${user.semester}`}>
            <Button variant="secondary" size="sm">
              Browse Semester →
            </Button>
          </Link>
        )}
      </header>

      {error && (
        <div className="card flex items-center justify-between gap-3 border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <Button size="sm" variant="secondary" onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <SkeletonList count={4} />
      ) : savedResources.length === 0 ? (
        <EmptyState
          icon="🔖"
          title="No saved papers yet"
          description="Bookmark PYQs, notes, or question banks on any subject page to keep them ready for quick exam revision."
          action={
            <Link to={user ? `/semester/${user.branch}/${user.semester}` : '/'}>
              <Button>Browse Resources →</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {savedResources.map((r) => (
            <ResourceCard
              key={r._id}
              resource={{ ...r, isBookmarked: true }}
              showSubject
              onUpvoted={handleUpvoted}
              onBookmarkToggled={handleBookmarkToggled}
              onDeleted={() => refetch()}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPapers;
