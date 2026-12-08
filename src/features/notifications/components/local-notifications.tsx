"use client";

import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  ChevronRight,
  CircleAlert,
  Info,
  RefreshCw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  LocalNotificationItem,
  LocalNotificationResponse,
} from "@/features/notifications/domain/dto";
import { useNotificationOwnerKey } from "@/features/notifications/components/notification-owner-context";
import {
  markNotificationsRead,
  readNotificationCache,
  readNotificationReadState,
  writeNotificationCache,
  type NotificationReadState,
} from "@/features/notifications/lib/local-notification-state";

const PREVIEW_COUNT = 4;

export function NotificationPopover() {
  const notifications = useLocalNotifications(false);
  const [open, setOpen] = useState(false);
  const hidden = notifications.items.length - PREVIEW_COUNT;

  return (
    <Popover.Root
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          void notifications.load();
        }
      }}
      open={open}
    >
      <Popover.Trigger asChild>
        <button
          aria-label="Notifications"
          className="relative flex size-11 items-center justify-center rounded-full border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] transition hover:bg-[var(--mp-surface-muted)] data-[state=open]:border-[var(--mp-primary)] lg:size-10"
          title="Notifications"
          type="button"
        >
          <Bell aria-hidden="true" size={18} strokeWidth={2} />
          {notifications.unreadCount > 0 ? (
            <span className="absolute -right-1.5 -top-1.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#dc2626] px-1 text-[10px] font-bold text-white">
              {notifications.unreadCount > 9 ? "9+" : notifications.unreadCount}
            </span>
          ) : null}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        {/* Header and footer stay put; only the list scrolls on short screens. */}
        <Popover.Content
          align="end"
          aria-label="Notifications"
          className="z-50 flex max-h-[min(34rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] shadow-2xl"
          collisionPadding={12}
          sideOffset={10}
        >
          <NotificationHeader
            isLoading={notifications.isLoading}
            onMarkAllRead={notifications.markAllRead}
            onRefresh={() => void notifications.load(true)}
            unreadCount={notifications.unreadCount}
          />
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <NotificationStatus
              className="mx-4 my-3"
              error={notifications.error}
              hasCachedData={notifications.hasCachedData}
              hasLoaded={notifications.hasLoaded}
              isLoading={notifications.isLoading}
              isStale={notifications.isStale}
            />
            <NotificationList
              items={notifications.items.slice(0, PREVIEW_COUNT)}
              onRead={(id) => {
                notifications.markRead(id);
                setOpen(false);
              }}
              readState={notifications.readState}
            />
            {notifications.hasLoaded &&
            !notifications.isLoading &&
            !notifications.error &&
            notifications.items.length === 0 ? (
              <EmptyNotifications />
            ) : null}
          </div>
          <Link
            className="flex min-h-12 shrink-0 items-center justify-center border-t border-[var(--mp-border)] text-sm font-semibold text-[var(--mp-primary)] transition hover:bg-[var(--mp-surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--mp-primary)]"
            href="/notifications"
            onClick={() => setOpen(false)}
          >
            {hidden > 0 ? `View all (${hidden} more)` : "View all"}
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function NotificationsPageContent() {
  const notifications = useLocalNotifications(true);

  return (
    <section className="portal-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-[var(--mp-border)] p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
        <div>
          <h2 className="text-lg font-semibold">Action centre</h2>
          <p className="mt-1 text-sm text-[#657386]">
            Calculated from your current lending records. Nothing is saved.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--mp-border)] px-3 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--mp-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={notifications.unreadCount === 0}
            onClick={notifications.markAllRead}
            type="button"
          >
            <CheckCheck aria-hidden="true" size={16} />
            Mark all read
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-3 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={notifications.isLoading}
            onClick={() => void notifications.load(true)}
            type="button"
          >
            <RefreshCw
              aria-hidden="true"
              className={notifications.isLoading ? "animate-spin" : ""}
              size={16}
            />
            Refresh
          </button>
        </div>
      </div>

      <div>
        <NotificationStatus
          className="m-4"
          error={notifications.error}
          hasCachedData={notifications.hasCachedData}
          hasLoaded={notifications.hasLoaded}
          isLoading={notifications.isLoading}
          isStale={notifications.isStale}
        />
        <NotificationList
          items={notifications.items}
          onRead={notifications.markRead}
          readState={notifications.readState}
        />
        {notifications.hasLoaded &&
        !notifications.isLoading &&
        !notifications.error &&
        notifications.items.length === 0 ? (
          <EmptyNotifications />
        ) : null}
      </div>
    </section>
  );
}

