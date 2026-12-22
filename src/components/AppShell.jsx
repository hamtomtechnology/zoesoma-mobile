import { Fragment, useEffect, useState } from "react";
import {
  Bell,
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  CreditCard,
  FileBarChart,
  FileClock,
  FileText,
  GraduationCap,
  Home,
  Layers3,
  LogOut,
  Menu,
  Network,
  Newspaper,
  PanelLeftClose,
  Settings2,
  Star,
  ShoppingBag,
  Store,
  TrendingUp,
  UserRound,
  UserPlus,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import BrandMark from "./BrandMark";
import { useAuthStore } from "../store/authStore";
import { getData } from "../services/api";

const roleLinks = {
  network_user: [
    ["home", "Dashboard", Home],
    ["register-client", "Register Client", UserPlus],
    ["clients", "My Clients", UsersRound],
    ["earnings", "My Earnings", WalletCards],
    ["membership-card", "My Membership Card", CreditCard],
    ["promotions", "Promotions", TrendingUp],
    ["register-member", "Register Member", UserPlus],
    ["members", "My Members", UsersRound],
    ["network", "My Network", Network],
    ["progress", "My Progress", TrendingUp],
    ["notifications", "Notifications", Bell],
    ["account", "My Profile", UserRound],
    ["settings", "Settings", Settings2],
  ],
  client: [
    ["home", "Home", Home],
    ["projects", "Projects", Layers3],
    ["subscription", "Subscription & Receipts", CreditCard],
    ["account", "Account", UserRound],
  ],
  student: [
    ["home", "Dashboard", Home],
    ["extra-lessons", "Extra Lessons", GraduationCap],
    ["student-projects", "My Projects", Layers3],
    ["student-cycles", "Production Cycles", CalendarClock],
    ["student-finance", "Profit & Tuition", WalletCards],
    ["student-tuition", "Tuition & Payments", ClipboardCheck],
    ["student-academic", "Academic Records", BookOpenCheck],
    ["notifications", "Notifications", Bell],
    ["account", "My Profile", UserRound],
  ],
  teacher: [
    ["teacher-dashboard", "Dashboard", Home],
    ["teacher-profile", "My Profile", UserRound],
    ["teacher-requests", "Student Requests", ClipboardCheck],
    ["teacher-reviews", "Ratings & Reviews", Star],
    ["notifications", "Notifications", Bell],
    ["account", "Settings", Settings2],
  ],
  shop_operator: [
    ["home", "Home", Home],
    ["shop", "Shop", ShoppingBag],
    ["account", "Account", UserRound],
  ],
  franchise_manager: [
    ["home", "Home", Home],
    ["shop", "Shop", ShoppingBag],
    ["account", "Account", UserRound],
  ],
  news_admin: [
    ["home", "Home", Home],
    ["admin-news", "News", Newspaper],
    ["account", "Account", UserRound],
  ],
  administrator: [
    ["home", "Dashboard", Home],
    ["admin-members", "All Members", UsersRound],
    ["admin-member-applications", "Member Applications", ClipboardCheck],
    ["admin-rank-management", "Rank Management", WalletCards],
    ["admin-network-structure", "Network Structure", Network],
    ["admin-clients", "All Clients", UsersRound],
    ["admin-client-registrations", "Client Registrations", ClipboardCheck],
    ["admin-client-inductions", "Client Inductions", FileText],
    ["admin-assisted-registrations", "Assisted Registration", UsersRound],
    ["admin-promotions", "Promotions", WalletCards],
    ["admin-reports", "Reports", FileBarChart],
    ["admin-earnings", "Earnings & Payments", WalletCards],
    ["admin-subscriptions", "Client Subscriptions", CreditCard],
    ["admin-activity", "Activity Log", FileClock],
    ["admin-projects", "Client Corner", FileText],
    ["admin-student-projects", "Student Corner", GraduationCap],
    ["admin-teachers", "Teacher Management", GraduationCap],
    ["admin-shop-assignments", "Shop Assignments", Store],
    ["admin-news", "News", Newspaper],
    ["admin-notifications", "Notifications", Bell],
    ["admin-cards", "Membership Cards", CreditCard],
    ["admin-users", "Admin Users", UserRound],
    ["admin-settings", "System Settings", Settings2],
    ["account", "My Profile", UserRound],
  ],
  managing_director: [
    ["home", "Dashboard", Home],
    ["admin-members", "All Members", UsersRound],
    ["admin-member-applications", "Member Applications", ClipboardCheck],
    ["admin-rank-management", "Rank Management", WalletCards],
    ["admin-network-structure", "Network Structure", Network],
    ["admin-clients", "All Clients", UsersRound],
    ["admin-client-registrations", "Client Registrations", ClipboardCheck],
    ["admin-client-inductions", "Client Inductions", FileText],
    ["admin-assisted-registrations", "Assisted Registration", UsersRound],
    ["admin-promotions", "Promotions", WalletCards],
    ["admin-reports", "Reports", FileBarChart],
    ["admin-earnings", "Earnings & Payments", WalletCards],
    ["admin-subscriptions", "Client Subscriptions", CreditCard],
    ["admin-activity", "Activity Log", FileClock],
    ["admin-projects", "Client Corner", FileText],
    ["admin-student-projects", "Student Corner", GraduationCap],
    ["admin-teachers", "Teacher Management", GraduationCap],
    ["admin-shop-assignments", "Shop Assignments", Store],
    ["admin-news", "News", Newspaper],
    ["admin-notifications", "Notifications", Bell],
    ["admin-cards", "Membership Cards", CreditCard],
    ["admin-users", "Admin Users", UserRound],
    ["admin-settings", "System Settings", Settings2],
    ["account", "My Profile", UserRound],
  ],
  // Project managers use the same administrative workspace as the Managing
  // Director, while backend authorization still controls which actions they
  // may perform.
  project_manager: [
    ["home", "Dashboard", Home],
    ["admin-members", "All Members", UsersRound],
    ["admin-member-applications", "Member Applications", ClipboardCheck],
    ["admin-rank-management", "Rank Management", WalletCards],
    ["admin-network-structure", "Network Structure", Network],
    ["admin-clients", "All Clients", UsersRound],
    ["admin-client-registrations", "Client Registrations", ClipboardCheck],
    ["admin-client-inductions", "Client Inductions", FileText],
    ["admin-assisted-registrations", "Assisted Registration", UsersRound],
    ["admin-promotions", "Promotions", WalletCards],
    ["admin-reports", "Reports", FileBarChart],
    ["admin-earnings", "Earnings & Payments", WalletCards],
    ["admin-subscriptions", "Client Subscriptions", CreditCard],
    ["admin-activity", "Activity Log", FileClock],
    ["admin-projects", "Client Corner", FileText],
    ["admin-student-projects", "Student Corner", GraduationCap],
    ["admin-teachers", "Teacher Management", GraduationCap],
    ["admin-shop-assignments", "Shop Assignments", Store],
    ["admin-news", "News", Newspaper],
    ["admin-notifications", "Notifications", Bell],
    ["admin-cards", "Membership Cards", CreditCard],
    ["admin-users", "Admin Users", UserRound],
    ["admin-settings", "System Settings", Settings2],
    ["account", "My Profile", UserRound],
  ],
};

const adminSectionLabels = {
  home: "Overview",
  "admin-members": "Members",
  "admin-clients": "Clients",
  "admin-assisted-registrations": "Registrations",
  "admin-promotions": "Management",
  "admin-projects": "Client operations",
  "admin-student-projects": "Student operations",
  "admin-news": "Content",
  "admin-cards": "Verification",
  "admin-users": "Administration",
};

const memberSectionLabels = {
  home: "Overview",
  "register-client": "Client management",
  earnings: "Member workspace",
  "register-member": "Member management",
  network: "Network",
  notifications: "Account",
};

const rankClass = (rank = "") =>
  String(rank)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "entry-level";

export default function AppShell() {
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = roleLinks[user?.role] || roleLinks.client;
  const isAdmin = [
    "administrator",
    "managing_director",
    "project_manager",
  ].includes(user?.role);
  const [pendingApprovals, setPendingApprovals] = useState({
    members: 0,
    clients: 0,
    total: 0,
  });
  const bottomKeys = isAdmin
    ? ["home", "admin-members", "admin-clients", "admin-cards"]
    : user?.role === "network_user"
    ? ["home", "network", "earnings"]
    : user?.role === "teacher"
    ? ["teacher-dashboard", "teacher-requests", "teacher-reviews"]
    : links.slice(0, 3).map(([key]) => key);
  const bottomLinks = bottomKeys
    .map((key) => links.find((link) => link[0] === key))
    .filter(Boolean);
  const loadPendingApprovals = async () => {
    if (!isAdmin) return;
    try {
      const [memberQueue, clientQueue] = await Promise.all([
        getData("/admin/member-applications?status=pending&per_page=1000"),
        getData("/admin/clients?status=pending&per_page=1000"),
      ]);
      const count = (queue) =>
        Array.isArray(queue)
          ? queue.length
          : Number(queue?.total ?? queue?.data?.length ?? 0);
      const members = count(memberQueue);
      const clients = count(clientQueue);
      setPendingApprovals({ members, clients, total: members + clients });
    } catch {
      setPendingApprovals({ members: 0, clients: 0, total: 0 });
    }
  };
  useEffect(() => {
    loadPendingApprovals();
    const refresh = () => {
      void loadPendingApprovals();
    };
    window.addEventListener("pending-approvals-changed", refresh);
    return () =>
      window.removeEventListener("pending-approvals-changed", refresh);
  }, [isAdmin]);
  const signOut = async () => {
    await logout();
    navigate("/login");
    setOpen(false);
  };
  const rankTone =
    user?.role === "network_user"
      ? `app-shell-rank--${rankClass(user?.rank)}`
      : "";
  return (
    <div
      className={`app-shell app-shell--${user?.role || "guest"} ${rankTone}`}
    >
      <header className="mobile-header">
        <button
          className="icon-button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <BrandMark compact />
        <NavLink
          to="/notifications"
          className="icon-button notification-link"
          aria-label="Notifications"
        >
          <Bell size={21} />
          {isAdmin && pendingApprovals.total > 0 && (
            <span className="notification-badge">
              {pendingApprovals.total > 99 ? "99+" : pendingApprovals.total}
            </span>
          )}
        </NavLink>
      </header>
      <aside className={`side-drawer ${open ? "side-drawer--open" : ""}`}>
        <div className="drawer-top">
          <BrandMark />
          <button
            className="icon-button icon-button--light drawer-close-button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <PanelLeftClose size={20} />
          </button>
        </div>
        <div className="profile-chip">
          <span className="avatar">
            {user?.name?.slice(0, 2).toUpperCase()}
          </span>
          <span>
            <strong>{user?.name || "Zoesoma user"}</strong>
            <small>{user?.rank || user?.role?.replaceAll("_", " ")}</small>
          </span>
        </div>
        <nav className="drawer-nav">
          {links.map(([key, label, Icon]) => {
            const count =
              key === "admin-member-applications"
                ? pendingApprovals.members
                : key === "admin-client-registrations"
                ? pendingApprovals.clients
                : 0;
            const section = isAdmin
              ? adminSectionLabels[key]
              : memberSectionLabels[key];
            return (
              <Fragment key={key}>
                {section && <p className="drawer-section-label">{section}</p>}
                <NavLink
                  to={key === "home" ? "/" : `/${key}`}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `drawer-link ${isActive ? "is-active" : ""}`
                  }
                >
                  <Icon size={19} />
                  <span>{label}</span>
                  {isAdmin && count > 0 && (
                    <i className="nav-pending-badge">
                      {count > 99 ? "99+" : count}
                    </i>
                  )}
                </NavLink>
              </Fragment>
            );
          })}
        </nav>
        <button className="drawer-logout" onClick={signOut}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>
      {open && (
        <button
          className="drawer-scrim"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
      <main className="app-content">
        <Outlet />
      </main>
      <nav className="bottom-nav">
        {bottomLinks.map(([key, label, Icon]) => (
          <NavLink
            key={key}
            to={key === "home" ? "/" : `/${key}`}
            className={({ isActive }) =>
              isActive ? "bottom-link is-active" : "bottom-link"
            }
          >
            <Icon size={19} />
            <span>
              {key === "admin-members"
                ? "Members"
                : key === "admin-clients"
                ? "Clients"
                : key === "admin-cards"
                ? "Cards"
                : key === "student-cycles"
                ? "Cycles"
                : label}
            </span>
          </NavLink>
        ))}
        <button
          className="bottom-link bottom-link--button"
          onClick={() => setOpen(true)}
        >
          <Menu size={19} />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
