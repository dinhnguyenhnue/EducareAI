"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "framer-motion";
import { useRole } from "@/context/RoleContext";
import { getModuleTheme, type ModuleToneKey } from "@/lib/theme";
import { SPRING_GENTLE } from "@/lib/motion";
import { Drawer, BrandLogo } from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Sparkles,
  Users,
  LineChart,
  FileEdit,
  CheckSquare,
  Network,
  Database,
  Layers,
  MessageSquareQuote,
  Flame,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Gamepad2,
  FileCheck2,
  MessagesSquare,
  PlayCircle,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  tone: ModuleToneKey;
  badge?: string;
  matchPaths?: string[];
}

export interface NavGroup {
  groupLabel?: string;
  items: NavItem[];
}

/**
 * Canonical Phase 1 Information Architecture Navigation Groups (<= 6 groups, each <= 4 items)
 * Exported for automated verification in tests/phase1-ia-navigation.test.ts
 */
export function buildNavigationGroups(isSuperAdmin: boolean): Record<
  "STUDENT" | "TEACHER" | "PARENT" | "ADMIN",
  NavGroup[]
> {
  // Học sinh: 16 routes consolidated into 5 groups, 7 sidebar items (zero technical jargon)
  const studentGroups: NavGroup[] = [
    {
      groupLabel: "Hôm nay",
      items: [
        {
          label: "Tổng quan",
          href: "/hoc-sinh/tong-quan",
          icon: <LayoutDashboard className="w-4 h-4" />,
          tone: "overview",
        },
      ],
    },
    {
      groupLabel: "Học tập",
      items: [
        {
          label: "Môn học & bài học",
          href: "/hoc-sinh/mon-hoc",
          matchPaths: [
            "/hoc-sinh/mon-hoc",
            "/hoc-sinh/thi-diem",
            "/hoc-sinh/on-tap",
          ],
          icon: <BookOpen className="w-4 h-4" />,
          tone: "materials",
        },
        {
          label: "Bài tập & nộp bài",
          href: "/hoc-sinh/bai-tap",
          icon: <ClipboardList className="w-4 h-4" />,
          tone: "assignments",
        },
        {
          label: "Luyện tập & kiểm tra",
          href: "/hoc-sinh/kiem-tra",
          icon: <FileCheck2 className="w-4 h-4" />,
          tone: "assessments",
        },
        {
          label: "Hỏi thầy cô",
          href: "/hoc-sinh/hoi-dap",
          icon: <MessagesSquare className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
    {
      groupLabel: "Sáng tạo",
      items: [
        {
          label: "Trò chơi",
          href: "/hoc-sinh/xuong-tro-choi",
          matchPaths: [
            "/hoc-sinh/xuong-tro-choi",
            "/hoc-sinh/san-pham",
            "/hoc-sinh/cong-dong",
          ],
          icon: <Gamepad2 className="w-4 h-4" />,
          tone: "games",
        },
        {
          label: "Góc video",
          href: "/hoc-sinh/goc-video",
          icon: <PlayCircle className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
    {
      groupLabel: "Trợ lý AI",
      items: [
        {
          label: "Trợ lý AI",
          href: "/hoc-sinh/ai-tutor",
          matchPaths: [
            "/hoc-sinh/ai-tutor",
            "/hoc-sinh/prompt-lab",
            "/hoc-sinh/gemini-gems",
            "/hoc-sinh/sang-tao-cung-ai",
          ],
          icon: <Flame className="w-4 h-4" />,
          tone: "aiTutor",
        },
      ],
    },
    {
      groupLabel: "Tiến bộ",
      items: [
        {
          label: "Hồ sơ năng lực",
          href: "/hoc-sinh/ho-so-nang-luc",
          icon: <LineChart className="w-4 h-4" />,
          tone: "progress",
        },
      ],
    },
  ];

  // Giáo viên: 11 routes consolidated into 5 groups, 10 items (max 3 items per group)
  const teacherGroups: NavGroup[] = [
    {
      groupLabel: "Hôm nay",
      items: [
        {
          label: "Tổng quan",
          href: "/giao-vien/tong-quan",
          icon: <LayoutDashboard className="w-4 h-4" />,
          tone: "overview",
        },
      ],
    },
    {
      groupLabel: "Lớp học",
      items: [
        {
          label: "Lớp & phân tích",
          href: "/giao-vien/lop-hoc",
          matchPaths: ["/giao-vien/lop-hoc", "/giao-vien/phan-tich"],
          icon: <Users className="w-4 h-4" />,
          tone: "overview",
        },
        {
          label: "Hỏi đáp",
          href: "/giao-vien/hoi-dap",
          icon: <MessagesSquare className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
    {
      groupLabel: "Học liệu",
      items: [
        {
          label: "Bài giảng",
          href: "/giao-vien/bai-giang",
          icon: <BookOpen className="w-4 h-4" />,
          tone: "materials",
        },
        {
          label: "Kho học liệu Tin học",
          href: "/giao-vien/hoc-lieu",
          icon: <BookOpen className="w-4 h-4" />,
          tone: "materials",
        },
        {
          label: "Ôn tập",
          href: "/giao-vien/on-tap",
          icon: <BookOpen className="w-4 h-4" />,
          tone: "materials",
        },
        {
          label: "Ngân hàng câu hỏi",
          href: "/giao-vien/ngan-hang-cau-hoi",
          icon: <Database className="w-4 h-4" />,
          tone: "assessments",
        },
      ],
    },
    {
      groupLabel: "Giao & chấm",
      items: [
        {
          label: "Giao bài",
          href: "/giao-vien/bai-tap",
          icon: <FileEdit className="w-4 h-4" />,
          tone: "assignments",
        },
        {
          label: "Chấm bài",
          href: "/giao-vien/cham-bai",
          icon: <CheckSquare className="w-4 h-4" />,
          tone: "assignments",
        },
      ],
    },
    {
      groupLabel: "Công cụ",
      items: [
        {
          label: "Duyệt trò chơi",
          href: "/giao-vien/duyet-tro-choi",
          icon: <Gamepad2 className="w-4 h-4" />,
          tone: "games",
        },
        {
          label: "Thư viện gợi ý AI",
          href: "/giao-vien/prompt-library",
          icon: <MessageSquareQuote className="w-4 h-4" />,
          tone: "aiTutor",
        },
        {
          label: "Đồng bộ lớp",
          href: "/giao-vien/google-workspace",
          icon: <Network className="w-4 h-4" />,
          tone: "workspace",
        },
        {
          label: "Góc video",
          href: "/giao-vien/goc-video",
          icon: <PlayCircle className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
  ];

  // Phụ huynh: 4 groups, 4 items
  const parentGroups: NavGroup[] = [
    {
      groupLabel: "Hôm nay",
      items: [
        {
          label: "Tổng quan",
          href: "/phu-huynh/tong-quan",
          icon: <LayoutDashboard className="w-4 h-4" />,
          tone: "overview",
        },
      ],
    },
    {
      groupLabel: "Học tập",
      items: [
        {
          label: "Bài tập & kiểm tra",
          href: "/phu-huynh/bai-tap-kiem-tra",
          icon: <ClipboardList className="w-4 h-4" />,
          tone: "assignments",
        },
        {
          label: "Góc video",
          href: "/phu-huynh/goc-video",
          icon: <PlayCircle className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
    {
      groupLabel: "Tiến bộ",
      items: [
        {
          label: "Điểm mạnh & cần cải thiện",
          href: "/phu-huynh/diem-manh-can-cai-thien",
          icon: <LineChart className="w-4 h-4" />,
          tone: "progress",
        },
      ],
    },
    {
      groupLabel: "Đồng hành",
      items: [
        {
          label: "Gợi ý đồng hành",
          href: "/phu-huynh/goi-y-dong-hanh",
          icon: <Sparkles className="w-4 h-4" />,
          tone: "aiTutor",
        },
        {
          label: "Nhắn giáo viên",
          href: "/phu-huynh/hoi-dap",
          icon: <MessagesSquare className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
  ];

  // Quản trị: 9 routes consolidated into 4 groups, 6 items (with unified /quan-tri/tich-hop Hub)
  const adminGroups: NavGroup[] = [
    {
      groupLabel: "Tổng quan",
      items: [
        {
          label: "Tổng quan",
          href: "/quan-tri/tong-quan",
          icon: <LayoutDashboard className="w-4 h-4" />,
          tone: "overview",
        },
        ...(isSuperAdmin
          ? [
              {
                label: "Tổng quan hệ thống",
                href: "/admin/overview",
                icon: <ShieldCheck className="w-4 h-4" />,
                tone: "security" as ModuleToneKey,
              },
            ]
          : []),
      ],
    },
    {
      groupLabel: "Trường học",
      items: [
        {
          label: "Người dùng",
          href: "/quan-tri/nguoi-dung",
          icon: <Users className="w-4 h-4" />,
          tone: "overview",
        },
        {
          label: "Lớp & năm học",
          href: "/quan-tri/lop-hoc",
          matchPaths: ["/quan-tri/lop-hoc", "/quan-tri/mon-hoc"],
          icon: <Layers className="w-4 h-4" />,
          tone: "progress",
        },
        {
          label: "Góc video",
          href: "/quan-tri/goc-video",
          icon: <PlayCircle className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
    {
      groupLabel: "Kết nối",
      items: [
        {
          label: "Tích hợp",
          href: "/quan-tri/tich-hop",
          matchPaths: [
            "/quan-tri/tich-hop",
            "/quan-tri/google-integrations",
            "/quan-tri/gemini-config",
            "/admin/settings/integrations",
          ],
          icon: <Network className="w-4 h-4" />,
          tone: "workspace",
        },
      ],
    },
    {
      groupLabel: "Giám sát",
      items: [
        {
          label: "Nhật ký",
          href: "/quan-tri/nhat-ky",
          icon: <Database className="w-4 h-4" />,
          tone: "assessments",
        },
        {
          label: "Giám sát hỏi đáp",
          href: "/quan-tri/hoi-dap",
          icon: <MessagesSquare className="w-4 h-4" />,
          tone: "community",
        },
      ],
    },
  ];

  return {
    STUDENT: studentGroups,
    TEACHER: teacherGroups,
    PARENT: parentGroups,
    ADMIN: adminGroups,
  };
}

export function AppSidebar({
  mobileOpen = false,
  onCloseMobile,
}: {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}) {
  const { role, isSuperAdmin, sidebarCollapsed, setSidebarCollapsed } = useRole();
  const pathname = usePathname();

  const groupMap = buildNavigationGroups(isSuperAdmin);
  const currentGroups = groupMap[role] || groupMap.STUDENT;

  const renderLinks = (collapsed: boolean, idSuffix: string) => (
    <nav aria-label="Điều hướng chính" className="px-2.5 space-y-4">
      {currentGroups.map((group, gIdx) => (
        <div key={group.groupLabel || gIdx} className="space-y-1">
          {!collapsed && group.groupLabel && (
            <div className="px-3 pt-2 pb-1 text-xs font-bold text-ink-muted uppercase tracking-wider whitespace-nowrap">
              {group.groupLabel}
            </div>
          )}
          {group.items.map((item) => {
            const isActive = item.matchPaths
              ? item.matchPaths.some(
                  (p) => pathname === p || pathname.startsWith(p + "/")
                )
              : pathname === item.href || pathname.startsWith(item.href + "/");
            const theme = getModuleTheme(item.tone);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  if (onCloseMobile) onCloseMobile();
                }}
                className={cn(
                  "group relative flex items-center rounded-button py-2.5 text-sm font-medium transition-colors duration-150 min-h-[44px]",
                  collapsed ? "justify-center px-2" : "justify-between px-3",
                  isActive
                    ? "text-ocean-deep font-bold"
                    : "text-ink-muted hover:text-ink hover:bg-surface-muted/75"
                )}
              >
                {isActive && (
                  <m.span
                    layoutId={`sidebar-active-pill-${idSuffix}`}
                    transition={SPRING_GENTLE}
                    className="absolute inset-0 rounded-button bg-ocean-light/85 border border-ocean-200/80 shadow-1"
                  />
                )}

                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      "w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105",
                      isActive
                        ? theme.iconBg
                        : cn("bg-transparent", theme.text, "opacity-85 group-hover:opacity-100")
                    )}
                  >
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="truncate whitespace-nowrap text-sm">{item.label}</span>
                  )}
                </div>

                {!collapsed && item.badge && (
                  <span
                    className={cn(
                      "relative z-10 text-xs font-bold px-2 py-0.5 rounded-full border shrink-0",
                      theme.bgSoft,
                      theme.text,
                      theme.border
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar (256px expanded / 72px collapsed) */}
      <aside
        className={cn(
          "hidden lg:flex flex-col justify-between shrink-0 bg-surface border-r border-border min-h-[calc(100dvh-4rem)] py-4 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden",
          sidebarCollapsed ? "w-[72px]" : "w-[256px]"
        )}
      >
        {renderLinks(sidebarCollapsed, "desktop")}

        <div className="px-3 pt-4 border-t border-border text-xs text-ink-muted space-y-2.5">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "Mở rộng menu điều hướng" : "Thu gọn menu điều hướng"}
            aria-expanded={!sidebarCollapsed}
            className={cn(
              "w-full min-h-[40px] flex items-center px-2.5 py-2 rounded-button hover:bg-surface-muted text-ink-muted hover:text-ink transition-colors cursor-pointer",
              sidebarCollapsed ? "justify-center" : "justify-between"
            )}
            title={sidebarCollapsed ? "Mở rộng menu" : "Thu gọn menu"}
          >
            {!sidebarCollapsed && (
              <span className="text-xs font-semibold whitespace-nowrap">
                Thu gọn thanh bên
              </span>
            )}
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0 text-ocean-600" />
            ) : (
              <PanelLeftClose className="w-4 h-4 shrink-0" />
            )}
          </button>

          {!sidebarCollapsed && (
            <>
              <div className="px-2 flex items-center justify-between text-xs whitespace-nowrap">
                <span>Năm học:</span>
                <span className="font-mono font-bold text-ocean-deep bg-ocean-light px-2 py-0.5 rounded">
                  2026–2027
                </span>
              </div>
              <div className="px-2 pt-1.5 border-t border-border/60 flex items-center justify-between text-xs whitespace-nowrap">
                <Link href="/chinh-sach-bao-mat" className="hover:text-ocean-600 transition-colors">
                  Bảo mật
                </Link>
                <Link href="/dieu-khoan-su-dung" className="hover:text-ocean-600 transition-colors">
                  Điều khoản
                </Link>
                {role === "STUDENT" && (
                  <Link href="/hoc-sinh/cong-dong" className="hover:text-ocean-600 transition-colors">
                    Cộng đồng
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      <Drawer
        open={mobileOpen}
        onClose={() => onCloseMobile && onCloseMobile()}
        side="left"
        title={<BrandLogo href="/" subtitle="Thầy Nguyên Tin học" size="sm" />}
        widthClass="w-[272px]"
      >
        <div className="py-4">{renderLinks(false, "mobile")}</div>
      </Drawer>
    </>
  );
}
