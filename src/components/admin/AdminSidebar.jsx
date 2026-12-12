import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LuLayoutDashboard,
  LuUsers,
  LuScanLine,
  LuDumbbell,
  LuShoppingBag,
  LuFilter,
  LuFileText,
  LuChartNoAxesColumnIncreasing,
  LuUser,
  LuLogOut,
} from "react-icons/lu";
import { useTheme } from "../../context/ThemeContext";
import logoDark from "../../assets/logo-dark.png";
import logoLight from "../../assets/logo-light.png";

const base = "/admin";

const links = [
  { to: "", label: "Dashboard", icon: LuLayoutDashboard },
  { to: "/members", label: "Members", icon: LuUsers },
  { to: "/check-in", label: "Check-in", icon: LuScanLine },
  { to: "/machines", label: "Machines", icon: LuDumbbell },
  { to: "/store", label: "Store", icon: LuShoppingBag },
  { to: "/leads", label: "Leads", icon: LuFilter },
  { to: "/announcements", label: "Announcements", icon: LuFileText },
  { to: "/reports", label: "Reports", icon: LuChartNoAxesColumnIncreasing },
  { to: "/staff", label: "Staff", icon: LuUser },
];

export default function AdminSidebar() {
  const { lightMode } = useTheme();
  const { user, logout } = useAuth();

  const name = user?.name || "Admin";
  const role = user?.role || "admin";

  return (
    <aside className="sticky top-0 flex h-screen w-16 shrink-0 flex-col border-r border-line bg-bg p-2 lg:w-60 lg:p-3">
      <div className="flex items-center justify-center gap-3 py-4 lg:justify-start lg:px-3">
        <Link to="/">
          <img
            src={lightMode ? logoLight : logoDark}
            alt="GymX"
            className="h-15 w-15 shrink-0 object-contain lg:h-14 lg:w-auto"
          />
        </Link>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={label}
            to={base + to}
            end={to === ""}
            className={({ isActive }) =>
              `flex items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm transition lg:justify-start ${
                isActive
                  ? "bg-orange/15 text-orange"
                  : "text-sub hover:bg-bg2 hover:text-ink"
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center justify-center gap-3 border-t border-line pt-4 lg:justify-start lg:px-3">
        {user?.profileImage ? (
          <img
            src={user.profileImage}
            alt={name}
            className="size-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bg2 text-xs font-bold uppercase text-ink">
            {name[0]}
          </span>
        )}
        <div className="hidden min-w-0 lg:block">
          <p className="truncate text-sm font-semibold text-ink">{name}</p>
          <p className="text-xs capitalize text-sub">{role}</p>
        </div>
      </div>

      <button
        onClick={logout}
        title="Logout"
        className="mt-2 flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sub transition hover:bg-red-500/10 hover:text-red-500 lg:justify-start"
      >
        <LuLogOut size={18} className="shrink-0" />
        <span className="hidden lg:inline">Logout</span>
      </button>
    </aside>
  );
}