function useLocalNotifications(autoLoad: boolean) {
  const ownerKey = useNotificationOwnerKey();
  const [response, setResponse] = useState<LocalNotificationResponse | null>(null);
  const [readState, setReadState] = useState<NotificationReadState>({});
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef<Promise<void> | null>(null);

  const load = useCallback(
    async (force = false) => {
      if (requestRef.current) {
        return requestRef.current;
      }

      const request = (async () => {
        const cache = readNotificationCache(window.localStorage, ownerKey);

        if (cache) {
          setResponse(cache.response);
          setIsStale(!cache.isFresh);
          setHasLoaded(true);
        }

        if (!force && cache?.isFresh) {
          setError("");
          return;
        }

        setIsLoading(true);
        setError("");

        try {
          const now = new Date();
          const params = new URLSearchParams({
            localDate: toLocalDate(now),
            timezoneOffsetMinutes: String(now.getTimezoneOffset()),
          });
          const apiResponse = await fetch(`/api/notifications?${params}`, {
            cache: "no-store",
          });
          const data = (await apiResponse.json()) as
            | LocalNotificationResponse
            | { error?: string };

          if (!apiResponse.ok || !("items" in data)) {
            throw new Error(
              "error" in data && data.error
                ? data.error
                : "Notifications could not be loaded.",
            );
          }

          if (data.ownerKey !== ownerKey) {
            throw new Error("Notification account changed. Please refresh.");
          }

          writeNotificationCache(window.localStorage, data);
          setResponse(data);
          setIsStale(false);
        } catch (loadError) {
          setIsStale(Boolean(cache));
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Notifications could not be loaded.",
          );
        } finally {
          setHasLoaded(true);
          setIsLoading(false);
        }
      })();

      requestRef.current = request;

      try {
        await request;
      } finally {
        requestRef.current = null;
      }
    },
    [ownerKey],
  );

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      const cache = readNotificationCache(window.localStorage, ownerKey);
      setReadState(readNotificationReadState(window.localStorage, ownerKey));

      if (cache) {
        setResponse(cache.response);
        setIsStale(!cache.isFresh);
        setHasLoaded(true);
      }

      if (autoLoad) {
        void load();
      }
    }, 0);

    return () => window.clearTimeout(hydrationTimer);
  }, [autoLoad, load, ownerKey]);

  const items = useMemo(() => response?.items ?? [], [response]);
  const unreadCount = useMemo(
    () => items.filter((item) => !readState[item.id]).length,
    [items, readState],
  );

  function markRead(notificationId: string) {
    setReadState((current) =>
      markNotificationsRead(
        window.localStorage,
        ownerKey,
        current,
        [notificationId],
      ),
    );
  }

  function markAllRead() {
    setReadState((current) =>
      markNotificationsRead(
        window.localStorage,
        ownerKey,
        current,
        items.map((item) => item.id),
      ),
    );
  }

  return {
    error,
    hasCachedData: Boolean(response),
    hasLoaded,
    isLoading,
    isStale,
    items,
    load,
    markAllRead,
    markRead,
    readState,
    unreadCount,
  };
}

const iconButtonClass =
  "flex size-10 items-center justify-center rounded-full text-[var(--mp-muted)] transition hover:bg-[var(--mp-surface-muted)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--mp-primary)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";

function NotificationHeader({
  isLoading,
  onMarkAllRead,
  onRefresh,
  unreadCount,
}: {
  isLoading: boolean;
  onMarkAllRead: () => void;
  onRefresh: () => void;
  unreadCount: number;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--mp-border)] py-2 pl-4 pr-2">
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="text-base font-semibold">Notifications</h2>
        {unreadCount > 0 ? (
          <span className="rounded-full bg-[var(--mp-info-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--mp-info-text)]">
            {unreadCount} unread
          </span>
        ) : null}
      </div>
      <div className="flex shrink-0">
        <button
          aria-label="Mark all notifications as read"
          className={iconButtonClass}
          disabled={unreadCount === 0}
          onClick={onMarkAllRead}
          title="Mark all read"
          type="button"
        >
          <CheckCheck aria-hidden="true" size={17} />
        </button>
        <button
          aria-label="Refresh notifications"
          className={iconButtonClass}
          disabled={isLoading}
          onClick={onRefresh}
          title="Refresh"
          type="button"
        >
          <RefreshCw
            aria-hidden="true"
            className={isLoading ? "animate-spin" : ""}
            size={16}
          />
        </button>
      </div>
    </div>
  );
}

