import React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getServerSession } from "@/lib/auth";
import { DesignLabClient } from "./DesignLabClient";

export const dynamic = "force-dynamic";

export default async function DesignLabPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  if (process.env.NODE_ENV === "production") {
    const session = await getServerSession();
    if (!session?.isSuperAdmin || sp.preview !== "dev") {
      notFound();
    }
  }

  return (
    <AppShell>
      <DesignLabClient />
    </AppShell>
  );
}
