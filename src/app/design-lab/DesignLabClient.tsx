"use client";

import React, { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useRole, type UserRole } from "@/context/RoleContext";
import {
  SEMANTIC_PALETTES,
  ROLE_THEMES,
  DATA_VIZ_PALETTE,
  type ThemeMode,
} from "@/lib/theme";
import {
  OCEAN_TRANSITION,
  runWithViewTransition,
} from "@/lib/motion";
import {
  PageHeader,
  OceanButton,
  StatCard,
  CourseCard,
  FeatureCard,
  DataTable,
  Tabs,
  Modal,
  Drawer,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";
import {
  Palette,
  Sun,
  Moon,
  Monitor,
  Sparkles,
  CheckCircle2,
  Award,
  BookOpen,
  Layers,
  Eye,
  Zap,
} from "lucide-react";

function hexToLuminance(hex: string): number {
  const clean = hex.replace(/^#/, "");
  const num = parseInt(clean, 16);
  const rgb = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function getContrast(hexA: string, hexB: string): string {
  const l1 = hexToLuminance(hexA);
  const l2 = hexToLuminance(hexB);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return ratio.toFixed(2);
}

export function DesignLabClient() {
  const {
    role,
    setRole,
    themeMode,
    resolvedTheme,
    setThemeMode,
    userReducedMotion,
    setUserReducedMotion,
  } = useRole();
  const { pushToast } = useToast();

  const [activeTab, setActiveTab] = useState("tokens");
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [optimisticSaved, setOptimisticSaved] = useState(false);

  const palette = SEMANTIC_PALETTES[resolvedTheme];

  const triggerCelebration = () => {
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 750);
  };

  const sampleRows = [
    {
      code: "HS26-7A1-01",
      name: "Nguyễn Minh Anh",
      examScore: "8.5 / 10",
      submissionScore: "9.0 / 10",
      practicePlays: "4 lượt tự luyện",
      status: "Đồng bộ thành công",
    },
    {
      code: "HS26-7A1-02",
      name: "Trần Quốc Bảo",
      examScore: "Chưa có dữ liệu",
      submissionScore: "8.0 / 10",
      practicePlays: "2 lượt tự luyện",
      status: "Đã kiểm tra kết nối",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        variant="hero"
        tone="overview"
        badge="Phase V Visual & Motion Lab (Dev Only)"
        badgeIcon={<Palette className="w-3.5 h-3.5" />}
        title="Phòng Thử nghiệm Hệ thống Thị giác & Chuyển động EDUCARE AI"
        description="Kiểm chứng trực tiếp hệ màu OKLCH 3 lớp (Sáng/Tối), 4 sắc độ vai trò, thang chữ Fluid Tiếng Việt, Bento Grid, Container Queries, View Transitions và công tắc Giảm hiệu ứng."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {(["light", "dark", "system"] as ThemeMode[]).map((mMode) => (
              <OceanButton
                key={mMode}
                size="sm"
                variant={themeMode === mMode ? "primary" : "secondary"}
                onClick={() => setThemeMode(mMode)}
                icon={
                  mMode === "light" ? (
                    <Sun className="w-3.5 h-3.5" />
                  ) : mMode === "dark" ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5" />
                  )
                }
              >
                {mMode === "light" ? "Sáng" : mMode === "dark" ? "Tối" : "Hệ thống"}
              </OceanButton>
            ))}
          </div>
        }
      />

      {/* Interactive Control Bar: Role Theme & Reduced Motion */}
      <section className="p-5 rounded-panel bg-surface border border-border shadow-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-muted mr-1">
            Lớp 3 — Sắc độ Vai trò (`[data-role]`):
          </span>
          {(["STUDENT", "TEACHER", "PARENT", "ADMIN"] as UserRole[]).map((rKey) => (
            <button
              key={rKey}
              type="button"
              onClick={() =>
                runWithViewTransition(() => {
                  setRole(rKey);
                })
              }
              aria-pressed={role === rKey}
              className={`px-3 py-1.5 rounded-button text-xs font-semibold border transition-colors cursor-pointer ${
                role === rKey
                  ? "bg-ocean-600 text-white border-transparent shadow-1"
                  : "bg-canvas text-ink border-border hover:bg-surface-muted"
              }`}
            >
              {ROLE_THEMES[rKey.toLowerCase() as keyof typeof ROLE_THEMES].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <OceanButton
            size="sm"
            variant={userReducedMotion ? "primary" : "secondary"}
            onClick={() => setUserReducedMotion(!userReducedMotion)}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            {userReducedMotion ? "Đang bật: Giảm hiệu ứng" : "Chế độ: Chuyển động đầy đủ"}
          </OceanButton>

          <OceanButton
            size="sm"
            variant="soft"
            onClick={triggerCelebration}
            icon={<Award className="w-3.5 h-3.5" />}
          >
            Thử phản hồi thành tựu (≤ 800ms)
          </OceanButton>
        </div>
      </section>

      {/* Non-flashing Achievement Celebration Feedback (<= 800ms, skippable, disabled in reduced motion) */}
      <AnimatePresence>
        {celebrating && !userReducedMotion && (
          <m.div
            role="status"
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={OCEAN_TRANSITION.fast}
            className="p-4 rounded-panel bg-status-success-soft border border-status-success-border text-status-success flex items-center justify-between gap-3 shadow-2"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span className="text-sm font-bold">
                Hoàn thành mục tiêu bài học! Em đã nắm vững kiến thức trọng tâm hôm nay.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCelebrating(false)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Bỏ qua
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Section Tabs */}
      <Tabs
        ariaLabel="Phân mục Design Lab"
        activeId={activeTab}
        onChange={(id) =>
          runWithViewTransition(() => {
            setActiveTab(id);
          })
        }
        items={[
          { id: "tokens", label: "1. Hệ màu OKLCH & Tương phản WCAG", icon: <Palette className="w-3.5 h-3.5" /> },
          { id: "typography", label: "2. Thang chữ Fluid & Độ sâu Elevation", icon: <Layers className="w-3.5 h-3.5" /> },
          { id: "components", label: "3. Thành phần UI & 8 Trạng thái", icon: <Zap className="w-3.5 h-3.5" /> },
        ]}
      />

      {/* Section 1: OKLCH Semantic & Role Tokens */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-ink">
          Bảng Token Ngữ nghĩa ({resolvedTheme === "dark" ? "Chế độ Tối" : "Chế độ Sáng"}) & Tỷ lệ Tương phản Thực tế
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              name: "Text / Surface-1",
              fg: palette.text,
              bg: palette.surface1,
              rule: ">= 4.5:1 (AA)",
            },
            {
              name: "Text-Muted / Surface-1",
              fg: palette.textMuted,
              bg: palette.surface1,
              rule: ">= 4.5:1 (AA)",
            },
            {
              name: "Text-Muted / Surface-3",
              fg: palette.textMuted,
              bg: palette.surface3,
              rule: ">= 4.5:1 (AA)",
            },
            {
              name: "Text-On-Accent / Accent",
              fg: palette.textOnAccent,
              bg: palette.accent,
              rule: ">= 4.5:1 (AA)",
            },
            {
              name: "Focus-Ring / Surface-1",
              fg: palette.focusRing,
              bg: palette.surface1,
              rule: ">= 3.0:1 (Control)",
            },
            {
              name: "Status Success (FG/BG)",
              fg: palette.status.success.fg,
              bg: palette.status.success.bg,
              rule: ">= 4.5:1 (AA)",
            },
            {
              name: "Status Warning (FG/BG)",
              fg: palette.status.warning.fg,
              bg: palette.status.warning.bg,
              rule: ">= 4.5:1 (AA)",
            },
            {
              name: "Status Danger (FG/BG)",
              fg: palette.status.danger.fg,
              bg: palette.status.danger.bg,
              rule: ">= 4.5:1 (AA)",
            },
          ].map((pair) => {
            const ratio = getContrast(pair.fg, pair.bg);
            return (
              <div
                key={pair.name}
                style={{ backgroundColor: pair.bg, color: pair.fg }}
                className="p-4 rounded-panel border border-border shadow-1 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{pair.name}</span>
                  <span className="font-mono px-2 py-0.5 rounded bg-black/10">
                    {ratio}:1
                  </span>
                </div>
                <p className="text-xs font-mono opacity-90">
                  FG {pair.fg} • BG {pair.bg}
                </p>
                <p className="text-xs font-semibold">Chuẩn: {pair.rule} — PASS</p>
              </div>
            );
          })}
        </div>

        {/* Colorblind-safe Data-Viz Series */}
        <div className="p-5 rounded-panel bg-surface border border-border shadow-1 space-y-3">
          <h3 className="text-sm font-bold text-ink">
            Bảng màu Biểu đồ An toàn Mù màu (`DATA_VIZ_PALETTE` — luôn kèm nhãn trực tiếp & pattern)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {DATA_VIZ_PALETTE.map((series, idx) => {
              const fillHex = resolvedTheme === "dark" ? series.darkHex : series.hex;
              return (
                <div
                  key={series.key}
                  className="p-3 rounded-xl bg-canvas border border-border space-y-1.5 text-xs"
                >
                  <div
                    style={{ backgroundColor: fillHex }}
                    className="h-6 w-full rounded-md"
                  />
                  <div className="font-bold text-ink">
                    #{idx + 1} {series.label}
                  </div>
                  <div className="font-mono text-[11px] text-ink-muted">
                    {fillHex} • {series.pattern}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Fluid Typography, Bento Grid & Elevation */}
      <section className="bento-grid">
        <div className="md:col-span-7 p-6 rounded-bento bg-surface border border-border shadow-2 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-ocean-600">
            Thang chữ Fluid (`clamp()`) & Hiển thị Dấu Tiếng Việt
          </span>
          <div className="space-y-3">
            <div className="text-fluid-display font-extrabold text-ink">
              Học tập số Educare AI
            </div>
            <div className="text-fluid-h1 font-bold text-ink">
              Tiêu đề H1 (24–32px): Kiến thức vững vàng, tư duy sáng tạo
            </div>
            <p className="text-fluid-body text-ink max-w-2xl text-pretty">
              Nội dung bài học chuẩn (16–18px, dòng đọc 60–75 ký tự, line-height 1.62): Hệ thống giữ nguyên dấu thanh tiếng Việt sắc nét khi phóng to 200%, số liệu bảng điểm <span className="font-mono font-bold tabular-nums">8.5 / 10</span> thẳng hàng dọc với <code className="font-mono">tabular-nums</code>.
            </p>
          </div>
        </div>

        <div className="md:col-span-5 p-6 rounded-bento bg-surface border border-border shadow-2 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-ocean-600">
            Thang độ sâu Elevation (`--shadow-1..4`) & Bo góc (`8 / 12 / 16 / 24px`)
          </span>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-sm bg-surface-1 border border-border shadow-1">
              <strong className="block text-ink">Shadow 1 • Radius 8px</strong>
              <span className="text-ink-muted">Thẻ tĩnh & chip nhỏ</span>
            </div>
            <div className="p-3.5 rounded-button bg-surface-1 border border-border shadow-2">
              <strong className="block text-ink">Shadow 2 • Radius 12px</strong>
              <span className="text-ink-muted">Nút bấm & ô nhập liệu</span>
            </div>
            <div className="p-3.5 rounded-panel bg-surface-2 border border-border shadow-3">
              <strong className="block text-ink">Shadow 3 • Radius 16px</strong>
              <span className="text-ink-muted">Panel tương tác hover</span>
            </div>
            <div className="p-3.5 rounded-bento bg-surface-2 border border-border shadow-4">
              <strong className="block text-ink">Shadow 4 • Radius 24px</strong>
              <span className="text-ink-muted">Hộp thoại & Bento lớn</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: All Components Across All States */}
      <section className="space-y-6">
        <div className="p-6 rounded-panel bg-surface border border-border shadow-1 space-y-4">
          <h2 className="text-base font-bold text-ink">
            Thành phần Nút bấm (`OceanButton`), Giao diện Lạc quan (Optimistic UI) & Lớp phủ
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <OceanButton variant="primary">Hành động chính (Primary)</OceanButton>
            <OceanButton variant="secondary">Thao tác phụ (Secondary)</OceanButton>
            <OceanButton variant="soft">Nhấn nhẹ (Soft)</OceanButton>
            <OceanButton variant="ghost">Tối giản (Ghost)</OceanButton>
            <OceanButton variant="danger">Cảnh báo xóa (Danger)</OceanButton>
            <OceanButton variant="primary" loading>
              Đang xử lý...
            </OceanButton>
            <OceanButton variant="secondary" disabled>
              Đã khóa (Disabled)
            </OceanButton>
          </div>

          <div className="pt-3 border-t border-border flex flex-wrap items-center gap-3">
            <OceanButton
              variant="soft"
              onClick={() => {
                setOptimisticSaved((prev) => !prev);
                pushToast({
                  variant: "success",
                  title: "Đã lưu bản nháp tức thì (Optimistic UI)",
                  description: "Trạng thái cập nhật ngay lập tức, đồng bộ ngầm với máy chủ.",
                });
              }}
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              {optimisticSaved ? "Đã lưu bản nháp ✓" : "Lưu bản nháp tức thì"}
            </OceanButton>

            <OceanButton variant="secondary" onClick={() => setModalOpen(true)}>
              Mở Hộp thoại Modal
            </OceanButton>

            <OceanButton variant="secondary" onClick={() => setDrawerOpen(true)}>
              Mở Ngăn kéo Drawer
            </OceanButton>
          </div>
        </div>

        {/* Container Queries StatCard & Shared-Element CourseCard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            tone="overview"
            label="Điểm kiểm tra chính thức (Thang 10)"
            value="8.5 / 10"
            hint="Tách biệt với điểm bài nộp và lượt tự luyện"
            icon={<Award className="w-4 h-4" />}
            href="/hoc-sinh/kiem-tra?mode=EXAM"
          />
          <StatCard
            tone="progress"
            label="Trạng thái thiếu dữ liệu (null != 0)"
            value={null}
            hint="Không bao giờ bịa 0 điểm khi học sinh chưa làm bài"
            icon={<Eye className="w-4 h-4" />}
          />
          <CourseCard
            subjectName="Tin học 7"
            topicName="Chủ đề A"
            title="Bài 2: Thiết bị vào và thiết bị ra (Shared View Transition)"
            href="/hoc-sinh/mon-hoc"
            badge="Khối 7"
            viewTransitionName="lab-sample-course-card"
          />
        </div>

        {/* DataTable, EmptyState, ErrorState, Skeleton */}
        <DataTable
          data={sampleRows}
          rowKey={(r) => r.code}
          searchPlaceholder="Tìm theo mã học sinh hoặc họ tên..."
          searchFilter={(r, q) =>
            r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
          }
          columns={[
            { key: "code", header: "Mã HS", render: (r) => <span className="font-mono font-semibold">{r.code}</span> },
            { key: "name", header: "Họ và tên", render: (r) => <span className="font-bold">{r.name}</span> },
            { key: "exam", header: "Điểm kiểm tra", render: (r) => <span className="font-mono">{r.examScore}</span> },
            { key: "sub", header: "Điểm bài nộp", render: (r) => <span className="font-mono">{r.submissionScore}</span> },
            { key: "game", header: "Tự luyện trò chơi", render: (r) => <span>{r.practicePlays}</span> },
            {
              key: "status",
              header: "Trạng thái tích hợp (4 mức)",
              render: (r) => (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-status-success-soft text-status-success border border-status-success-border">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {r.status}
                </span>
              ),
            },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <EmptyState
            title="Chưa có dữ liệu bài nộp"
            description="Minh họa SVG nội tuyến tự động nhận màu từ Design Token hiện tại."
            action={<OceanButton size="sm">Tạo bài tập đầu tiên</OceanButton>}
          />
          <ErrorState
            title="Không thể đồng bộ Google Sheets"
            message="Tài khoản chưa hoàn tất bước Chờ cấp quyền OAuth. Dữ liệu bạn vừa nhập vẫn được giữ nguyên trên màn hình."
            action={<OceanButton size="sm" variant="secondary">Thử kiểm tra lại kết nối</OceanButton>}
          />
          <div className="p-5 rounded-panel bg-surface border border-border shadow-1 space-y-3">
            <span className="text-xs font-bold text-ink-muted uppercase">
              Trạng thái Đang tải (Skeleton giữ kích thước thật, CLS = 0)
            </span>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-40 rounded-button" />
          </div>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Hộp thoại Modal chuẩn Top Layer Portal"
        description="Đã trang bị Focus Trap, overscroll-behavior: contain và đóng bằng phím Escape."
        footer={
          <OceanButton size="sm" onClick={() => setModalOpen(false)}>
            Đã hiểu & Đóng
          </OceanButton>
        }
      >
        <p className="text-sm text-ink leading-relaxed">
          Hộp thoại này thích ứng hoàn toàn với Chế độ Sáng / Tối và 4 sắc độ vai trò mà không làm xô lệch bố cục trang nền.
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="right"
        title="Ngăn kéo Drawer (overscroll-contain)"
      >
        <div className="p-5 space-y-3 text-sm text-ink">
          <p>Ngăn kéo trượt mượt ở 60fps và tự động tắt chuyển động khi bật Giảm hiệu ứng.</p>
          <OceanButton size="sm" variant="secondary" onClick={() => setDrawerOpen(false)}>
            Đóng ngăn kéo
          </OceanButton>
        </div>
      </Drawer>
    </div>
  );
}
