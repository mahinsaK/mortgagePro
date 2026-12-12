import type { Metadata } from "next";
import { NotificationsPageShell } from "@/features/notifications/components/notifications-page-shell";

export const metadata: Metadata = { title: "Notifications | MortgagePro" };

export const dynamic = "force-dynamic";

export default function NotificationsPage() {
  return <NotificationsPageShell />;
}
