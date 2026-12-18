import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  LayoutGrid,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Crown,
  Star,
  Clock,
  Heart,
  Plus,
  Trash2,
  Edit3,
  Ban,
  CheckCircle,
  ExternalLink,
  X,
  Menu,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import BrandLogo from "../Components/BrandLogo";
import SafeImage from "../Components/SafeImage";

const COUNTRIES = [
  "India",
  "Italy",
  "Mexico",
  "Japan",
  "China",
  "Thailand",
  "USA",
  "France",
  "South Korea",
  "Lebanon",
  "Spain",
  "Greece",
  "UK",
  "Vietnam",
  "Turkey",
  "Morocco",
  "Indonesia",
  "Singapore",
  "Malaysia",
  "Sri Lanka",
  "Germany",
  "Brazil",
  "Portugal",
  "Egypt",
  "Peru",
  "Belgium",
];

function AnalyticsLineChart({ series = [] }) {
  if (!series.length) return null;
  const width = 520;
  const height = 210;
  const padL = 36;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal = Math.max(
    10,
    ...series.flatMap((d) => [d.users, d.recipes, d.reviews])
  );
  const yMax = Math.ceil(maxVal / 5) * 5 + 5;

  const toPoints = (key) =>
    series.map((d, i) => {
      const x = padL + (i / Math.max(1, series.length - 1)) * innerW;
      const y = padT + innerH - (d[key] / yMax) * innerH;
      return { x, y, val: d[key], month: d.month };
    });

  const makePath = (pts) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  const makeArea = (pts) => {
    if (!pts.length) return "";
    return `${makePath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
  };

  const uPts = toPoints("users");
  const rPts = toPoints("recipes");
  const vPts = toPoints("reviews");

  const yTicks = [0, Math.round(yMax * 0.33), Math.round(yMax * 0.66), yMax];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="admin-line-chart">
      <defs>
        <linearGradient id="uArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF7A00" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FF7A00" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16A34A" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
        </linearGradient>
      </defs>

      {yTicks.map((t, i) => {
        const y = padT + innerH - (t / yMax) * innerH;
        return (
          <g key={i}>
            <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#F1E6DC" strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#8A7668">
              {t}
            </text>
          </g>
        );
      })}

      <path d={makeArea(rPts)} fill="url(#rArea)" />
      <path d={makeArea(uPts)} fill="url(#uArea)" />

      <path d={makePath(rPts)} fill="none" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
      <path d={makePath(vPts)} fill="none" stroke="#9333EA" strokeWidth="2.5" strokeLinecap="round" />
      <path d={makePath(uPts)} fill="none" stroke="#FF7A00" strokeWidth="2.5" strokeLinecap="round" />

      {series.map((d, i) => {
        const x = padL + (i / Math.max(1, series.length - 1)) * innerW;
        return (
          <text key={d.month} x={x} y={height - 6} textAnchor="middle" fontSize="11" fill="#6B574A">
            {d.month}
          </text>
        );
      })}

      {[
        { pts: rPts, color: "#16A34A" },
        { pts: vPts, color: "#9333EA" },
        { pts: uPts, color: "#FF7A00" },
      ].map((seriesObj, sIdx) =>
        seriesObj.pts.map((p, idx) => (
          <g key={`${sIdx}-${idx}`}>
            <circle cx={p.x} cy={p.y} r="4" fill="#FFF" stroke={seriesObj.color} strokeWidth="2.2">
              <title>{`${p.month}: ${p.val}`}</title>
            </circle>
          </g>
        ))
      )}
    </svg>
  );
}

export default function AdminDashboard() {
  const { user, logout, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  const [analytics, setAnalytics] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [allRecipes, setAllRecipes] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartMode, setChartMode] = useState("timeline");

  const [recipeModal, setRecipeModal] = useState(null); // null or { mode: 'add'|'edit', data }
  const [catModal, setCatModal] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", emoji: "🍽️", bg_color: "#FFF1E6" });
  const [adminName, setAdminName] = useState(user?.name || "Admin");

  const loadEverything = async () => {
    try {
      const [aRes, uRes, rRes, revRes] = await Promise.all([
        api.get("/admin/analytics"),
        api.get("/admin/users"),
        api.get("/recipes", { params: { sort: "newest" } }),
        api.get("/reviews"),
      ]);
      setAnalytics(aRes.data);
      setAllUsers(uRes.data.users || []);
      setAllRecipes(rRes.data.recipes || []);
      setAllReviews(revRes.data.reviews || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/admin/analytics"),
      api.get("/admin/users"),
      api.get("/recipes", { params: { sort: "newest" } }),
      api.get("/reviews"),
    ])
      .then(([aRes, uRes, rRes, revRes]) => {
        if (!active) return;
        setAnalytics(aRes.data);
        setAllUsers(uRes.data.users || []);
        setAllRecipes(rRes.data.recipes || []);
        setAllReviews(revRes.data.reviews || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return allUsers;
    const q = search.toLowerCase();
    return allUsers.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [allUsers, search]);

  const filteredRecipes = useMemo(() => {
    if (!search.trim()) return allRecipes;
    const q = search.toLowerCase();
    return allRecipes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [allRecipes, search]);

  const toggleUserStatus = async (u) => {
    const nextStatus = u.status === "Active" ? "Blocked" : "Active";
    await api.patch(`/admin/users/${u.id}/status`, { status: nextStatus });
    loadEverything();
  };

  const deleteUser = async (id) => {
    await api.delete(`/admin/users/${id}`);
    loadEverything();
  };

  const deleteRecipe = async (id) => {
    await api.delete(`/recipes/${id}`);
    loadEverything();
  };

  const deleteReview = async (id) => {
    await api.delete(`/reviews/${id}`);
    loadEverything();
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    await api.post("/categories", newCat);
    setCatModal(false);
    setNewCat({ name: "", emoji: "🍽️", bg_color: "#FFF1E6" });
    loadEverything();
  };

  const handleDeleteCategory = async (id) => {
    await api.delete(`/categories/${id}`);
    loadEverything();
  };

  const openAddRecipe = () => {
    setRecipeModal({
      mode: "add",
      data: {
        title: "",
        description: "",
        country: "India",
        category: "Lunch",
        prep_time_mins: 30,
        servings: 4,
        image_url: "",
        pro_tip: "Garnish with fresh herbs before serving!",
        ingredientsText: "Main Ingredient - 2 cups\nSpices & Herbs - 1 tbsp",
        instructionsText: "Prepare and chop ingredients.\nCook on medium flame with spices.\nServe hot and enjoy.",
        is_popular: true,
        is_trending: true,
      },
    });
  };

  const openEditRecipe = (r) => {
    setRecipeModal({
      mode: "edit",
      data: {
        id: r.id,
        title: r.title,
        description: r.description,
        country: r.country,
        category: r.category,
        prep_time_mins: r.prep_time_mins,
        servings: r.servings,
        image_url: r.image_url,
        pro_tip: r.pro_tip,
        is_popular: r.is_popular,
        is_trending: r.is_trending,
      },
    });
  };

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    const d = recipeModal.data;
    if (recipeModal.mode === "add") {
      const ingredients = (d.ingredientsText || "")
        .split("\n")
        .filter((l) => l.trim())
        .map((l) => {
          const [name, qty = "1 cup"] = l.split("-").map((s) => s.trim());
          return { name, amount: parseFloat(qty) || 1, unit: qty.replace(/^[\d.]+\s*/, "") || "unit", icon: "🍲" };
        });
      const instructions = (d.instructionsText || "")
        .split("\n")
        .filter((l) => l.trim())
        .map((l, idx) => ({
          stepNumber: idx + 1,
          title: `Step ${idx + 1}`,
          description: l.trim(),
          image: d.image_url || "/food/pulao.png",
        }));

      await api.post("/recipes", {
        ...d,
        ingredients,
        instructions,
      });
    } else {
      await api.put(`/recipes/${d.id}`, d);
    }
    setRecipeModal(null);
    loadEverything();
  };

  const navLinks = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "users", label: "Manage Users", icon: Users },
    { id: "recipes", label: "Manage Recipes", icon: UtensilsCrossed },
    { id: "categories", label: "Manage Categories", icon: LayoutGrid },
    { id: "reviews", label: "Manage Reviews", icon: MessageSquare },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const kpis = analytics?.kpis || {
    totalUsers: 0,
    totalRecipes: 0,
    totalReviews: 0,
    totalCategories: 0,
  };

  return (
    <div className="admin-shell">
      {mobileNav && <div className="sidebar-backdrop" onClick={() => setMobileNav(false)} />}

      {/* Dark Espresso Brown Sidebar (Image 4) */}
      <aside className={`admin-sidebar ${mobileNav ? "open" : ""}`}>
        <div>
          <div className="admin-brand-pad">
            <BrandLogo dark />
          </div>

          <nav className="admin-nav">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-item ${tab === item.id ? "active" : ""}`}
                  onClick={() => {
                    setTab(item.id);
                    setMobileNav(false);
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-user-site-btn"
            onClick={() => navigate("/")}
          >
            <ExternalLink size={16} /> View User Dashboard
          </button>

          <div className="admin-chef-card">
            <img src="/images/chef-mascot.jpg" alt="Chef" />
            <div>
              <strong>Good Food</strong>
              <strong>Good Mood!</strong>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout-btn"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="admin-main">
        <header className="admin-top-bar">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileNav(true)}
          >
            <Menu size={22} />
          </button>

          <div className="top-search-bar admin-search">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search users, recipes, countries, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="top-actions">
            <button
              type="button"
              className="notif-bell-btn"
              onClick={() => setTab("reviews")}
              title="Latest Reviews"
            >
              <Bell size={20} />
              <span className="notif-badge">{allReviews.length}</span>
            </button>

            <div className="user-profile-pill">
              <SafeImage src={user?.avatar_url} alt={user?.name} className="user-pill-avatar" />
              <span className="user-pill-name">{user?.name || "Admin"}</span>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <main className="admin-content">
          {loading && !analytics ? (
            <div className="details-loading">Loading live database analytics...</div>
          ) : tab === "dashboard" ? (
            <>
              {/* TOP ROW: Welcome Banner + 4 Live KPI Cards (Image 4) */}
              <section className="admin-top-row">
                <div className="admin-welcome-banner">
                  <img src="/images/hero-biryani.jpg" alt="Biryani" className="admin-banner-bg" />
                  <div className="admin-banner-overlay" />
                  <div className="admin-banner-copy">
                    <div className="crown-title">
                      <Crown size={26} color="#FACC15" fill="#FACC15" />
                      <span>Welcome Back,</span>
                    </div>
                    <h1>{user?.name || "Admin"}!</h1>
                    <p>Manage your Food Recipe Platform with real live data ❤️</p>
                    <button
                      type="button"
                      className="admin-banner-cta"
                      onClick={() => setTab("recipes")}
                    >
                      Go to Recipe Management →
                    </button>
                  </div>
                </div>

                <div className="admin-kpi-grid">
                  <div className="kpi-card orange" onClick={() => setTab("users")}>
                    <span className="kpi-icon orange">
                      <Users size={22} />
                    </span>
                    <div>
                      <small>Total Users</small>
                      <strong>{kpis.totalUsers}</strong>
                      <span className="kpi-trend up">Live DB accounts</span>
                    </div>
                  </div>

                  <div className="kpi-card green" onClick={() => setTab("recipes")}>
                    <span className="kpi-icon green">
                      <UtensilsCrossed size={22} />
                    </span>
                    <div>
                      <small>Total Recipes</small>
                      <strong>{kpis.totalRecipes}</strong>
                      <span className="kpi-trend up">
                        {analytics?.countryBreakdown?.length || 0} countries
                      </span>
                    </div>
                  </div>

                  <div className="kpi-card purple" onClick={() => setTab("reviews")}>
                    <span className="kpi-icon purple">
                      <Star size={22} fill="#FFF" />
                    </span>
                    <div>
                      <small>Total Reviews</small>
                      <strong>{kpis.totalReviews}</strong>
                      <span className="kpi-trend up">Verified user ratings</span>
                    </div>
                  </div>

                  <div className="kpi-card blue" onClick={() => setTab("categories")}>
                    <span className="kpi-icon blue">
                      <BarChart3 size={22} />
                    </span>
                    <div>
                      <small>Total Categories</small>
                      <strong>{kpis.totalCategories}</strong>
                      <span className="kpi-trend up">Active collections</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* MIDDLE ROW: Platform Analytics Chart + Popular Recipes */}
              <section className="admin-mid-row">
                <div className="admin-card chart-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title">
                      <BarChart3 size={18} color="#FF7A00" />
                      <h3>Platform Analytics</h3>
                    </div>
                    <select
                      className="admin-mini-select"
                      value={chartMode}
                      onChange={(e) => setChartMode(e.target.value)}
                    >
                      <option value="timeline">Last 6 Months (Live DB)</option>
                      <option value="countries">Top Countries</option>
                    </select>
                  </div>

                  {chartMode === "timeline" ? (
                    <>
                      <div className="chart-legend">
                        <span>
                          <i style={{ background: "#FF7A00" }} /> Users ({kpis.totalUsers})
                        </span>
                        <span>
                          <i style={{ background: "#16A34A" }} /> Recipes ({kpis.totalRecipes})
                        </span>
                        <span>
                          <i style={{ background: "#9333EA" }} /> Reviews ({kpis.totalReviews})
                        </span>
                      </div>
                      <AnalyticsLineChart series={analytics?.monthlySeries || []} />
                    </>
                  ) : (
                    <div className="country-bars-list">
                      {(analytics?.countryBreakdown || []).slice(0, 8).map((c) => (
                        <div key={c.country} className="country-bar-row">
                          <span>
                            {c.country_flag} {c.country}
                          </span>
                          <div className="c-bar-track">
                            <div
                              className="c-bar-fill"
                              style={{
                                width: `${Math.min(100, (c.count / Math.max(1, kpis.totalRecipes)) * 220)}%`,
                              }}
                            />
                          </div>
                          <strong>{c.count}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-card popular-admin-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title">
                      <Star size={18} fill="#F59E0B" color="#F59E0B" />
                      <h3>Popular Recipes</h3>
                    </div>
                    <button
                      type="button"
                      className="section-view-all"
                      onClick={() => setTab("recipes")}
                    >
                      View All →
                    </button>
                  </div>

                  <div className="admin-popular-grid">
                    {(analytics?.popularRecipes || []).slice(0, 4).map((r) => (
                      <div
                        key={r.id}
                        className="admin-pop-item"
                        onClick={() => navigate(`/recipe/${r.id}`)}
                      >
                        <div className="admin-pop-img">
                          <SafeImage src={r.image_url} alt={r.title} />
                          <span className="admin-pop-rate">⭐ {r.rating_avg}</span>
                        </div>
                        <h4>{r.title}</h4>
                        <div className="admin-pop-meta">
                          <span>
                            <Clock size={11} /> {r.prep_time_mins}m
                          </span>
                          <span>
                            <Heart size={11} fill="#EF4444" color="#EF4444" /> {r.favorites_count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* BOTTOM ROW: Recent Users + Recipe Categories + Quick Actions + Promo */}
              <section className="admin-bottom-row">
                {/* Recent Users */}
                <div className="admin-card recent-users-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title">
                      <Users size={18} color="#2563EB" />
                      <h3>Recent Users</h3>
                    </div>
                    <button
                      type="button"
                      className="section-view-all"
                      onClick={() => setTab("users")}
                    >
                      View All →
                    </button>
                  </div>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Joined On</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(analytics?.recentUsers || []).slice(0, 4).map((u) => (
                        <tr key={u.id}>
                          <td className="user-cell">
                            <SafeImage src={u.avatar_url} alt={u.name} />
                            <span>{u.name}</span>
                          </td>
                          <td className="muted-cell">{u.email}</td>
                          <td className="muted-cell">
                            {new Date(u.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                          <td>
                            <span className={`status-pill ${u.status === "Active" ? "active" : "blocked"}`}>
                              {u.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Recipe Categories */}
                <div className="admin-card categories-admin-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title">
                      <UtensilsCrossed size={18} color="#EA580C" />
                      <h3>Recipe Categories</h3>
                    </div>
                  </div>
                  <div className="admin-cat-mini-grid">
                    {(analytics?.categoryBreakdown || []).slice(0, 8).map((c) => (
                      <div
                        key={c.id}
                        className="admin-cat-mini-tile"
                        style={{ backgroundColor: c.bg_color }}
                        onClick={() => setTab("categories")}
                      >
                        <span>{c.emoji}</span>
                        <strong>{c.name}</strong>
                        <small>{c.count}</small>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="admin-card quick-actions-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title">
                      <span>⚡</span>
                      <h3>Quick Actions</h3>
                    </div>
                  </div>
                  <div className="quick-actions-grid">
                    <button type="button" className="qa-btn orange" onClick={openAddRecipe}>
                      <Plus size={20} />
                      <span>Add New Recipe</span>
                    </button>
                    <button type="button" className="qa-btn green" onClick={() => setTab("users")}>
                      <Users size={20} />
                      <span>Manage Users</span>
                    </button>
                    <button type="button" className="qa-btn purple" onClick={() => setTab("categories")}>
                      <LayoutGrid size={20} />
                      <span>Manage Categories</span>
                    </button>
                    <button type="button" className="qa-btn blue" onClick={() => setTab("reviews")}>
                      <Star size={20} />
                      <span>View Reviews</span>
                    </button>
                  </div>
                </div>

                {/* Make Cooking More Fun Promo */}
                <div className="admin-fun-promo">
                  <img src="/images/hero-biryani.jpg" alt="Make cooking fun" />
                  <div className="fun-overlay">
                    <strong>Make Cooking</strong>
                    <span>More Fun! ❤️</span>
                  </div>
                </div>
              </section>
            </>
          ) : tab === "users" ? (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>All Registered Users ({filteredUsers.length})</h3>
              </div>
              <table className="admin-table full">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="user-cell">
                        <SafeImage src={u.avatar_url} alt={u.name} />
                        <span>{u.name}</span>
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phone || "—"}</td>
                      <td>
                        <span className="role-pill-tag">{u.role}</span>
                      </td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-pill ${u.status === "Active" ? "active" : "blocked"}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <button
                          type="button"
                          className="tbl-action-btn"
                          onClick={() => toggleUserStatus(u)}
                          title={u.status === "Active" ? "Block user" : "Activate user"}
                        >
                          {u.status === "Active" ? <Ban size={15} /> : <CheckCircle size={15} />}
                        </button>
                        <button
                          type="button"
                          className="tbl-action-btn danger"
                          onClick={() => deleteUser(u.id)}
                          title="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : tab === "recipes" ? (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Recipe Management ({filteredRecipes.length} dishes)</h3>
                <button type="button" className="share-orange-btn" onClick={openAddRecipe}>
                  <Plus size={16} /> Add New Recipe
                </button>
              </div>

              <table className="admin-table full">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Country</th>
                    <th>Category</th>
                    <th>Prep Time</th>
                    <th>Rating</th>
                    <th>Favorites</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecipes.map((r) => (
                    <tr key={r.id}>
                      <td className="user-cell">
                        <SafeImage src={r.image_url} alt={r.title} />
                        <span>{r.title}</span>
                      </td>
                      <td>
                        {r.country_flag} {r.country}
                      </td>
                      <td>{r.category}</td>
                      <td>{r.prep_time_mins} mins</td>
                      <td>⭐ {r.rating_avg}</td>
                      <td>❤ {r.favorites_count}</td>
                      <td className="actions-cell">
                        <button
                          type="button"
                          className="tbl-action-btn"
                          onClick={() => openEditRecipe(r)}
                          title="Edit Recipe"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className="tbl-action-btn danger"
                          onClick={() => deleteRecipe(r.id)}
                          title="Delete Recipe"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : tab === "categories" ? (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Manage Categories ({analytics?.categoryBreakdown?.length || 0})</h3>
                <button type="button" className="share-orange-btn" onClick={() => setCatModal(true)}>
                  <Plus size={16} /> Add Category
                </button>
              </div>
              <div className="admin-cat-full-grid">
                {(analytics?.categoryBreakdown || []).map((c) => (
                  <div key={c.id} className="admin-cat-full-card" style={{ background: c.bg_color }}>
                    <div className="cat-card-top">
                      <span className="cat-big-emoji">{c.emoji}</span>
                      <button
                        type="button"
                        className="tbl-action-btn danger"
                        onClick={() => handleDeleteCategory(c.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <h4>{c.name}</h4>
                    <p>{c.count} recipes</p>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === "reviews" ? (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Manage User Reviews ({allReviews.length})</h3>
              </div>
              <div className="admin-reviews-list">
                {allReviews.map((rv) => (
                  <div key={rv.id} className="admin-review-row">
                    <SafeImage src={rv.recipe_image} alt={rv.recipe_title} className="rev-dish-img" />
                    <div className="rev-info">
                      <strong>
                        {rv.recipe_title} ({rv.country_flag} {rv.country})
                      </strong>
                      <p>
                        <b>{rv.user_name}:</b> {rv.comment}
                      </p>
                      <small>
                        {"⭐".repeat(rv.rating)} • {new Date(rv.created_at).toLocaleDateString()}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="tbl-action-btn danger"
                      onClick={() => deleteReview(rv.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === "analytics" ? (
            <div className="admin-analytics-view">
              <div className="admin-card">
                <h3>6-Month Cumulative Growth (Users, Recipes &amp; Reviews)</h3>
                <AnalyticsLineChart series={analytics?.monthlySeries || []} />
              </div>
              <div className="admin-card">
                <h3>Recipes Distribution by Country</h3>
                <div className="country-bars-list">
                  {(analytics?.countryBreakdown || []).map((c) => (
                    <div key={c.country} className="country-bar-row">
                      <span>
                        {c.country_flag} {c.country}
                      </span>
                      <div className="c-bar-track">
                        <div
                          className="c-bar-fill"
                          style={{
                            width: `${Math.min(100, (c.count / Math.max(1, kpis.totalRecipes)) * 220)}%`,
                          }}
                        />
                      </div>
                      <strong>{c.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="admin-card">
              <h3>Admin Platform Settings</h3>
              <form
                className="modal-form"
                style={{ maxWidth: "440px", marginTop: "14px" }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  await updateUserProfile({ name: adminName });
                  alert("Admin profile updated!");
                }}
              >
                <label>
                  Admin Display Name
                  <input value={adminName} onChange={(e) => setAdminName(e.target.value)} />
                </label>
                <label>
                  Database Engine
                  <input value="SQLite (server/food_recipe.db) — Live Connected" disabled />
                </label>
                <button type="submit" className="share-orange-btn">
                  Update Settings
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Recipe Modal */}
      {recipeModal && (
        <div className="modal-backdrop" onClick={() => setRecipeModal(null)}>
          <div className="modal-card large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{recipeModal.mode === "add" ? "Add New World Recipe" : "Edit Recipe"}</h3>
              <button type="button" onClick={() => setRecipeModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveRecipe} className="modal-form">
              <div className="modal-grid-2">
                <label>
                  Recipe Title *
                  <input
                    required
                    value={recipeModal.data.title}
                    onChange={(e) =>
                      setRecipeModal((m) => ({ ...m, data: { ...m.data, title: e.target.value } }))
                    }
                  />
                </label>
                <label>
                  Country
                  <select
                    value={recipeModal.data.country}
                    onChange={(e) =>
                      setRecipeModal((m) => ({ ...m, data: { ...m.data, country: e.target.value } }))
                    }
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="modal-grid-3">
                <label>
                  Category
                  <select
                    value={recipeModal.data.category}
                    onChange={(e) =>
                      setRecipeModal((m) => ({ ...m, data: { ...m.data, category: e.target.value } }))
                    }
                  >
                    {(analytics?.categoryBreakdown || []).map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Prep Time (mins)
                  <input
                    type="number"
                    value={recipeModal.data.prep_time_mins}
                    onChange={(e) =>
                      setRecipeModal((m) => ({
                        ...m,
                        data: { ...m.data, prep_time_mins: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Servings
                  <input
                    type="number"
                    value={recipeModal.data.servings}
                    onChange={(e) =>
                      setRecipeModal((m) => ({ ...m, data: { ...m.data, servings: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <label>
                Description
                <input
                  value={recipeModal.data.description}
                  onChange={(e) =>
                    setRecipeModal((m) => ({
                      ...m,
                      data: { ...m.data, description: e.target.value },
                    }))
                  }
                />
              </label>

              <label>
                Image URL
                <input
                  value={recipeModal.data.image_url}
                  onChange={(e) =>
                    setRecipeModal((m) => ({
                      ...m,
                      data: { ...m.data, image_url: e.target.value },
                    }))
                  }
                />
              </label>

              {recipeModal.mode === "add" && (
                <>
                  <label>
                    Ingredients (one per line: Name - Amount Unit)
                    <textarea
                      rows={3}
                      value={recipeModal.data.ingredientsText}
                      onChange={(e) =>
                        setRecipeModal((m) => ({
                          ...m,
                          data: { ...m.data, ingredientsText: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <label>
                    Instructions (one step per line)
                    <textarea
                      rows={3}
                      value={recipeModal.data.instructionsText}
                      onChange={(e) =>
                        setRecipeModal((m) => ({
                          ...m,
                          data: { ...m.data, instructionsText: e.target.value },
                        }))
                      }
                    />
                  </label>
                </>
              )}

              <label>
                Pro Tip
                <input
                  value={recipeModal.data.pro_tip}
                  onChange={(e) =>
                    setRecipeModal((m) => ({ ...m, data: { ...m.data, pro_tip: e.target.value } }))
                  }
                />
              </label>

              <button type="submit" className="auth-submit-btn">
                {recipeModal.mode === "add" ? "Create Recipe" : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {catModal && (
        <div className="modal-backdrop" onClick={() => setCatModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Recipe Category</h3>
              <button type="button" onClick={() => setCatModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="modal-form">
              <label>
                Category Name
                <input
                  required
                  placeholder="e.g. Street Food"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                />
              </label>
              <label>
                Emoji
                <input
                  value={newCat.emoji}
                  onChange={(e) => setNewCat({ ...newCat, emoji: e.target.value })}
                />
              </label>
              <label>
                Card Pastel Background
                <input
                  type="color"
                  value={newCat.bg_color}
                  onChange={(e) => setNewCat({ ...newCat, bg_color: e.target.value })}
                />
              </label>
              <button type="submit" className="auth-submit-btn">
                Create Category
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
