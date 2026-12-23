"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { ResolvedTheme, ThemeMode } from "@/lib/theme";

export type UserRole = "STUDENT" | "TEACHER" | "ADMIN" | "PARENT";
export type SystemRoleCode =
  | "SUPER_ADMIN"
  | "SCHOOL_ADMIN"
  | "TEACHER"
  | "STUDENT"
  | "PARENT"
  | "COMMUNITY_USER";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  systemRole: SystemRoleCode;
  avatar: string;
  badge: string;
  subTitle?: string;
  accountStatus?: string;
  emailVerified?: boolean;
  googleSub?: string | null;
  mfaRecommended?: boolean;
  isSuperAdmin?: boolean;
  authMethod?: string;
  googleConnected?: boolean;
}

export const USERS: Record<UserRole, CurrentUser> = {
  ADMIN: {
    id: "super-admin-1",
    name: "Đậu Đình Nguyên (Quản trị)",
    email: "dinhnguyenhnue@gmail.com",
    role: "ADMIN",
    systemRole: "SUPER_ADMIN",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    badge: "Quản trị nhà trường",
    subTitle: "Năm học 2026–2027 • Educare AI",
    isSuperAdmin: true,
    mfaRecommended: true,
  },
  TEACHER: {
    id: "teacher-1",
    name: "Thầy Đậu Đình Nguyên",
    email: "thay.tuan@unigo.edu.vn",
    role: "TEACHER",
    systemRole: "TEACHER",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    badge: "Giáo viên Tin học • Lớp 7A1",
    subTitle: "Chủ nhiệm lớp 7A1 • Năm học 2026–2027",
  },
  STUDENT: {
    id: "student-1",
    name: "Nguyễn Minh Anh",
    email: "minhanh.nguyen@unigo.edu.vn",
    role: "STUDENT",
    systemRole: "STUDENT",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    badge: "Lớp 7A1 • Năm học 2026–2027",
    subTitle: "Mã HS: HS2026-0701 • THCS UNIGO",
  },
  PARENT: {
    id: "parent-1",
    name: "Nguyễn Quang Huy",
    email: "ph.minhanh@gmail.com",
    role: "PARENT",
    systemRole: "PARENT",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    badge: "Phụ huynh HS Lớp 7A1",
    subTitle: "Phụ huynh em Nguyễn Minh Anh (7A1)",
  },
};

