import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { prisma } from "@/lib/prisma";
import { getSgkTeacherTemplates } from "@/lib/sgk-tin-hoc-library";
import { TeacherLessonsClient } from "./TeacherLessonsClient";

export const dynamic = "force-dynamic";

export default async function TeacherLessonsPage() {
  let lessons: any[] = [];
  let topics: any[] = [];
  let subjects: any[] = [];
  try {
    [lessons, topics, subjects] = await Promise.all([
      prisma.lesson.findMany({
        include: {
          topic: { include: { subject: true } },
          teacher: { include: { user: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.topic.findMany({
        include: { subject: true },
        orderBy: { orderIndex: "asc" },
      }),
      prisma.subject.findMany({
        select: { id: true, name: true, gradeLevel: true },
        orderBy: [{ gradeLevel: "asc" }, { name: "asc" }],
      }),
    ]);
  } catch (err) {
    console.warn("Could not load lessons/topics:", err);
  }

  const sgkTemplates = getSgkTeacherTemplates();

  return (
    <AppShell>
      <TeacherLessonsClient
        initialLessons={lessons}
        topics={topics}
        subjects={subjects}
        sgkTemplates={sgkTemplates}
      />
    </AppShell>
  );
}

