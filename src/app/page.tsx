import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { userAgentFromString } from "next/server";
import { WavyBackground } from "@/components/velora/wavy-background";
import { requireActiveCollectorPrincipal } from "@/server/services/collector-auth-service";
import { resolvePrimaryLender } from "@/server/services/lender-service";

export const dynamic = "force-dynamic";

export default async function Home() {
  const userAgent = (await headers()).get("user-agent") ?? "";
  const deviceType = userAgentFromString(userAgent).device.type;
  const prefersCollectorLogin =
    deviceType === "mobile" || deviceType === "tablet";

  if (prefersCollectorLogin) {
    const collector = await requireActiveCollectorPrincipal();

    if (collector) {
      redirect("/collector/scan");
    }
  }

  const lenderAuth = await resolvePrimaryLender();

  if (lenderAuth.status === "authenticated") {
    redirect("/dashboard/lender");
  }

  if (lenderAuth.status === "invalid" || lenderAuth.status === "inactive") {
    redirect("/auth/session/clear");
  }

  if (lenderAuth.status === "unavailable") {
    redirect("/auth/unavailable");
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background">
      <WavyBackground />
      <h1 className="relative text-3xl font-semibold tracking-tight">
        Landing page
      </h1>
    </main>
  );
}
