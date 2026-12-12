import { LinesSkeleton } from "@/components/ui/section-skeletons";
import { SettingsPageShell } from "@/features/settings/components/settings-page-shell";

export default function Loading() {
  return <SettingsPageShell profile={<LinesSkeleton label="Loading business details…" />} />;
}
