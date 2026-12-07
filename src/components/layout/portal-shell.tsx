"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { findSection } from "@/components/layout/portal-navigation";
import { HeaderActions } from "@/components/layout/header-actions";
import { MobileBottomNavigation } from "@/components/layout/mobile-bottom-navigation";
import { PortalSidebar } from "@/components/layout/portal-sidebar";
import { NotificationOwnerProvider } from "@/features/notifications/components/notification-owner-context";
import { SessionKeepAlive } from "@/features/auth/components/session-keep-alive";

type Theme = "light" | "dark";
type ThemePreference = Theme | "system";
type SidebarState = "collapsed" | "expanded";
type ShellLender = {
  companyName: string;
  email: string;
  contactInfo: string;
  status: string;
};
const preferencesEvent = "mortgagepro-preferences-change";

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
  const section = findSection(usePathname())?.label ?? "Lender workspace";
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

  function changeTheme(next: ThemePreference) {
    document.documentElement.dataset.theme = next === "system" ? getSystemTheme() : next;
    window.localStorage.setItem("mortgagepro-theme", next);
    window.dispatchEvent(new Event(preferencesEvent));
  }

  return (
    <NotificationOwnerProvider
      key={notificationOwnerKey}
      ownerKey={notificationOwnerKey}
    >
      <SessionKeepAlive kind="lender" />
      <div className="portal-shell min-h-[100dvh] overflow-x-clip text-[#15191f]">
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
          <div className="mx-auto flex min-h-16 max-w-[var(--mp-page-max)] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:gap-4 lg:px-8">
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
                <p className="truncate text-xs font-medium text-[var(--mp-muted)]">
                  {lender?.companyName ?? "MortgagePro"}
                </p>
                <p className="truncate text-base font-semibold text-[var(--foreground)]">{section}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <HeaderActions
                lender={lender}
                onChangeTheme={changeTheme}
                theme={theme}
                themePreference={themePreference}
              />
            </div>
          </div>
        </header>
        <main className="portal-content mx-auto w-full max-w-[var(--mp-page-max)] px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
      <div inert={mobileMenuOpen}>
        <MobileBottomNavigation onOpenMenu={openMobileMenu} />
      </div>
      </div>
    </NotificationOwnerProvider>
  );
}

function subscribeToPreferences(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(preferencesEvent, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(preferencesEvent, callback);
  };
}

function getThemeSnapshot(): ThemePreference {
  const savedTheme = window.localStorage.getItem("mortgagepro-theme");
  return savedTheme === "dark" || savedTheme === "light" ? savedTheme : "system";
}

function getThemeServerSnapshot(): ThemePreference {
  return "system";
}

function subscribeToSystemTheme(callback: () => void) {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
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
