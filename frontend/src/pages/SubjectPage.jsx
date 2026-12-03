// src/pages/SubjectPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchSubject } from '../api/subjects.js';
import { fetchResources } from '../api/resources.js';
import FilterBar from '../components/FilterBar.jsx';
import ResourceList from '../components/ResourceList.jsx';
import UploadForm from '../components/UploadForm.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { SkeletonGrid } from '../components/ui/Loader.jsx';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const SubjectPage = () => {
  const { subjectId } = useParams();
  const { user, refreshUser } = useAuth();

  const [type,            setType]            = useState('');
  const [category,        setCategory]        = useState('');
  const [sort,            setSort]            = useLocalStorage('pyqhub:sort', 'recent');
  const [search,          setSearch]          = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [uploadOpen,      setUploadOpen]      = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const { data: subjectData, loading: subjectLoading } = useApi(
    () => fetchSubject(subjectId),
    [subjectId]
  );

  const {
    data: resourceData,
    loading: resourcesLoading,
    error: resourcesError,
    refetch,
    setData,
  } = useApi(
    () =>
      fetchResources({
        subject: subjectId,
        ...(type ? { type } : {}),
        ...(category ? { category } : {}),
        ...(debouncedSearch ? { q: debouncedSearch } : {}),
        sort,
        limit: 50,
      }),
    [subjectId, type, category, sort, debouncedSearch]
  );

  const subject   = subjectData?.subject;
  const resources = useMemo(() => resourceData?.resources ?? [], [resourceData]);

  // Optimistic add after upload
  const handleUploaded = useCallback(
    (resource) => {
      setUploadOpen(false);
      setData((prev) => ({
        ...(prev ?? { total: 1 }),
        total: (prev?.total ?? 0) + 1,
        resources: [resource, ...(prev?.resources ?? [])],
      }));
      refreshUser().catch(() => {});
    },
    [setData, refreshUser]
  );

  // Sync upvote state
  const handleUpvoted = useCallback(
    (id, res) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              resources: prev.resources.map((r) =>
                r._id === id ? { ...r, upvoteCount: res.upvoteCount, hasUpvoted: res.upvoted } : r
              ),
            }
          : prev
      );
    },
    [setData]
  );

  // Sync bookmark state
  const handleBookmarkToggled = useCallback(
    (id, isBookmarked) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              resources: prev.resources.map((r) =>
                r._id === id ? { ...r, isBookmarked } : r
              ),
            }
          : prev
      );
    },
    [setData]
  );

  // Remove deleted resource optimistically
  const handleDeleted = useCallback(
    (id) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              total: Math.max(0, (prev.total ?? 1) - 1),
              resources: prev.resources.filter((r) => r._id !== id),
            }
          : prev
      );
    },
    [setData]
  );

  if (subjectLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-4 w-48" />
        <div className="skeleton h-32 w-full rounded-2xl" />
        <SkeletonGrid count={3} />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-medium text-stone-600">Subject not found.</p>
        <Link to="/" className="mt-3 inline-block text-sm font-bold text-[#18181B] underline">
          Go home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-stone-500">
        <Link to="/" className="hover:text-[#111113]">
          Home
        </Link>
        <span>/</span>
        <Link to={`/semester/${subject.branch}/${subject.semester}`} className="hover:text-[#111113]">
          {subject.branch} · Sem {subject.semester}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#18181B]">{subject.code}</span>
      </nav>

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090B] p-5 text-white shadow-md sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#FACC15]/15 blur-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#FACC15] px-2.5 py-0.5 text-xs font-extrabold text-[#09090B]">
                {subject.code}
              </span>
              <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                {subject.branch} · Semester {subject.semester}
              </span>
            </div>
            <h1 className="mt-2.5 text-xl font-extrabold leading-snug text-white sm:text-2xl">
              {subject.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              {resourceData?.total ?? resources.length} resource{(resourceData?.total ?? resources.length) !== 1 ? 's' : ''}
              {type && ` · ${type}`}
              {category && ` · ${category}`}
            </p>
          </div>

          {user && (
            <Button onClick={() => setUploadOpen(true)} className="shrink-0">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
              Upload Material
            </Button>
          )}
        </div>
      </header>

      {/* Filter bar */}
      <FilterBar
        type={type}         onTypeChange={setType}
        category={category} onCategoryChange={setCategory}
        sort={sort}         onSortChange={setSort}
        search={search}     onSearchChange={setSearch}
      />

      {resourcesError && (
        <div className="card flex items-center justify-between gap-3 border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{resourcesError}</p>
          <Button size="sm" variant="secondary" onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      <ResourceList
        resources={resources}
        loading={resourcesLoading}
        onUpvoted={handleUpvoted}
        onDeleted={handleDeleted}
        onBookmarkToggled={handleBookmarkToggled}
        emptyAction={
          user ? (
            <Button onClick={() => setUploadOpen(true)}>
              {debouncedSearch || type || category ? 'Upload something' : 'Upload the first one'}
            </Button>
          ) : (
            <Link to="/login">
              <Button>Log in to upload</Button>
            </Link>
          )
        }
      />

      {user && (
        <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload a resource">
          <UploadForm
            subject={subject}
            onUploaded={handleUploaded}
            onCancel={() => setUploadOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
};

export default SubjectPage;
