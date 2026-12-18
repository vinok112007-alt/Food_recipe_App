import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("fr_token") || sessionStorage.getItem("fr_token"))
  );
  const [showDeliveryIntro, setShowDeliveryIntro] = useState(false);

  const saveSession = (token, userData, remember = true) => {
    const storage = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;
    other.removeItem("fr_token");
    other.removeItem("fr_user");
    storage.setItem("fr_token", token);
    storage.setItem("fr_user", JSON.stringify(userData));
    setUser(userData);
  };

  useEffect(() => {
    const token = localStorage.getItem("fr_token") || sessionStorage.getItem("fr_token");
    if (!token) return;
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        localStorage.removeItem("fr_token");
        localStorage.removeItem("fr_user");
        sessionStorage.removeItem("fr_token");
        sessionStorage.removeItem("fr_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const loginWithEmail = async ({ email, password, role, remember = true }) => {
    const res = await api.post("/auth/login", { email, password, role });
    saveSession(res.data.token, res.data.user, remember);
    setShowDeliveryIntro(true);
    return res.data.user;
  };

  const registerUser = async ({ name, email, phone, password, role, avatar_url }) => {
    const res = await api.post("/auth/register", {
      name,
      email,
      phone,
      password,
      role,
      avatar_url,
    });
    saveSession(res.data.token, res.data.user, true);
    setShowDeliveryIntro(true);
    return res.data.user;
  };

  const socialLogin = async ({ provider, name, email, avatar_url, role = "user" }) => {
    const res = await api.post("/auth/social", { provider, name, email, avatar_url, role });
    saveSession(res.data.token, res.data.user, true);
    setShowDeliveryIntro(true);
    return res.data.user;
  };

  const updateUserProfile = async (payload) => {
    const res = await api.put("/auth/profile", payload);
    setUser(res.data.user);
    if (localStorage.getItem("fr_token")) {
      localStorage.setItem("fr_user", JSON.stringify(res.data.user));
    } else if (sessionStorage.getItem("fr_token")) {
      sessionStorage.setItem("fr_user", JSON.stringify(res.data.user));
    }
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem("fr_token");
    localStorage.removeItem("fr_user");
    sessionStorage.removeItem("fr_token");
    sessionStorage.removeItem("fr_user");
    setShowDeliveryIntro(false);
    setUser(null);
  };

  const completeDeliveryIntro = () => setShowDeliveryIntro(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        showDeliveryIntro,
        loginWithEmail,
        registerUser,
        socialLogin,
        updateUserProfile,
        logout,
        completeDeliveryIntro,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
