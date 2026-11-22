import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader, StatCard } from "@/components/ui";
import { AdminSchoolTabs } from "@/components/admin/AdminSchoolTabs";
import { prisma } from "@/lib/prisma";
import { Layers, Users, Calendar, FileSpreadsheet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminClassesPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  if (resolvedParams.tab === "mon-hoc") {
    redirect("/quan-tri/mon-hoc");
  }

  const academicYears = await prisma.academicYear.findMany({
    orderBy: { startYear: "desc" },
  });

  const classes = await prisma.schoolClass.findMany({
    include: {
      academicYear: true,
      homeroomTeacher: { include: { user: true } },
      students: { include: { user: true } },
      assignments: true,
    },
    orderBy: [{ gradeLevel: "asc" }, { name: "asc" }],
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          variant="card"
          tone="overview"
          badge="Academic Structure"
          badgeIcon={<Layers className="w-3.5 h-3.5" />}
          title="Quản lý Năm học, Khối & Lớp học"
          description={`Danh sách các khối lớp thực tế trong CSDL (Năm học ${academicYears[0]?.name || "2026-2027"}).`}
          actions={
            <Link
              href="/quan-tri/nguoi-dung?nhap=excel"
              className="px-4 py-2.5 rounded-xl bg-ocean-600 text-white text-xs font-semibold hover:bg-ocean-700 shadow-sm transition-colors flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Nhập thêm học sinh từ Excel</span>
            </Link>
          }
        />

        <AdminSchoolTabs />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[6, 7, 8].map((grade) => {
            const gradeClasses = classes.filter((c) => c.gradeLevel === grade);
            const totalStudents = gradeClasses.reduce(
              (acc, c) => acc + c.students.length,
              0
            );
            return (
              <StatCard
                key={grade}
                tone="overview"
                label={`Khối ${grade} THCS`}
                value={`${gradeClasses.length} lớp • ${totalStudents} học sinh`}
                hint={`Lớp: ${gradeClasses.map((c) => c.name).join(", ") || "Chưa có lớp"}`}
                icon={<Layers className="w-4 h-4" />}
              />
            );
          })}
        </div>

        <div className="rounded-2xl bg-surface border border-border shadow-card overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-canvas border-b border-border text-ink font-bold">
                <th className="py-3 px-4">Tên Lớp</th>
                <th className="py-3 px-4">Khối</th>
                <th className="py-3 px-4">Năm học</th>
                <th className="py-3 px-4">Giáo viên Chủ nhiệm</th>
                <th className="py-3 px-4">Sĩ số thực tế (CSDL)</th>
                <th className="py-3 px-4">Bài tập đã giao</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {classes.map((c) => (
                <tr key={c.id} className="hover:bg-canvas/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-ocean-600">
                    Lớp {c.name}
                  </td>
                  <td className="py-3.5 px-4 text-ink">Khối {c.gradeLevel}</td>
                  <td className="py-3.5 px-4 font-mono text-ink-muted">
                    {c.academicYear.name}
                  </td>
                  <td className="py-3.5 px-4 text-ink">
                    {c.homeroomTeacher?.user.fullName || "Chưa phân công"}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-ink">
                    {c.students.length} học sinh
                  </td>
                  <td className="py-3.5 px-4 font-mono text-ink-muted">
                    {c.assignments.length} bài tập
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

