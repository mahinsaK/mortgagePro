import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  collectScannedPaymentAction,
  collectorLogoutAllDevicesAction,
  collectorLogoutAction,
} from "@/features/collectors/server/collector-actions";
import { requireActiveCollectorPrincipal } from "@/server/services/collector-auth-service";
import { CollectorScanner } from "@/features/collectors/components/collector-scanner";
import { SessionKeepAlive } from "@/features/auth/components/session-keep-alive";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";
import { MortgageProMark } from "@/components/brand/mortgagepro-mark";

export const metadata: Metadata = { title: "Collect payment | MortgagePro" };

export const dynamic = "force-dynamic";

export default async function CollectorScanPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; status?: string }>;
}) {
  const session = await requireActiveCollectorPrincipal();
  const { message, status } = await searchParams;

  if (!session) {
    redirect("/collector/login");
  }

  return (
    <main className="min-h-[100dvh] bg-[#eef2f6] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-[#15191f] sm:px-4 sm:py-5">
      <SessionKeepAlive kind="collector" />
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MortgageProMark className="size-8 shrink-0 text-[#2563eb]" />
            <div>
              <p className="text-sm font-medium text-[#526174]">Collector</p>
              <h1 className="text-2xl font-semibold">{session.name}</h1>
            </div>
          </div>
          <div className="grid shrink-0 gap-1.5 sm:flex sm:flex-row">
            <form action={collectorLogoutAction}>
              <PendingSubmitButton
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#cfd8e3] bg-white px-3 text-sm font-semibold text-[#2d3745] disabled:cursor-wait disabled:opacity-70"
                pendingLabel="Logging out…"
              >
                Log out
              </PendingSubmitButton>
            </form>
            <form action={collectorLogoutAllDevicesAction}>
              <PendingSubmitButton
                className="inline-flex min-h-10 items-center justify-center gap-2 px-1 text-xs font-semibold text-[#526174] underline-offset-2 hover:underline disabled:cursor-wait disabled:opacity-70 sm:h-10 sm:rounded-md sm:border sm:border-[#cfd8e3] sm:bg-white sm:px-3 sm:text-sm sm:no-underline"
                pendingLabel="Logging out…"
              >
                Log out all devices
              </PendingSubmitButton>
            </form>
          </div>
        </header>

        <CollectorScanner
          collectAction={collectScannedPaymentAction}
          currency={session.currency}
          message={message}
          status={status}
        />
      </div>
    </main>
  );
}
