import { useEffect, useRef, useState } from "react";
import { Camera, Check, Heart, Bookmark, Clock, BookOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import UserLayout from "../Components/UserLayout";
import SafeImage from "../Components/SafeImage";

export default function ProfileSettings() {
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || "");
  const [savedBanner, setSavedBanner] = useState(false);
  const [stats, setStats] = useState({ totalRecipes: 0, favs: 0, wish: 0 });
  const fileRef = useRef(null);

  useEffect(() => {
    Promise.all([api.get("/recipes"), api.get("/favorites"), api.get("/wishlist")])
      .then(([rRes, fRes, wRes]) => {
        setStats({
          totalRecipes: (rRes.data.recipes || []).length,
          favs: (fRes.data.favorites || []).length,
          wish: (wRes.data.wishlist || []).length,
        });
      })
      .catch(() => {});
  }, []);

  const handlePhotoPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 200;
        canvas.height = 200;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        ctx.drawImage(
          img,
          (img.width - minSide) / 2,
          (img.height - minSide) / 2,
          minSide,
          minSide,
          0,
          0,
          200,
          200
        );
        setAvatarUrl(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await updateUserProfile({ name, phone, avatar_url: avatarUrl });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <UserLayout>
      {/* Image 5 style User Overview Stats */}
      <section className="user-stats-strip">
        <div className="u-stat-card">
          <span className="u-stat-icon orange">
            <BookOpen size={20} />
          </span>
          <div>
            <small>Total Recipes</small>
            <strong>{stats.totalRecipes}+</strong>
          </div>
        </div>
        <div className="u-stat-card">
          <span className="u-stat-icon red">
            <Heart size={20} fill="#EF4444" color="#EF4444" />
          </span>
          <div>
            <small>Favorites</small>
            <strong>{stats.favs}</strong>
          </div>
        </div>
        <div className="u-stat-card">
          <span className="u-stat-icon amber">
            <Bookmark size={20} fill="#F59E0B" color="#F59E0B" />
          </span>
          <div>
            <small>Wishlist Items</small>
            <strong>{stats.wish}</strong>
          </div>
        </div>
        <div className="u-stat-card">
          <span className="u-stat-icon gold">
            <Clock size={20} />
          </span>
          <div>
            <small>Cooking Hours</small>
            <strong>{user?.cooking_hours || 120}+</strong>
          </div>
        </div>
      </section>

      <div className="profile-edit-card">
        <div className="profile-avatar-col">
          <div className="profile-big-avatar">
            <SafeImage src={avatarUrl || user?.avatar_url} alt={user?.name} />
            <button type="button" onClick={() => fileRef.current?.click()}>
              <Camera size={16} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoPick} />
          </div>
          <h3>{user?.name}</h3>
          <span className="role-pill-tag">{user?.role?.toUpperCase()}</span>
        </div>

        <form onSubmit={handleSave} className="profile-form-col">
          <h2>Account Profile &amp; Preferences</h2>
          {savedBanner && (
            <div className="saved-toast">
              <Check size={16} /> Profile updated successfully!
            </div>
          )}
          <label>
            Full Name
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Email Address
            <input type="email" value={user?.email || ""} disabled />
          </label>
          <label>
            Phone Number
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <button type="submit" className="share-orange-btn">
            Save Changes
          </button>
        </form>
      </div>
    </UserLayout>
  );
}
