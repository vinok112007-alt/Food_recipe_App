import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, initDatabase } from "./db.js";
import { seedIfEmpty } from "./seedData.js";

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "food-recipe-secret-key-2026";

app.use(cors());
app.use(express.json({ limit: "8mb" }));

initDatabase();
seedIfEmpty();

function parseRecipeRow(row) {
  if (!row) return null;
  return {
    ...row,
    is_vegetarian: Boolean(row.is_vegetarian),
    is_healthy: Boolean(row.is_healthy),
    is_popular: Boolean(row.is_popular),
    is_trending: Boolean(row.is_trending),
    tags: safeJsonParse(row.tags, []),
    ingredients: safeJsonParse(row.ingredients, []),
    instructions: safeJsonParse(row.instructions, []),
    nutrition: safeJsonParse(row.nutrition, {
      calories: "320 kcal",
      protein: "10g",
      carbs: "42g",
      fat: "11g",
      fiber: "4g",
    }),
  };
}

function safeJsonParse(value, fallback) {
  try {
    return typeof value === "string" ? JSON.parse(value) : value || fallback;
  } catch {
    return fallback;
  }
}

function sanitizeUser(u) {
  if (!u) return null;
  const copy = { ...u };
  delete copy.password_hash;
  return copy;
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(header.slice(7), JWT_SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    const dbUser = db.prepare("SELECT * FROM users WHERE id = ?").get(payload.id);
    if (!dbUser) return res.status(401).json({ error: "Account not found" });
    if (dbUser.status === "Blocked") {
      return res.status(403).json({ error: "Your account has been suspended by an administrator." });
    }
    req.user = sanitizeUser(dbUser);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  });
}

// ---------------- AUTH ROUTES ----------------
app.post("/api/auth/register", (req, res) => {
  try {
    const { name, email, phone = "", password, role = "user", avatar_url = "" } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: "Full name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.prepare("SELECT id FROM users WHERE lower(email) = ?").get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const safeRole = role === "admin" ? "admin" : "user";
    const hash = bcrypt.hashSync(password, 10);
    const now = new Date().toISOString();
    const defaultAvatar =
      avatar_url ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=FF7A00&color=fff&bold=true`;

    const result = db
      .prepare(
        `INSERT INTO users (name, email, phone, password_hash, role, avatar_url, status, cooking_hours, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Active', 10, ?)`
      )
      .run(name.trim(), normalizedEmail, phone.trim(), hash, safeRole, defaultAvatar, now);

    const newUser = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);

    db.prepare(
      `INSERT INTO notifications (user_id, title, message, is_read, created_at) VALUES (?, ?, ?, 0, ?)`
    ).run(
      newUser.id,
      `Welcome ${newUser.name}! 🍳`,
      "Your Food Recipe kitchen is ready. Explore dishes from 13+ countries!",
      now
    );

    const token = signToken(newUser);
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Registration failed" });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password, role } = req.body || {};
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.prepare("SELECT * FROM users WHERE lower(email) = ?").get(normalizedEmail);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (user.status === "Blocked") {
      return res.status(403).json({ error: "This account is currently blocked. Contact admin." });
    }
    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (role && user.role !== role) {
      return res.status(403).json({
        error:
          role === "admin"
            ? "This account is a User account. Switch to 'User Login' tab."
            : "This account is an Admin account. Switch to 'Admin Login' tab.",
      });
    }
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Login failed" });
  }
});

