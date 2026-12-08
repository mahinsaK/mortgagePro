import { CheckCircle2, ExternalLink, MessageCircle } from "lucide-react";
import {
  lenderWhatsAppDisplayNumber,
  lenderWhatsAppHref,
} from "@/shared/lender-contact";

/** The next step after a lender request has been saved. */
export function RegistrationFollowUpCard() {
  return (
    <section aria-labelledby="request-received-title" className="mt-7 rounded-2xl border border-[var(--mp-border)] bg-[var(--mp-surface-muted)] p-5 sm:p-6" role="status">
      <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl bg-[var(--mp-success-bg)] text-[var(--mp-success-text)]">
        <CheckCircle2 size={22} />
      </span>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-[var(--foreground)]" id="request-received-title">
        Your request was received
      </h2>
      <p className="mt-2 text-sm leading-6 text-[var(--mp-muted)]">
        Your lender account is pending review. You can message us on WhatsApp to confirm your business details and help us review your request promptly.
      </p>

      <div className="mt-5 rounded-xl border border-[var(--mp-border)] bg-[var(--mp-surface)] p-4">
        <div className="flex items-start gap-3">
          <MessageCircle aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--mp-primary)]" size={20} />
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">Follow up on WhatsApp</p>
            <p className="mt-1 text-sm leading-6 text-[var(--mp-muted)]">
              The message is prewritten. Add your business name before sending so we can find your request.
            </p>
          </div>
        </div>
        <a
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] sm:w-auto"
          href={lenderWhatsAppHref}
          rel="noopener noreferrer"
          target="_blank"
        >
          Message {lenderWhatsAppDisplayNumber}
          <ExternalLink aria-hidden="true" size={16} />
        </a>
      </div>
    </section>
  );
}
