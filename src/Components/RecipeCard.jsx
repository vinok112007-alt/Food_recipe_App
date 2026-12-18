import { Heart, Clock, Star, ChevronRight, Bookmark } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SafeImage from "./SafeImage";

const CATEGORY_COLORS = {
  Breakfast: { bg: "#FFF1E0", text: "#C25900" },
  Lunch: { bg: "#E9F7EC", text: "#237A37" },
  Dinner: { bg: "#F4EBFC", text: "#6E2CB0" },
  Snacks: { bg: "#FFF5D6", text: "#9E6A00" },
  Desserts: { bg: "#FCE8EE", text: "#B82952" },
  Salads: { bg: "#EAF7E1", text: "#2E7D32" },
  Beverages: { bg: "#FFE8EC", text: "#C2255C" },
  Soups: { bg: "#FFF0DB", text: "#B25000" },
};

export default function RecipeCard({
  recipe,
  onToggleFavorite,
  onToggleWishlist,
  compact = false,
  showViewButton = true,
}) {
  const navigate = useNavigate();
  const catStyle = CATEGORY_COLORS[recipe.category] || { bg: "#FFF1E6", text: "#C25900" };

  const openDetails = () => {
    navigate(`/recipe/${recipe.id}`);
  };

  return (
    <div className={`recipe-card-v2 ${compact ? "compact" : ""}`}>
      <div className="recipe-card-media" onClick={openDetails}>
        <SafeImage src={recipe.image_url} alt={recipe.title} />

        <span className="time-pill">
          <Clock size={13} /> {recipe.prep_time_mins} mins
        </span>

        <span className="country-pill">
          <span>{recipe.country_flag}</span> {recipe.country}
        </span>

        <div className="card-media-actions" onClick={(e) => e.stopPropagation()}>
          {onToggleWishlist && (
            <button
              type="button"
              className={`circle-action-btn ${recipe.is_wishlisted ? "wish-active" : ""}`}
              onClick={() => onToggleWishlist(recipe)}
              title={recipe.is_wishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
            >
              <Bookmark size={15} fill={recipe.is_wishlisted ? "currentColor" : "none"} />
            </button>
          )}
          <button
            type="button"
            className={`circle-action-btn ${recipe.is_favorite ? "fav-active" : ""}`}
            onClick={() => onToggleFavorite && onToggleFavorite(recipe)}
            title={recipe.is_favorite ? "Remove from Favorites" : "Add to Favorites"}
          >
            <Heart size={15} fill={recipe.is_favorite ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      <div className="recipe-card-body">
        <div className="card-meta-row">
          <span
            className="category-chip"
            style={{ backgroundColor: catStyle.bg, color: catStyle.text }}
          >
            {recipe.category}
          </span>
          {recipe.is_vegetarian && <span className="veg-dot" title="Vegetarian" />}
        </div>

        <h3 className="recipe-card-title" onClick={openDetails}>
          {recipe.title}
        </h3>

        <div className="recipe-card-footer">
          <div className="rating-text">
            <Star size={14} fill="#F59E0B" color="#F59E0B" />
            <strong>{Number(recipe.rating_avg || 4.8).toFixed(1)}</strong>
            <span>({recipe.rating_count || 120})</span>
          </div>

          {showViewButton ? (
            <button type="button" className="view-recipe-pill-btn" onClick={openDetails}>
              View Recipe <ChevronRight size={14} />
            </button>
          ) : (
            <button type="button" className="view-recipe-circle-btn" onClick={openDetails}>
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
