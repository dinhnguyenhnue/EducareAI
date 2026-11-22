import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import {
  getEffectiveGoogleOAuthConfig,
  getEffectiveGeminiServerConfig,
  getWorkspaceAndGeminiServicesStatus,
  SYSTEM_GEMINI_API_SLOT_CODE,
  SYSTEM_GOOGLE_WORKSPACE_SLOT_CODE,
} from "@/lib/google-workspace";
import { hasServerEncryptionKey } from "@/lib/secret-crypto";
import { DEFAULT_INTEGRATION_SLOTS } from "@/lib/integration-slots";
import { PageHeader, StatCard } from "@/components/ui";
import { IntegrationsDiagnosticsClient } from "@/app/admin/settings/integrations/IntegrationsDiagnosticsClient";
import {
  ShieldCheck,
  Cloud,
  Sparkles,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function UnifiedIntegrationsHubPage() {
  const session = await getServerSession();
  const userId = session?.user?.id || "admin-preview";

  const [oauthConfig, geminiConfig] = await Promise.all([
    getEffectiveGoogleOAuthConfig(),
    getEffectiveGeminiServerConfig(),
  ]);

  const [driveNodesCount, sheetsCount, servicesStatus, dbSlots, userConn] =
    await Promise.all([
      prisma.driveFolderNode.count().catch(() => 0),
      prisma.classTrackingSheet.count().catch(() => 0),
      getWorkspaceAndGeminiServicesStatus(userId).catch(() => []),
      prisma.integrationSlot.findMany({ orderBy: { code: "asc" } }).catch(() => []),
      session?.user?.id
        ? prisma.googleConnection
            .findUnique({ where: { userId: session.user.id } })
            .catch(() => null)
        : Promise.resolve(null),
    ]);

  const gemDbSlots = dbSlots.filter(
    (s) =>
      s.code !== SYSTEM_GOOGLE_WORKSPACE_SLOT_CODE &&
      s.code !== SYSTEM_GEMINI_API_SLOT_CODE
  );

  const integrationSlots =
    gemDbSlots.length > 0
      ? gemDbSlots.map((s) => ({
          slotKey: s.code,
          title: s.name,
          subjectCode: s.subjectCode,
          gradeLevel: s.gradeLevel,
          providerType: s.provider,
          status: s.status,
          externalUrl: s.externalUrl,
        }))
      : DEFAULT_INTEGRATION_SLOTS.map((s) => ({
          slotKey: s.slotCode,
          title: s.title,
          subjectCode: s.subject,
          gradeLevel: s.grade,
          providerType: s.providerType,
          status: s.status,
          externalUrl: s.externalUrl,
        }));

  const hasEncKey = hasServerEncryptionKey();

  // Strictly enforce the 4 verified status vocabulary levels from server data
  const workspaceStatusLabel = !oauthConfig.isConfigured
    ? "Chưa cấu hình (BLOCKED)"
    : userConn?.status === "CONNECTED" && sheetsCount > 0
    ? "Đồng bộ thành công"
    : userConn?.status === "CONNECTED"
    ? "Đã kiểm tra kết nối"
    : "Đã lưu cấu hình • Chờ cấp quyền";

  const geminiStatusLabel = geminiConfig.isConfigured
    ? "Đã lưu cấu hình"
    : "Chế độ Socratic dự phòng (BLOCKED API)";

  const configuredGemSlotsCount = integrationSlots.filter((s) =>
    Boolean(s.externalUrl?.trim())
  ).length;

  return (
    <AppShell>
      <div className="space-y-6 max-w-6xl w-full min-w-0 mx-auto">
        <PageHeader
          variant="card"
          tone="workspace"
          badge="Trung tâm Tích hợp Hệ thống (4 Mức Trạng thái Thực)"
          badgeIcon={<ShieldCheck className="w-3.5 h-3.5" />}
          title="Cấu hình Kết nối Google Workspace, Gemini API & Kỹ năng AI"
          description="Quy trình từng bước dành cho Quản trị nhà trường và Super Admin: Lưu cấu hình (Write-only Secret) → Cấp quyền OAuth → Kiểm tra kết nối → Đồng bộ lớp học."
        />

        {/* Bento Overview of the 3 Core Service Families */}
        <section className="bento-grid">
          <div className="md:col-span-4">
            <StatCard
              tone="workspace"
              label="1. Google Workspace (Drive & Sheets)"
              value={workspaceStatusLabel}
              hint={`${sheetsCount} bảng theo dõi lớp • ${driveNodesCount} thư mục Drive`}
              icon={<Cloud className="w-4 h-4" />}
              valueClassName="text-base font-sans font-bold"
            />
          </div>
          <div className="md:col-span-4">
            <StatCard
              tone="aiTutor"
              label="2. Gemini Server API (Gia sư nội bộ)"
              value={geminiStatusLabel}
              hint={`Mô hình: ${geminiConfig.modelName} • Khóa bảo mật phía server`}
              icon={<Sparkles className="w-4 h-4" />}
              valueClassName="text-base font-sans font-bold"
            />
          </div>
          <div className="md:col-span-4">
            <StatCard
              tone="promptLab"
              label="3. Kỹ năng AI theo môn (Gem / Agent)"
              value={`${configuredGemSlotsCount} / ${integrationSlots.length} khe đã gắn link`}
              hint="Liên kết công cụ ngoài mở tab mới (tách biệt với Gemini API)"
              icon={<FileSpreadsheet className="w-4 h-4" />}
              valueClassName="text-base font-sans font-bold"
            />
          </div>
        </section>

        {/* 4-Level Vocabulary Legend */}
        <div className="p-4 rounded-panel bg-surface border border-border shadow-1 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-ink">
            {hasEncKey ? (
              <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-status-warning shrink-0" />
            )}
            <span>
              Từ vựng trạng thái chuẩn:{" "}
              <strong>1. Đã lưu cấu hình</strong> →{" "}
              <strong>2. Chờ cấp quyền</strong> →{" "}
              <strong>3. Đã kiểm tra kết nối</strong> →{" "}
              <strong>4. Đồng bộ thành công</strong>
            </span>
          </div>
          <span className="font-mono text-ink-muted">
            Mã hóa máy chủ (APP_ENCRYPTION_KEY):{" "}
            <strong className={hasEncKey ? "text-status-success" : "text-status-warning"}>
              {hasEncKey ? "AES-256-GCM Sẵn sàng" : "Chưa đặt khóa"}
            </strong>
          </span>
        </div>

        {/* Step-by-Step Interactive Configuration & Diagnostics */}
        <IntegrationsDiagnosticsClient
          initialServices={servicesStatus}
          integrationSlots={integrationSlots}
          hasEncryptionKey={hasEncKey}
          initialOauthState={{
            isConfigured: oauthConfig.isConfigured,
            source: oauthConfig.source,
            hasClientSecret: Boolean(oauthConfig.clientSecret),
            accountMode: oauthConfig.accountMode,
          }}
          initialGeminiState={{
            isConfigured: geminiConfig.isConfigured,
            source: geminiConfig.source,
            hasApiKey: Boolean(geminiConfig.apiKey),
            modelName: geminiConfig.modelName,
          }}
        />
      </div>
    </AppShell>
  );
}
