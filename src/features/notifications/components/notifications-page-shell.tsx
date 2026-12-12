import { NotificationsPageContent } from "@/features/notifications/components/local-notifications";

/**
 * Notifications page, shared by the page and its route placeholder. The advice
 * is worked out in the browser, so the placeholder can show the real content.
 */
export function NotificationsPageShell() {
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
