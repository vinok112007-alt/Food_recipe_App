import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Share2,
  Star,
  Clock,
  Utensils,
  Play,
  ShoppingBasket,
  Minus,
  Plus,
  ChefHat,
  BarChart3,
  Lightbulb,
  MessageSquare,
  Printer,
  Bookmark,
  Check,
  X,
} from "lucide-react";
import api from "../services/api";
import UserLayout from "../Components/UserLayout";
import SafeImage from "../Components/SafeImage";

function formatScaledAmount(baseAmount, baseServings, targetServings) {
  if (typeof baseAmount !== "number" || Number.isNaN(baseAmount)) return baseAmount || "";
  const scaled = (baseAmount * targetServings) / (baseServings || 1);
  const rounded = Math.round(scaled * 100) / 100;
  if (rounded === 0.25) return "¼";
  if (rounded === 0.5) return "½";
  if (rounded === 0.75) return "¾";
  if (rounded === 1.5) return "1½";
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, "");
}

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servings, setServings] = useState(4);
  const [activeTab, setActiveTab] = useState("instructions");
  const [copiedToast, setCopiedToast] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    api
      .get(`/recipes/${id}`)
      .then((res) => {
        if (!active) return;
        setRecipe(res.data.recipe);
        setServings(res.data.recipe.servings || 4);
        setReviews(res.data.reviews || []);
        setSimilar(res.data.similar || []);
      })
      .catch(() => {
        if (active) setRecipe(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleFavorite = async () => {
    if (!recipe) return;
    try {
      if (recipe.is_favorite) {
        await api.delete(`/favorites/${recipe.id}`);
      } else {
        await api.post(`/favorites/${recipe.id}`);
      }
      setRecipe((prev) => ({ ...prev, is_favorite: !prev.is_favorite }));
    } catch {
      // ignore
    }
  };

  const handleWishlist = async () => {
    if (!recipe) return;
    try {
      if (recipe.is_wishlisted) {
        await api.delete(`/wishlist/${recipe.id}`);
      } else {
        await api.post(`/wishlist/${recipe.id}`);
      }
      setRecipe((prev) => ({ ...prev, is_wishlisted: !prev.is_wishlisted }));
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2200);
    } catch {
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2200);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post(`/recipes/${id}/reviews`, {
        rating: newRating,
        comment: newComment,
      });
      setReviews((prev) => [res.data.review, ...prev]);
      setRecipe((prev) => ({
        ...prev,
        rating_avg: res.data.rating_avg,
        rating_count: res.data.rating_count,
      }));
      setNewComment("");
      setNewRating(5);
    } catch {
      // ignore
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <UserLayout>
        <div className="details-loading">Loading recipe details...</div>
      </UserLayout>
    );
  }

  if (!recipe) {
    return (
      <UserLayout>
        <div className="empty-state-box">
          <h3>Recipe not found</h3>
          <button type="button" className="view-recipe-pill-btn" onClick={() => navigate("/")}>
            Back to Recipes
          </button>
        </div>
      </UserLayout>
    );
  }

  const tagIcons = ["☀️", "🌿", "⚡", "🥬", "🌍"];

  return (
    <UserLayout>
      {/* Top Action Bar */}
      <div className="details-top-bar">
        <button type="button" className="back-pill-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back to Recipes
        </button>

        <div className="details-top-actions">
          <button
            type="button"
            className={`fav-outline-btn ${recipe.is_favorite ? "active" : ""}`}
            onClick={handleFavorite}
          >
            <Heart size={16} fill={recipe.is_favorite ? "#EF4444" : "none"} color={recipe.is_favorite ? "#EF4444" : "currentColor"} />
            {recipe.is_favorite ? "Saved in Favorites" : "Add to Favorites"}
          </button>

          <button
            type="button"
            className={`fav-outline-btn ${recipe.is_wishlisted ? "wish-on" : ""}`}
            onClick={handleWishlist}
          >
            <Bookmark size={16} fill={recipe.is_wishlisted ? "#FF7A00" : "none"} />
            {recipe.is_wishlisted ? "Wishlisted" : "Wishlist"}
          </button>

          <button type="button" className="share-orange-btn" onClick={handleShare}>
            {copiedToast ? <Check size={16} /> : <Share2 size={16} />}
            {copiedToast ? "Link Copied!" : "Share Recipe"}
          </button>
        </div>
      </div>

      {/* Main Split Details Layout */}
      <div className="recipe-details-grid">
        {/* LEFT COLUMN */}
        <div className="details-left-col">
          <div className="details-hero-card">
            <SafeImage src={recipe.image_url} alt={recipe.title} className="details-hero-img" />
            <div className="details-img-gradient" />

            <div className="details-rating-badge">
              <Star size={14} fill="#F59E0B" color="#F59E0B" />
              <span>
                {recipe.rating_avg} ({recipe.rating_count} reviews)
              </span>
            </div>

            <div className="details-country-badge">
              <span>{recipe.country_flag}</span> {recipe.country}
            </div>

            <div className="details-bottom-meta">
              <div className="details-time-serves">
                <span>
                  <Clock size={16} /> {recipe.prep_time_mins} mins
                </span>
                <span className="meta-divider">|</span>
                <span>
                  <Utensils size={16} /> Serves : {servings}
                </span>
              </div>

              <button
                type="button"
                className="watch-video-btn"
                onClick={() => setVideoModalOpen(true)}
              >
                <span className="play-circle">
                  <Play size={13} fill="#1E1E1E" />
                </span>
                Watch Video
              </button>
            </div>
          </div>

          <div className="details-title-block">
            <div className="title-country-row">
              <h1>
                {recipe.title} {recipe.is_vegetarian ? "🌿" : "🔥"}
              </h1>
              <span className="difficulty-pill">{recipe.difficulty}</span>
            </div>
            <p className="details-subtitle">{recipe.description}</p>
            <div className="details-divider-heart">
              <span />
              <i>❤</i>
              <span />
            </div>

            <div className="details-tags-row">
              {(recipe.tags || []).map((tag, idx) => (
                <span key={tag} className={`detail-tag-pill tag-${idx % 4}`}>
                  {tagIcons[idx % tagIcons.length]} {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Ingredients Card with Interactive Serving Scaler */}
          <div className="ingredients-box">
            <div className="ingredients-header">
              <div className="ing-title-wrap">
                <ShoppingBasket size={20} color="#FF7A00" />
                <h3>Ingredients</h3>
              </div>

              <div className="servings-adjuster">
                <span>Adjust Servings:</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="Decrease servings"
                >
                  <Minus size={14} />
                </button>
                <strong>{servings}</strong>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(20, s + 1))}
                  aria-label="Increase servings"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="ingredients-two-col">
              {(recipe.ingredients || []).map((ing, i) => (
                <div key={i} className="ingredient-row-item">
                  <span className="ing-emoji-badge">{ing.icon || "🍲"}</span>
                  <div className="ing-text">
                    <strong>{ing.name}</strong>
                    <span>
                      - {formatScaledAmount(ing.amount, recipe.servings, servings)} {ing.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Similar Recipes */}
          {similar.length > 0 && (
            <div className="similar-recipes-box">
              <div className="section-header-row">
                <div className="section-title-wrap">
                  <Star size={18} fill="#F59E0B" color="#F59E0B" />
                  <h3>Similar Recipes</h3>
                </div>
                <button type="button" className="section-view-all" onClick={() => navigate("/explore")}>
                  View All →
                </button>
              </div>

              <div className="similar-grid">
                {similar.map((sim) => (
                  <div
                    key={sim.id}
                    className="similar-mini-card"
                    onClick={() => navigate(`/recipe/${sim.id}`)}
                  >
                    <SafeImage src={sim.image_url} alt={sim.title} />
                    <div className="sim-overlay">
                      <span>{sim.country_flag}</span>
                      <strong>{sim.title}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN — Instructions / Nutrition / Tips / Reviews */}
        <div className="details-right-col">
          <div className="details-tabs-bar">
            <button
              type="button"
              className={`detail-tab ${activeTab === "instructions" ? "active" : ""}`}
              onClick={() => setActiveTab("instructions")}
            >
              <ChefHat size={16} /> Instructions
            </button>
            <button
              type="button"
              className={`detail-tab ${activeTab === "nutrition" ? "active" : ""}`}
              onClick={() => setActiveTab("nutrition")}
            >
              <BarChart3 size={16} /> Nutrition
            </button>
            <button
              type="button"
              className={`detail-tab ${activeTab === "tips" ? "active" : ""}`}
              onClick={() => setActiveTab("tips")}
            >
              <Lightbulb size={16} /> Tips
            </button>
            <button
              type="button"
              className={`detail-tab ${activeTab === "reviews" ? "active" : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              <MessageSquare size={16} /> Reviews ({reviews.length})
            </button>
          </div>

          <div className="details-tab-content">
            {activeTab === "instructions" && (
              <div className="instructions-timeline">
                {(recipe.instructions || []).map((step, idx) => (
                  <div key={idx} className="instruction-step-row">
                    <div className="step-num-col">
                      <span className="step-circle">{step.stepNumber || idx + 1}</span>
                      {idx < recipe.instructions.length - 1 && <div className="step-connector" />}
                    </div>

                    <div className="instruction-step-card">
                      <div className="step-thumb">
                        <SafeImage src={step.image || recipe.image_url} alt={step.title} />
                      </div>
                      <div className="step-copy">
                        <h4>{step.title || `Step ${idx + 1}`}</h4>
                        <p>{step.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "nutrition" && (
              <div className="nutrition-panel">
                <h3>Nutritional Value (Per Serving)</h3>
                <p className="panel-sub">Estimated balanced macros for {recipe.title}</p>
                <div className="nutrition-grid">
                  <div className="nutri-card cal">
                    <span>🔥 Calories</span>
                    <strong>{recipe.nutrition?.calories || "320 kcal"}</strong>
                  </div>
                  <div className="nutri-card pro">
                    <span>💪 Protein</span>
                    <strong>{recipe.nutrition?.protein || "10g"}</strong>
                  </div>
                  <div className="nutri-card carb">
                    <span>🌾 Carbs</span>
                    <strong>{recipe.nutrition?.carbs || "42g"}</strong>
                  </div>
                  <div className="nutri-card fat">
                    <span>🫒 Healthy Fats</span>
                    <strong>{recipe.nutrition?.fat || "11g"}</strong>
                  </div>
                  <div className="nutri-card fib">
                    <span>🌿 Dietary Fiber</span>
                    <strong>{recipe.nutrition?.fiber || "4g"}</strong>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "tips" && (
              <div className="tips-panel">
                <h3>Chef&apos;s Kitchen Secrets</h3>
                <div className="chef-secret-card">
                  <span className="secret-badge">💡 Master Pro Tip</span>
                  <p>{recipe.pro_tip}</p>
                </div>
                <ul className="extra-tips-list">
                  <li>
                    <strong>Mise en Place:</strong> Measure spices and chop fresh veggies before turning on the stove for smooth cooking.
                  </li>
                  <li>
                    <strong>Serving Temperature:</strong> Warm plates slightly before plating {recipe.country} dishes to keep aromas vibrant.
                  </li>
                  <li>
                    <strong>Scaling:</strong> This recipe scales cleanly using the Adjust Servings buttons on the left!
                  </li>
                </ul>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="reviews-panel">
                <form onSubmit={handleReviewSubmit} className="review-form-box">
                  <h4>Leave a Review &amp; Rating</h4>
                  <div className="star-picker-row">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className="star-pick-btn"
                      >
                        <Star
                          size={22}
                          fill={star <= newRating ? "#F59E0B" : "none"}
                          color={star <= newRating ? "#F59E0B" : "#CBD5E1"}
                        />
                      </button>
                    ))}
                    <span>{newRating} / 5</span>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Share how this dish turned out in your kitchen..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    required
                  />
                  <button type="submit" className="share-orange-btn" disabled={submittingReview}>
                    {submittingReview ? "Posting..." : "Post Review"}
                  </button>
                </form>

                <div className="reviews-list">
                  {reviews.length === 0 ? (
                    <p className="panel-sub">No reviews yet — be the first to cook and review!</p>
                  ) : (
                    reviews.map((rv) => (
                      <div key={rv.id} className="review-item-card">
                        <SafeImage src={rv.user_avatar} alt={rv.user_name} className="rev-avatar" />
                        <div className="rev-body">
                          <div className="rev-top">
                            <strong>{rv.user_name}</strong>
                            <span className="rev-stars">{"⭐".repeat(rv.rating)}</span>
                          </div>
                          <p>{rv.comment}</p>
                          <small>{new Date(rv.created_at).toLocaleDateString()}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Pro Tip & Print Bar */}
          <div className="details-pro-footer">
            <div className="pro-tip-pill">
              <Lightbulb size={18} color="#D97706" />
              <span>
                <strong>Pro Tip:</strong> {recipe.pro_tip}
              </span>
            </div>
            <button type="button" className="print-recipe-btn" onClick={() => window.print()}>
              <Printer size={16} /> Print Recipe
            </button>
          </div>
        </div>
      </div>

      {/* Cooking Video Guide Modal */}
      {videoModalOpen && (
        <div className="modal-backdrop" onClick={() => setVideoModalOpen(false)}>
          <div className="modal-card video-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🎬 Guided Cooking Walkthrough — {recipe.title}</h3>
              <button type="button" onClick={() => setVideoModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="video-walkthrough-box">
              <SafeImage src={recipe.image_url} alt={recipe.title} className="video-preview-img" />
              <div className="video-steps-preview">
                <p>
                  Watch the full tutorial on YouTube or follow our visual step-by-step timer right here:
                </p>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    `${recipe.title} ${recipe.country} recipe`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="share-orange-btn"
                  style={{ display: "inline-flex", textDecoration: "none", marginTop: "8px" }}
                >
                  <Play size={15} /> Open {recipe.title} Video Tutorial on YouTube
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
