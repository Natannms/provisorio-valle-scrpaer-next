"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type AuthState = {
  access_token: string | null;
  refresh_token: string | null;
  user_id: string | null;
  tenant_id: string | null;
  user_name: string | null;
  user_email: string | null;
  setAuth: (p: { access_token: string; refresh_token: string; user_id: string; tenant_id: string }) => void;
  setUserInfo: (name: string, email: string) => void;
  clear: () => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      access_token: null,
      refresh_token: null,
      user_id: null,
      tenant_id: null,
      user_name: null,
      user_email: null,
      setAuth: ({ access_token, refresh_token, user_id, tenant_id }) =>
        set({ access_token, refresh_token, user_id, tenant_id }),
      setUserInfo: (name, email) =>
        set({ user_name: name, user_email: email }),
      clear: () => set({ access_token: null, refresh_token: null, user_id: null, tenant_id: null, user_name: null, user_email: null }),
    }),
    {
      name: "auth",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
