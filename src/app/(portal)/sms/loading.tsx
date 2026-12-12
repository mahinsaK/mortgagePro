import { FeatureMaintenanceCover } from "@/components/maintenance/feature-maintenance-cover";
import { SmsPageShell, SmsToolsSkeleton } from "@/features/sms/components/sms-page-shell";
import { getFeatureAvailability } from "@/shared/feature-availability";

export default function Loading() {
  const availability = getFeatureAvailability("sms");
  if (!availability.available) {
    return <FeatureMaintenanceCover {...availability} />;
  }

  return (
    <SmsPageShell>
      <SmsToolsSkeleton />
    </SmsPageShell>
  );
}
