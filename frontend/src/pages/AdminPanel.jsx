// src/pages/AdminPanel.jsx
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  fetchAdminDashboard,
  fetchAdminUsers,
  deleteAdminUser,
  setAdminRole,
  fetchAdminResources,
  deleteAdminResource,
} from '../api/admin.js';
import { useApi } from '../hooks/useApi.js';
import { useToast } from '../context/ToastContext.jsx';
import { getApiBaseUrl, getServerOrigin } from '../api/client.js';
import { initials, TYPE_LABELS, TYPE_STYLES } from '../utils/format.js';
import Button from '../components/ui/Button.jsx';
import ConfirmModal from '../components/ui/ConfirmModal.jsx';
import { SkeletonDashboard, SkeletonList } from '../components/ui/Loader.jsx';
import AdminUploadModal from '../components/AdminUploadModal.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';

const StatCard = ({ label, value, emoji, highlight = false }) => (
  <div className={`rounded-2xl border p-5 transition ${
    highlight
      ? 'border-zinc-800 bg-[#09090B] text-white'
      : 'border-[#E7E4DC] bg-[#FFFDF8] text-[#111113]'
  }`}>
    <div className="flex items-center justify-between gap-2">
      <div>
        <p className={`text-xs font-semibold uppercase tracking-wider ${highlight ? 'text-zinc-400' : 'text-stone-500'}`}>
          {label}
        </p>
        <p className={`mt-1.5 text-3xl font-extrabold tabular-nums ${highlight ? 'text-[#FACC15]' : 'text-[#111113]'}`}>
          {value ?? '—'}
        </p>
      </div>
      <span className={`grid h-11 w-11 place-items-center rounded-xl text-xl ${
        highlight ? 'bg-[#18181B]' : 'bg-[#F5F3EE]'
      }`}>
        {emoji}
      </span>
    </div>
  </div>
);

const TAB_LABELS = ['Dashboard', 'Users', 'Resources'];

const RESOURCE_FILTERS = [
  { value: '', label: 'All Resources' },
  { value: 'PYQ', label: 'PYQs' },
  { value: 'Notes', label: 'Notes' },
  { value: 'Syllabus', label: 'Syllabus' },
  { value: 'QuestionBank', label: 'Question Bank' },
];

