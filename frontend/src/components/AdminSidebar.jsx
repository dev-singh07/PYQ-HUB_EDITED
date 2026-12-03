// src/components/AdminSidebar.jsx
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 0, label: 'Dashboard', icon: '📊' },
  { id: 1, label: 'Users',     icon: '👥' },
  { id: 2, label: 'Resources', icon: '📄' },
];

const AdminSidebar = ({ activeTab, onSelectTab, onOpenUpload }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="hidden w-60 shrink-0 flex-col justify-between rounded-2xl border border-zinc-800 bg-[#09090B] p-4 text-white lg:flex">
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2.5 px-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FACC15] text-sm font-black text-[#09090B]">
              P
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">PYQHub Admin</p>
              <p className="text-[11px] text-zinc-400">Management Console</p>
            </div>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#FACC15] text-[#09090B]'
                    : 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white'
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenUpload}
            className="mt-2 flex min-h-[42px] w-full items-center gap-3 rounded-xl border border-zinc-800 bg-[#18181B] px-3 py-2 text-sm font-semibold text-[#FACC15] transition hover:border-[#FACC15]/50 hover:bg-zinc-800"
          >
            <span aria-hidden="true">⬆️</span>
            Upload Material
          </button>
        </nav>
      </div>

      <div className="border-t border-zinc-800 pt-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[40px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-950/40"
        >
          <span aria-hidden="true">🚪</span>
          Log out
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
