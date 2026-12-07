import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BellRing,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  LayoutDashboard,
  MessageSquareText,
  QrCode,
  UsersRound,
} from "lucide-react";
import { HeroRays } from "./hero-rays";
import { LandingMotion } from "./landing-motion";
import "./landing.css";

const navigation = [
  { href: "#workspace", label: "Workspace" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function LandingPage() {
  return (
    <main className="landing" id="top">
      <LandingMotion />
      <Navbar />
      <HeroSection />
      <ProductSection />
      <Features />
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
          <span className="landing-brand-mark" aria-hidden="true"><Banknote size={20} /></span>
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
      <div className="landing-hero-glow" aria-hidden="true" />
      <HeroRays />
      <div className="landing-hero-beams" aria-hidden="true"><span /><span /><span /></div>
      <div className="landing-container landing-hero-inner">
        <div className="landing-hero-copy">
          <p className="landing-kicker"><span className="landing-kicker-dot" /> A clearer way to run lending</p>
          <h1 id="hero-title">Your lending operation, in clear view.</h1>
          <p className="landing-hero-description">Manage borrowers, loans, repayments, and field collections from one focused workspace.</p>
          <div className="landing-hero-actions">
            <Link className="landing-button" href="/auth/register">Request lender access <ArrowRight aria-hidden="true" size={18} /></Link>
            <Link className="landing-text-link" href="#workspace">Explore the workspace <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
          <p className="landing-access-note">Lender accounts become available after review and approval.</p>
        </div>
        <div className="landing-hero-preview"><WorkspacePreview /></div>
      </div>
      <div className="landing-hero-bottom" aria-hidden="true" />
    </section>
  );
}

function WorkspacePreview() {
  return (
    <div className="landing-preview" aria-label="Illustrative preview of the MortgagePro lender workspace">
      <div className="landing-preview-top"><span className="landing-preview-dots"><i /><i /><i /></span><span>MortgagePro / Lender workspace</span><span className="landing-preview-live">Workspace preview</span></div>
      <div className="landing-preview-body">
        <aside aria-hidden="true" className="landing-preview-sidebar">
          <span className="landing-preview-mini-brand"><Banknote size={17} /> MP</span>
          <span className="selected"><LayoutDashboard size={15} /> Overview</span>
          <span><UsersRound size={15} /> Borrowers</span>
          <span><Banknote size={15} /> Loans</span>
          <span><QrCode size={15} /> Collectors</span>
        </aside>
        <div className="landing-preview-content">
          <div className="landing-preview-heading"><div><small>LENDER DASHBOARD</small><strong>Business overview</strong></div><span>Today</span></div>
          <div className="landing-preview-metrics">
            <div><span>Borrowers</span><UsersRound size={17} /><strong>Profiles</strong></div>
            <div><span>Active loans</span><Banknote size={17} /><strong>Balances</strong></div>
            <div><span>Collections</span><QrCode size={17} /><strong>Payments</strong></div>
          </div>
          <div className="landing-preview-table">
            <div className="landing-preview-table-head"><strong>Loan records</strong><span>Search and review</span></div>
            <div className="landing-preview-table-labels"><span>Borrower</span><span>Loan status</span><span>Balance</span></div>
            <div><span>Borrower 01</span><span className="landing-status">Active</span><span>••••••</span></div>
            <div><span>Borrower 02</span><span className="landing-status">Active</span><span>••••••</span></div>
            <div><span>Borrower 03</span><span className="landing-status muted">Overdue</span><span>••••••</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductSection() {
  return (
    <section aria-labelledby="workspace-title" className="landing-section landing-product-section" id="workspace">
      <div className="landing-container landing-product-grid" data-landing-reveal>
        <div><p className="landing-eyebrow">THE WORKSPACE</p><h2 id="workspace-title">Keep the details connected.</h2></div>
        <p>Move from a borrower profile to the loan, then to the payment history without losing the thread. The preview above uses illustrative, masked records.</p>
      </div>
      <div className="landing-container landing-capability-strip" aria-label="MortgagePro workflows" data-landing-reveal>
        <span><UsersRound size={18} /> Borrower records</span>
        <span><Banknote size={18} /> Loan tracking</span>
        <span><QrCode size={18} /> QR collections</span>
        <span><MessageSquareText size={18} /> SMS tools</span>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section aria-labelledby="features-title" className="landing-section landing-feature-section" id="features">
      <div className="landing-container">
        <div className="landing-section-intro" data-landing-reveal><p className="landing-eyebrow">BUILT FOR THE DAILY WORK</p><h2 id="features-title">One system across the lending cycle.</h2><p>Each workflow is designed around the records your team uses every day.</p></div>
        <div className="landing-feature-grid">
          <article className="landing-feature landing-feature-primary" data-landing-reveal>
            <div className="landing-feature-icon"><LayoutDashboard size={21} /></div>
            <div><h3>See the whole operation</h3><p>Review borrowers, active loans, collections, and overdue loans from the lender dashboard.</p></div>
            <div className="landing-feature-visual" aria-hidden="true"><span>Business overview</span><div><i /><i /><i /><i /></div><em>From overview to detail</em></div>
          </article>
          <article className="landing-feature" data-landing-reveal>
            <div className="landing-feature-icon"><QrCode size={21} /></div><h3>Support field collections</h3><p>Collectors can scan a loan QR code and record a daily or custom payment.</p>
            <div className="landing-feature-tag"><Check size={14} /> QR loan lookup</div>
          </article>
          <article className="landing-feature" data-landing-reveal>
            <div className="landing-feature-icon"><BellRing size={21} /></div><h3>Stay on top of follow-up</h3><p>Use SMS tools and notification activity alongside your borrower and payment records.</p>
            <div className="landing-feature-tag"><MessageSquareText size={14} /> Communication tools</div>
          </article>
          <article className="landing-feature landing-feature-wide" data-landing-reveal>
            <div className="landing-feature-icon"><Download size={21} /></div><div><h3>Take your records with you</h3><p>Export borrower and payment data when you need to review it outside the portal.</p></div>
            <div className="landing-export-visual" aria-hidden="true"><span>Borrowers.csv <ArrowUpRight size={15} /></span><span>Payments.csv <ArrowUpRight size={15} /></span></div>
          </article>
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
      <div className="landing-container"><p className="landing-eyebrow" data-landing-reveal>HOW IT WORKS</p><h2 id="how-title" data-landing-reveal>From first record to final repayment.</h2>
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
    <section aria-labelledby="faq-title" className="landing-section landing-faq" id="faq"><div className="landing-container landing-faq-grid"><div data-landing-reveal><p className="landing-eyebrow">COMMON QUESTIONS</p><h2 id="faq-title">A few things to know.</h2><p>Answers about the lender workspace and access process.</p></div><div className="landing-faq-list" data-landing-reveal>{questions.map((item) => <details key={item.question}><summary><span>{item.question}</span><CircleHelp aria-hidden="true" size={18} /></summary><p>{item.answer}</p></details>)}</div></div></section>
  );
}

function CallToAction() {
  return <section aria-labelledby="cta-title" className="landing-cta"><div className="landing-container landing-cta-inner" data-landing-reveal><div><p className="landing-eyebrow">READY WHEN YOU ARE</p><h2 id="cta-title">Bring your lending work into focus.</h2><p>Request a lender account to start managing your operation in MortgagePro.</p></div><Link className="landing-button" href="/auth/register">Request lender access <ArrowRight aria-hidden="true" size={18} /></Link></div></section>;
}

function Footer() {
  return <footer className="landing-footer"><div className="landing-container landing-footer-inner"><Link className="landing-brand" href="/"><span className="landing-brand-mark" aria-hidden="true"><Banknote size={18} /></span><span>MortgagePro</span></Link><nav aria-label="Footer navigation"><Link href="/auth/login">Sign in</Link><Link href="/auth/register">Request access</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav><span>Built for lending operations.</span></div></footer>;
}
