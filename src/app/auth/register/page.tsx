import Link from "next/link";
import type { Metadata } from "next";
import { registerLenderAction } from "@/features/auth/server/auth-actions";
import { RegisterLenderForm } from "@/features/auth/components/register-lender-form";
import { RegistrationFollowUpCard } from "@/features/auth/components/registration-follow-up-card";
import {
  AuthPageHeader,
  PublicAuthShell,
} from "@/features/auth/components/public-auth-shell";

export const metadata: Metadata = {
  title: "Request lender access | MortgagePro",
  description: "Request a MortgagePro lender account for your business.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; request?: string; status?: string }>;
}) {
  const { message, request, status } = await searchParams;
  const requestReceived = request === "received" && status === "success";

  return (
    <PublicAuthShell constrainToViewport={!requestReceived} wide>
      <div className={requestReceived ? "mx-auto max-w-2xl" : "mx-auto flex h-full min-h-0 max-w-2xl flex-col"}>
        <AuthPageHeader
          description={requestReceived
            ? "Your account will become available after your request has been reviewed and approved."
            : "Tell us about your business. Your account will be available after it is reviewed and approved."}
          eyebrow="Lender registration"
          title={requestReceived ? "Next steps" : "Request lender access"}
        />

        {requestReceived ? (
          <RegistrationFollowUpCard />
        ) : (
          <RegisterLenderForm
            action={registerLenderAction}
            message={message}
            status={status}
          />
        )}

        <p className="mt-5 shrink-0 text-center text-sm text-[#68758a]">
          {requestReceived ? "Already approved? " : "Already have an account? "}
          <Link
            className="font-semibold text-[#2563eb] underline-offset-4 hover:underline"
            href="/auth/login"
          >
            Sign in
          </Link>
        </p>
      </div>
    </PublicAuthShell>
  );
}
