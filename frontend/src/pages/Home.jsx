// src/pages/Home.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchResources } from '../api/resources.js';
import { useApi } from '../hooks/useApi.js';
import ResourceList from '../components/ResourceList.jsx';
import BranchCard from '../components/BranchCard.jsx';
import { initials } from '../utils/format.js';

const BRANCHES  = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE', 'AIML', 'DS'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const QUICK_TYPES = [
  { value: '', label: 'All' },
  { value: 'PYQ', label: 'PYQs' },
  { value: 'Notes', label: 'Notes' },
  { value: 'Syllabus', label: 'Syllabus' },
  { value: 'LabManual', label: 'Lab Manual' },
  { value: 'QuestionBank', label: 'Question Bank' },
];

const Home = () => {
  const { user, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQ = searchParams.get('q') || '';
  const [search, setSearch] = useState(initialQ);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQ);
  const [filterType, setFilterType] = useState('');
  const [filterBranch, setFilterBranch] = useState('');

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    if (qParam !== search) {
      Promise.resolve().then(() => {
        setSearch(qParam);
        setDebouncedSearch(qParam);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const isFiltering = Boolean(debouncedSearch || filterType || filterBranch);

  const { data, loading, setData } = useApi(
    () =>
      fetchResources({
        ...(debouncedSearch ? { q: debouncedSearch } : {}),
        ...(filterType ? { type: filterType } : {}),
        ...(filterBranch
          ? { branch: filterBranch }
          : user && !isFiltering
          ? { branch: user.branch }
          : {}),
        limit: isFiltering ? 12 : 6,
        sort: 'recent',
      }),
    [user?.branch, debouncedSearch, filterType, filterBranch, isFiltering]
  );

  const handleUpvoted = useCallback((id, res) => {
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
  }, [setData]);

  const handleBookmarkToggled = useCallback((id, isBookmarked) => {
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
  }, [setData]);

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setFilterType('');
    setFilterBranch('');
    if (searchParams.has('q')) {
      searchParams.delete('q');
      setSearchParams(searchParams, { replace: true });
    }
  };

  if (authLoading) return null;

  const searchSection = (
    <section id="search" className="card p-4 sm:p-5">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 3.4 9.83l3.14 3.13a.75.75 0 1 0 1.06-1.06l-3.13-3.14A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search PYQs, Notes, Question Banks, or Subjects…"
            aria-label="Search resources"
            className="min-h-[46px] w-full rounded-xl border border-[#E7E4DC] bg-white py-2.5 pl-10 pr-10 text-sm text-[#111113] placeholder:text-stone-400 transition focus:border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-stone-400 hover:bg-[#F5F3EE] hover:text-[#111113]"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setFilterType(t.value)}
                className={`min-h-[34px] shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterType === t.value
                    ? 'bg-[#18181B] text-[#FACC15]'
                    : 'bg-[#F5F3EE] text-stone-600 hover:bg-[#EAE6DC] hover:text-[#111113]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              aria-label="Filter by branch"
              className="min-h-[34px] rounded-xl border border-[#E7E4DC] bg-white px-3 py-1 text-xs font-semibold text-[#18181B] focus:border-[#18181B] focus:outline-none"
            >
              <option value="">All Branches</option>
              {BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            {isFiltering && (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[34px] rounded-xl px-2.5 text-xs font-semibold text-stone-500 hover:bg-[#F5F3EE] hover:text-[#111113]"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  /* ── Logged-in student dashboard view ─────────────────────────────────── */
  if (user) {
    return (
      <div className="space-y-7">
        {/* Personalized dark/cream welcome banner */}
        <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090B] p-5 text-white shadow-lg sm:p-6">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#FACC15]/15 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#FACC15] text-lg font-black text-[#09090B] shadow-sm">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                ) : (
                  initials(user.name)
                )}
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#FACC15]">
                  {user.branch} · Semester {user.semester}
                </span>
                <h1 className="mt-1.5 truncate text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  Welcome back, {user.name.split(' ')[0]} 👋
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-[#18181B] px-4 py-2">
                <div>
                  <p className="text-[11px] font-medium text-zinc-400">Uploads</p>
                  <p className="text-base font-bold tabular-nums text-white">{user.uploadsCount ?? 0}</p>
                </div>
                <div className="h-6 w-px bg-zinc-800" />
                <div>
                  <p className="text-[11px] font-medium text-zinc-400">Upvotes</p>
                  <p className="text-base font-bold tabular-nums text-[#FACC15]">{user.upvotesReceived ?? 0}</p>
                </div>
              </div>

              <Link
                to={`/semester/${user.branch}/${user.semester}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#09090B] transition hover:bg-[#EAB308]"
              >
                My Semester
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </div>
        </section>

        {/* Search */}
        {searchSection}

        {/* Jump to semester */}
        {!isFiltering && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Jump to a semester ({user.branch})
              </h2>
              <Link
                to={`/semester/${user.branch}/${user.semester}`}
                className="text-xs font-semibold text-[#18181B] hover:underline"
              >
                Current: Sem {user.semester} →
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {SEMESTERS.map((s) => (
                <Link
                  key={s}
                  to={`/semester/${user.branch}/${s}`}
                  className={`grid min-h-[48px] place-items-center rounded-xl border text-sm font-bold transition-all duration-150 ${
                    s === user.semester
                      ? 'border-[#EAB308] bg-[#FACC15] text-[#09090B] shadow-sm'
                      : 'border-[#E7E4DC] bg-[#FFFDF8] text-[#18181B] hover:-translate-y-0.5 hover:border-[#18181B]'
                  }`}
                >
                  Sem {s}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recent uploads or Search results */}
        <section id="resources">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              {isFiltering
                ? `Search results (${data?.total ?? 0})`
                : `Recently uploaded in ${user.branch}`}
            </h2>
          </div>
          <ResourceList
            resources={data?.resources ?? []}
            loading={loading}
            showSubject
            onUpvoted={handleUpvoted}
            onBookmarkToggled={handleBookmarkToggled}
            emptyAction={
              isFiltering ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#09090B]"
                >
                  Clear search filters
                </button>
              ) : (
                <Link
                  to={`/semester/${user.branch}/${user.semester}`}
                  className="rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#09090B]"
                >
                  Browse subjects
                </Link>
              )
            }
          />
        </section>

        {/* Browse other branches */}
        {!isFiltering && (
          <section id="branches">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
              Explore all branches
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {BRANCHES.map((b) => (
                <BranchCard key={b} branch={b} semester={b === user.branch ? user.semester : 1} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  /* ── Guest / landing page view ──────────────────────────────── */
  return (
    <div className="space-y-10">
      {/* Dark Charcoal Hero with Floating Archive Composition */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-[#09090B] p-6 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#FACC15]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#FACC15]/15 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-[#18181B] px-3 py-1 text-xs font-semibold text-[#FACC15]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FACC15]" />
              Free Student Archive
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Your college archive,{' '}
              <span className="text-[#FACC15]">finally in one place.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              Browse and share PYQs, Notes, and Study Material for all branches and semesters. Built for fast exam prep.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#resources"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-bold text-[#09090B] shadow-sm transition hover:bg-[#EAB308]"
              >
                Browse Resources →
              </a>
              <Link
                to="/signup"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-700 bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-zinc-500 hover:bg-zinc-800"
              >
                Join Our Community
              </Link>
            </div>
          </div>

          {/* Visual Archive Cards Composition */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="relative mx-auto max-w-sm space-y-3">
              <div className="rounded-2xl border border-[#E7E4DC] bg-[#FFFDF8] p-4 text-[#111113] shadow-xl -rotate-1 transition hover:rotate-0">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#18181B] px-2.5 py-0.5 text-[11px] font-bold text-[#FACC15]">
                    CSE · PYQ
                  </span>
                  <span className="text-xs font-semibold text-stone-400">PDF</span>
                </div>
                <p className="mt-2 text-sm font-bold">Previous Year Question Papers</p>
                <p className="mt-0.5 text-xs text-stone-500">End-Sem & Mid-Sem archives</p>
              </div>

              <div className="ml-6 rounded-2xl border border-[#E7E4DC] bg-[#FFFDF8] p-4 text-[#111113] shadow-xl rotate-1 transition hover:rotate-0">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#18181B]">
                    ECE · Notes
                  </span>
                  <span className="text-xs font-semibold text-stone-400">PDF / DOCX</span>
                </div>
                <p className="mt-2 text-sm font-bold">Verified Lecture Notes</p>
                <p className="mt-0.5 text-xs text-stone-500">Unit-wise handwritten & typed</p>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-[#18181B] p-4 text-white shadow-xl -rotate-1 transition hover:rotate-0">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-bold text-[#FACC15]">
                    IT · Syllabus
                  </span>
                  <span className="text-xs font-semibold text-zinc-400">All 8 Sems</span>
                </div>
                <p className="mt-2 text-sm font-bold">Complete Curriculum & Labs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search */}
      {searchSection}

      {/* Browse by branch */}
      <section id="branches">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Browse by branch
          </h2>
          <span className="text-xs font-medium text-stone-500">8 Engineering Streams</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BRANCHES.map((b) => (
            <BranchCard key={b} branch={b} semester={1} />
          ))}
        </div>
      </section>

      {/* Recent uploads (public) */}
      <section id="resources">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
          {isFiltering ? `Search results (${data?.total ?? 0})` : 'Recently uploaded'}
        </h2>
        <ResourceList
          resources={data?.resources ?? []}
          loading={loading}
          showSubject
          onUpvoted={handleUpvoted}
          onBookmarkToggled={handleBookmarkToggled}
          emptyAction={
            isFiltering ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#09090B]"
              >
                Clear search filters
              </button>
            ) : (
              <Link
                to="/signup"
                className="rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#09090B]"
              >
                Sign up to upload
              </Link>
            )
          }
        />
      </section>

      {/* Feature highlights */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: '📄',
            title: 'PYQs & Notes',
            desc: 'Find previous year papers, study notes and lab manuals for every subject.',
          },
          {
            icon: '🔖',
            title: 'Bookmark & Save',
            desc: 'Save resources you need before exams and access them anytime.',
          },
          {
            icon: '⚡',
            title: 'Fast & Organized',
            desc: 'Filter cleanly by branch, semester, subject code, and exam type.',
          },
        ].map((f) => (
          <div key={f.title} className="card p-5 transition hover:border-[#18181B]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#18181B] text-lg">
              {f.icon}
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#111113]">{f.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-stone-500">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
