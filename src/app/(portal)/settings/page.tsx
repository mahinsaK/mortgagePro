import type { Metadata } from "next";
import { getPrimaryLender } from "@/server/services/lender-service";
import { LenderProfileForm } from "@/features/settings/components/lender-profile-form";
import { PageSection } from "@/components/ui/page-section";
import { LinesSkeleton } from "@/components/ui/section-skeletons";
import { SettingsPageShell } from "@/features/settings/components/settings-page-shell";

export const metadata: Metadata = { title: "Settings | MortgagePro" };

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <SettingsPageShell
      profile={
        <PageSection
          errorTitle="Business details could not load"
          fallback={<LinesSkeleton label="Loading business details…" />}
        >
          <ProfileSection />
        </PageSection>
      }
    />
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
