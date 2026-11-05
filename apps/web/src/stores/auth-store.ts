"use client";

import { create } from "zustand";

export type AuthUser = {
  id: string;
  email: string | null;
  username: string;
  displayName: string;
  slug: string;
  bio: string;
  headline: string;
  avatar: { publicId: string; url: string } | null;
  role: string;
};

type AuthState = {
  user: AuthUser | null;
  loaded: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoaded: (loaded: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loaded: false,
  setUser: (user) => set({ user }),
  setLoaded: (loaded) => set({ loaded }),
}));
