import Link from "next/link";
import { MortgageProMark } from "@/components/brand/mortgagepro-mark";
import { lenderWhatsAppDisplayNumber, lenderWhatsAppHref } from "@/shared/lender-contact";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BarChart3,
  Check,
  ChevronDown,
  Download,
  HandCoins,
  LayoutDashboard,
  MessageCircle,
  MessageSquareText,
  Plus,
  QrCode,
  Users,
} from "lucide-react";
import { LandingMotion } from "./landing-motion";
import "./landing.css";

const navigation = [
  { href: "#workspace", label: "Workspace" },
  { href: "#collections", label: "Collections" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function LandingPage() {
  return (
    <main className="landing" id="top">
      <LandingMotion />
      <Navbar />
      <HeroSection />
      <Workspace />
      <Collections />
      <FollowUp />
      <HowItWorks />
      <FAQ />
      <CallToAction />
      <Footer />
    </main>
  );
}

function Navbar() {
  return (
    <header className="landing-nav">
      <div className="landing-container landing-nav-inner">
        <Link aria-label="MortgagePro home" className="landing-brand" href="/">
          <span className="landing-brand-mark"><MortgageProMark /></span>
          <span>MortgagePro</span>
        </Link>
        <nav aria-label="Main navigation" className="landing-nav-links">
          {navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
        </nav>
        <div className="landing-nav-actions">
          <Link className="landing-nav-signin" href="/auth/login">Sign in</Link>
          <Link className="landing-button landing-button-small" href="/auth/register">Request access <ArrowUpRight aria-hidden="true" size={16} /></Link>
        </div>
        <details className="landing-mobile-menu">
          <summary aria-label="Open navigation"><span>Menu</span><ChevronDown aria-hidden="true" size={16} /></summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
            <Link href="/auth/login">Sign in</Link>
            <Link href="/auth/register">Request access</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="landing-hero">
      <div className="landing-mesh" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="landing-container landing-hero-inner">
        <div className="landing-hero-copy">
          <p className="landing-kicker">Lender workspace and QR field collections</p>
          <h1 id="hero-title">Your lending operation, in clear view.</h1>
          <p className="landing-hero-description">Manage borrowers, loans, repayments, and field collections from one focused workspace.</p>
          <div className="landing-hero-actions">
            <Link className="landing-button" href="/auth/register">Request lender access <ArrowRight aria-hidden="true" size={18} /></Link>
            <Link className="landing-text-link" href="#workspace">Explore the workspace <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
          <p className="landing-access-note">Lender accounts become available after review and approval.</p>
        </div>
        <figure className="landing-hero-preview">
          <WorkspacePreview />
          <PaymentPreview />
          <figcaption>Illustrative screens with sample data.</figcaption>
        </figure>
      </div>
    </section>
  );
}

const previewNavigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Borrowers", icon: Users },
  { label: "Collectors", icon: HandCoins },
  { label: "Loans", icon: Banknote },
  { label: "Payments", icon: BarChart3 },
  { label: "SMS", icon: MessageSquareText },
];

const previewStats = [
  { label: "Total borrowers", value: "128" },
  { label: "Active loans", value: "94" },
  { label: "Today's collection", value: "LKR 86,500" },
  { label: "Overdue loans", value: "3" },
];

const previewLoans = [
  { borrower: "Sample borrower A", remaining: "LKR 42,000", daily: "LKR 1,500", stage: "active" },
  { borrower: "Sample borrower B", remaining: "LKR 18,750", daily: "LKR 750", stage: "active" },
  { borrower: "Sample borrower C", remaining: "LKR 9,200", daily: "LKR 600", stage: "overdue" },
];

function WorkspacePreview() {
  return (
    <div className="landing-preview" role="img" aria-label="Illustrative lender dashboard showing borrower, loan, collection, and overdue totals above a loans list, using sample data">
      <div className="landing-preview-sidebar">
        <span className="landing-preview-mini-brand">MortgagePro</span>
        {previewNavigation.map(({ label, icon: Icon }, index) => <span className={index === 0 ? "selected" : undefined} key={label}><Icon size={14} /> <b>{label}</b></span>)}
      </div>
      <div className="landing-preview-content">
        <div className="landing-preview-heading"><strong>Dashboard</strong><span>Lender workspace</span></div>
        <div className="landing-preview-metrics">
          {previewStats.map((stat) => <div key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong></div>)}
        </div>
        <div className="landing-preview-table">
          <div className="landing-preview-table-head"><strong>Loans list</strong></div>
          <div className="landing-preview-table-labels"><span>Borrower</span><span>Remaining</span><span>Daily</span><span>Stage</span></div>
          {previewLoans.map((loan) => <div className="landing-preview-row" key={loan.borrower}><span>{loan.borrower}</span><span>{loan.remaining}</span><span>{loan.daily}</span><span className={`landing-status ${loan.stage}`}>{loan.stage}</span></div>)}
        </div>
      </div>
    </div>
  );
}

function PaymentPreview() {
  return (
    <div className="landing-phone" role="img" aria-label="Illustrative collector screen for recording a payment, using sample data">
      <strong>Record payment</strong>
      <p>Enter the amount collected for this loan.</p>
      <span className="landing-phone-label">Payment amount</span>
      <span className="landing-phone-input">1500</span>
      <span className="landing-phone-secondary">Use scheduled amount · LKR 1,500</span>
      <span className="landing-phone-primary">Collect payment</span>
    </div>
  );
}

function Checklist({ items }: { items: string[] }) {
  return <ul className="landing-checklist">{items.map((item) => <li key={item}><Check aria-hidden="true" size={17} /> {item}</li>)}</ul>;
}

function Workspace() {
  return (
    <section aria-labelledby="workspace-title" className="landing-section" id="workspace">
      <div className="landing-container landing-split">
        <div data-landing-reveal>
          <p className="landing-eyebrow">The workspace</p>
          <h2 id="workspace-title">Keep the details connected.</h2>
          <p className="landing-lead">Move from a borrower profile to the loan, then to the payment history without losing the thread.</p>
          <Checklist items={["Searchable borrower profiles", "Balances, daily payment, and end date on each loan", "Overdue loans surfaced on the dashboard", "Borrower and payment data exports"]} />
        </div>
        <div className="landing-visual" data-landing-reveal>
          <div className="landing-card" role="img" aria-label="Illustrative loan record with amount, total paid, remaining balance, and recent payments, using sample data">
            <div className="landing-card-head"><div><small>Loan record</small><strong>Sample borrower A</strong></div><span className="landing-status active">active</span></div>
            <dl className="landing-balance">
              <div><dt>Amount</dt><dd>LKR 90,000</dd></div>
              <div><dt>Total paid</dt><dd>LKR 48,000</dd></div>
              <div><dt>Remaining</dt><dd>LKR 42,000</dd></div>
            </dl>
            <div className="landing-progress"><i /></div>
            <div className="landing-ledger">
              <strong>Recent payments</strong>
              <div><span>Day 32</span><span>LKR 1,500</span></div>
              <div><span>Day 31</span><span>LKR 1,500</span></div>
              <div><span>Day 30</span><span>LKR 1,500</span></div>
            </div>
          </div>
          <div className="landing-export" aria-hidden="true"><Download size={16} /> Export payments</div>
        </div>
      </div>
    </section>
  );
}

function Collections() {
  return (
    <section aria-labelledby="collections-title" className="landing-section landing-dark" id="collections">
      <div className="landing-container landing-split">
        <div data-landing-reveal>
          <p className="landing-eyebrow">Field collections</p>
          <h2 id="collections-title">Scan the loan. Record the payment.</h2>
          <p className="landing-lead">Collectors sign in on their phone, scan a loan QR code, and record a daily or custom payment against the right record.</p>
          <Checklist items={["Separate sign-in for collectors", "QR loan lookup", "Scheduled amount in one tap, or a custom amount"]} />
        </div>
        <ol className="landing-flow" aria-label="Collector workflow" data-landing-reveal>
          <li><QrCode aria-hidden="true" size={22} /><div><strong>Scan the loan QR</strong><span>The matching loan opens on the collector screen.</span></div></li>
          <li><Banknote aria-hidden="true" size={22} /><div><strong>Enter the amount</strong><span>Use the scheduled amount or type what was collected.</span></div></li>
          <li><Check aria-hidden="true" size={22} /><div><strong>Collect payment</strong><span>The payment is recorded on the loan.</span></div></li>
        </ol>
      </div>
    </section>
  );
}

function FollowUp() {
  return (
    <section aria-labelledby="follow-up-title" className="landing-section landing-soft">
      <div className="landing-container landing-split landing-split-reverse">
        <div data-landing-reveal>
          <p className="landing-eyebrow">Borrower follow-up</p>
          <h2 id="follow-up-title">Keep borrowers informed.</h2>
          <p className="landing-lead">Write SMS templates once, then use them for payment messages that carry the borrower&apos;s own details.</p>
          <Checklist items={["Reusable message templates", "Automatic payment messages", "SMS usage alongside your records"]} />
        </div>
        <div className="landing-visual" data-landing-reveal>
          <div className="landing-card" role="img" aria-label="Illustrative SMS payment template with placeholders for borrower name, amount, balance, and company">
            <div className="landing-card-head"><div><small>SMS template</small><strong>Payment received</strong></div><MessageSquareText size={20} /></div>
            <p className="landing-message">Hi <mark>{"{{borrowerName}}"}</mark>, we received <mark>{"{{amount}}"}</mark>. Your remaining balance is <mark>{"{{remainingBalance}}"}</mark>. <mark>{"{{companyName}}"}</mark></p>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { number: "01", title: "Add your borrowers", detail: "Keep contact and business information in a searchable profile." },
    { number: "02", title: "Create and track loans", detail: "Record loan terms and follow balances, status, and payment history." },
    { number: "03", title: "Collect and review", detail: "Record payments in the portal or through the collector QR workflow." },
  ];
  return (
    <section aria-labelledby="how-title" className="landing-section landing-how" id="how-it-works">
      <div className="landing-container"><p className="landing-eyebrow" data-landing-reveal>How it works</p><h2 id="how-title" data-landing-reveal>From first record to final repayment.</h2>
        <ol className="landing-steps">{steps.map((step) => <li data-landing-reveal key={step.number}><span>{step.number}</span><h3>{step.title}</h3><p>{step.detail}</p></li>)}</ol>
      </div>
    </section>
  );
}

function FAQ() {
  const questions = [
    { question: "Who is MortgagePro for?", answer: "MortgagePro is built for lenders managing borrowers, loans, repayments, and collectors in one workspace." },
    { question: "Can collectors record payments in the field?", answer: "Yes. The collector workflow supports QR loan lookup and daily or custom payment entry." },
    { question: "How do I get access?", answer: "Request a lender account. Your account becomes available after it has been reviewed and approved." },
    { question: "Can I export my records?", answer: "Borrower and payment exports are available in the lender portal." },
  ];
  return (
    <section aria-labelledby="faq-title" className="landing-section landing-faq" id="faq"><div className="landing-container landing-faq-grid"><div data-landing-reveal><p className="landing-eyebrow">Common questions</p><h2 id="faq-title">A few things to know.</h2><p>Answers about the lender workspace and access process.</p></div><div className="landing-faq-list" data-landing-reveal>{questions.map((item) => <details key={item.question}><summary><span>{item.question}</span><Plus aria-hidden="true" size={18} /></summary><p>{item.answer}</p></details>)}</div></div></section>
  );
}

function CallToAction() {
  return <section aria-labelledby="cta-title" className="landing-cta"><div className="landing-container landing-cta-inner" data-landing-reveal><div><p className="landing-eyebrow">Ready when you are</p><h2 id="cta-title">Bring your lending work into focus.</h2><p>Request a lender account to start managing your operation in MortgagePro.</p></div><Link className="landing-button" href="/auth/register">Request lender access <ArrowRight aria-hidden="true" size={18} /></Link></div></section>;
}

function Footer() {
  return (
    <footer className="landing-footer" id="contact">
      <div className="landing-container landing-footer-inner">
        <div className="landing-footer-brand">
          <Link className="landing-brand" href="/">
            <span className="landing-brand-mark"><MortgageProMark /></span>
            <span>MortgagePro</span>
          </Link>
          <p>Built for lending operations.</p>
        </div>
        <div className="landing-footer-contact">
          <h2>Need lender access?</h2>
          <p>Submit the request form, then message us to confirm your details and help us review your account.</p>
          <a aria-label={`Message MortgagePro on WhatsApp at ${lenderWhatsAppDisplayNumber} (opens in a new tab)`} href={lenderWhatsAppHref} rel="noopener noreferrer" target="_blank">
            <MessageCircle aria-hidden="true" size={18} />
            <span>WhatsApp {lenderWhatsAppDisplayNumber}</span>
            <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/auth/login">Sign in</Link>
          <Link href="/auth/register">Request access</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
