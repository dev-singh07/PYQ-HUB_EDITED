// src/components/Navbar.jsx
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const dropRef = useRef(null);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    setDropOpen(false);
    navigate('/login', { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = navSearch.trim();
    setMobileOpen(false);
    if (q) {
      navigate(`/?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/');
    }
  };

  // Close desktop dropdown on outside click
  useEffect(() => {
    const onPointerDown = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const linkClass = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-zinc-800/90 text-[#FACC15]'
        : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors min-h-[44px] ${
      isActive
        ? 'bg-zinc-800 text-[#FACC15]'
        : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/95 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        {/* ── Logo ───────────────────────────────────────────────── */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5 font-extrabold tracking-tight text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FACC15] text-base font-black text-[#09090B] shadow-sm">
            P
          </span>
          <span className="text-base sm:text-lg">PYQHub</span>
        </Link>

        {/* ── Desktop nav links ───────────────────────────────────── */}
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          {user ? (
            <>
              <NavLink to={`/semester/${user.branch}/${user.semester}`} className={linkClass}>
                My Semester
              </NavLink>
              <NavLink to="/saved" className={linkClass}>
                Saved
              </NavLink>
              {user.isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}
            </>
          ) : (
            <>
              <a
                href="/#branches"
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/60 hover:text-white"
              >
                Branches
              </a>
              <a
                href="/#search"
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/60 hover:text-white"
              >
                Resources
              </a>
            </>
          )}
        </div>

        {/* ── Desktop quick search ────────────────────────────────── */}
        <form onSubmit={handleSearchSubmit} className="relative hidden max-w-xs flex-1 lg:block">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 3.4 9.83l3.14 3.13a.75.75 0 1 0 1.06-1.06l-3.13-3.14A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search PYQs, notes..."
            aria-label="Quick search resources"
            className="h-9 w-full rounded-xl border border-zinc-800 bg-[#18181B] pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 transition focus:border-[#FACC15] focus:outline-none"
          />
        </form>

        {/* ── Right side ─────────────────────────────────────────── */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {/* Desktop user dropdown */}
              <div className="relative hidden sm:block" ref={dropRef}>
                <button
                  id="user-menu-button"
                  type="button"
                  onClick={() => setDropOpen((v) => !v)}
                  aria-expanded={dropOpen}
                  aria-haspopup="true"
                  className="flex items-center gap-2 rounded-full border border-zinc-800 bg-[#18181B] py-1 pl-1.5 pr-3 transition hover:border-zinc-700 hover:bg-zinc-800"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover ring-1 ring-[#FACC15]/50"
                    />
                  ) : (
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FACC15] text-xs font-extrabold text-[#09090B]">
                      {initials(user.name)}
                    </span>
                  )}
                  <span className="max-w-[110px] truncate text-sm font-semibold text-zinc-100">
                    {user.name.split(' ')[0]}
                  </span>
                  <svg
                    className={`h-4 w-4 text-zinc-400 transition-transform duration-150 ${dropOpen ? 'rotate-180' : ''}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {dropOpen && (
                  <div
                    role="menu"
                    aria-labelledby="user-menu-button"
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E7E4DC] bg-[#FFFDF8] py-1.5 shadow-xl"
                  >
                    <div className="border-b border-[#E7E4DC] px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#18181B] text-xs font-bold text-[#FACC15]">
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#111113]">{user.name}</p>
                          <p className="truncate text-xs text-stone-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="mt-2 inline-flex items-center rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#18181B]">
                        {user.branch} · Semester {user.semester}
                      </div>
                    </div>

                    <div className="py-1">
                      <DropItem to="/profile" onClick={() => setDropOpen(false)}>
                        My Profile
                      </DropItem>
                      <DropItem to={`/semester/${user.branch}/${user.semester}`} onClick={() => setDropOpen(false)}>
                        My Semester
                      </DropItem>
                      <DropItem to="/saved" onClick={() => setDropOpen(false)}>
                        Saved Papers
                      </DropItem>
                      {user.isAdmin && (
                        <DropItem to="/admin" onClick={() => setDropOpen(false)}>
                          Admin Panel
                        </DropItem>
                      )}
                    </div>

                    <div className="border-t border-[#E7E4DC] pt-1">
                      <button
                        role="menuitem"
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-[#18181B] text-zinc-200 transition hover:bg-zinc-800 sm:hidden"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileOpen ? (
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M3 5.75A.75.75 0 0 1 3.75 5h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 5.75Zm0 4.25a.75.75 0 0 1 .75-.75h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 10Zm.75 3.5a.75.75 0 0 0 0 1.5h12.5a.75.75 0 0 0 0-1.5H3.75Z" />
                  </svg>
                )}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-[#FACC15] px-4 py-2 text-sm font-bold text-[#09090B] shadow-sm transition hover:bg-[#EAB308]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ── Mobile slide-down drawer ──────────────────────────────── */}
      {user && mobileOpen && (
        <div className="border-t border-zinc-800 bg-[#111113] px-4 py-3 sm:hidden">
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-zinc-800 bg-[#18181B] p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FACC15] text-sm font-bold text-[#09090B]">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{user.name}</p>
              <p className="truncate text-xs text-zinc-400">
                {user.branch} · Semester {user.semester}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <NavLink to="/" end className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink
              to={`/semester/${user.branch}/${user.semester}`}
              className={mobileLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              My Semester
            </NavLink>
            <NavLink to="/saved" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Saved Papers
            </NavLink>
            <NavLink to="/profile" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Profile
            </NavLink>
            {user.isAdmin && (
              <NavLink to="/admin" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                Admin Panel
              </NavLink>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl border border-red-900/50 bg-red-950/30 px-3.5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-950/60"
          >
            Log out
          </button>
        </div>
      )}
    </header>
  );
};

const DropItem = ({ to, onClick, children }) => (
  <Link
    role="menuitem"
    to={to}
    onClick={onClick}
    className="block px-4 py-2 text-sm font-medium text-[#18181B] transition hover:bg-[#F5F3EE]"
  >
    {children}
  </Link>
);

export default Navbar;