interface RoleContextType {
  role: UserRole;
  user: CurrentUser;
  authenticated: boolean;
  isSuperAdmin: boolean;
  oauthConfigured: boolean;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setThemeMode: (mode: ThemeMode) => void;
  userReducedMotion: boolean;
  setUserReducedMotion: (reduced: boolean) => void;
  setRole: (role: UserRole) => Promise<void>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

function resolveThemeFromMode(mode: ThemeMode): ResolvedTheme {
  if (mode === "dark") return "dark";
  if (mode === "light") return "light";
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function inferViewRoleFromPathname(pathname: string | null | undefined): UserRole | null {
  if (!pathname) return null;
  if (pathname === "/hoc-sinh" || pathname.startsWith("/hoc-sinh/")) return "STUDENT";
  if (pathname === "/giao-vien" || pathname.startsWith("/giao-vien/")) return "TEACHER";
  if (pathname === "/phu-huynh" || pathname.startsWith("/phu-huynh/")) return "PARENT";
  if (
    pathname === "/quan-tri" ||
    pathname.startsWith("/quan-tri/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return "ADMIN";
  }
  return null;
}

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const routeInferredRole = inferViewRoleFromPathname(pathname);

  const [role, setRoleState] = useState<UserRole>(routeInferredRole || "ADMIN");
  const [user, setUser] = useState<CurrentUser>(USERS[routeInferredRole || "ADMIN"]);
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  const [oauthConfigured, setOauthConfigured] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(false);
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [userReducedMotion, setUserReducedMotionState] = useState<boolean>(false);

  const effectiveRole: UserRole = routeInferredRole || role;

  const applyThemeAndMotionToDom = useCallback(
    (mode: ThemeMode, reduced: boolean, activeRole: UserRole) => {
      if (typeof document === "undefined") return;
      const root = document.documentElement;
      const resolved = resolveThemeFromMode(mode);
      setResolvedTheme(resolved);
      root.dataset.theme = resolved;
      root.dataset.role = activeRole.toLowerCase();
      if (reduced) {
        root.dataset.reducedMotion = "true";
      } else {
        delete root.dataset.reducedMotion;
      }
      window.dispatchEvent(
        new CustomEvent("educare:preferences-change", {
          detail: { themeMode: mode, resolvedTheme: resolved, userReducedMotion: reduced },
        })
      );
    },
    []
  );

  // Keep role & fallback profile synced with the active portal pathname so sidebar/breadcrumb never mismatch page content
  useEffect(() => {
    if (routeInferredRole && routeInferredRole !== role) {
      setRoleState(routeInferredRole);
      if (!authenticated) {
        setUser(USERS[routeInferredRole]);
      }
    }
  }, [routeInferredRole, role, authenticated]);

  useEffect(() => {
    const savedCollapsed = localStorage.getItem("educare_sidebar_collapsed");
    if (savedCollapsed === "true") {
      setSidebarCollapsedState(true);
    }

    const savedTheme = (localStorage.getItem("educare_theme") as ThemeMode) || "light";
    const validTheme: ThemeMode =
      savedTheme === "dark" || savedTheme === "system" || savedTheme === "light"
        ? savedTheme
        : "light";
    const savedReduced = localStorage.getItem("educare_reduced_motion") === "true";

    setThemeModeState(validTheme);
    setUserReducedMotionState(savedReduced);
    applyThemeAndMotionToDom(validTheme, savedReduced, effectiveRole);
  }, [applyThemeAndMotionToDom, effectiveRole]);

  useEffect(() => {
    if (themeMode !== "system" || typeof window === "undefined") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeAndMotionToDom("system", userReducedMotion, effectiveRole);
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [themeMode, userReducedMotion, effectiveRole, applyThemeAndMotionToDom]);

  const setSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
    localStorage.setItem("educare_sidebar_collapsed", String(collapsed));
  };

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem("educare_theme", mode);
    document.cookie = `educare_theme=${mode}; path=/; max-age=31536000; SameSite=Lax`;
    applyThemeAndMotionToDom(mode, userReducedMotion, effectiveRole);
  };

  const setUserReducedMotion = (reduced: boolean) => {
    setUserReducedMotionState(reduced);
    localStorage.setItem("educare_reduced_motion", String(reduced));
    document.cookie = `educare_reduced_motion=${reduced}; path=/; max-age=31536000; SameSite=Lax`;
    applyThemeAndMotionToDom(themeMode, reduced, effectiveRole);
  };

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setOauthConfigured(Boolean(data.oauthConfigured));

      if (data.authenticated && data.user) {
        const viewRole: UserRole =
          inferViewRoleFromPathname(window.location.pathname) ||
          (data.activeViewRole as UserRole) ||
          "STUDENT";
        setRoleState(viewRole);
        setAuthenticated(true);
        setIsSuperAdmin(Boolean(data.isSuperAdmin));

        const sysRole = data.user.role as SystemRoleCode;
        let badge = "Thành viên Educare AI";
        let subTitle = data.user.email;

        if (sysRole === "SUPER_ADMIN") {
          badge =
            viewRole === "ADMIN"
              ? "Quản trị tối cao"
              : `Đang xem với vai trò: ${
                  viewRole === "TEACHER"
                    ? "Giáo viên"
                    : viewRole === "STUDENT"
                    ? "Học sinh"
                    : "Phụ huynh"
                }`;
          subTitle = "dinhnguyenhnue@gmail.com";
        } else if (sysRole === "SCHOOL_ADMIN") {
          badge = "Quản trị nhà trường";
        } else if (sysRole === "TEACHER") {
          badge = data.user.teacherProfile?.specialization || "Giáo viên bộ môn";
        } else if (sysRole === "STUDENT") {
          badge = `Lớp ${data.user.studentProfile?.schoolClass?.name || "7A1"} • Năm học 2026–2027`;
          subTitle = `Mã HS: ${data.user.studentProfile?.studentCode || "HS2026"}`;
        } else if (sysRole === "PARENT") {
          badge = "Phụ huynh học sinh";
        }

        setUser({
          id: data.user.id,
          name: data.user.fullName,
          email: data.user.email,
          role: viewRole,
          systemRole: sysRole,
          avatar:
            data.user.avatarUrl ||
            USERS[viewRole]?.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          badge,
          subTitle,
          accountStatus: data.user.accountStatus,
          emailVerified: data.user.emailVerified,
          googleSub: data.user.googleSub,
          mfaRecommended: data.user.mfaRecommended,
          isSuperAdmin: Boolean(data.isSuperAdmin),
          authMethod: data.authMethod,
          googleConnected: data.user.googleConnection?.status === "CONNECTED",
        });
      } else {
        setAuthenticated(false);
        setIsSuperAdmin(false);
      }
    } catch {
      // Ignore network error during initial hydration
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setRole = async (newRole: UserRole) => {
    if (authenticated && isSuperAdmin) {
      const res = await fetch("/api/auth/view-switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viewRole: newRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setRoleState(newRole);
        applyThemeAndMotionToDom(themeMode, userReducedMotion, newRole);
        await refreshSession();
        if (data.redirectUrl) {
          router.push(data.redirectUrl);
          router.refresh();
        }
      }
      return;
    }

    setRoleState(newRole);
    setUser(USERS[newRole]);
    applyThemeAndMotionToDom(themeMode, userReducedMotion, newRole);
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setIsSuperAdmin(false);
    router.push("/dang-nhap");
    router.refresh();
  };

  return (
    <RoleContext.Provider
      value={{
        role: effectiveRole,
        user,
        authenticated,
        isSuperAdmin,
        oauthConfigured,
        sidebarCollapsed,
        setSidebarCollapsed,
        themeMode,
        resolvedTheme,
        setThemeMode,
        userReducedMotion,
        setUserReducedMotion,
        setRole,
        refreshSession,
        logout,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
