import { useEffect, useState } from "react";
import { PlusCircle, Trash2, ChefHat, X } from "lucide-react";
import api from "../services/api";
import UserLayout from "../Components/UserLayout";
import RecipeCard from "../Components/RecipeCard";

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

const CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Snacks", "Desserts", "Salads", "Beverages", "Soups"];

export default function MyRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    description: "",
    country: "India",
    category: "Lunch",
    prep_time_mins: 30,
    servings: 4,
    difficulty: "Easy",
    is_vegetarian: true,
    image_url: "",
    ingredientsText: "Basmati Rice - 1 cup\nMixed Vegetables - 1 cup\nSpices - 1 tbsp",
    instructionsText: "Wash and prep all ingredients cleanly.\nCook aromatics and main ingredients with spices.\nSimmer until tender and serve hot.",
    pro_tip: "Garnish with fresh herbs right before serving!",
  });

  const loadMine = () => {
    api
      .get("/recipes", { params: { mine: "true", sort: "newest" } })
      .then((res) => setRecipes(res.data.recipes || []))
      .catch(() => { })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    api
      .get("/recipes", { params: { mine: "true", sort: "newest" } })
      .then((res) => {
        if (active) setRecipes(res.data.recipes || []);
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const ingredients = form.ingredientsText
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => {
        const [name, qty = "1 cup"] = line.split("-").map((s) => s.trim());
        const parts = qty.split(" ");
        const num = parseFloat(parts[0]);
        return {
          name,
          amount: Number.isNaN(num) ? 1 : num,
          unit: Number.isNaN(num) ? qty : parts.slice(1).join(" ") || "unit",
          icon: "🍲",
        };
      });

    const instructions = form.instructionsText
      .split("\n")
      .filter((line) => line.trim())
      .map((line, i) => ({
        stepNumber: i + 1,
        title: `Step ${i + 1}`,
        description: line.trim(),
        image: form.image_url || "/food/pulao.png",
      }));

    await api.post("/recipes", {
      title: form.title,
      description: form.description,
      country: form.country,
      category: form.category,
      prep_time_mins: Number(form.prep_time_mins),
      servings: Number(form.servings),
      difficulty: form.difficulty,
      is_vegetarian: form.is_vegetarian,
      image_url: form.image_url || "/food/pulao.png",
      ingredients,
      instructions,
      pro_tip: form.pro_tip,
    });

    setShowCreate(false);
    setForm((f) => ({ ...f, title: "", description: "", image_url: "" }));
    loadMine();
  };

  const handleDelete = async (id) => {
    await api.delete(`/recipes/${id}`);
    setRecipes((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <UserLayout>
      <div className="fav-page-header">
        <div className="fav-title-group">
          <span className="fav-heart-badge">
            <ChefHat size={22} color="#FF7A00" />
          </span>
          <div>
            <h1>My Recipes</h1>
            <p>Create, save, and share your own kitchen creations with the world</p>
          </div>
        </div>

        <button type="button" className="share-orange-btn" onClick={() => setShowCreate(true)}>
          <PlusCircle size={17} /> Add New Recipe
        </button>
      </div>

      {loading ? (
        <p className="details-loading">Loading your recipes...</p>
      ) : recipes.length === 0 ? (
        <div className="empty-state-box">
          <span className="empty-emoji">👩‍🍳</span>
          <h3>No custom recipes published yet</h3>
          <p>Click &ldquo;Add New Recipe&rdquo; to publish your signature dish directly to the database!</p>
          <button type="button" className="view-recipe-pill-btn" onClick={() => setShowCreate(true)}>
            Create First Recipe
          </button>
        </div>
      ) : (
        <div className="all-recipes-grid">
          {recipes.map((r) => (
            <div key={r.id} className="my-recipe-wrapper">
              <RecipeCard recipe={r} />
              <button
                type="button"
                className="my-recipe-del-btn"
                onClick={() => handleDelete(r.id)}
                title="Delete Recipe"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal-card large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Your Own Recipe</h3>
              <button type="button" onClick={() => setShowCreate(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="modal-form">
              <div className="modal-grid-2">
                <label>
                  Recipe Title *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chettinad Pepper Chicken"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </label>
                <label>
                  Country
                  <select
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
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
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Prep Time (mins)
                  <input
                    type="number"
                    min="5"
                    value={form.prep_time_mins}
                    onChange={(e) => setForm({ ...form, prep_time_mins: e.target.value })}
                  />
                </label>
                <label>
                  Servings
                  <input
                    type="number"
                    min="1"
                    value={form.servings}
                    onChange={(e) => setForm({ ...form, servings: e.target.value })}
                  />
                </label>
              </div>

              <label>
                Short Description
                <input
                  type="text"
                  placeholder="Aromatic dish prepared with..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <label>
                Image URL (optional — defaults to food photo)
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                />
              </label>

              <label>
                Ingredients (one per line: Name - Amount Unit)
                <textarea
                  rows={3}
                  value={form.ingredientsText}
                  onChange={(e) => setForm({ ...form, ingredientsText: e.target.value })}
                />
              </label>

              <label>
                Preparation Steps (one step per line)
                <textarea
                  rows={4}
                  value={form.instructionsText}
                  onChange={(e) => setForm({ ...form, instructionsText: e.target.value })}
                />
              </label>

              <label>
                Chef Pro Tip
                <input
                  type="text"
                  value={form.pro_tip}
                  onChange={(e) => setForm({ ...form, pro_tip: e.target.value })}
                />
              </label>

              <button type="submit" className="auth-submit-btn">
                Publish Recipe to Database
              </button>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
