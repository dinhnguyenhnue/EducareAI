import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { prisma } from "@/lib/prisma";
import { getCurrentTeacherScope } from "@/lib/teacher-scope-server";
import { classIdFilter } from "@/lib/teacher-scope";
import { TeacherAssignmentsClient } from "./TeacherAssignmentsClient";

export const dynamic = "force-dynamic";

export default async function TeacherAssignmentsPage() {
  let assignments: any[] = [];
  let classes: any[] = [];
  let subjects: any[] = [];
  try {
    const scope = await getCurrentTeacherScope();
    const classWhere = scope.unrestricted ? undefined : { classId: classIdFilter(scope) };
    [assignments, classes, subjects] = await Promise.all([
      prisma.assignment.findMany({
        where: classWhere,
        include: {
          subject: true,
          schoolClass: true,
          submissions: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.schoolClass.findMany({
        where: scope.unrestricted ? undefined : { id: classIdFilter(scope) },
        orderBy: { name: "asc" },
      }),
      prisma.subject.findMany({ orderBy: { name: "asc" } }),
    ]);
  } catch (err) {
    console.warn("Could not load assignments/classes/subjects:", err);
  }

  return (
    <AppShell>
      <TeacherAssignmentsClient
        initialAssignments={assignments}
        classes={classes}
        subjects={subjects}
      />
    </AppShell>
  );
}
