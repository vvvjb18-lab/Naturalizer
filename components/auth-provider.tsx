"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CreditPack } from "@/lib/billing/packs";
import type { UserProfile } from "@/lib/billing/store";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  billingEnforced: boolean;
  stripeEnabled: boolean;
  packs: CreditPack[];
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingEnforced, setBillingEnforced] = useState(false);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [packs, setPacks] = useState<CreditPack[]>([]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/billing/me", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as {
        user?: UserProfile | null;
        billingEnforced?: boolean;
        stripeEnabled?: boolean;
        packs?: CreditPack[];
      };
      setUser(json.user ?? null);
      setBillingEnforced(Boolean(json.billingEnforced));
      setStripeEnabled(Boolean(json.stripeEnabled));
      if (Array.isArray(json.packs)) setPacks(json.packs);
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    try {
      window.sessionStorage.removeItem("nat_detector_job_v1");
      window.sessionStorage.removeItem("nat_detector_draft_v1");
      window.localStorage.removeItem("nat_detector_job_v1");
      window.localStorage.removeItem("nat_rewriter_state_v1");
    } catch {
      // ignore storage errors
    }
    setUser(null);
    await refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      loading,
      billingEnforced,
      stripeEnabled,
      packs,
      refreshUser,
      logout,
    }),
    [user, loading, billingEnforced, stripeEnabled, packs, refreshUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
