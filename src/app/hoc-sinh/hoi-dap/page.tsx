import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { MessagingCenter } from "@/components/messaging/MessagingCenter";

export const dynamic = "force-dynamic";

export default function HoiDapPage() {
  return (
    <AppShell>
      <MessagingCenter portal="student" />
    </AppShell>
  );
}
