import Link from "next/link";
import type { Metadata } from "next";
import {
  AuthPageHeader,
  LenderAccessLink,
  PublicAuthShell,
} from "@/features/auth/components/public-auth-shell";

export const metadata: Metadata = {
  title: "Terms of use | MortgagePro",
  description: "Terms for requesting and operating a MortgagePro workspace.",
};

export default function TermsPage() {
  return (
    <PublicAuthShell secondaryAction={<LenderAccessLink />} wide>
      <AuthPageHeader
        description="What MortgagePro provides and what lenders and collectors are responsible for."
        eyebrow="Terms"
        title="Terms of use"
      />

      <div className="mt-6 space-y-5 text-sm leading-6 text-[var(--mp-muted)]">
        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            What MortgagePro provides
          </h2>
          <p className="mt-2">
            MortgagePro provides a workspace for managing borrowers, loans,
            repayments, collectors, and borrower messages. We operate the
            software and its account access. Lenders remain in charge of their
            lending business.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Accounts and collector access
          </h2>
          <p className="mt-2">
            Lender accounts are reviewed before access is granted. Lenders
            decide which collectors can use their workspace and are responsible
            for removing access when it is no longer needed. Collectors may use
            the tools made available by their lender to record payments.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Records and lending decisions
          </h2>
          <p className="mt-2">
            Lenders are responsible for the information they enter, reviewing
            payments and balances, keeping required business records, and
            following the rules that apply to their lending activity.
            MortgagePro does not decide who receives a loan or set its terms.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Responsible messaging
          </h2>
          <p className="mt-2">
            Lenders choose when to send messages, who receives them, and what
            they say. Lenders are responsible for using contact details
            appropriately and obtaining any permission needed to send those
            messages.
          </p>
        </section>

        <section>
          <h2 className="title-3 text-[var(--foreground)]">
            Pilot service
          </h2>
          <p className="mt-2">
            MortgagePro is currently a pilot. Features and availability may
            change as we improve the service.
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
