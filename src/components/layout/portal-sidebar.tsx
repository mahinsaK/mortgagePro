"use client";

import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/features/auth/server/auth-actions";
import { MortgageProMark } from "@/components/brand/mortgagepro-mark";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";
import { ChevronLeft, ChevronRight, LogOut, Settings2, X } from "lucide-react";
import type { Ref } from "react";
import { findSection, navGroups } from "@/components/layout/portal-navigation";

export function PortalSidebar({
  closeButtonRef,
  collapsed,
  mobileOpen,
  onMobileClose,
  onToggle,
}: {
  closeButtonRef: Ref<HTMLButtonElement>;
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const activeHref = findSection(pathname)?.href;

  return (
    <aside
      aria-label="Lender navigation"
      className={`portal-sidebar fixed left-0 top-0 z-40 flex h-[100dvh] w-[min(19rem,calc(100vw-2rem))] flex-col border-r border-[var(--mp-border)] bg-white pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-2xl transition duration-200 motion-reduce:transition-none lg:z-30 lg:h-screen lg:translate-x-0 lg:pb-0 lg:pt-0 lg:shadow-none lg:transition-[width] ${
        // Hidden, not just off screen, so a closed menu cannot be reached by keyboard.
        mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full lg:visible"
      } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
    >
      <div className={`flex min-h-20 items-center justify-between gap-3 border-b border-[#dfe5ec] px-4 ${collapsed ? "lg:gap-1 lg:px-1" : ""}`}>
        <div className="flex min-w-0 items-center gap-2">
          <MortgageProMark className={`size-8 shrink-0 text-[#2563eb] ${collapsed ? "lg:size-7" : ""}`} />
          <div className={collapsed ? "lg:sr-only" : ""}>
            <p className="text-[17px] font-bold tracking-tight text-[var(--foreground)]">MortgagePro</p>
            <p className="mt-0.5 text-xs font-medium text-[#657386]">Lender workspace</p>
          </div>
        </div>
        <button
          aria-label="Close navigation menu"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#cfd8e3] text-[#2d3745] lg:hidden"
          onClick={onMobileClose}
          ref={closeButtonRef}
          type="button"
        >
          <X aria-hidden="true" size={18} />
        </button>
        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#cfd8e3] text-[#2d3745] transition hover:bg-[#f8fafc] focus:outline-none focus:ring-2 focus:ring-[#dbeafe] lg:flex ${collapsed ? "lg:h-9 lg:w-9" : ""}`}
          onClick={onToggle}
          type="button"
        >
          {collapsed ? (
            <ChevronRight aria-hidden="true" size={18} />
          ) : (
            <ChevronLeft aria-hidden="true" size={18} />
          )}
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
        {navGroups.map((group, index) => (
          <div className={index > 0 ? `mt-4 ${collapsed ? "lg:mt-2 lg:border-t lg:border-[var(--mp-border)] lg:pt-2" : ""}` : ""} key={group.label}>
            <p className={`mb-1.5 px-3 text-xs font-semibold text-[var(--mp-muted)] ${collapsed ? "lg:sr-only" : ""}`}>{group.label}</p>
            {group.items.map((item) => {
              const isActive = activeHref === item.href;
              const Icon = item.icon;

              return (
                <Link
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`mb-0.5 flex h-11 items-center rounded-xl text-sm transition-colors lg:h-10 ${
                    collapsed ? "px-3 lg:justify-center lg:px-0" : "px-3"
                  } ${
                    isActive
                      ? "bg-[var(--mp-nav-active)] font-semibold text-[var(--mp-primary-strong)]"
                      : "font-medium text-[var(--mp-muted)] hover:bg-[var(--mp-surface-muted)] hover:text-[var(--foreground)]"
                  }`}
                  href={item.href}
                  key={item.href}
                  onClick={onMobileClose}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon aria-hidden="true" className="shrink-0" size={18} />
                  <span className={collapsed ? "ml-3 lg:sr-only" : "ml-3"}>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-auto border-t border-[#dfe5ec] p-3">
        <Link aria-current={pathname === "/settings" ? "page" : undefined} className={`mb-1 flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors hover:bg-[#f1f5f9] ${pathname === "/settings" ? "bg-[var(--mp-nav-active)] text-[#1d4ed8]" : "text-[#425066]"} ${collapsed ? "lg:justify-center" : ""}`} href="/settings" onClick={onMobileClose} title={collapsed ? "Settings" : undefined}>
          <Settings2 aria-hidden="true" className="shrink-0" size={18} />
          <span className={collapsed ? "ml-3 lg:sr-only" : "ml-3"}>Settings</span>
        </Link>
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <button aria-label="Sign out" className={`flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-medium text-[var(--mp-signout-text)] transition-colors hover:bg-[var(--mp-signout-hover)] ${collapsed ? "lg:justify-center" : ""}`} title={collapsed ? "Sign out" : undefined} type="button">
              <LogOut aria-hidden="true" className="shrink-0" size={18} />
              <span className={collapsed ? "ml-3 lg:sr-only" : "ml-3"}>Sign out</span>
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0f172a]/50" />
            <Dialog.Content className="fixed inset-x-4 top-1/2 z-50 mx-auto w-[min(26rem,calc(100vw-2rem))] -translate-y-1/2 rounded-2xl border border-[var(--mp-border)] bg-[var(--mp-surface)] p-6 text-[var(--foreground)] shadow-2xl">
              <Dialog.Title className="text-xl font-semibold">Sign out of MortgagePro?</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm leading-6 text-[var(--mp-muted)]">You can sign in again to continue managing your lending workspace.</Dialog.Description>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Dialog.Close asChild><button className="min-h-11 rounded-lg border border-[var(--mp-border)] px-4 text-sm font-semibold" type="button">Stay signed in</button></Dialog.Close>
                <form action={logoutAction}>
                  <PendingSubmitButton className="min-h-11 w-full rounded-lg bg-[#b91c1c] px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70 sm:w-auto" pendingLabel="Signing out…">Sign out</PendingSubmitButton>
                </form>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </aside>
  );
}
