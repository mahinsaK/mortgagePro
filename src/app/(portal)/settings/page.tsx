import type { Metadata } from "next";
import { logoutAllLenderDevicesAction } from "@/features/auth/server/auth-actions";
import { getPrimaryLender } from "@/server/services/lender-service";
import { LenderProfileForm } from "@/features/settings/components/lender-profile-form";
import { LenderPasswordForm } from "@/features/settings/components/lender-password-form";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";
import { ThemeSettings } from "@/features/settings/components/theme-settings";
import { PageSection } from "@/components/ui/page-section";
import { LinesSkeleton } from "@/components/ui/section-skeletons";

export const metadata: Metadata = { title: "Settings | MortgagePro" };

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Lender profile</h1>
      </div>

      <section className="portal-card max-w-3xl p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Business details</h2>
        </div>
        <PageSection
          errorTitle="Business details could not load"
          fallback={<LinesSkeleton label="Loading business details…" />}
        >
          <ProfileSection />
        </PageSection>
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

async function ProfileSection() {
  const lender = await getPrimaryLender();
  const contact = parseContactInfo(lender?.contactInfo ?? "");

  return (
    <LenderProfileForm
      address={contact.address}
      companyName={lender?.companyName ?? ""}
      currency={lender?.currency ?? "LKR"}
      email={lender?.email ?? ""}
      phone={contact.phone}
      status={formatStatus(lender?.status)}
    />
  );
}

function formatStatus(status: string | undefined) {
  if (!status) {
    return "Unknown";
  }

  return `${status.charAt(0).toUpperCase()}${status.slice(1)}`;
}

function parseContactInfo(value: string) {
  if (!value) {
    return { phone: "", address: "" };
  }

  try {
    const parsed = JSON.parse(value) as Record<string, string>;
    return {
      phone: parsed.phone ?? "",
      address: parsed.address ?? parsed.area ?? "",
    };
  } catch {
    return { phone: value, address: "" };
  }
}
