// src/pages/SemesterPage.jsx
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchSubjects } from '../api/subjects.js';
import { useApi } from '../hooks/useApi.js';
import SubjectGrid from '../components/SubjectGrid.jsx';
import { SkeletonGrid } from '../components/ui/Loader.jsx';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const SemesterPage = () => {
  const { branch, semester } = useParams();
  const { user } = useAuth();
  const sem = Number(semester);

  const { data: subjectData, loading: subjectsLoading } = useApi(
    () => fetchSubjects(branch, sem),
    [branch, sem]
  );

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
        <Link to="/" className="hover:text-[#111113]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#18181B]">{branch}</span>
        <span>/</span>
        <span className="font-semibold text-[#18181B]">Semester {sem}</span>
      </nav>

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090B] p-5 text-white shadow-md sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#FACC15]/15 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[#FACC15] px-2.5 py-0.5 text-xs font-extrabold text-[#09090B]">
                {branch}
              </span>
              {user?.branch === branch && user?.semester !== sem && (
                <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                  Your current: Sem {user.semester}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
              Semester {sem} Subjects
            </h1>
            <p className="mt-0.5 text-sm text-zinc-400">
              {subjectData?.count ?? 0} subjects · pick a subject to browse PYQs & notes
            </p>
          </div>
        </div>
      </header>

      {/* Interactive Semester Selector (1–8) */}
      <section aria-label="Select semester">
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-500">
          Switch Semester
        </p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {SEMESTERS.map((s) => {
            const active = s === sem;
            return (
              <Link
                key={s}
                to={`/semester/${branch}/${s}`}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-center rounded-xl border text-sm font-bold transition-all duration-150 ${
                  active
                    ? 'border-[#EAB308] bg-[#FACC15] text-[#09090B] shadow-sm'
                    : 'border-[#E7E4DC] bg-[#FFFDF8] text-[#18181B] hover:-translate-y-0.5 hover:border-[#18181B]'
                }`}
              >
                {s}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Subject Grid */}
      {subjectsLoading ? (
        <SkeletonGrid count={6} />
      ) : (
        <SubjectGrid subjects={subjectData?.subjects ?? []} />
      )}
    </div>
  );
};

export default SemesterPage;
