import Cookies from "js-cookie";
import { create } from "zustand";

type AuthState = {
  isToken: boolean;
  login: (token: string) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  isToken: Boolean(Cookies.get("token")),
  login: (token) => {
    Cookies.set("token", token, { expires: 900 });
    set({ isToken: true });
  },
  logout: () => {
    Cookies.remove("token");
    set({ isToken: false });
  },
}));
