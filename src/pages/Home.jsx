import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Sparkles,
  Flame,
  Lightbulb,
  Calendar,
  Star,
  Clock,
  ArrowRight,
  Globe,
  SlidersHorizontal,
  Leaf,
  ChefHat,
} from "lucide-react";
import api from "../services/api";
import UserLayout from "../Components/UserLayout";
import RecipeCard from "../Components/RecipeCard";
import SafeImage from "../Components/SafeImage";

export default function Home({ mode = "home" }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const explorerRef = useRef(null);

  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/categories"), api.get("/countries")])
      .then(([catRes, countryRes]) => {
        setCategories(catRes.data.categories || []);
        setCountries(countryRes.data.countries || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/recipes", {
        params: {
          search,
          category: selectedCategory,
          country: selectedCountry,
          sort: sortBy,
          vegetarian: vegOnly ? "true" : undefined,
        },
      })
      .then((res) => {
        if (active) setRecipes(res.data.recipes || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, selectedCategory, selectedCountry, sortBy, vegOnly]);

  const handleToggleFavorite = async (recipe) => {
    try {
      if (recipe.is_favorite) {
        await api.delete(`/favorites/${recipe.id}`);
      } else {
        await api.post(`/favorites/${recipe.id}`);
      }
      setRecipes((prev) =>
        prev.map((r) =>
          r.id === recipe.id
            ? {
                ...r,
                is_favorite: !r.is_favorite,
                favorites_count: r.is_favorite
                  ? Math.max(0, r.favorites_count - 1)
                  : r.favorites_count + 1,
              }
            : r
        )
      );
    } catch {
      // ignore
    }
  };

  const handleToggleWishlist = async (recipe) => {
    try {
      if (recipe.is_wishlisted) {
        await api.delete(`/wishlist/${recipe.id}`);
      } else {
        await api.post(`/wishlist/${recipe.id}`);
      }
      setRecipes((prev) =>
        prev.map((r) =>
          r.id === recipe.id ? { ...r, is_wishlisted: !r.is_wishlisted } : r
        )
      );
    } catch {
      // ignore
    }
  };

  const popularRecipes = useMemo(() => {
    const pops = recipes.filter((r) => r.is_popular);
    return (pops.length >= 4 ? pops : recipes).slice(0, 4);
  }, [recipes]);

  const trendingRecipes = useMemo(() => {
    const trends = recipes.filter((r) => r.is_trending);
    return (trends.length >= 4 ? trends : recipes).slice(0, 5);
  }, [recipes]);

  const recommendedRecipe = useMemo(() => {
    return (
      recipes.find((r) => r.title.toLowerCase().includes("tomato soup")) ||
      recipes.find((r) => r.is_healthy) ||
      recipes[0]
    );
  }, [recipes]);

  const isFiltering =
    search.trim() !== "" ||
    selectedCategory !== "All" ||
    selectedCountry !== "All" ||
    vegOnly ||
    mode !== "home";

  const scrollToExplorer = () => {
    explorerRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedCountry("All");
    setVegOnly(false);
    setSortBy("popular");
  };

  return (
    <UserLayout searchValue={search} onSearchChange={setSearch}>
      {/* Hero Banner (shown on home) */}
      {mode === "home" && (
        <section className="hero-banner">
          <img
            src="/images/hero-biryani.jpg"
            alt="Discover Delicious World Recipes"
            className="hero-banner-bg"
          />
          <div className="hero-banner-overlay" />
          <div className="hero-banner-content">
            <div className="hero-left-copy">
              <h1>
                Discover Delicious
                <span className="hero-script"> Recipes</span> <span className="hero-heart">♡</span>
              </h1>
              <p>Cook healthy • Eat happy • Explore {countries.length}+ world cuisines</p>
              <button type="button" className="hero-cta-btn" onClick={scrollToExplorer}>
                Explore Now <ArrowRight size={16} />
              </button>
            </div>

            <div className="hero-speech-bubble">
              <span>Let&apos;s Cook</span>
              <strong>Something Amazing! ❤️</strong>
            </div>
          </div>
        </section>
      )}

      {/* Categories Strip */}
      <section className="dashboard-section">
        <div className="section-header-row">
          <div className="section-title-wrap">
            <span className="section-icon-badge orange">
              <ChefHat size={18} />
            </span>
            <h2>Categories</h2>
          </div>
          <button
            type="button"
            className="section-view-all"
            onClick={() => {
              setSelectedCategory("All");
              scrollToExplorer();
            }}
          >
            View All <ArrowRight size={15} />
          </button>
        </div>

        <div className="categories-strip">
          {categories.map((cat) => {
            const active = selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-tile ${active ? "active" : ""}`}
                style={{ backgroundColor: cat.bg_color }}
                onClick={() =>
                  setSelectedCategory(active ? "All" : cat.name)
                }
              >
                <div className="category-thumb-wrap">
                  <SafeImage src={cat.image_url} alt={cat.name} />
                </div>
                <span className="category-tile-name">{cat.name}</span>
                <small className="category-tile-count">{cat.recipe_count || 0} dishes</small>
              </button>
            );
          })}
        </div>
      </section>

      {/* Country-wise Filter & Sorting Bar */}
      <section className="country-filter-panel" ref={explorerRef}>
        <div className="country-panel-top">
          <div className="country-panel-heading">
            <Globe size={20} color="#FF7A00" />
            <div>
              <h3>Explore by Country &amp; Cuisine</h3>
              <p>Select any country from India to Italy, Japan, Mexico &amp; more — sort dishes your way</p>
            </div>
          </div>

          <div className="filter-controls-right">
            <button
              type="button"
              className={`veg-toggle-btn ${vegOnly ? "active" : ""}`}
              onClick={() => setVegOnly((v) => !v)}
            >
              <Leaf size={15} /> Veg Only
            </button>

            <div className="select-pill-wrap">
              <Globe size={15} />
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                aria-label="Filter by country"
              >
                <option value="All">All Countries ({countries.reduce((a, b) => a + b.count, 0)})</option>
                {countries.map((c) => (
                  <option key={c.country} value={c.country}>
                    {c.country_flag} {c.country} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="select-pill-wrap">
              <SlidersHorizontal size={15} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort recipes"
              >
                <option value="popular">Sort: Popular</option>
                <option value="country_asc">Sort: Country (A → Z)</option>
                <option value="country_desc">Sort: Country (Z → A)</option>
                <option value="rating">Sort: Top Rated ⭐</option>
                <option value="quickest">Sort: Quickest Prep ⏱️</option>
                <option value="newest">Sort: Recently Added</option>
              </select>
            </div>
          </div>
        </div>

        <div className="country-pills-row">
          <button
            type="button"
            className={`country-chip ${selectedCountry === "All" ? "active" : ""}`}
            onClick={() => setSelectedCountry("All")}
          >
            🌍 All Countries
          </button>
          {countries.map((c) => (
            <button
              key={c.country}
              type="button"
              className={`country-chip ${
                selectedCountry.toLowerCase() === c.country.toLowerCase() ? "active" : ""
              }`}
              onClick={() =>
                setSelectedCountry(
                  selectedCountry.toLowerCase() === c.country.toLowerCase() ? "All" : c.country
                )
              }
            >
              <span>{c.country_flag}</span>
              <span>{c.country}</span>
              <span className="chip-num">{c.count}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Dashboard Grid: Popular + Right Widgets (shown when not in filtered search mode) */}
      {!isFiltering && mode === "home" && (
        <>
          <section className="dashboard-split-row">
            {/* Popular Recipes */}
            <div className="popular-col">
              <div className="section-header-row">
                <div className="section-title-wrap">
                  <span className="section-icon-badge gold">
                    <Star size={18} fill="#F59E0B" color="#F59E0B" />
                  </span>
                  <h2>Popular Recipes</h2>
                </div>
                <button
                  type="button"
                  className="section-view-all"
                  onClick={() => navigate("/explore")}
                >
                  View All <ArrowRight size={15} />
                </button>
              </div>

              <div className="popular-cards-grid">
                {popularRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            </div>

            {/* Right Sidebar Widgets */}
            <div className="right-widgets-col">
              {recommendedRecipe && (
                <div className="recommended-widget-card">
                  <div className="widget-header">
                    <Lightbulb size={18} color="#FF7A00" />
                    <h3>Recommended For You</h3>
                  </div>
                  <div className="recommended-inner">
                    <div
                      className="recommended-thumb"
                      onClick={() => navigate(`/recipe/${recommendedRecipe.id}`)}
                    >
                      <SafeImage src={recommendedRecipe.image_url} alt={recommendedRecipe.title} />
                    </div>
                    <div className="recommended-info">
                      <span className="rec-country-mini">
                        {recommendedRecipe.country_flag} {recommendedRecipe.country}
                      </span>
                      <h4>{recommendedRecipe.title}</h4>
                      <div className="rec-meta-line">
                        <span>
                          <Star size={13} fill="#F59E0B" color="#F59E0B" />{" "}
                          {recommendedRecipe.rating_avg} ({recommendedRecipe.rating_count})
                        </span>
                        <span>
                          <Clock size={13} /> {recommendedRecipe.prep_time_mins} mins
                        </span>
                      </div>
                      <button
                        type="button"
                        className="view-recipe-pill-btn"
                        onClick={() => navigate(`/recipe/${recommendedRecipe.id}`)}
                      >
                        View Recipe <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Weekly Meal Planner Card */}
              <div className="meal-planner-promo-card">
                <div className="promo-left">
                  <div className="promo-hat-badge">
                    <ChefHat size={20} color="#2E5A27" />
                  </div>
                  <h3>Plan Your Meals For The Week!</h3>
                  <p>Easy Weekly Meal Planner</p>
                  <button
                    type="button"
                    className="promo-start-btn"
                    onClick={() => navigate("/meal-planner")}
                  >
                    Start Planning <ArrowRight size={15} />
                  </button>
                </div>
                <div className="promo-calendar-art">
                  <Calendar size={52} color="#FFF" strokeWidth={1.6} />
                </div>
              </div>
            </div>
          </section>

          {/* Trending Recipes Strip */}
          <section className="dashboard-section">
            <div className="section-header-row">
              <div className="section-title-wrap">
                <span className="section-icon-badge fire">
                  <Flame size={18} />
                </span>
                <h2>Trending World Recipes</h2>
              </div>
              <button
                type="button"
                className="section-view-all"
                onClick={() => navigate("/explore")}
              >
                View All <ArrowRight size={15} />
              </button>
            </div>

            <div className="trending-five-grid">
              {trendingRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onToggleFavorite={handleToggleFavorite}
                  onToggleWishlist={handleToggleWishlist}
                  compact
                />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Full World Recipe Catalog (Filtered / Sorted / Country-wise) */}
      <section className="dashboard-section">
        <div className="section-header-row">
          <div className="section-title-wrap">
            <span className="section-icon-badge orange">
              <Sparkles size={18} />
            </span>
            <h2>
              {selectedCountry !== "All"
                ? `${countries.find((c) => c.country === selectedCountry)?.country_flag || "🌍"} ${selectedCountry} Dishes`
                : selectedCategory !== "All"
                ? `${selectedCategory} Collection`
                : "All World Recipes"}
            </h2>
            <span className="results-count-pill">{recipes.length} recipes</span>
          </div>

          {isFiltering && (
            <button type="button" className="reset-filter-btn" onClick={resetFilters}>
              Clear All Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="recipes-loading-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="skeleton-card" />
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="empty-state-box">
            <span className="empty-emoji">🍽️</span>
            <h3>No recipes matched your filter</h3>
            <p>Try picking another country or clearing your search keywords.</p>
            <button type="button" className="view-recipe-pill-btn" onClick={resetFilters}>
              Show All Recipes
            </button>
          </div>
        ) : (
          <div className="all-recipes-grid">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onToggleFavorite={handleToggleFavorite}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </section>
    </UserLayout>
  );
}
