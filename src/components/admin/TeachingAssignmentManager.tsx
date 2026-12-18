"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import { OceanButton, useToast } from "@/components/ui";

export interface TeachingAssignmentRow {
  id: string;
  classId: string;
  className: string;
  teacherProfileId: string;
  teacherName: string;
  subjectLabel: string | null;
}

interface Props {
  classes: { id: string; name: string; homeroomTeacherName: string | null }[];
  teachers: { id: string; fullName: string; specialization: string }[];
  assignments: TeachingAssignmentRow[];
}

/**
 * Bảng phân công giáo viên bộ môn theo lớp.
 * Giáo viên chỉ xem và chấm dữ liệu của lớp chủ nhiệm + các lớp được phân công ở đây.
 */
export function TeachingAssignmentManager({ classes, teachers, assignments }: Props) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [classId, setClassId] = useState("");
  const [teacherProfileId, setTeacherProfileId] = useState("");
  const [subjectLabel, setSubjectLabel] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/teaching-assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast({ title: "Chưa lưu được", description: data.error || "Lỗi không xác định.", variant: "error" });
        return false;
      }
      pushToast({ title: "Đã lưu phân công", description: data.message, variant: "success" });
      startTransition(() => router.refresh());
      return true;
    } catch {
      pushToast({ title: "Mất kết nối", description: "Vui lòng thử lại.", variant: "error" });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!classId || !teacherProfileId) return;
    const ok = await send({ action: "ASSIGN", classId, teacherProfileId, subjectLabel });
    if (ok) {
      setTeacherProfileId("");
      setSubjectLabel("");
    }
  }

  const byClass = new Map<string, TeachingAssignmentRow[]>();
  for (const a of assignments) {
    const list = byClass.get(a.classId) || [];
    list.push(a);
    byClass.set(a.classId, list);
  }

  const disabled = busy || isPending;

  return (
    <section
      aria-labelledby="teaching-assignment-heading"
      className="rounded-2xl bg-surface border border-border shadow-card p-6 space-y-5"
    >
      <div>
        <h2 id="teaching-assignment-heading" className="text-base font-bold text-ink">
          Phân công giáo viên bộ môn
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          Giáo viên chỉ xem, giao bài và chấm bài cho lớp mình chủ nhiệm hoặc được phân công dạy tại đây.
        </p>
      </div>

      <form onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <label className="flex flex-col gap-1 text-sm text-ink">
          <span className="font-semibold">Lớp</span>
          <select
            required
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="rounded-xl border border-border bg-canvas px-3 py-2.5 text-base md:text-sm"
          >
            <option value="">Chọn lớp…</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                Lớp {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink">
          <span className="font-semibold">Giáo viên</span>
          <select
            required
            value={teacherProfileId}
            onChange={(e) => setTeacherProfileId(e.target.value)}
            className="rounded-xl border border-border bg-canvas px-3 py-2.5 text-base md:text-sm"
          >
            <option value="">Chọn giáo viên…</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName} ({t.specialization})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink">
          <span className="font-semibold">Môn dạy (không bắt buộc)</span>
          <input
            value={subjectLabel}
            onChange={(e) => setSubjectLabel(e.target.value)}
            maxLength={60}
            placeholder="Tin học"
            className="rounded-xl border border-border bg-canvas px-3 py-2.5 text-base md:text-sm"
          />
        </label>
        <OceanButton type="submit" disabled={disabled || !classId || !teacherProfileId} icon={<UserPlus className="w-4 h-4" />}>
          Phân công
        </OceanButton>
      </form>

      {teachers.length === 0 ? (
        <p className="text-sm text-ink-muted">Chưa có tài khoản giáo viên nào trong hệ thống.</p>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-canvas border-b border-border text-ink font-bold">
              <th scope="col" className="py-3 px-4">Lớp</th>
              <th scope="col" className="py-3 px-4">Chủ nhiệm</th>
              <th scope="col" className="py-3 px-4">Giáo viên bộ môn được phân công</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {classes.map((c) => {
              const rows = byClass.get(c.id) || [];
              return (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-bold text-ocean-600">Lớp {c.name}</td>
                  <td className="py-3 px-4 text-ink">{c.homeroomTeacherName || "Chưa phân công"}</td>
                  <td className="py-3 px-4">
                    {rows.length === 0 ? (
                      <span className="text-ink-muted">Chưa có</span>
                    ) : (
                      <ul className="flex flex-wrap gap-2">
                        {rows.map((r) => (
                          <li
                            key={r.id}
                            className="inline-flex items-center gap-1.5 rounded-full bg-ocean-50 text-ocean-700 border border-ocean-100 pl-3 pr-1 py-1"
                          >
                            <span>
                              {r.teacherName}
                              {r.subjectLabel ? ` • ${r.subjectLabel}` : ""}
                            </span>
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() =>
                                send({ action: "UNASSIGN", classId: r.classId, teacherProfileId: r.teacherProfileId })
                              }
                              aria-label={`Gỡ phân công ${r.teacherName} khỏi lớp ${c.name}`}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-ocean-100 disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
