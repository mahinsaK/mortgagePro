import {
  Banknote,
  BarChart3,
  CalendarDays,
  HandCoins,
  LayoutDashboard,
  MessageSquareText,
  Users,
} from "lucide-react";

export const navGroups = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", description: "Monitor loans and daily collections", href: "/dashboard/lender", icon: LayoutDashboard }],
  },
  {
    label: "Lending",
    items: [
      { label: "Borrowers", description: "Borrower profiles and contacts", href: "/borrowers", icon: Users },
      { label: "Loans", description: "All loans and their balances", href: "/loans", icon: Banknote },
    ],
  },
  {
    label: "Collections",
    items: [
      { label: "Payments", description: "Recorded repayments", href: "/payments", icon: BarChart3 },
      { label: "Daily collections", description: "What was collected on a day", href: "/payments/daily", icon: CalendarDays },
      { label: "Collectors", description: "Field staff and their access", href: "/collectors", icon: HandCoins },
    ],
  },
  {
    label: "Messaging",
    items: [{ label: "SMS", description: "Messages to borrowers", href: "/sms", icon: MessageSquareText }],
  },
];

// Pages that are reached from outside the main navigation list.
const otherSections = [
  { label: "Settings", description: "Business and account details", href: "/settings" },
  { label: "Notifications", description: "Advice and alerts", href: "/notifications" },
];

/** The most specific section for a path, so a nested route highlights only itself. */
export function findSection(pathname: string) {
  return [...navGroups.flatMap((group) => group.items), ...otherSections]
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
