import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { PageSection } from "@/components/ui/page-section";
import { getPrimaryLender } from "@/server/services/lender-service";
import { getSmsManagementData } from "@/features/sms/server/sms-management-service";
import { getSmsUsageAndHistory } from "@/features/sms/server/sms-sending-service";
import { SmsWorkbench } from "@/features/sms/components/sms-workbench";
import { SmsPageShell, SmsToolsSkeleton } from "@/features/sms/components/sms-page-shell";
import { FeatureMaintenanceCover } from "@/components/maintenance/feature-maintenance-cover";
import { getFeatureAvailability } from "@/shared/feature-availability";

export const metadata: Metadata = { title: "SMS | MortgagePro" };

export const dynamic = "force-dynamic";

export default async function SmsPage({
  searchParams,
}: {
  searchParams: Promise<{
    count?: string;
    message?: string;
    phone?: string;
    status?: string;
  }>;
}) {
  const availability = getFeatureAvailability("sms");
  if (!availability.available) {
    return <FeatureMaintenanceCover {...availability} />;
  }

  const { count, message, phone, status } = await searchParams;
  return (
    <SmsPageShell>
      <PageSection errorTitle="SMS tools could not load" fallback={<SmsToolsSkeleton />}>
        <SmsSection count={count} message={message} phone={phone} status={status} />
      </PageSection>
    </SmsPageShell>
  );
}

async function SmsSection(props: { count?: string; message?: string; phone?: string; status?: string }) {
  const lender = await getPrimaryLender();
  const management = lender ? await getSmsManagementData(lender.id) : null;
  const reporting =
    lender && management
      ? await getSmsUsageAndHistory(
          lender.id,
          management.account?.monthlyQuota ?? 0,
        )
      : null;

  return (
    <SmsWorkbench
      {...props}
      management={management}
      reporting={reporting}
      requestIds={{
        all: randomUUID(),
        selected: randomUUID(),
      }}
    />
  );
}
