import { useState, useEffect, useCallback } from "react";
import { User } from "./types";
import { getCurrentUser, setCurrentUser, login as storeLogin, signup as storeSignup, logout as storeLogout } from "./store";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(getCurrentUser());

  useEffect(() => {
    const handler = () => setUser(getCurrentUser());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const login = useCallback((email: string, password: string) => {
    const result = storeLogin(email, password);
    if (typeof result === "string") return result;
    setUser(result);
    return null;
  }, []);

  const signup = useCallback((name: string, email: string, password: string) => {
    const result = storeSignup(name, email, password);
    if (typeof result === "string") return result;
    setUser(result);
    return null;
  }, []);

  const logout = useCallback(() => {
    storeLogout();
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setCurrentUser(updated);
    setUser(updated);
    // Also update in users list
    const users = JSON.parse(localStorage.getItem("rewardify_users") || "[]");
    const idx = users.findIndex((u: User) => u.id === user.id);
    if (idx >= 0) {
      users[idx] = updated;
      localStorage.setItem("rewardify_users", JSON.stringify(users));
    }
  }, [user]);

  return { user, login, signup, logout, updateProfile };
};