const AdminPanel = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState(0);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [resourceVersion, setResourceVersion] = useState(0);

  if (!user?.isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      {/* Desktop Left Sidebar */}
      <AdminSidebar
        activeTab={tab}
        onSelectTab={setTab}
        onOpenUpload={() => setUploadOpen(true)}
      />

      {/* Main Content */}
      <div className="min-w-0 flex-1 space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111113]">Admin Panel</h1>
            <p className="text-sm text-stone-500">Manage PYQHub platform, users & curriculum</p>
          </div>
          <Button size="md" onClick={() => setUploadOpen(true)} className="shrink-0">
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Upload Material
          </Button>
        </header>

        {/* Mobile / Tablet Tabs */}
        <div className="flex gap-1 rounded-xl border border-[#E7E4DC] bg-[#F5F3EE] p-1 lg:hidden">
          {TAB_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setTab(i)}
              className={`min-h-[40px] flex-1 rounded-lg py-2 text-xs sm:text-sm font-bold transition ${
                tab === i
                  ? 'bg-[#09090B] text-[#FACC15] shadow-sm'
                  : 'text-stone-600 hover:text-[#111113]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 0 && <DashboardTab key={resourceVersion} />}
        {tab === 1 && <UsersTab toast={toast} />}
        {tab === 2 && (
          <ResourcesTab
            key={resourceVersion}
            toast={toast}
            onOpenUpload={() => setUploadOpen(true)}
          />
        )}
      </div>

      <AdminUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => {
          setResourceVersion((v) => v + 1);
        }}
      />
    </div>
  );
};

const DashboardTab = () => {
  const { data, loading } = useApi(fetchAdminDashboard, []);
  if (loading) return <SkeletonDashboard />;
  const { stats, recentResources, recentUsers } = data ?? {};

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total Users"     value={stats?.totalUsers}     emoji="👥" highlight />
        <StatCard label="Total Resources" value={stats?.totalResources} emoji="📄" />
        <StatCard label="Total Subjects"  value={stats?.totalSubjects}  emoji="📚" />
        <StatCard label="Total Downloads" value={stats?.totalDownloads} emoji="⬇️" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-stone-500">
            Recent Users
          </h2>
          <div className="divide-y divide-[#F5F3EE]">
            {recentUsers?.map((u) => (
              <div key={u._id} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#18181B] text-xs font-bold text-[#FACC15]">
                    {initials(u.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#111113]">{u.name}</p>
                    <p className="truncate text-xs text-stone-500">{u.email}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                  {u.branch} · Sem {u.semester}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-stone-500">
            Recent Resources
          </h2>
          <div className="divide-y divide-[#F5F3EE]">
            {recentResources?.map((r) => (
              <div key={r._id} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#111113]">{r.title}</p>
                  <p className="text-xs text-stone-500">
                    {TYPE_LABELS[r.type] ?? r.type} · {r.subject?.code}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-stone-700">
                  {r.downloadCount ?? 0} ⬇️
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const UsersTab = ({ toast }) => {
  const [q, setQ] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, refetch } = useApi(() => fetchAdminUsers({ q: searchQ, limit: 50 }), [searchQ]);

  const handleDeleteConfirm = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await deleteAdminUser(confirmTarget.id);
      toast.success(`User ${confirmTarget.name} deleted`);
      setConfirmTarget(null);
      refetch();
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleAdmin = async (id, current) => {
    try {
      await setAdminRole(id, !current);
      toast.success(`Admin role ${!current ? 'granted' : 'revoked'}`);
      refetch();
    } catch {
      toast.error('Failed to update role');
    }
  };

  const users = data?.users ?? [];

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => { e.preventDefault(); setSearchQ(q); }}
        className="flex gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users by name or email…"
          className="min-h-[44px] flex-1 rounded-xl border border-[#E7E4DC] bg-[#FFFDF8] px-3.5 py-2 text-sm text-[#111113] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40"
        />
        <Button type="submit" variant="dark" size="md">Search</Button>
      </form>

      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <>
          {/* Mobile responsive user cards */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => (
              <div key={u._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#18181B] text-xs font-bold text-[#FACC15]">
                      {initials(u.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#111113]">{u.name}</p>
                      <p className="truncate text-xs text-stone-500">{u.email}</p>
                    </div>
                  </div>
                  {u.isAdmin ? (
                    <span className="shrink-0 rounded-full bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-bold text-[#09090B]">
                      Admin
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                      User
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
                  <span>{u.branch} · Sem {u.semester}</span>
                  <span>{u.uploadsCount ?? 0} uploads</span>
                </div>
                <div className="mt-3 flex gap-2 border-t border-[#F5F3EE] pt-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    fullWidth
                    onClick={() => handleToggleAdmin(u._id, u.isAdmin)}
                  >
                    {u.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmTarget({ id: u._id, name: u.name })}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#E7E4DC] bg-[#FFFDF8] md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-[#E7E4DC] bg-[#F5F3EE] text-xs font-bold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Branch / Sem</th>
                  <th className="px-4 py-3 text-left">Uploads</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F3EE]">
                {users.map((u) => (
                  <tr key={u._id} className="transition hover:bg-[#FAF9F5]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#18181B] text-xs font-bold text-[#FACC15]">
                          {initials(u.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111113]">{u.name}</p>
                          <p className="text-xs text-stone-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{u.branch} · Sem {u.semester}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{u.uploadsCount ?? 0}</td>
                    <td className="px-4 py-3">
                      {u.isAdmin ? (
                        <span className="rounded-full bg-[#FACC15] px-2.5 py-0.5 text-xs font-bold text-[#09090B]">
                          Admin
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                          User
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleAdmin(u._id, u.isAdmin)}
                          className="rounded-lg border border-[#E7E4DC] bg-white px-2.5 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#F5F3EE]"
                        >
                          {u.isAdmin ? 'Revoke' : 'Make Admin'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmTarget({ id: u._id, name: u.name })}
                          className="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p className="text-xs font-medium text-stone-500">{data?.total ?? 0} total users</p>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Delete user"
        description={`Delete user "${confirmTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete user"
      />
    </div>
  );
};

