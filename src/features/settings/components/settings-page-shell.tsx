import type { ReactNode } from "react";
import { logoutAllLenderDevicesAction } from "@/features/auth/server/auth-actions";
import { LenderPasswordForm } from "@/features/settings/components/lender-password-form";
import { ThemeSettings } from "@/features/settings/components/theme-settings";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";

/**
 * Settings page layout, shared by the page and its route placeholder. Only the
 * business details need data; every other section is usable straight away.
 */
export function SettingsPageShell({ profile }: { profile: ReactNode }) {
  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Lender profile</h1>
      </div>

      <section className="portal-card max-w-3xl p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Business details</h2>
        </div>
        {profile}
      </section>

      <section className="portal-card mt-5 max-w-3xl p-4 sm:mt-6 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Password</h2>
          <p className="mt-2 text-sm text-[#657386]">
            Changing your password signs this account out on every device.
          </p>
        </div>

        <LenderPasswordForm />
      </section>

      <section className="portal-card mt-5 max-w-3xl p-4 sm:mt-6 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Theme</h2>
          <p className="mt-2 text-sm text-[#657386]">
            Saved on this device. System follows your device setting.
          </p>
        </div>

        <ThemeSettings />
      </section>

      <section className="portal-card mt-5 max-w-3xl p-4 sm:mt-6 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold">Log out everywhere</h2>
            <p className="mt-2 text-sm text-[#657386]">
              Close your lender session on this device and every other device.
            </p>
          </div>
          <form action={logoutAllLenderDevicesAction}>
            <PendingSubmitButton
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#dc2626] px-4 text-sm font-semibold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
              pendingLabel="Signing out…"
            >
              Log out all devices
            </PendingSubmitButton>
          </form>
        </div>
      </section>
    </div>
  );
}
