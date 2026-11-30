import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import {
  RiDashboardLine,
  RiWalletLine,
  RiUserLine,
  RiMenu3Line,
  RiCloseLine,
  RiLogoutBoxRLine,
} from "react-icons/ri";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true })
    setMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const authLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <RiDashboardLine size={18} /> },
    { to: "/wallet", label: "Portefeuille", icon: <RiWalletLine size={18} /> },
    { to: "/account", label: "Mon compte", icon: <RiUserLine size={18} /> },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)] flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all">
              <span className="font-['Outfit'] font-800 text-white text-lg leading-none">B</span>
            </div>
            <span className="font-['Outfit'] font-semibold text-[var(--foreground)] text-xl tracking-tight">
              Binary
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {isAuthenticated ? (
              <>
                {authLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive(link.to)
                        ? "bg-[var(--secondary)] text-[var(--primary)]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    {link.icon}
                    {link.label}
                  </Link>
                ))}
                <div className="ml-3 flex items-center gap-3 pl-3 border-l border-[var(--border)]">
                  <div className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-xs font-semibold font-['Outfit']">
                    {user?.avatarInitials}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-red-500 transition-colors px-2 py-1.5 rounded-lg hover:bg-red-50"
                  >
                    <RiLogoutBoxRLine size={16} />
                    Déconnexion
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:text-[var(--primary)] rounded-xl hover:bg-[var(--muted)] transition-all"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 text-sm font-semibold bg-[var(--primary)] text-white rounded-xl hover:bg-blue-700 shadow-sm hover:shadow-md transition-all"
                >
                  Inscription
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <RiCloseLine size={22} /> : <RiMenu3Line size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-white px-4 py-3 flex flex-col gap-1">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 px-3 py-3 mb-1">
                <div className="w-9 h-9 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-sm font-semibold">
                  {user?.avatarInitials}
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">{user?.email}</p>
                </div>
              </div>
              {authLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.to)
                      ? "bg-[var(--secondary)] text-[var(--primary)]"
                      : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                  }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 mt-1 transition-colors"
              >
                <RiLogoutBoxRLine size={18} />
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-[var(--foreground)] rounded-lg hover:bg-[var(--muted)] transition-colors"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-lg text-center hover:bg-blue-700 transition-colors"
              >
                Inscription
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
