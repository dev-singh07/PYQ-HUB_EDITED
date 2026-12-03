// src/components/ProfileHeader.jsx
import { initials } from '../utils/format.js';

const ProfileHeader = ({ user, isSelf = false }) => (
  <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090B] p-5 text-white shadow-md sm:p-6">
    <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#FACC15]/15 blur-2xl" />

    <div className="relative flex items-center gap-4">
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#FACC15] text-xl font-black text-[#09090B] shadow-sm">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-16 w-16 rounded-2xl object-cover"
          />
        ) : (
          initials(user.name)
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="truncate text-xl font-extrabold text-white">{user.name}</h1>
          {user.isAdmin && (
            <span className="rounded-full bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-bold text-[#09090B]">
              Admin
            </span>
          )}
        </div>
        <p className="mt-0.5 text-sm text-zinc-300">
          {user.branch} · Semester {user.semester}
        </p>
        {isSelf && user.email && (
          <p className="mt-0.5 truncate text-xs text-zinc-400">{user.email}</p>
        )}
      </div>
    </div>

    <dl className="relative mt-5 grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-zinc-800 bg-[#18181B] px-4 py-3">
        <dt className="text-xs font-medium text-zinc-400">Uploads</dt>
        <dd className="mt-0.5 text-2xl font-extrabold tabular-nums text-white">
          {user.uploadsCount ?? 0}
        </dd>
      </div>
      <div className="rounded-xl border border-zinc-800 bg-[#18181B] px-4 py-3">
        <dt className="text-xs font-medium text-zinc-400">Upvotes received</dt>
        <dd className="mt-0.5 text-2xl font-extrabold tabular-nums text-[#FACC15]">
          {user.upvotesReceived ?? 0}
        </dd>
      </div>
    </dl>
  </div>
);

export default ProfileHeader;
