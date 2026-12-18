import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Search,
  LayoutGrid,
  Heart,
  Bookmark,
  ChefHat,
  Calendar,
  User as UserIcon,
  LogOut,
  Bell,
  ChevronDown,
  Menu,
  X,
  Crown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import BrandLogo from "./BrandLogo";
import SafeImage from "./SafeImage";

export default function UserLayout({
  children,
  searchValue = "",
  onSearchChange,
  wishlistCountOverride,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState(searchValue);
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);

  const displaySearch = onSearchChange ? searchValue : localSearch;

  useEffect(() => {
    api
      .get("/notifications")
      .then((res) => setNotifications(res.data.notifications || []))
      .catch(() => {});
    if (user) {
      api
        .get("/wishlist")
        .then((res) => setWishlistCount((res.data.wishlist || []).length))
        .catch(() => {});
    }
  }, [user]);

  const displayedWishCount =
    wishlistCountOverride !== undefined ? wishlistCountOverride : wishlistCount;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleSearchInput = (val) => {
    setLocalSearch(val);
    if (onSearchChange) {
      onSearchChange(val);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!onSearchChange) {
      navigate(`/?search=${encodeURIComponent(localSearch)}`);
    }
  };

  const handleMarkRead = async () => {
    setShowNotifs((prev) => !prev);
    if (unreadCount > 0) {
      try {
        await api.put("/notifications/read-all");
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      } catch {
        // ignore
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/explore", label: "Explore Recipes", icon: Search },
    { to: "/categories", label: "Categories", icon: LayoutGrid },
    { to: "/favorites", label: "Favorites", icon: Heart },
    { to: "/wishlist", label: "Wishlist", icon: Bookmark, badge: displayedWishCount },
    { to: "/my-recipes", label: "My Recipes", icon: ChefHat },
    { to: "/meal-planner", label: "Meal Planner", icon: Calendar },
    { to: "/profile", label: "Profile", icon: UserIcon },
  ];

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside className={`user-sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <BrandLogo />
            <button
              type="button"
              className="mobile-close-btn"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `sidebar-nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
                </NavLink>
              );
            })}

            {user?.role === "admin" && (
              <NavLink
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="sidebar-nav-item admin-shortcut"
              >
                <Crown size={18} />
                <span>Admin Studio</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="chef-mood-card">
            <img src="/images/chef-mascot.jpg" alt="Good Food Good Mood Chef" />
            <div className="chef-mood-text">
              <strong>Good Food</strong>
              <strong>Good Mood!</strong>
              <span className="mood-heart">~ ❤ ~</span>
            </div>
          </div>

          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-workspace">
        <header className="top-navbar">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <form className="top-search-bar" onSubmit={handleSearchSubmit}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search for recipes... (e.g. Biryani, Pasta, Tacos, India)"
              value={displaySearch}
              onChange={(e) => handleSearchInput(e.target.value)}
            />
            {displaySearch && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => handleSearchInput("")}
              >
                <X size={15} />
              </button>
            )}
          </form>

          <div className="top-actions">
            {/* Notifications */}
            <div className="relative-box">
              <button
                type="button"
                className="notif-bell-btn"
                onClick={handleMarkRead}
                aria-label="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>

              {showNotifs && (
                <div className="dropdown-panel notif-dropdown">
                  <div className="dropdown-title">Notifications</div>
                  {notifications.length === 0 ? (
                    <p className="dropdown-empty">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="notif-item">
                        <strong>{n.title}</strong>
                        <p>{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* User Profile Pill */}
            <div className="relative-box">
              <button
                type="button"
                className="user-profile-pill"
                onClick={() => setShowUserMenu((prev) => !prev)}
              >
                <SafeImage
                  src={user?.avatar_url}
                  alt={user?.name}
                  className="user-pill-avatar"
                />
                <span className="user-pill-name">{user?.name || "Chef"}</span>
                <ChevronDown size={16} />
              </button>

              {showUserMenu && (
                <div className="dropdown-panel user-dropdown">
                  <div className="dropdown-user-meta">
                    <strong>{user?.name}</strong>
                    <small>{user?.email}</small>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate("/profile");
                    }}
                  >
                    My Profile & Stats
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate("/favorites");
                    }}
                  >
                    My Favorites ❤️
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate("/meal-planner");
                    }}
                  >
                    Weekly Meal Planner 📅
                  </button>
                  <button type="button" className="danger-item" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="workspace-content">{children}</main>
      </div>
    </div>
  );
}
