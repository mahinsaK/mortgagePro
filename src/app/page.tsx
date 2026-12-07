import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { userAgentFromString } from "next/server";
import type { Metadata } from "next";
import { LandingPage } from "@/components/marketing/landing-page";
import { requireActiveCollectorPrincipal } from "@/server/services/collector-auth-service";
import { resolvePrimaryLender } from "@/server/services/lender-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "MortgagePro | Lending operations in clear view",
  description: "Manage borrowers, loans, repayments, and field collections in one lender workspace. Request access to MortgagePro.",
};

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

  return <LandingPage />;
}