function NotificationStatus({
  className,
  error,
  hasCachedData,
  hasLoaded,
  isLoading,
  isStale,
}: {
  className: string;
  error: string;
  hasCachedData: boolean;
  hasLoaded: boolean;
  isLoading: boolean;
  isStale: boolean;
}) {
  if ((!hasLoaded || isLoading) && !hasCachedData) {
    return (
      <p
        aria-live="polite"
        className={`${className} flex items-center gap-2 py-2 text-sm text-[var(--mp-muted)]`}
        role="status"
      >
        <RefreshCw aria-hidden="true" className="animate-spin text-[var(--mp-primary)]" size={16} />
        Checking your records…
      </p>
    );
  }

  const warning = "bg-[var(--mp-warning-bg)] text-[var(--mp-warning-text)]";

  if (error) {
    return (
      <p
        className={`${className} rounded-xl px-3 py-2 text-sm ${
          hasCachedData ? warning : "bg-[var(--mp-signout-hover)] text-[var(--mp-signout-text)]"
        }`}
        role="alert"
      >
        {hasCachedData ? `${error} Showing cached advice.` : error}
      </p>
    );
  }

  if (isStale) {
    return (
      <p className={`${className} rounded-xl px-3 py-2 text-sm ${warning}`}>
        Showing cached advice while refreshing.
      </p>
    );
  }

  return null;
}

function NotificationList({
  items,
  onRead,
  readState,
}: {
  items: LocalNotificationItem[];
  onRead: (notificationId: string) => void;
  readState: NotificationReadState;
}) {
  return (
    <ul className="divide-y divide-[var(--mp-border)]">
      {items.map((notification) => {
        const isRead = Boolean(readState[notification.id]);

        return (
          <li key={notification.id}>
            <Link
              className={`group flex items-start gap-3 px-4 py-3 transition hover:bg-[var(--mp-surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--mp-primary)] ${
                isRead ? "" : "bg-[color-mix(in_srgb,var(--mp-primary)_8%,transparent)]"
              }`}
              href={notification.href}
              onClick={() => onRead(notification.id)}
            >
              <SeverityIcon severity={notification.severity} />
              <span className="min-w-0 flex-1">
                <span className="flex items-start gap-2">
                  <span className={`text-sm leading-5 ${isRead ? "font-medium" : "font-semibold"}`}>
                    {notification.title}
                  </span>
                  {!isRead ? (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--mp-primary)]">
                      <span className="sr-only">Unread</span>
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-[var(--mp-muted)]">
                  {notification.body}
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                className="mt-2.5 shrink-0 text-[var(--mp-muted)] transition group-hover:translate-x-0.5 motion-reduce:transition-none"
                size={16}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SeverityIcon({
  severity,
}: {
  severity: LocalNotificationItem["severity"];
}) {
  const [Icon, label, tone] =
    severity === "urgent"
      ? [CircleAlert, "Urgent", "bg-[var(--mp-signout-hover)] text-[var(--mp-signout-text)]"]
      : severity === "warning"
        ? [AlertTriangle, "Warning", "bg-[var(--mp-warning-bg)] text-[var(--mp-warning-text)]"]
        : [Info, "Information", "bg-[var(--mp-info-bg)] text-[var(--mp-info-text)]"];

  return (
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone}`}>
      <Icon aria-hidden="true" size={18} />
      <span className="sr-only">{label}: </span>
    </span>
  );
}

function EmptyNotifications() {
  return (
    <div className="px-5 py-8 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[var(--mp-success-bg)] text-[var(--mp-success-text)]">
        <CheckCheck aria-hidden="true" size={22} />
      </span>
      <p className="mt-3 text-sm font-semibold">Nothing needs attention</p>
      <p className="mt-1 text-xs leading-5 text-[var(--mp-muted)]">
        Your current records did not generate any local advice.
      </p>
    </div>
  );
}

function toLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
