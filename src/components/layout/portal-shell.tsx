"use client";

import { Toaster } from "@/components/ui/toast";
import { CalendarDays, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { findSection } from "@/components/layout/portal-navigation";
import { HeaderActions } from "@/components/layout/header-actions";
import { MobileBottomNavigation } from "@/components/layout/mobile-bottom-navigation";
import { PortalSidebar } from "@/components/layout/portal-sidebar";
import {
  getSystemTheme,
  getThemeServerSnapshot,
  getThemeSnapshot,
  preferencesEvent,
  subscribeToPreferences,
  subscribeToSystemTheme,
  type Theme,
} from "@/components/layout/theme-preference";
import { NotificationOwnerProvider } from "@/features/notifications/components/notification-owner-context";
import { SessionKeepAlive } from "@/features/auth/components/session-keep-alive";

type SidebarState = "collapsed" | "expanded";
type ShellLender = {
  companyName: string;
  email: string;
  contactInfo: string;
  status: string;
};

export function PortalShell({
  children,
  lender,
  notificationOwnerKey,
}: {
  children: React.ReactNode;
  lender: ShellLender | null;
  notificationOwnerKey: string;
}) {
  const sidebar = useSyncExternalStore(
    subscribeToPreferences,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );
  const themePreference = useSyncExternalStore(
    subscribeToPreferences,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme, getSystemThemeServerSnapshot);
  const theme: Theme = themePreference === "system" ? systemTheme : themePreference;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const collapsed = sidebar === "collapsed";
  const current = findSection(usePathname());
  const section = current?.label ?? "Lender workspace";
  const companyName = lender?.companyName ?? "MortgagePro";
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  function openMobileMenu() {
    openerRef.current = document.activeElement as HTMLElement | null;
    setMobileMenuOpen(true);
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      document.documentElement.dataset.theme = "light";
    };
  }, [theme]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const close = () => setMobileMenuOpen(false);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    };
    // A wider window shows the sidebar permanently; the page must not stay inert.
    const desktop = window.matchMedia("(min-width: 1024px)");

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", close);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", close);
      openerRef.current?.focus();
    };
  }, [mobileMenuOpen]);

  function toggleSidebar() {
    window.localStorage.setItem(
      "mortgagepro-sidebar",
      collapsed ? "expanded" : "collapsed",
    );
    window.dispatchEvent(new Event(preferencesEvent));
  }

  return (
    <NotificationOwnerProvider
      key={notificationOwnerKey}
      ownerKey={notificationOwnerKey}
    >
      <SessionKeepAlive kind="lender" />
      <div className="portal-shell min-h-[100dvh] overflow-x-clip text-[#15191f]">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--mp-action)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        href="#main-content"
        inert={mobileMenuOpen}
      >
        Skip to content
      </a>
      {mobileMenuOpen ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      ) : null}
      <PortalSidebar
        closeButtonRef={closeButtonRef}
        collapsed={collapsed}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        onToggle={toggleSidebar}
      />
      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          collapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
        inert={mobileMenuOpen}
      >
        <header className="portal-topbar sticky top-0 z-20 border-b border-[var(--mp-border)] backdrop-blur">
          <div className="mx-auto flex min-h-16 lg:min-h-20 max-w-[var(--mp-page-max)] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:gap-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                aria-label="Open navigation menu"
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] transition hover:bg-[var(--mp-surface-muted)] lg:hidden"
                onClick={openMobileMenu}
                type="button"
              >
                <Menu aria-hidden="true" size={20} />
              </button>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-[var(--foreground)]">{section}</p>
                <p className="truncate text-xs text-[var(--mp-muted)] lg:hidden">{companyName}</p>
                <p className="hidden truncate text-sm text-[var(--mp-muted)] lg:block">{current?.description ? `${companyName} · ${current.description}` : companyName}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 lg:gap-4">
              <p className="hidden items-center gap-2 text-sm text-[var(--mp-muted)] md:flex">
                <CalendarDays aria-hidden="true" size={17} />
                <time suppressHydrationWarning>{formatToday()}</time>
              </p>
              <HeaderActions lender={lender} />
            </div>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="portal-content outline-none mx-auto w-full max-w-[var(--mp-page-max)] px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
      <Toaster />
      <div inert={mobileMenuOpen}>
        <MobileBottomNavigation onOpenMenu={openMobileMenu} />
      </div>
      </div>
    </NotificationOwnerProvider>
  );
}

function formatToday() {
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Colombo",
    weekday: "short",
    year: "numeric",
  }).format(new Date());
}

function getSystemThemeServerSnapshot(): Theme {
  return "light";
}

function getSidebarSnapshot(): SidebarState {
  return window.localStorage.getItem("mortgagepro-sidebar") === "collapsed"
    ? "collapsed"
    : "expanded";
}

function getSidebarServerSnapshot(): SidebarState {
  return "expanded";
}
