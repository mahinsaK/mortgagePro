import Link from "next/link";
import type { Metadata } from "next";
import {
  AuthPageHeader,
  LenderAccessLink,
  PublicAuthShell,
} from "@/features/auth/components/public-auth-shell";

export const metadata: Metadata = {
  title: "Privacy policy | MortgagePro",
  description:
    "How MortgagePro uses information to provide its lending workspace.",
};

export default function PrivacyPage() {
  return (
    <PublicAuthShell secondaryAction={<LenderAccessLink />} wide>
      <AuthPageHeader
        description="How we use information to provide and protect your workspace."
        eyebrow="Privacy"
        title="Privacy policy"
      />

      <div className="mt-6 space-y-5 text-sm leading-6 text-[var(--mp-muted)]">
        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Information in the workspace
          </h2>
          <p className="mt-2">
            Lenders add borrower details, loan terms, payment records, and
            collector information. MortgagePro uses these records to show the
            lender&apos;s work and support daily lending tasks.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Access to your workspace
          </h2>
          <p className="mt-2">
            Account information is used to sign people in and give them access
            to the right workspace. Lenders manage access for their collectors.
            We use sign-in cookies to keep users signed in.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Messages and service providers
          </h2>
          <p className="mt-2">
            When a lender sends a borrower message, the recipient&apos;s number
            and message are shared with a delivery service so the message can
            be sent. Other service providers help us operate MortgagePro.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Questions about borrower records
          </h2>
          <p className="mt-2">
            The lender who manages a borrower record is responsible for keeping
            it accurate and deciding when to contact that borrower. For a
            question about a record or message, contact the lender that manages
            it.
          </p>
        </section>
      </div>

      <div className="mt-8 border-t border-[var(--mp-border)] pt-5">
        <Link
          className="button-sm inline-flex min-h-11 items-center text-[var(--mp-primary)] underline-offset-4 hover:underline"
          href="/"
        >
          Back to MortgagePro home
        </Link>
      </div>
    </PublicAuthShell>
  );
}
