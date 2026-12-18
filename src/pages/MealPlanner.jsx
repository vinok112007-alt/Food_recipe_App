import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Plus, Trash2, Clock } from "lucide-react";
import api from "../services/api";
import UserLayout from "../Components/UserLayout";
import SafeImage from "../Components/SafeImage";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SLOTS = ["Breakfast", "Lunch", "Dinner"];

export default function MealPlanner() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState("");

  const loadPlanner = () => {
    Promise.all([api.get("/meal-planner"), api.get("/recipes")])
      .then(([pRes, rRes]) => {
        setPlans(pRes.data.plans || []);
        const list = rRes.data.recipes || [];
        setRecipes(list);
        if (list[0]) setSelectedRecipeId(String(list[0].id));
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPlanner();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedSlot || !selectedRecipeId) return;
    await api.post("/meal-planner", {
      day_of_week: selectedSlot.day,
      meal_slot: selectedSlot.slot,
      recipe_id: Number(selectedRecipeId),
    });
    setSelectedSlot(null);
    loadPlanner();
  };

  const handleRemove = async (planId) => {
    await api.delete(`/meal-planner/${planId}`);
    setPlans((prev) => prev.filter((p) => p.plan_id !== planId));
  };

  return (
    <UserLayout>
      <div className="fav-page-header">
        <div className="fav-title-group">
          <span className="fav-heart-badge">
            <Calendar size={22} color="#2E5A27" />
          </span>
          <div>
            <h1>Weekly Meal Planner</h1>
            <p>Organize your Breakfast, Lunch &amp; Dinner across the week from world recipes</p>
          </div>
        </div>
      </div>

      <div className="planner-days-grid">
        {DAYS.map((day) => (
          <div key={day} className="planner-day-card">
            <div className="planner-day-header">{day}</div>
            <div className="planner-slots">
              {SLOTS.map((slot) => {
                const entry = plans.find((p) => p.day_of_week === day && p.meal_slot === slot);
                return (
                  <div key={slot} className="planner-slot-row">
                    <span className="slot-label">{slot}</span>
                    {entry ? (
                      <div className="planned-meal-chip">
                        <SafeImage src={entry.image_url} alt={entry.title} />
                        <div
                          className="planned-meal-info"
                          onClick={() => navigate(`/recipe/${entry.recipe_id}`)}
                        >
                          <strong>
                            {entry.country_flag} {entry.title}
                          </strong>
                          <small>
                            <Clock size={11} /> {entry.prep_time_mins} mins
                          </small>
                        </div>
                        <button
                          type="button"
                          className="planned-del-btn"
                          onClick={() => handleRemove(entry.plan_id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="add-slot-btn"
                        onClick={() => setSelectedSlot({ day, slot })}
                      >
                        <Plus size={14} /> Add {slot}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selectedSlot && (
        <div className="modal-backdrop" onClick={() => setSelectedSlot(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                Plan {selectedSlot.day} — {selectedSlot.slot}
              </h3>
              <button type="button" onClick={() => setSelectedSlot(null)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleAssign} className="modal-form">
              <label>
                Choose a Recipe
                <select
                  value={selectedRecipeId}
                  onChange={(e) => setSelectedRecipeId(e.target.value)}
                >
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.country_flag} {r.title} ({r.category} • {r.prep_time_mins}m)
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="auth-submit-btn">
                Save to Meal Plan
              </button>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
