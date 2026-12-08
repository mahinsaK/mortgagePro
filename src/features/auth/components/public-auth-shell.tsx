import Link from "next/link";
import { MortgageProMark } from "@/components/brand/mortgagepro-mark";
import {
  BarChart3,
  Building2,
  UsersRound,
  WalletCards,
} from "lucide-react";

export function PublicAuthShell({
  aside,
  children,
  constrainToViewport = false,
  secondaryAction,
  wide = false,
}: {
  aside?: React.ReactNode;
  children: React.ReactNode;
  constrainToViewport?: boolean;
  secondaryAction?: React.ReactNode;
  wide?: boolean;
}) {
  const width = aside
    ? "max-w-none"
    : wide
      ? "max-w-3xl"
      : "max-w-[480px]";

  const contentMaxWidth = wide && !aside ? "max-w-2xl" : aside ? "max-w-[470px]" : "max-w-[420px]";

  return (
    <main className={`relative flex flex-col overflow-hidden text-[var(--foreground)] ${
      constrainToViewport ? "h-dvh min-h-0 justify-start" : "min-h-[100dvh] justify-center"
    } ${
      aside
        ? "bg-white"
        : "bg-[var(--background)] px-4 py-[max(1.25rem,env(safe-area-inset-top))] sm:px-6 sm:py-8 lg:px-10"
    }`}>
      {!aside ? (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-32 size-80 rounded-full bg-[#dbeafe]/50 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-28 size-96 rounded-full bg-[#e0e7ff]/40 blur-3xl" />
        </>
      ) : null}

      <div className={`relative mx-auto w-full ${width} ${constrainToViewport ? "flex min-h-0 flex-1 flex-col" : ""}`}>
        <header className={`flex min-h-11 flex-wrap items-center justify-between gap-2 sm:gap-3 ${
          aside ? "px-5 py-5 sm:px-8 lg:hidden" : "mb-5 sm:mb-6"
        }`}>
          <AuthBrand />
          {aside && secondaryAction ? <span className="md:hidden">{secondaryAction}</span> : secondaryAction}
        </header>

        <section
          className={`overflow-hidden ${constrainToViewport ? "flex min-h-0 flex-1 flex-col" : ""} ${
            aside
              ? "bg-transparent lg:grid lg:min-h-[100dvh] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
              : "rounded-2xl border border-[var(--mp-border)] bg-[var(--mp-surface)] shadow-[0_20px_50px_rgba(15,23,42,0.12)]"
          }`}
        >
          {aside}
          <div
            className={`p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 ${constrainToViewport ? "flex min-h-0 flex-1 flex-col" : ""} ${
              aside ? "lg:flex lg:items-center lg:px-10 lg:py-8 xl:px-14" : ""
            }`}
          >
            <div className={`mx-auto w-full ${contentMaxWidth} ${constrainToViewport ? "min-h-0 flex-1" : ""}`}>{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}

export function AuthBrand({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      aria-label="MortgagePro home"
      className={`inline-flex min-h-11 items-center gap-2.5 ${inverted ? "text-white" : "text-[var(--foreground)]"}`}
      href="/"
    >
      <span className={`flex size-10 items-center justify-center rounded-xl sm:size-11 ${inverted ? "bg-white" : "bg-[#eef4ff]"}`}>
        <MortgageProMark className="size-8 text-[#2563eb] sm:size-9" />
      </span>
      <span className="text-lg font-bold tracking-[-0.03em] sm:text-xl">
        MortgagePro
      </span>
    </Link>
  );
}

export function AuthPageHeader({
  description,
  eyebrow,
  prominent = false,
  title,
}: {
  description: React.ReactNode;
  eyebrow: string;
  prominent?: boolean;
  title: string;
}) {
  return (
    <div>
      <p className={prominent ? "text-sm font-semibold text-[var(--mp-primary)]" : "text-xs font-bold uppercase tracking-[0.18em] text-[var(--mp-primary)]"}>
        {eyebrow}
      </p>
      <h1
        className={`mt-2.5 leading-tight text-[var(--foreground)] ${
          prominent ? "text-4xl font-light tracking-[-0.04em] lg:text-[2.75rem]" : "text-2xl font-bold tracking-[-0.03em] sm:text-[1.75rem]"
        }`}
      >
        {title}
      </h1>
      <p className="mt-2 text-sm leading-6 text-[var(--mp-muted)] sm:text-base">
        {description}
      </p>
    </div>
  );
}

export function AuthStatus({
  message,
  status,
}: {
  message?: string;
  status?: string;
}) {
  if (!message) return null;
  const isError = status === "error";

  return (
    <p
      aria-live={isError ? "assertive" : "polite"}
      className={`rounded-xl border px-3.5 py-3 text-sm font-medium ${
        isError
          ? "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          : "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]"
      }`}
      role={isError ? "alert" : "status"}
    >
      {message}
    </p>
  );
}

export function LoginOverviewPanel() {
  return (
    <aside className="hidden min-w-0 flex-col justify-between gap-10 bg-[#0c1a3a] bg-[radial-gradient(ellipse_80%_55%_at_100%_0%,rgba(37,99,235,0.55),transparent_70%),radial-gradient(ellipse_70%_45%_at_0%_100%,rgba(124,108,240,0.3),transparent_70%)] px-10 py-8 text-white lg:flex xl:px-16">
      <div><AuthBrand inverted /></div>

      <div className="max-w-[560px]">
        <h2 className="text-4xl font-light leading-[1.08] tracking-[-0.04em] text-balance xl:text-[3.25rem]">
          Keep your lending operations in view.
        </h2>
        <p className="mt-4 max-w-[460px] text-base leading-7 text-[#bfcbe6] text-pretty">
          Manage borrowers, review loans, and follow collections from one
          organized workspace.
        </p>

        <ul className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5 px-5">
          <OverviewItem
            icon={<UsersRound aria-hidden="true" size={18} />}
            text="Borrower and collector management"
            detail="Keep your lending contacts organized."
          />
          <OverviewItem
            icon={<WalletCards aria-hidden="true" size={18} />}
            text="Loan and payment tracking"
            detail="Review loans, payments, and balances."
          />
          <OverviewItem
            icon={<BarChart3 aria-hidden="true" size={18} />}
            text="Daily collection visibility"
            detail="See today's collections at a glance."
          />
        </ul>
      </div>

      <nav aria-label="Legal" className="flex gap-6 text-sm text-[#bfcbe6]">
        <Link className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9ebcff]" href="/privacy">Privacy</Link>
        <Link className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9ebcff]" href="/terms">Terms</Link>
      </nav>
    </aside>
  );
}

export function LenderAccessLink() {
  return (
    <Link
      className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--mp-border)] bg-[var(--mp-surface)] px-3 text-xs font-semibold text-[var(--foreground)] shadow-sm transition hover:bg-[var(--mp-surface-muted)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2563eb]/15 sm:px-4 sm:text-sm"
      href="/auth/login"
    >
      <Building2 aria-hidden="true" size={15} />
      Lender login
    </Link>
  );
}

function OverviewItem({ icon, text, detail }: { icon: React.ReactNode; text: string; detail: string }) {
  return (
    <li className="flex items-center gap-4 py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#9ebcff]">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{text}</span>
        <span className="block text-sm text-[#bfcbe6]">{detail}</span>
      </span>
    </li>
  );
}