const ResourcesTab = ({ toast, onOpenUpload }) => {
  const [q, setQ] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, refetch } = useApi(
    () => fetchAdminResources({ q: searchQ, ...(typeFilter ? { type: typeFilter } : {}), limit: 50 }),
    [searchQ, typeFilter]
  );

  const handleDeleteConfirm = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await deleteAdminResource(confirmTarget.id);
      toast.success('Resource deleted');
      setConfirmTarget(null);
      refetch();
    } catch {
      toast.error('Failed to delete resource');
    } finally {
      setDeleting(false);
    }
  };

  const getFileUrl = (r) => {
    const origin = getServerOrigin();
    const apiBase = getApiBaseUrl();
    return r.fileAccessUrl
      ? r.fileAccessUrl.startsWith('http')
        ? r.fileAccessUrl
        : `${origin}${r.fileAccessUrl.startsWith('/') ? '' : '/'}${r.fileAccessUrl}`
      : `${apiBase}/resources/${r._id}/file`;
  };

  const resources = data?.resources ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <form
          onSubmit={(e) => { e.preventDefault(); setSearchQ(q); }}
          className="flex min-w-[220px] flex-1 gap-2"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search resources by title…"
            className="min-h-[44px] flex-1 rounded-xl border border-[#E7E4DC] bg-[#FFFDF8] px-3.5 py-2 text-sm text-[#111113] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40"
          />
          <Button type="submit" variant="dark" size="md">Search</Button>
        </form>

        {onOpenUpload && (
          <Button size="md" onClick={onOpenUpload} className="shrink-0">
            + Upload Material
          </Button>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {RESOURCE_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setTypeFilter(f.value)}
            className={`min-h-[34px] shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
              typeFilter === f.value
                ? 'bg-[#18181B] text-[#FACC15]'
                : 'border border-[#E7E4DC] bg-[#FFFDF8] text-stone-600 hover:bg-[#F5F3EE]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <>
          {/* Mobile responsive resource cards */}
          <div className="space-y-3 md:hidden">
            {resources.map((r) => (
              <div key={r._id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className={`chip ${TYPE_STYLES[r.type] ?? 'bg-stone-100 text-stone-700'}`}>
                      {TYPE_LABELS[r.type] ?? r.type}
                    </span>
                    <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#111113]">{r.title}</h3>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {r.subject?.code} · Uploaded by {r.uploadedBy?.name || 'Unknown'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-stone-700">
                    {r.downloadCount ?? 0} ⬇️
                  </span>
                </div>
                <div className="mt-3 flex gap-2 border-t border-[#F5F3EE] pt-3">
                  <a
                    href={getFileUrl(r)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[40px] flex-1 items-center justify-center rounded-xl border border-[#E7E4DC] bg-white text-xs font-bold text-[#18181B] transition hover:bg-[#F5F3EE]"
                  >
                    View File
                  </a>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmTarget({ id: r._id, title: r.title })}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#E7E4DC] bg-[#FFFDF8] md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-[#E7E4DC] bg-[#F5F3EE] text-xs font-bold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Subject</th>
                  <th className="px-4 py-3 text-left">Uploaded by</th>
                  <th className="px-4 py-3 text-left">Downloads</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F3EE]">
                {resources.map((r) => (
                  <tr key={r._id} className="transition hover:bg-[#FAF9F5]">
                    <td className="px-4 py-3">
                      <p className="max-w-[220px] truncate font-semibold text-[#111113]" title={r.title}>
                        {r.title}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`chip ${TYPE_STYLES[r.type] ?? 'bg-stone-100 text-stone-700'}`}>
                        {TYPE_LABELS[r.type] ?? r.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-600">{r.subject?.code}</td>
                    <td className="px-4 py-3 text-stone-600">{r.uploadedBy?.name}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{r.downloadCount ?? 0}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <a
                          href={getFileUrl(r)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-[#E7E4DC] bg-white px-2.5 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#F5F3EE]"
                        >
                          View
                        </a>
                        <button
                          type="button"
                          onClick={() => setConfirmTarget({ id: r._id, title: r.title })}
                          className="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p className="text-xs font-medium text-stone-500">{data?.total ?? 0} total resources</p>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Delete resource"
        description={`Delete "${confirmTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default AdminPanel;