app.post("/api/auth/social", (req, res) => {
  try {
    const { provider = "Google", name, email, avatar_url = "", role = "user" } = req.body || {};
    if (!email?.trim()) {
      return res.status(400).json({ error: "Social login email is required." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    let user = db.prepare("SELECT * FROM users WHERE lower(email) = ?").get(normalizedEmail);
    if (!user) {
      const displayName = name?.trim() || `${provider} Foodie`;
      const hash = bcrypt.hashSync(Math.random().toString(36) + Date.now(), 10);
      const now = new Date().toISOString();
      const safeAvatar =
        avatar_url ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=FF7A00&color=fff&bold=true`;
      const resInsert = db
        .prepare(
          `INSERT INTO users (name, email, phone, password_hash, role, avatar_url, status, cooking_hours, created_at)
           VALUES (?, ?, '', ?, ?, ?, 'Active', 15, ?)`
        )
        .run(displayName, normalizedEmail, hash, role === "admin" ? "admin" : "user", safeAvatar, now);
      user = db.prepare("SELECT * FROM users WHERE id = ?").get(resInsert.lastInsertRowid);
    }
    if (user.status === "Blocked") {
      return res.status(403).json({ error: "This account is currently blocked." });
    }
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Social login failed" });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.put("/api/auth/profile", requireAuth, (req, res) => {
  const { name, phone, avatar_url, cooking_hours } = req.body || {};
  db.prepare(
    `UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone),
     avatar_url = COALESCE(?, avatar_url), cooking_hours = COALESCE(?, cooking_hours)
     WHERE id = ?`
  ).run(name?.trim() || null, phone ?? null, avatar_url ?? null, cooking_hours ?? null, req.user.id);
  const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  res.json({ user: sanitizeUser(updated) });
});

// ---------------- COUNTRIES & CATEGORIES ----------------
app.get("/api/countries", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT country, country_flag, COUNT(*) as count
       FROM recipes
       GROUP BY country
       ORDER BY count DESC, country ASC`
    )
    .all();
  res.json({ countries: rows });
});

app.get("/api/categories", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, COUNT(r.id) as recipe_count
       FROM categories c
       LEFT JOIN recipes r ON lower(r.category) = lower(c.name)
       GROUP BY c.id
       ORDER BY c.id ASC`
    )
    .all();
  res.json({ categories: rows });
});

app.post("/api/categories", requireAdmin, (req, res) => {
  const { name, emoji = "🍽️", bg_color = "#FFF0E5", image_url = "", description = "" } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: "Category name is required" });
  try {
    const result = db
      .prepare(
        `INSERT INTO categories (name, emoji, bg_color, image_url, description) VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        name.trim(),
        emoji,
        bg_color,
        image_url || "/food/pulao.png",
        description || `Delicious ${name.trim()} recipes`
      );
    const created = db.prepare("SELECT * FROM categories WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json({ category: created });
  } catch {
    res.status(409).json({ error: "Category already exists" });
  }
});

app.delete("/api/categories/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ---------------- RECIPES ----------------
app.get("/api/recipes", optionalAuth, (req, res) => {
  const {
    search = "",
    category = "All",
    country = "All",
    sort = "popular",
    vegetarian,
    mine,
  } = req.query;

  const conditions = [];
  const params = [];

  if (search.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    conditions.push("(lower(title) LIKE ? OR lower(description) LIKE ? OR lower(country) LIKE ? OR lower(category) LIKE ? OR lower(tags) LIKE ?)");
    params.push(q, q, q, q, q);
  }

  if (category && category !== "All") {
    conditions.push("lower(category) = lower(?)");
    params.push(category);
  }

  if (country && country !== "All") {
    conditions.push("lower(country) = lower(?)");
    params.push(country);
  }

  if (vegetarian === "true") {
    conditions.push("is_vegetarian = 1");
  }

  if (mine === "true" && req.user) {
    conditions.push("created_by = ?");
    params.push(req.user.id);
  }

  let orderBy = "is_popular DESC, favorites_count DESC, rating_avg DESC";
  if (sort === "rating") orderBy = "rating_avg DESC, rating_count DESC";
  else if (sort === "quickest") orderBy = "prep_time_mins ASC, rating_avg DESC";
  else if (sort === "newest") orderBy = "created_at DESC, id DESC";
  else if (sort === "country_asc") orderBy = "country ASC, title ASC";
  else if (sort === "country_desc") orderBy = "country DESC, title ASC";

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT * FROM recipes ${whereClause} ORDER BY ${orderBy}`).all(...params);

  let favoriteIds = new Set();
  let wishlistIds = new Set();
  if (req.user) {
    db.prepare("SELECT recipe_id FROM favorites WHERE user_id = ?")
      .all(req.user.id)
      .forEach((r) => favoriteIds.add(r.recipe_id));
    db.prepare("SELECT recipe_id FROM wishlist WHERE user_id = ?")
      .all(req.user.id)
      .forEach((r) => wishlistIds.add(r.recipe_id));
  }

  const recipes = rows.map((r) => ({
    ...parseRecipeRow(r),
    is_favorite: favoriteIds.has(r.id),
    is_wishlisted: wishlistIds.has(r.id),
  }));

  res.json({ recipes });
});

app.get("/api/recipes/:id", optionalAuth, (req, res) => {
  const row = db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Recipe not found" });

  const reviews = db
    .prepare("SELECT * FROM reviews WHERE recipe_id = ? ORDER BY created_at DESC, id DESC")
    .all(row.id);

  const similarRows = db
    .prepare(
      `SELECT * FROM recipes
       WHERE id != ? AND (lower(country) = lower(?) OR lower(category) = lower(?))
       ORDER BY (lower(country) = lower(?)) DESC, rating_avg DESC
       LIMIT 4`
    )
    .all(row.id, row.country, row.category, row.country);

  let is_favorite = false;
  let is_wishlisted = false;
  if (req.user) {
    is_favorite = Boolean(
      db.prepare("SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?").get(req.user.id, row.id)
    );
    is_wishlisted = Boolean(
      db.prepare("SELECT 1 FROM wishlist WHERE user_id = ? AND recipe_id = ?").get(req.user.id, row.id)
    );
  }

  res.json({
    recipe: { ...parseRecipeRow(row), is_favorite, is_wishlisted },
    reviews,
    similar: similarRows.map(parseRecipeRow),
  });
});

app.post("/api/recipes", requireAuth, (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title?.trim() || !b.category?.trim()) {
      return res.status(400).json({ error: "Title and category are required." });
    }
    const dup = db.prepare("SELECT id FROM recipes WHERE lower(title) = ?").get(b.title.trim().toLowerCase());
    if (dup) {
      return res.status(409).json({ error: "A recipe with this exact title already exists. Please use a unique name." });
    }
    const now = new Date().toISOString();
    const flagMap = {
      India: "🇮🇳",
      Italy: "🇮🇹",
      Mexico: "🇲🇽",
      Japan: "🇯🇵",
      China: "🇨🇳",
      Thailand: "🇹🇭",
      USA: "🇺🇸",
      France: "🇫🇷",
      "South Korea": "🇰🇷",
      Lebanon: "🇱🇧",
      Spain: "🇪🇸",
      Greece: "🇬🇷",
      UK: "🇬🇧",
      Vietnam: "🇻🇳",
      Turkey: "🇹🇷",
      Morocco: "🇲🇦",
      Indonesia: "🇮🇩",
      Singapore: "🇸🇬",
      Malaysia: "🇲🇾",
      "Sri Lanka": "🇱🇰",
      Germany: "🇩🇪",
      Brazil: "🇧🇷",
      Portugal: "🇵🇹",
      Egypt: "🇪🇬",
      Peru: "🇵🇪",
      Belgium: "🇧🇪",
    };
    const countryName = (b.country || "India").trim();
    const flag = b.country_flag || flagMap[countryName] || "🌍";

    const result = db
      .prepare(
        `INSERT INTO recipes (
          title, description, country, country_flag, category, prep_time_mins, servings,
          difficulty, is_vegetarian, is_healthy, is_popular, is_trending, image_url, video_url,
          tags, ingredients, instructions, nutrition, pro_tip, rating_avg, rating_count,
          favorites_count, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.8, 1, 1, ?, ?)`
      )
      .run(
        b.title.trim(),
        b.description?.trim() || `Authentic homemade ${b.title.trim()} recipe from ${countryName}.`,
        countryName,
        flag,
        b.category.trim(),
        Number(b.prep_time_mins) || 30,
        Number(b.servings) || 4,
        b.difficulty || "Medium",
        b.is_vegetarian ? 1 : 0,
        b.is_healthy !== false ? 1 : 0,
        b.is_popular ? 1 : 0,
        b.is_trending ? 1 : 0,
        b.image_url?.trim() || "/food/pulao.png",
        b.video_url || "",
        JSON.stringify(b.tags?.length ? b.tags : [b.category.trim(), countryName]),
        JSON.stringify(
          b.ingredients?.length
            ? b.ingredients
            : [{ name: "Main Ingredient", amount: 1, unit: "cup", icon: "🍲" }]
        ),
        JSON.stringify(
          b.instructions?.length
            ? b.instructions
            : [{ stepNumber: 1, title: "Prepare & Cook", description: "Prepare ingredients and cook until aromatic.", image: b.image_url || "/food/pulao.png" }]
        ),
        JSON.stringify(
          b.nutrition || { calories: "310 kcal", protein: "10g", carbs: "40g", fat: "11g", fiber: "4g" }
        ),
        b.pro_tip || "Serve fresh and garnish generously with herbs!",
        req.user.id,
        now
      );

    const created = db.prepare("SELECT * FROM recipes WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json({ recipe: parseRecipeRow(created) });
  } catch (err) {
    if (String(err.message || "").includes("UNIQUE constraint")) {
      return res.status(409).json({ error: "A recipe with this exact title already exists. Please use a unique name." });
    }
    res.status(500).json({ error: err.message || "Could not create recipe" });
  }
});

app.put("/api/recipes/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Recipe not found" });
  if (req.user.role !== "admin" && existing.created_by !== req.user.id) {
    return res.status(403).json({ error: "Not authorized to edit this recipe" });
  }
  const b = req.body || {};
  db.prepare(
    `UPDATE recipes SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      country = COALESCE(?, country),
      country_flag = COALESCE(?, country_flag),
      category = COALESCE(?, category),
      prep_time_mins = COALESCE(?, prep_time_mins),
      servings = COALESCE(?, servings),
      image_url = COALESCE(?, image_url),
      pro_tip = COALESCE(?, pro_tip),
      is_popular = COALESCE(?, is_popular),
      is_trending = COALESCE(?, is_trending)
     WHERE id = ?`
  ).run(
    b.title ?? null,
    b.description ?? null,
    b.country ?? null,
    b.country_flag ?? null,
    b.category ?? null,
    b.prep_time_mins !== undefined ? Number(b.prep_time_mins) : null,
    b.servings !== undefined ? Number(b.servings) : null,
    b.image_url ?? null,
    b.pro_tip ?? null,
    b.is_popular !== undefined ? (b.is_popular ? 1 : 0) : null,
    b.is_trending !== undefined ? (b.is_trending ? 1 : 0) : null,
    req.params.id
  );
  const updated = db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id);
  res.json({ recipe: parseRecipeRow(updated) });
});

app.delete("/api/recipes/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM recipes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Recipe not found" });
  if (req.user.role !== "admin" && existing.created_by !== req.user.id) {
    return res.status(403).json({ error: "Not authorized to delete this recipe" });
  }
  db.prepare("DELETE FROM recipes WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ---------------- FAVORITES & WISHLIST ----------------
app.get("/api/favorites", requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT r.*, f.created_at as saved_at
       FROM favorites f
       JOIN recipes r ON r.id = f.recipe_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`
    )
    .all(req.user.id);
  res.json({ favorites: rows.map((r) => ({ ...parseRecipeRow(r), is_favorite: true })) });
});

app.post("/api/favorites/:recipeId", requireAuth, (req, res) => {
  const recipeId = Number(req.params.recipeId);
  const exists = db.prepare("SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?").get(req.user.id, recipeId);
  if (!exists) {
    db.prepare("INSERT INTO favorites (user_id, recipe_id, created_at) VALUES (?, ?, ?)").run(
      req.user.id,
      recipeId,
      new Date().toISOString()
    );
    db.prepare("UPDATE recipes SET favorites_count = favorites_count + 1 WHERE id = ?").run(recipeId);
  }
  res.json({ ok: true, is_favorite: true });
});

app.delete("/api/favorites/:recipeId", requireAuth, (req, res) => {
  const recipeId = Number(req.params.recipeId);
  const info = db.prepare("DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?").run(req.user.id, recipeId);
  if (info.changes > 0) {
    db.prepare("UPDATE recipes SET favorites_count = MAX(0, favorites_count - 1) WHERE id = ?").run(recipeId);
  }
  res.json({ ok: true, is_favorite: false });
});

app.get("/api/wishlist", requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT r.*, w.created_at as saved_at
       FROM wishlist w
       JOIN recipes r ON r.id = w.recipe_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`
    )
    .all(req.user.id);
  res.json({ wishlist: rows.map((r) => ({ ...parseRecipeRow(r), is_wishlisted: true })) });
});

app.post("/api/wishlist/:recipeId", requireAuth, (req, res) => {
  db.prepare("INSERT OR IGNORE INTO wishlist (user_id, recipe_id, created_at) VALUES (?, ?, ?)").run(
    req.user.id,
    Number(req.params.recipeId),
    new Date().toISOString()
  );
  res.json({ ok: true, is_wishlisted: true });
});

app.delete("/api/wishlist/:recipeId", requireAuth, (req, res) => {
  db.prepare("DELETE FROM wishlist WHERE user_id = ? AND recipe_id = ?").run(req.user.id, Number(req.params.recipeId));
  res.json({ ok: true, is_wishlisted: false });
});

app.post("/api/wishlist/:recipeId/move-to-favorites", requireAuth, (req, res) => {
  const recipeId = Number(req.params.recipeId);
  db.prepare("DELETE FROM wishlist WHERE user_id = ? AND recipe_id = ?").run(req.user.id, recipeId);
  const exists = db.prepare("SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?").get(req.user.id, recipeId);
  if (!exists) {
    db.prepare("INSERT INTO favorites (user_id, recipe_id, created_at) VALUES (?, ?, ?)").run(
      req.user.id,
      recipeId,
      new Date().toISOString()
    );
    db.prepare("UPDATE recipes SET favorites_count = favorites_count + 1 WHERE id = ?").run(recipeId);
  }
  res.json({ ok: true });
});

// ---------------- MEAL PLANNER ----------------
app.get("/api/meal-planner", requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT mp.id as plan_id, mp.day_of_week, mp.meal_slot, r.id as recipe_id, r.title, r.image_url, r.prep_time_mins, r.country, r.country_flag, r.category
       FROM meal_plans mp
       JOIN recipes r ON r.id = mp.recipe_id
       WHERE mp.user_id = ?`
    )
    .all(req.user.id);
  res.json({ plans: rows });
});

