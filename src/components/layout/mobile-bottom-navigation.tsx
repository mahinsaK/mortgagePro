"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  BarChart3,
  LayoutDashboard,
  Menu,
  Users,
} from "lucide-react";

const primaryItems = [
  { label: "Dashboard", href: "/dashboard/lender", icon: LayoutDashboard },
  { label: "Borrowers", href: "/borrowers", icon: Users },
  { label: "Loans", href: "/loans", icon: Banknote },
  { label: "Payments", href: "/payments", icon: BarChart3 },
];

export function MobileBottomNavigation({
  onOpenMenu,
}: {
  onOpenMenu: () => void;
}) {
  const pathname = usePathname();

  // "More" stands in for every page that has no tab of its own.
  const moreActive = !primaryItems.some((item) => isActivePath(pathname, item.href));

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="mobile-bottom-navigation fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-[2rem] border border-[var(--mp-border)] bg-[color-mix(in_srgb,var(--mp-surface)_97%,transparent)] p-1.5 shadow-[0_12px_32px_rgb(15_23_42/0.18)] backdrop-blur-xl lg:hidden"
    >
      <div className="grid grid-cols-5">
        {primaryItems.map((item) => {
          const active = isActivePath(pathname, item.href);

          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={itemClass}
              href={item.href}
              key={item.href}
            >
              <TabContent active={active} icon={item.icon} label={item.label} />
            </Link>
          );
        })}
        <button
          aria-label="Open all navigation options"
          className={itemClass}
          onClick={onOpenMenu}
          type="button"
        >
          <TabContent active={moreActive} icon={Menu} label="More" />
        </button>
      </div>
    </nav>
  );
}

const itemClass =
  "flex min-h-13 min-w-0 flex-col items-center justify-center gap-0.5 rounded-3xl focus-visible:outline-2 focus-visible:outline-[#2563eb]";

function TabContent({
  active,
  icon: Icon,
  label,
}: {
  active: boolean;
  icon: typeof Menu;
  label: string;
}) {
  return (
    <>
      <span
        className={`flex h-8 w-12 max-w-full items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none ${
          active ? "bg-[#2563eb] text-white shadow-[0_4px_12px_rgb(37_99_235/0.35)]" : "text-[var(--mp-muted)]"
        }`}
      >
        <Icon aria-hidden="true" size={19} strokeWidth={active ? 2.3 : 2} />
      </span>
      <span
        className={`max-w-full truncate text-[11px] ${
          active ? "font-semibold text-[var(--foreground)]" : "font-medium text-[var(--mp-muted)]"
        }`}
      >
        {label}
      </span>
    </>
  );
}

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard/lender") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
