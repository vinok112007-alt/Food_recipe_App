import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Search,
  SlidersHorizontal,
  ArrowRight,
  Clock,
  Star,
  Trash2,
  Bookmark,
} from "lucide-react";
import api from "../services/api";
import UserLayout from "../Components/UserLayout";
import SafeImage from "../Components/SafeImage";

const FILTER_CATS = ["All", "Breakfast", "Lunch", "Dinner", "Snacks", "Desserts", "Salads", "Beverages", "Soups"];

export default function Favorites({ initialTab = "favorites" }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [favorites, setFavorites] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recent");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/favorites"), api.get("/wishlist")])
      .then(([favRes, wishRes]) => {
        if (!active) return;
        setFavorites(favRes.data.favorites || []);
        setWishlist(wishRes.data.wishlist || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const removeFavorite = async (id) => {
    await api.delete(`/favorites/${id}`);
    setFavorites((prev) => prev.filter((r) => r.id !== id));
  };

  const removeWishlist = async (id) => {
    await api.delete(`/wishlist/${id}`);
    setWishlist((prev) => prev.filter((r) => r.id !== id));
  };

  const moveToFavorites = async (recipe) => {
    await api.post(`/wishlist/${recipe.id}/move-to-favorites`);
    setWishlist((prev) => prev.filter((r) => r.id !== recipe.id));
    setFavorites((prev) => [{ ...recipe, is_favorite: true }, ...prev]);
  };

  const filteredFavorites = useMemo(() => {
    let list = favorites.filter((r) => {
      const matchSearch =
        !search.trim() ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.country.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === "All" || r.category.toLowerCase() === category.toLowerCase();
      return matchSearch && matchCat;
    });
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating_avg - a.rating_avg);
    if (sortBy === "quickest") list = [...list].sort((a, b) => a.prep_time_mins - b.prep_time_mins);
    if (sortBy === "country") list = [...list].sort((a, b) => a.country.localeCompare(b.country));
    return list;
  }, [favorites, search, category, sortBy]);

  return (
    <UserLayout wishlistCountOverride={wishlist.length}>
      {/* Page Title */}
      <div className="fav-page-header">
        <div className="fav-title-group">
          <span className="fav-heart-badge">
            {activeTab === "wishlist" ? <Bookmark size={22} color="#FF7A00" /> : <Heart size={22} fill="#EF4444" color="#EF4444" />}
          </span>
          <div>
            <h1>{activeTab === "wishlist" ? "My Wishlist" : "My Favorites"}</h1>
            <p>
              {activeTab === "wishlist"
                ? "Recipes you want to cook and try later ✨"
                : "Your collection of delicious loved recipes!"}
            </p>
          </div>
        </div>

        <div className="fav-tab-switcher">
          <button
            type="button"
            className={activeTab === "favorites" ? "active" : ""}
            onClick={() => setActiveTab("favorites")}
          >
            ❤ Favorites ({favorites.length})
          </button>
          <button
            type="button"
            className={activeTab === "wishlist" ? "active" : ""}
            onClick={() => setActiveTab("wishlist")}
          >
            🔖 Wishlist ({wishlist.length})
          </button>
        </div>
      </div>

      {/* Hero Flavor Banner (Image 6 style) */}
      <section className="hero-banner compact-banner">
        <img src="/images/hero-biryani.jpg" alt="Your Favorite Flavors" className="hero-banner-bg" />
        <div className="hero-banner-overlay" />
        <div className="hero-banner-content">
          <div className="hero-left-copy">
            <h1>
              Your Favorite
              <span className="hero-script"> Flavors!</span>
            </h1>
            <p>All your loved recipes in one place. Cook your favorites and enjoy every bite!</p>
            <button type="button" className="hero-cta-btn" onClick={() => navigate("/explore")}>
              Explore More Recipes <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {activeTab === "favorites" ? (
        <>
          {/* Search & Category Pills */}
          <div className="fav-filter-controls">
            <div className="fav-search-box">
              <Search size={17} color="#8D7A6E" />
              <input
                type="text"
                placeholder="Search your favorite recipes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="fav-cat-row">
              <div className="fav-cat-pills">
                <span className="filter-label">
                  <SlidersHorizontal size={15} /> Filter by Category
                </span>
                {FILTER_CATS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`fav-cat-pill ${category === cat ? "active" : ""}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="select-pill-wrap">
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="recent">Sort: Recently Added</option>
                  <option value="rating">Sort: Top Rated</option>
                  <option value="quickest">Sort: Quickest</option>
                  <option value="country">Sort: Country (A–Z)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="section-header-row" style={{ marginTop: "14px" }}>
            <div className="section-title-wrap">
              <Heart size={18} fill="#EF4444" color="#EF4444" />
              <h2>Saved Recipes</h2>
              <span className="results-count-pill">{filteredFavorites.length} delicious recipes saved</span>
            </div>
          </div>

          {loading ? (
            <p className="details-loading">Loading saved recipes...</p>
          ) : filteredFavorites.length === 0 ? (
            <div className="empty-state-box">
              <span className="empty-emoji">❤️</span>
              <h3>No favorite recipes yet</h3>
              <p>Click the heart icon on any dish to save it here for instant access!</p>
              <button type="button" className="view-recipe-pill-btn" onClick={() => navigate("/")}>
                Browse Recipes
              </button>
            </div>
          ) : (
            <div className="saved-favorites-grid">
              {filteredFavorites.map((recipe) => (
                <div key={recipe.id} className="saved-recipe-card">
                  <div className="saved-media" onClick={() => navigate(`/recipe/${recipe.id}`)}>
                    <SafeImage src={recipe.image_url} alt={recipe.title} />
                    <span className="time-pill">
                      <Clock size={12} /> {recipe.prep_time_mins} mins
                    </span>
                    <button
                      type="button"
                      className="circle-action-btn fav-active"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFavorite(recipe.id);
                      }}
                      title="Remove from Favorites"
                    >
                      <Heart size={14} fill="currentColor" />
                    </button>
                  </div>

                  <div className="saved-body">
                    <div className="saved-tags-line">
                      <span className="category-chip" style={{ background: "#FFF1E6", color: "#C25900" }}>
                        {recipe.category}
                      </span>
                      <span className="saved-country-mini">
                        {recipe.country_flag} {recipe.country}
                      </span>
                    </div>
                    <h3 onClick={() => navigate(`/recipe/${recipe.id}`)}>{recipe.title}</h3>
                    <div className="rating-text">
                      <Star size={13} fill="#F59E0B" color="#F59E0B" />
                      <strong>{recipe.rating_avg}</strong>
                      <span>({recipe.rating_count})</span>
                    </div>
                    <div className="saved-actions-row">
                      <button
                        type="button"
                        className="view-recipe-pill-btn full"
                        onClick={() => navigate(`/recipe/${recipe.id}`)}
                      >
                        View Recipe <ArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        className="trash-icon-btn"
                        onClick={() => removeFavorite(recipe.id)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Wishlist Tab (Image 5 bottom style) */
        <div style={{ marginTop: "18px" }}>
          {wishlist.length === 0 ? (
            <div className="empty-state-box">
              <span className="empty-emoji">🔖</span>
              <h3>Your Wishlist is empty</h3>
              <p>Tap the bookmark icon on any dish to queue it up for later cooking!</p>
              <button type="button" className="view-recipe-pill-btn" onClick={() => navigate("/")}>
                Discover Dishes
              </button>
            </div>
          ) : (
            <div className="saved-favorites-grid">
              {wishlist.map((recipe) => (
                <div key={recipe.id} className="saved-recipe-card">
                  <div className="saved-media" onClick={() => navigate(`/recipe/${recipe.id}`)}>
                    <SafeImage src={recipe.image_url} alt={recipe.title} />
                    <span className="time-pill">
                      <Clock size={12} /> {recipe.prep_time_mins} mins
                    </span>
                    <span className="circle-action-btn wish-active">
                      <Bookmark size={14} fill="currentColor" />
                    </span>
                  </div>
                  <div className="saved-body">
                    <span className="saved-country-mini">
                      {recipe.country_flag} {recipe.country} • {recipe.category}
                    </span>
                    <h3 onClick={() => navigate(`/recipe/${recipe.id}`)}>{recipe.title}</h3>
                    <p className="wish-serves">
                      ⏱ {recipe.prep_time_mins} mins • 🍴 {recipe.servings} servings
                    </p>
                    <div className="saved-actions-row">
                      <button
                        type="button"
                        className="move-fav-outline-btn"
                        onClick={() => moveToFavorites(recipe)}
                      >
                        Move to Favorites ♡
                      </button>
                      <button
                        type="button"
                        className="trash-icon-btn"
                        onClick={() => removeWishlist(recipe.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom Banner (Image 6 style) */}
      <div className="cook-special-footer-banner">
        <div className="special-left">
          <span className="special-hat">👩‍🍳</span>
          <div>
            <h3>Cook Something Special Today! 🍳</h3>
            <p>Discover new flavors from around the world and create beautiful memories.</p>
          </div>
        </div>
        <img src="/images/chef-mascot.jpg" alt="Chef" className="special-chef-thumb" />
      </div>
    </UserLayout>
  );
}
