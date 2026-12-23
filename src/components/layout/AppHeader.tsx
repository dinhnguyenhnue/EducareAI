"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useRole } from "@/context/RoleContext";
import { RoleSwitcher, ROLE_META } from "./RoleSwitcher";
import { BrandLogo, Modal } from "@/components/ui";
import { modalPanelVariants } from "@/lib/motion";
import type { ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";
import {
  Bell,
  ChevronDown,
  Search,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Network,
  KeyRound,
  Eye,
  ChevronRight,
  Command,
  ShieldCheck,
  Sun,
  Moon,
  Monitor,
  Sparkles,
} from "lucide-react";

const BREADCRUMB_MAP: Record<string, string> = {
  admin: "Quản trị tối cao",
  overview: "Tổng quan hệ thống",
  settings: "Cài đặt",
  integrations: "Tích hợp hệ thống",
  "quan-tri": "Quản trị",
  "tong-quan": "Tổng quan",
  "nguoi-dung": "Người dùng",
  "lop-hoc": "Lớp & năm học",
  "mon-hoc": "Môn học & bài học",
  "tich-hop": "Tích hợp hệ thống",
  "google-integrations": "Tích hợp Google",
  "gemini-config": "Cấu hình AI",
  "nhat-ky": "Nhật ký hệ thống",
  "giao-vien": "Giáo viên",
  "bai-giang": "Bài giảng",
  "on-tap": "Ôn tập",
  "bai-tap": "Bài tập & nộp bài",
  "cham-bai": "Chấm bài",
  "phan-tich": "Phân tích lớp học",
  "google-workspace": "Đồng bộ lớp",
  "prompt-library": "Thư viện gợi ý AI",
  "ngan-hang-cau-hoi": "Ngân hàng câu hỏi",
  "duyet-tro-choi": "Duyệt trò chơi",
  "hoc-sinh": "Học sinh",
  "thi-diem": "Học tập thí điểm (6–8)",
  "ai-tutor": "Trợ lý AI",
  "gemini-gems": "Kỹ năng AI theo môn",
  "prompt-lab": "Gợi ý câu hỏi",
  "sang-tao-cung-ai": "Sáng tạo cùng AI",
  "xuong-tro-choi": "Trò chơi",
  "kiem-tra": "Luyện tập & kiểm tra",
  "san-pham": "Sản phẩm của em",
  "cong-dong": "Cộng đồng học tập",
  "ho-so-nang-luc": "Hồ sơ năng lực",
  "phu-huynh": "Phụ huynh",
  "bai-tap-kiem-tra": "Bài tập & kiểm tra",
  "diem-manh-can-cai-thien": "Điểm mạnh & cần cải thiện",
  "goi-y-dong-hanh": "Gợi ý đồng hành",
  "hoc-lieu": "Kho học liệu Tin học",
  "hoi-dap": "Hỏi đáp",
  "goc-video": "Góc video Tin học",
  "design-lab": "Phòng thử nghiệm thiết kế",
};

const PORTAL_ROOT_HREF: Record<string, string> = {
  "hoc-sinh": "/hoc-sinh/tong-quan",
  "giao-vien": "/giao-vien/tong-quan",
  "phu-huynh": "/phu-huynh/tong-quan",
  "quan-tri": "/quan-tri/tong-quan",
  admin: "/admin/overview",
};

const GROUPS_BY_SYSTEM_ROLE: Record<string, string[]> = {
  SCHOOL_ADMIN: ["Quản trị", "Giáo viên"],
  TEACHER: ["Giáo viên"],
  STUDENT: ["Học sinh"],
  PARENT: ["Phụ huynh"],
};

function canOpenGroup(systemRole: string | undefined, group: string): boolean {
  return Boolean(systemRole && GROUPS_BY_SYSTEM_ROLE[systemRole]?.includes(group));
}

export function AppHeader({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    role,
    user,
    isSuperAdmin,
    sidebarCollapsed,
    setSidebarCollapsed,
    themeMode,
    setThemeMode,
    userReducedMotion,
    setUserReducedMotion,
    setRole,
    logout,
  } = useRole();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [avatarError, setAvatarError] = useState(false);
  const notifBtnRef = useRef<HTMLButtonElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setProfileOpen((wasOpen) => {
          if (wasOpen) {
            requestAnimationFrame(() => profileBtnRef.current?.focus());
          }
          return false;
        });
        setNotifOpen((wasOpen) => {
          if (wasOpen) {
            requestAnimationFrame(() => notifBtnRef.current?.focus());
          }
          return false;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const segments = pathname.split("/").filter(Boolean);

  const quickCommands = [
    { label: "Trung tâm Quản trị Nhà trường", href: "/quan-tri/tong-quan", group: "Quản trị" },
    { label: "Hub Tích hợp Hệ thống (Google & Gemini)", href: "/quan-tri/tich-hop", group: "Quản trị" },
    { label: "Quản lý Người dùng & Nhập danh sách Excel", href: "/quan-tri/nguoi-dung", group: "Quản trị" },
    { label: "Quản lý Năm học & Lớp học", href: "/quan-tri/lop-hoc", group: "Quản trị" },
    { label: "Nhật ký Bảo mật & Audit Logs", href: "/quan-tri/nhat-ky", group: "Quản trị" },
    { label: "Bàn làm việc Giáo viên", href: "/giao-vien/tong-quan", group: "Giáo viên" },
    { label: "Biên soạn Bài giảng & Học liệu", href: "/giao-vien/bai-giang", group: "Giáo viên" },
    { label: "Kho học liệu Tin học (slide Canva, video, KHBD)", href: "/giao-vien/hoc-lieu", group: "Giáo viên" },
    { label: "Chấm bài & Đánh giá Rubric", href: "/giao-vien/cham-bai", group: "Giáo viên" },
    { label: "Không gian Học tập Học sinh", href: "/hoc-sinh/tong-quan", group: "Học sinh" },
    { label: "Luyện tập & Kiểm tra Trực tuyến", href: "/hoc-sinh/kiem-tra", group: "Học sinh" },
    { label: "Gia sư Socratic & Trợ lý AI", href: "/hoc-sinh/ai-tutor", group: "Học sinh" },
    { label: "Xưởng Trò chơi & Sáng tạo", href: "/hoc-sinh/xuong-tro-choi", group: "Học sinh" },
    { label: "Góc video Tin học", href: "/hoc-sinh/goc-video", group: "Học sinh" },
    { label: "Góc video Tin học (đăng, duyệt)", href: "/giao-vien/goc-video", group: "Giáo viên" },
    { label: "Cổng Đồng hành Phụ huynh", href: "/phu-huynh/tong-quan", group: "Phụ huynh" },
  ].filter(
    (item) =>
      // Chỉ gợi ý trang mà tài khoản mở được (Super Admin xem được mọi cổng).
      (isSuperAdmin || canOpenGroup(user.systemRole, item.group)) &&
      (!searchQuery ||
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.group.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const initials = (user.name || "EA")
    .split(" ")
    .slice(-2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const themeOptions: Array<{ id: ThemeMode; label: string; icon: React.ReactNode }> = [
    { id: "light", label: "Sáng", icon: <Sun className="w-3.5 h-3.5" /> },
    { id: "dark", label: "Tối", icon: <Moon className="w-3.5 h-3.5" /> },
    { id: "system", label: "Hệ thống", icon: <Monitor className="w-3.5 h-3.5" /> },
  ];

  return (
    <>
      {/* Super Admin Multi-View Isolation Banner */}
      {isSuperAdmin && role !== "ADMIN" && (
        <div className="bg-gradient-primary text-white px-4 sm:px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate sm:whitespace-normal">
              <strong>Đang xem với vai trò {ROLE_META[role].label}</strong> ({user.email}). Chế độ xem trước của Quản trị tối cao — không cấp thêm quyền hay giả danh người dùng thật.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRole("ADMIN")}
            className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-semibold transition-colors text-[11px] shrink-0"
          >
            Quay về Quản trị
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 h-16 surface-glass border-b border-border px-4 sm:px-6 flex items-center justify-between shadow-1">
        {/* Left: Sidebar Toggle, Brand & Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024 && onOpenMobileSidebar) {
                onOpenMobileSidebar();
              } else {
                setSidebarCollapsed(!sidebarCollapsed);
              }
            }}
            aria-label={sidebarCollapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
            title={sidebarCollapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
            className="p-2 rounded-button text-ink-muted hover:text-ocean-600 hover:bg-ocean-light/60 border border-transparent hover:border-ocean-200 transition-colors"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <BrandLogo
            href="/"
            subtitle="Năm học 2026–2027 • Tổ THCS"
            size="sm"
            className="hidden sm:flex"
          />
          <BrandLogo
            href="/"
            subtitle={null}
            showBadge={false}
            size="sm"
            className="flex sm:hidden"
          />

          {/* Dynamic Breadcrumb (Max 3 levels, clickable root/intermediate links) */}
          {segments.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="hidden xl:flex items-center gap-1.5 pl-3 ml-1 border-l border-border text-xs text-ink-muted min-w-0 max-w-[280px] truncate"
            >
              {segments.slice(0, 3).map((seg, idx, arr) => {
                const isLast = idx === arr.length - 1;
                const segHref =
                  PORTAL_ROOT_HREF[seg] ||
                  `/${segments.slice(0, idx + 1).join("/")}`;
                const label = BREADCRUMB_MAP[seg] || (idx > 1 ? "Chi tiết" : seg);
                return (
                  <React.Fragment key={seg + idx}>
                    {idx > 0 && (
                      <ChevronRight className="w-3.5 h-3.5 text-ink-muted/60 shrink-0" />
                    )}
                    {isLast ? (
                      <span
                        aria-current="page"
                        className="truncate font-bold text-ink"
                      >
                        {label}
                      </span>
                    ) : (
                      <Link
                        href={segHref}
                        className="truncate text-ink-muted hover:text-ocean-600 transition-colors"
                      >
                        {label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
          {/* Fixed Class / Academic Year Context Pill */}
          <span
            data-testid="header-scope-pill"
            className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-muted border border-border text-xs font-semibold text-ink max-w-[200px] truncate shrink-0"
          >
            <span className="truncate">{user.badge || "Năm học 2026–2027"}</span>
          </span>
          {/* Quick Search Trigger (Mobile + Desktop) */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Tìm nhanh phân hệ (Ctrl+K)"
            title="Tìm nhanh phân hệ (Ctrl+K)"
            className="flex items-center gap-2 p-2 md:px-3 md:py-1.5 rounded-button bg-canvas hover:bg-surface-muted border border-border hover:border-ocean-300 text-xs text-ink-muted transition-all cursor-pointer"
          >
            <Search className="w-4 h-4 md:w-3.5 md:h-3.5 text-ocean-600" />
            <span className="hidden md:inline">Tìm nhanh...</span>
            <kbd className="hidden md:inline-block ml-1.5 px-1.5 py-0.5 text-[10px] font-mono bg-surface border border-border rounded text-ink-muted">
              Ctrl K
            </kbd>
          </button>

          {/* Google Workspace Status Pill */}
          {(role === "ADMIN" || role === "TEACHER") && (
          <Link
            href={
              role === "ADMIN"
                ? "/quan-tri/tich-hop"
                : "/giao-vien/google-workspace"
            }
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-button bg-surface-muted hover:bg-ocean-light/40 border border-border text-[11px] font-semibold text-ink transition-colors"
            title="Trạng thái kết nối Google Workspace"
          >
            <Network className="w-3.5 h-3.5 text-ocean-600" />
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                user.googleConnected ? "bg-emerald-500" : "bg-amber-500"
              )}
            />
            <span>{user.googleConnected ? "Đã kiểm tra kết nối" : "Chờ cấp quyền"}</span>
          </Link>
          )}

          {/* Role View Switcher (Strictly for SUPER_ADMIN) */}
          {isSuperAdmin && (
            <RoleSwitcher
              role={role}
              userEmail={user.email}
              onSelectRole={setRole}
            />
          )}

          {/* Notification Center */}
          <div className="relative">
            <button
              ref={notifBtnRef}
              type="button"
              onClick={() => {
                setProfileOpen(false);
                setNotifOpen((prev) => !prev);
              }}
              aria-label="Trung tâm thông báo"
              aria-expanded={notifOpen}
              aria-controls="header-notifications-panel"
              title="Trung tâm thông báo"
              className="relative p-2 rounded-button text-ink-muted hover:text-ocean-600 hover:bg-ocean-light/60 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-ocean-600 ring-2 ring-surface" />
            </button>

            <AnimatePresence>
              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setNotifOpen(false)}
                  />
                  <m.section
                    id="header-notifications-panel"
                    aria-label="Thông báo hệ thống"
                    variants={modalPanelVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="absolute right-0 mt-2 w-80 bg-surface rounded-panel border border-border shadow-dialog z-30 p-4 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-border">
                      <span className="font-bold text-ink">Thông báo hệ thống</span>
                      <span className="text-[11px] text-ocean-600 font-semibold bg-ocean-light px-2 py-0.5 rounded-full">
                        Trực tuyến
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-surface-muted border border-border flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-ocean-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-ink">
                            Bảo mật phân quyền & Phiên HttpOnly đang bật
                          </p>
                          <p className="text-[11px] text-ink-muted mt-0.5 leading-relaxed">
                            Mọi thao tác quản trị và chuyển góc nhìn đều được ghi nhận trong Nhật ký hệ thống.
                          </p>
                        </div>
                      </div>
                      {user.mfaRecommended && (
                        <div className="p-3 rounded-xl bg-status-warning-soft border border-status-warning-border text-status-warning">
                          <p className="font-semibold">
                            Khuyến nghị bảo mật Quản trị viên
                          </p>
                          <p className="text-[11px] mt-0.5 leading-relaxed">
                            Vui lòng duy trì xác thực 2 bước (Google 2-Step Verification) cho tài khoản {user.email}.
                          </p>
                        </div>
                      )}
                    </div>
                  </m.section>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Profile Menu (includes Theme Mode & Reduced Motion Controls per Phase V Section 6.6 & 7) */}
          <div className="relative pl-2 border-l border-border">
            <button
              ref={profileBtnRef}
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setProfileOpen((prev) => !prev);
              }}
              aria-label={`Tài khoản ${user.name}`}
              aria-expanded={profileOpen}
              aria-controls="header-profile-dropdown"
              data-testid="profile-menu-button"
              className="flex items-center gap-2 text-left hover:bg-surface-muted px-2 py-1 rounded-button transition-colors cursor-pointer"
            >
              {!avatarError && user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.name}
                  width={32}
                  height={32}
                  onError={() => setAvatarError(true)}
                  className="w-8 h-8 rounded-full object-cover border border-ocean-200 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}
              <div className="hidden sm:block text-xs leading-tight max-w-[150px]">
                <p className="font-semibold text-ink truncate">{user.name}</p>
                <p className="text-[11px] text-ink-muted truncate">{user.badge}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-ink-muted hidden sm:block" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setProfileOpen(false)}
                  />
                  <m.div
                    id="header-profile-dropdown"
                    role="region"
                    aria-label="Thông tin và tác vụ tài khoản"
                    variants={modalPanelVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="absolute right-0 mt-2 w-80 bg-surface rounded-panel border border-border shadow-dialog z-30 py-2 text-xs overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-surface-muted/60 border-b border-border space-y-1.5">
                      <p className="font-bold text-ink text-sm">{user.name}</p>
                      <p className="text-[11px] font-mono text-ink-muted break-all">
                        {user.subTitle || user.email}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[10px] font-bold bg-ocean-light text-ocean-deep px-2 py-0.5 rounded-full">
                          Vai trò: {user.systemRole}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                            user.accountStatus === "PENDING_ACTIVATION"
                              ? "bg-status-warning-soft text-status-warning"
                              : "bg-status-success-soft text-status-success"
                          )}
                        >
                          {user.accountStatus === "PENDING_ACTIVATION"
                            ? "Chờ kích hoạt"
                            : "Đang hoạt động"}
                        </span>
                      </div>
                    </div>

                    {/* Phase V Section 7: 3-Mode Theme Switcher (Sáng / Tối / Hệ thống) */}
                    <div className="px-4 py-3 border-b border-border space-y-2">
                      <div className="text-[11px] font-bold text-ink-muted uppercase tracking-wider">
                        Giao diện hiển thị
                      </div>
                      <div
                        role="group"
                        aria-label="Chọn chế độ màu giao diện"
                        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-muted border border-border"
                      >
                        {themeOptions.map((opt) => {
                          const active = themeMode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setThemeMode(opt.id)}
                              className={cn(
                                "flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
                                active
                                  ? "bg-surface text-ocean-600 shadow-1 border border-border"
                                  : "text-ink-muted hover:text-ink"
                              )}
                            >
                              {opt.icon}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Phase V Section 6.6: User Reduced Motion Toggle ("Giảm hiệu ứng") */}
                      <div className="pt-1.5 flex items-center justify-between gap-2">
                        <label
                          htmlFor="toggle-reduced-motion"
                          className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-ocean-600 shrink-0" />
                          <span>Giảm hiệu ứng chuyển động</span>
                        </label>
                        <button
                          id="toggle-reduced-motion"
                          type="button"
                          role="switch"
                          aria-checked={userReducedMotion}
                          data-testid="toggle-reduced-motion"
                          onClick={() => setUserReducedMotion(!userReducedMotion)}
                          className={cn(
                            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150",
                            userReducedMotion ? "bg-ocean-600" : "bg-surface-3"
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150",
                              userReducedMotion ? "translate-x-5" : "translate-x-0"
                            )}
                          />
                        </button>
                      </div>
                    </div>

                    {user.mfaRecommended && (
                      <div className="px-4 py-2.5 bg-canvas border-b border-border text-[11px] text-ink-muted flex items-start gap-2">
                        <KeyRound className="w-3.5 h-3.5 text-ocean-600 shrink-0 mt-0.5" />
                        <span>
                          Khuyến nghị bật <strong>Google 2-Step Verification (MFA)</strong> cho tài khoản quản trị.
                        </span>
                      </div>
                    )}

                    {(isSuperAdmin || role === "ADMIN" || role === "TEACHER") && (
                      <nav aria-label="Liên kết tài khoản" className="py-1.5">
                        <ul className="space-y-0.5">
                          {(isSuperAdmin || role === "ADMIN") && (
                            <>
                              <li>
                                <Link
                                  href="/quan-tri/nhat-ky"
                                  onClick={() => setProfileOpen(false)}
                                  className="block px-4 py-2 text-ink hover:bg-surface-muted transition-colors"
                                >
                                  Nhật ký hệ thống (Audit Log)
                                </Link>
                              </li>
                              <li>
                                <Link
                                  href="/quan-tri/tich-hop"
                                  onClick={() => setProfileOpen(false)}
                                  className="block px-4 py-2 text-ink hover:bg-surface-muted transition-colors"
                                >
                                  Cấu hình kết nối & Tích hợp
                                </Link>
                              </li>
                            </>
                          )}
                          {role === "TEACHER" && !isSuperAdmin && (
                            <li>
                              <Link
                                href="/giao-vien/google-workspace"
                                onClick={() => setProfileOpen(false)}
                                className="block px-4 py-2 text-ink hover:bg-surface-muted transition-colors"
                              >
                                Đồng bộ lớp với Google Sheets
                              </Link>
                            </li>
                          )}
                        </ul>
                      </nav>
                    )}

                    <div className="pt-1 border-t border-border">
                      <button
                        type="button"
                        data-testid="logout-button"
                        onClick={async () => {
                          setProfileOpen(false);
                          await logout();
                        }}
                        className="w-full px-4 py-2.5 text-left text-status-danger font-semibold hover:bg-status-danger-soft transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Đăng xuất khỏi hệ thống</span>
                      </button>
                    </div>
                  </m.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Command Palette Modal (Ctrl+K) */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Tìm kiếm nhanh phân hệ (Ctrl+K)"
        maxWidth="max-w-lg"
      >
        <div className="space-y-3">
          <div className="pb-3 border-b border-border flex items-center gap-2.5">
            <Command className="w-4 h-4 text-ocean-600 shrink-0" />
            <input
              type="search"
              aria-label="Tìm kiếm nhanh phân hệ"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập tên phân hệ, lớp học, hoặc công cụ cần mở..."
              className="flex-1 bg-transparent text-base sm:text-sm text-ink focus:outline-none"
            />
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-border/50">
            {quickCommands.length === 0 ? (
              <div className="py-6 text-center text-sm text-ink-muted">
                Không tìm thấy phân hệ khớp với từ khóa &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              quickCommands.map((cmd) => (
                <button
                  key={cmd.href}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    router.push(cmd.href);
                  }}
                  className="w-full px-3 py-2.5 text-left rounded-button hover:bg-surface-muted flex items-center justify-between text-sm transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-ink">{cmd.label}</span>
                  <span className="text-[11px] font-bold bg-ocean-light text-ocean-deep px-2 py-0.5 rounded-full shrink-0">
                    {cmd.group}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
