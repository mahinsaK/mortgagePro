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
    items: [{ label: "Dashboard", href: "/dashboard/lender", icon: LayoutDashboard }],
  },
  {
    label: "Lending",
    items: [
      { label: "Borrowers", href: "/borrowers", icon: Users },
      { label: "Loans", href: "/loans", icon: Banknote },
    ],
  },
  {
    label: "Collections",
    items: [
      { label: "Payments", href: "/payments", icon: BarChart3 },
      { label: "Daily collections", href: "/payments/daily", icon: CalendarDays },
      { label: "Collectors", href: "/collectors", icon: HandCoins },
    ],
  },
  {
    label: "Messaging",
    items: [{ label: "SMS", href: "/sms", icon: MessageSquareText }],
  },
];

// Pages that are reached from outside the main navigation list.
const otherSections = [
  { label: "Settings", href: "/settings" },
  { label: "Notifications", href: "/notifications" },
];

/** The most specific section for a path, so a nested route highlights only itself. */
export function findSection(pathname: string) {
  return [...navGroups.flatMap((group) => group.items), ...otherSections]
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
