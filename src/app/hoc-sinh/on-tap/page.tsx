import React, { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StudentLearningTabs } from "@/components/materials/StudentLearningTabs";
import ReviewStudio from "../../giao-vien/on-tap/ReviewStudio";

export default function Page() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Suspense fallback={null}>
          <StudentLearningTabs />
        </Suspense>
        <ReviewStudio student />
      </div>
    </AppShell>
  );
}
