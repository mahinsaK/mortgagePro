import type { Metadata } from "next";
import { NotificationsPageContent } from "@/features/notifications/components/local-notifications";

export const metadata: Metadata = { title: "Notifications | MortgagePro" };

export const dynamic = "force-dynamic";

export default function NotificationsPage() {
  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-semibold md:text-3xl">
          Local advice
        </h1>
      </div>

      <NotificationsPageContent />
    </div>
  );
}
