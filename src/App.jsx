import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./Components/ProtectedRoute";
import RapidoDeliveryIntro from "./Components/RapidoDeliveryIntro";
import FloatingFoodBackground from "./Components/FloatingFoodBackground";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import RecipeDetails from "./pages/RecipeDetails";
import Favorites from "./pages/Favorites";
import MyRecipes from "./pages/MyRecipes";
import MealPlanner from "./pages/MealPlanner";
import ProfileSettings from "./pages/ProfileSettings";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const { user, showDeliveryIntro, completeDeliveryIntro } = useAuth();

  return (
    <>
      <FloatingFoodBackground />

      {user && showDeliveryIntro && (
        <RapidoDeliveryIntro user={user} onComplete={completeDeliveryIntro} />
      )}

      <Routes>
        <Route
          path="/login"
          element={
            user && !showDeliveryIntro ? (
              <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/register"
          element={
            user && !showDeliveryIntro ? (
              <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />
            ) : (
              <Register />
            )
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home mode="home" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <Home mode="explore" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Home mode="categories" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recipe/:id"
          element={
            <ProtectedRoute>
              <RecipeDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <Favorites key="favorites" initialTab="favorites" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Favorites key="wishlist" initialTab="wishlist" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-recipes"
          element={
            <ProtectedRoute>
              <MyRecipes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/meal-planner"
          element={
            <ProtectedRoute>
              <MealPlanner />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
      </Routes>
    </>
  );
}

export default App;
