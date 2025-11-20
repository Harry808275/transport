import { create } from "zustand";

type AuthState = {
  token: string | null;
  role: "admin" | "parent" | "driver" | null;
  setAuth: (token: string, role: AuthState["role"]) => void;
  clear: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token:
    typeof window !== "undefined" ? localStorage.getItem("token") : null,
  role: null,
  setAuth: (token, role) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
    }
    set({ token, role });
  },
  clear: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
    }
    set({ token: null, role: null });
  },
}));