app.post("/api/meal-planner", requireAuth, (req, res) => {
  const { day_of_week, meal_slot, recipe_id } = req.body || {};
  if (!day_of_week || !meal_slot || !recipe_id) {
    return res.status(400).json({ error: "day_of_week, meal_slot, and recipe_id are required" });
  }
  db.prepare(
    `INSERT INTO meal_plans (user_id, day_of_week, meal_slot, recipe_id, created_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, day_of_week, meal_slot) DO UPDATE SET recipe_id = excluded.recipe_id`
  ).run(req.user.id, day_of_week, meal_slot, Number(recipe_id), new Date().toISOString());
  res.json({ ok: true });
});

app.delete("/api/meal-planner/:planId", requireAuth, (req, res) => {
  db.prepare("DELETE FROM meal_plans WHERE id = ? AND user_id = ?").run(req.params.planId, req.user.id);
  res.json({ ok: true });
});

// ---------------- REVIEWS ----------------
app.get("/api/reviews", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT rv.*, r.title as recipe_title, r.image_url as recipe_image, r.country, r.country_flag
       FROM reviews rv
       JOIN recipes r ON r.id = rv.recipe_id
       ORDER BY rv.created_at DESC, rv.id DESC`
    )
    .all();
  res.json({ reviews: rows });
});

app.post("/api/recipes/:id/reviews", requireAuth, (req, res) => {
  const recipeId = Number(req.params.id);
  const { rating, comment } = req.body || {};
  const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));
  if (!comment?.trim()) return res.status(400).json({ error: "Please write a review comment." });

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO reviews (recipe_id, user_id, user_name, user_avatar, rating, comment, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(recipeId, req.user.id, req.user.name, req.user.avatar_url, numericRating, comment.trim(), now);

  const stats = db
    .prepare("SELECT AVG(rating) as avgRating, COUNT(*) as cnt FROM reviews WHERE recipe_id = ?")
    .get(recipeId);
  db.prepare("UPDATE recipes SET rating_avg = ?, rating_count = ? WHERE id = ?").run(
    Number((stats.avgRating || 4.8).toFixed(1)),
    stats.cnt,
    recipeId
  );

  const created = db.prepare("SELECT * FROM reviews WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ review: created, rating_avg: Number((stats.avgRating || 4.8).toFixed(1)), rating_count: stats.cnt });
});

app.delete("/api/reviews/:id", requireAuth, (req, res) => {
  const rev = db.prepare("SELECT * FROM reviews WHERE id = ?").get(req.params.id);
  if (!rev) return res.status(404).json({ error: "Review not found" });
  if (req.user.role !== "admin" && rev.user_id !== req.user.id) {
    return res.status(403).json({ error: "Not authorized" });
  }
  db.prepare("DELETE FROM reviews WHERE id = ?").run(req.params.id);
  const stats = db
    .prepare("SELECT AVG(rating) as avgRating, COUNT(*) as cnt FROM reviews WHERE recipe_id = ?")
    .get(rev.recipe_id);
  db.prepare("UPDATE recipes SET rating_avg = ?, rating_count = ? WHERE id = ?").run(
    stats.cnt ? Number(stats.avgRating.toFixed(1)) : 4.7,
    stats.cnt,
    rev.recipe_id
  );
  res.json({ ok: true });
});

// ---------------- NOTIFICATIONS ----------------
app.get("/api/notifications", optionalAuth, (req, res) => {
  const userId = req.user?.id || -1;
  const rows = db
    .prepare(
      `SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ? ORDER BY created_at DESC LIMIT 10`
    )
    .all(userId);
  res.json({ notifications: rows });
});

app.put("/api/notifications/read-all", requireAuth, (req, res) => {
  db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id IS NULL OR user_id = ?").run(req.user.id);
  res.json({ ok: true });
});

// ---------------- ADMIN ANALYTICS & MANAGEMENT ----------------
app.get("/api/admin/analytics", requireAdmin, (_req, res) => {
  const totalUsers = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
  const totalRecipes = db.prepare("SELECT COUNT(*) as c FROM recipes").get().c;
  const totalReviews = db.prepare("SELECT COUNT(*) as c FROM reviews").get().c;
  const totalCategories = db.prepare("SELECT COUNT(*) as c FROM categories").get().c;
  const totalFavorites = db.prepare("SELECT COUNT(*) as c FROM favorites").get().c;

  const recentUsers = db
    .prepare(
      "SELECT id, name, email, phone, role, avatar_url, status, created_at FROM users ORDER BY created_at DESC, id DESC LIMIT 6"
    )
    .all();

  const popularRecipes = db
    .prepare(
      "SELECT id, title, image_url, prep_time_mins, rating_avg, favorites_count, country, country_flag, category FROM recipes ORDER BY favorites_count DESC, rating_avg DESC LIMIT 8"
    )
    .all()
    .map(parseRecipeRow);

  const categoryBreakdown = db
    .prepare(
      `SELECT c.id, c.name, c.emoji, c.bg_color, COUNT(r.id) as count
       FROM categories c
       LEFT JOIN recipes r ON lower(r.category) = lower(c.name)
       GROUP BY c.id
       ORDER BY c.id ASC`
    )
    .all();

  const countryBreakdown = db
    .prepare(
      `SELECT country, country_flag, COUNT(*) as count
       FROM recipes
       GROUP BY country
       ORDER BY count DESC`
    )
    .all();

  // Compute real 6-month cumulative growth series directly from DB timestamps
  const monthKeys = [
    { key: "2026-07", label: "Jul" },
    { key: "2026-08", label: "Aug" },
    { key: "2026-09", label: "Sep" },
    { key: "2026-10", label: "Oct" },
    { key: "2026-11", label: "Nov" },
    { key: "2026-12", label: "Dec" },
  ];

  const userDates = db.prepare("SELECT substr(created_at, 1, 7) as m FROM users").all();
  const recipeDates = db.prepare("SELECT substr(created_at, 1, 7) as m FROM recipes").all();
  const reviewDates = db.prepare("SELECT substr(created_at, 1, 7) as m FROM reviews").all();

  const monthlySeries = monthKeys.map(({ key, label }) => ({
    month: label,
    users: userDates.filter((d) => d.m <= key).length,
    recipes: recipeDates.filter((d) => d.m <= key).length,
    reviews: reviewDates.filter((d) => d.m <= key).length,
  }));

  res.json({
    kpis: {
      totalUsers,
      totalRecipes,
      totalReviews,
      totalCategories,
      totalFavorites,
    },
    monthlySeries,
    recentUsers,
    popularRecipes,
    categoryBreakdown,
    countryBreakdown,
  });
});

app.get("/api/admin/users", requireAdmin, (_req, res) => {
  const users = db
    .prepare("SELECT id, name, email, phone, role, avatar_url, status, cooking_hours, created_at FROM users ORDER BY created_at DESC, id DESC")
    .all();
  res.json({ users });
});

app.patch("/api/admin/users/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!["Active", "Blocked"].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ error: "You cannot block your own active admin session." });
  }
  db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ ok: true });
});

app.delete("/api/admin/users/:id", requireAdmin, (req, res) => {
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ error: "Cannot delete current logged-in admin." });
  }
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Food Recipe API & SQLite DB running on http://localhost:${PORT}`);
});
