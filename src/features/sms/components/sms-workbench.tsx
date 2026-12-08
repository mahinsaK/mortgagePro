"use client";

import { LoaderCircle, Search, Send, Users, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  sendAllBorrowersSmsAction,
  sendSelectedSmsAction,
} from "@/features/sms/server/sms-actions";
import {
  analyzeSmsMessage,
  MAX_SMS_MESSAGE_CHARACTERS,
} from "@/features/sms/domain/policy";
import type { SmsManagementData } from "@/features/sms/server/sms-management-service";
import { PhoneInput } from "@/components/forms/phone-input";
import { Select } from "@/components/ui/select";
import { sanitizePhoneNumberDraft } from "@/shared/phone-number";
import { SmsAccountPanel } from "./sms-account-panel";
import { SmsTemplateManager } from "./sms-template-manager";
import {
  SmsRecentBatches,
  SmsUsageDashboard,
  type SmsReportingData,
} from "./sms-usage-dashboard";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";

type Recipient = {
  id: string;
  name: string;
  businessName: string;
  phoneNumber: string;
};

type SmsWorkbenchProps = {
  count?: string;
  management?: SmsManagementData | null;
  message?: string;
  phone?: string;
  reporting?: SmsReportingData | null;
  requestIds?: {
    all: string;
    selected: string;
  };
  status?: string;
};

export function SmsWorkbench({
  count,
  management,
  message,
  phone,
  reporting,
  requestIds,
  status,
}: SmsWorkbenchProps) {
  const [customNumber, setCustomNumber] = useState("");
  const [customNumberError, setCustomNumberError] = useState("");
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Recipient[]>([]);
  const [selectedRecipients, setSelectedRecipients] = useState<Recipient[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [usageVisible, setUsageVisible] = useState(false);
  const selectedRecipientsPayload = useMemo(
    () => JSON.stringify(selectedRecipients),
    [selectedRecipients],
  );
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const messageAnalysis = analyzeSmsMessage(messageText);
  const remainingUnits = reporting?.current.remainingUnits ?? 0;
  const unavailableReason = sendingUnavailableReason(management, reporting);
  const sendingEnabled = !unavailableReason;
  const hasMessage = Boolean(messageText.trim());
  // Only the automatic payment message fills these in; sent by hand they arrive as typed.
  const hasPlaceholders = /{{|}}/.test(messageText);
  const selectedCount = selectedRecipients.length;
  const selectedUnits = messageAnalysis.units * selectedCount;
  const overQuota = sendingEnabled && selectedUnits > remainingUnits;
  const canSend = sendingEnabled && hasMessage && !hasPlaceholders;
  const sendHint = !sendingEnabled || hasPlaceholders || overQuota
    ? ""
    : !hasMessage
      ? "Type a message to send."
      : selectedCount === 0
        ? "Add a recipient to use Send selected."
        : "";

  function applyTemplate(message: string) {
    setMessageText(message);
    messageRef.current?.focus();
  }

  async function searchBorrowers() {
    const query = searchQuery.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setHasSearched(false);
      setSearchError("Type at least 2 characters.");
      return;
    }

    setIsSearching(true);
    setHasSearched(true);
    setSearchError("");

    try {
      const response = await fetch(
        `/api/sms/borrowers/search?q=${encodeURIComponent(query)}`,
      );

      if (!response.ok) {
        throw new Error("Borrower search failed.");
      }

      const data = (await response.json()) as { recipients?: Recipient[] };
      setSearchResults(data.recipients ?? []);
    } catch (error) {
      setSearchError(
        error instanceof Error ? error.message : "Borrower search failed.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  function addRecipient(recipient: Recipient) {
    setSelectedRecipients((currentRecipients) => {
      if (
        currentRecipients.some(
          (currentRecipient) =>
            currentRecipient.id === recipient.id ||
            phoneIdentity(currentRecipient.phoneNumber) ===
              phoneIdentity(recipient.phoneNumber),
        )
      ) {
        return currentRecipients;
      }

      return [...currentRecipients, recipient];
    });
  }

  function removeRecipient(recipientId: string) {
    setSelectedRecipients((currentRecipients) =>
      currentRecipients.filter((recipient) => recipient.id !== recipientId),
    );
  }

  function addCustomNumber() {
    const value = customNumber.trim();
    const digits = phoneIdentity(value);

    if (digits.length < 7 || digits.length > 15) {
      setCustomNumberError("Enter a phone number containing 7 to 15 digits.");
      return;
    }

    if (
      selectedRecipients.some(
        (recipient) => phoneIdentity(recipient.phoneNumber) === digits,
      )
    ) {
      setCustomNumberError("That phone number is already selected.");
      return;
    }

    addRecipient({
      id: `custom-${digits}`,
      name: "Custom number",
      businessName: "",
      phoneNumber: value.startsWith("+") ? `+${digits}` : digits,
    });
    setCustomNumber("");
    setCustomNumberError("");
  }

  return (
    <div className="grid gap-4 md:gap-5">
      <StatusBanner count={count} message={message} phone={phone} status={status} />
      {reporting ? (
        <section aria-label="SMS balance" className="portal-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-base font-semibold">
                {remainingUnits.toLocaleString("en-US")} SMS units left this month
              </p>
              {management?.activeSender ? (
                <p className="mt-0.5 text-sm text-[var(--mp-muted)]">
                  Sent as {management.activeSender.senderId}
                </p>
              ) : null}
            </div>
            <button
              aria-controls="sms-usage-history"
              aria-expanded={usageVisible}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#cfd8e3] bg-white px-4 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc]"
              onClick={() => setUsageVisible((current) => !current)}
              type="button"
            >
              {usageVisible ? "Hide usage" : "Check usage"}
            </button>
          </div>
          {usageVisible ? (
            <div className="mt-4 grid gap-4" id="sms-usage-history">
              <SmsUsageDashboard data={reporting} />
              <SmsRecentBatches batches={reporting.latestBatches} />
            </div>
          ) : null}
        </section>
      ) : null}
      {unavailableReason ? (
        <div className="rounded-md border border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm font-medium text-[#9a3412]">
          {unavailableReason} You can still manage templates and review history.
        </div>
      ) : null}
      <div
        className={
          management
            ? "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-stretch"
            : "grid"
        }
      >
        <section className="portal-card p-4">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">1. Recipients</h2>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="text-sm font-medium text-[#2d3745]">
                <label htmlFor="sms-borrower-search">Search borrowers</label>
                <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="flex h-10 flex-1 items-center rounded-md border border-[#cfd8e3] px-3 transition focus-within:border-[#1d4ed8] focus-within:ring-2 focus-within:ring-[#dbeafe]">
                    <Search
                      aria-hidden="true"
                      className="mr-2 shrink-0 text-[#657386]"
                      size={18}
                    />
                    <input
                      className="h-full w-full min-w-0 border-0 bg-transparent text-sm outline-none"
                      id="sms-borrower-search"
                      onChange={(event) => setSearchQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          void searchBorrowers();
                        }
                      }}
                      placeholder="Name or phone"
                      type="search"
                      value={searchQuery}
                    />
                  </div>
                  <button
                    aria-busy={isSearching || undefined}
                    className="h-10 rounded-md border border-[#cfd8e3] px-4 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:text-[#9aa6b2]"
                    disabled={isSearching}
                    onClick={() => void searchBorrowers()}
                    type="button"
                  >
                    {isSearching ? (
                      <span className="inline-flex items-center justify-center gap-2">
                        <LoaderCircle
                          aria-hidden="true"
                          className="animate-spin"
                          size={16}
                        />
                        Searching…
                      </span>
                    ) : "Search"}
                  </button>
                </div>
              </div>

              <div className="text-sm font-medium text-[#2d3745]">
                <label htmlFor="sms-custom-number">Add a custom phone number</label>
                <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <PhoneInput
                    id="sms-custom-number"
                    className="h-10 min-w-0 flex-1 rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
                    onChange={(event) => {
                      setCustomNumber(sanitizePhoneNumberDraft(event.target.value));
                      setCustomNumberError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addCustomNumber();
                      }
                    }}
                    placeholder="+94771234567"
                    value={customNumber}
                  />
                  <button
                    className="h-10 rounded-md border border-[#cfd8e3] bg-white px-4 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc]"
                    onClick={addCustomNumber}
                    type="button"
                  >
                    Add
                  </button>
                </div>
                {customNumberError ? (
                  <span className="mt-2 block text-sm font-medium text-[#b91c1c]">
                    {customNumberError}
                  </span>
                ) : null}
              </div>
            </div>

            <SearchResults
              error={searchError}
              hasSearched={hasSearched}
              onAdd={addRecipient}
              recipients={searchResults}
              selectedRecipients={selectedRecipients}
            />

            <SelectedRecipients
              onClear={() => setSelectedRecipients([])}
              onRemove={removeRecipient}
              recipients={selectedRecipients}
            />

            <form
              action={sendSelectedSmsAction}
              className="grid gap-4"
            >
              <input
                name="recipients"
                type="hidden"
                value={selectedRecipientsPayload}
              />
              <input
                name="request_id"
                type="hidden"
                value={requestIds?.selected ?? ""}
              />
              <input
                name="all_request_id"
                type="hidden"
                value={requestIds?.all ?? ""}
              />
              <h2 className="border-t border-[var(--mp-border)] pt-4 text-lg font-semibold">2. Message</h2>
              {management?.templates.length ? (
                <Select
                  label="Use a saved template"
                  onValueChange={(id) => {
                    const template = management.templates.find((item) => item.id === id);
                    if (template) setMessageText(template.message);
                  }}
                  options={[
                    { value: "", label: "Choose a template" },
                    ...management.templates.map((template) => ({ value: template.id, label: template.name })),
                  ]}
                  value=""
                />
              ) : null}
              <label className="text-sm font-medium text-[#2d3745]">
                Message
                <textarea
                  aria-describedby="sms-message-count"
                  className="mt-2 min-h-28 w-full resize-y rounded-md border border-[#cfd8e3] px-3 py-3 text-base outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe] sm:text-sm"
                  maxLength={MAX_SMS_MESSAGE_CHARACTERS}
                  name="message"
                  onChange={(event) => setMessageText(event.target.value)}
                  placeholder="Type the customer message"
                  ref={messageRef}
                  required
                  value={messageText}
                />
              </label>
              <p className="-mt-2 text-xs font-medium text-[var(--mp-muted)]" id="sms-message-count">
                {hasMessage ? (
                  <>
                    {messageAnalysis.characterCount} of {MAX_SMS_MESSAGE_CHARACTERS} characters ·{" "}
                    {plural(messageAnalysis.units, "unit")} per recipient ·{" "}
                    {plural(selectedUnits, "unit")} for the selected list
                    {messageAnalysis.encoding === "Unicode"
                      ? ". Sinhala, Tamil or special characters fit fewer letters in each unit."
                      : ""}
                  </>
                ) : (
                  `Up to ${MAX_SMS_MESSAGE_CHARACTERS} characters.`
                )}
              </p>
              {hasPlaceholders ? (
                <p className="rounded-md border border-[#fed7aa] bg-[#fff7ed] px-3 py-2 text-sm font-medium text-[#9a3412]" role="alert">
                  Replace the words in {"{{ }}"} before sending. They are filled in only for automatic payment messages.
                </p>
              ) : null}
              {overQuota ? (
                <p className="rounded-md border border-[#fed7aa] bg-[#fff7ed] px-3 py-2 text-sm font-medium text-[#9a3412]" role="alert">
                  This needs {plural(selectedUnits, "unit")} but only {remainingUnits.toLocaleString("en-US")} are left.
                </p>
              ) : null}
              <div className="grid gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
                {sendHint ? (
                  <p className="text-sm text-[var(--mp-muted)] sm:mr-auto">{sendHint}</p>
                ) : null}
                <ConfirmSubmitButton
                  confirmLabel="Send to all"
                  confirmMessage={`The message goes to every borrower with a phone number, including inactive borrowers. It uses ${plural(messageAnalysis.units, "unit")} for each one; you have ${remainingUnits.toLocaleString("en-US")} left. A sent SMS can't be recalled.`}
                  confirmTitle="Send to all borrowers?"
                  className="order-last inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#cfd8e3] px-4 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 sm:order-none"
                  disabled={!canSend}
                  formAction={sendAllBorrowersSmsAction}
                  pendingLabel="Sending to all…"
                >
                  <Users aria-hidden="true" size={17} />
                  Send all borrowers
                </ConfirmSubmitButton>
                <ConfirmSubmitButton
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[var(--mp-action)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-not-allowed disabled:bg-[#9aa6b2]"
                  confirmLabel="Send SMS"
                  confirmMessage={`This uses ${plural(selectedUnits, "unit")} of the ${remainingUnits.toLocaleString("en-US")} you have left. A sent SMS can't be recalled.`}
                  confirmTitle={`Send to ${plural(selectedCount, "recipient")}?`}
                  confirmTone="primary"
                  disabled={!canSend || selectedCount === 0 || overQuota}
                  pendingLabel="Sending selected…"
                >
                  <Send aria-hidden="true" size={17} />
                  Send selected{selectedCount > 0 ? ` (${selectedCount})` : ""}
                </ConfirmSubmitButton>
              </div>
            </form>
          </div>
        </section>

        {management ? (
          <div className="min-h-0 xl:relative">
            <SmsTemplateManager
              onSelect={applyTemplate}
              templates={management.templates}
            />
          </div>
        ) : null}
      </div>
      {management ? <SmsAccountPanel management={management} /> : null}
    </div>
  );
}

function SearchResults({
  error,
  hasSearched,
  onAdd,
  recipients,
  selectedRecipients,
}: {
  error: string;
  hasSearched: boolean;
  onAdd: (recipient: Recipient) => void;
  recipients: Recipient[];
  selectedRecipients: Recipient[];
}) {
  const selectedRecipientIds = new Set(
    selectedRecipients.map((recipient) => recipient.id),
  );
  const selectedPhoneNumbers = new Set(
    selectedRecipients.map((recipient) => phoneIdentity(recipient.phoneNumber)),
  );

  if (error) {
    return <p className="text-sm font-medium text-[#b91c1c]">{error}</p>;
  }

  if (!hasSearched) {
    return null;
  }

  if (recipients.length === 0) {
    return (
      <div className="rounded-md border border-[#dfe5ec] bg-[#f8fafc] p-4 text-sm text-[#657386]">
        No borrower matched that search.
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {recipients.map((recipient) => {
        const isSelected =
          selectedRecipientIds.has(recipient.id) ||
          selectedPhoneNumbers.has(phoneIdentity(recipient.phoneNumber));

        return (
          <article
            className="flex items-center justify-between gap-3 rounded-md border border-[#dfe5ec] bg-[#f8fafc] p-3"
            key={recipient.id}
          >
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-[#15191f]">
                {recipient.name}
              </h3>
              <p className="mt-1 truncate text-xs text-[#657386]">
                {[recipient.phoneNumber, recipient.businessName]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
            </div>
            <button
              className="h-9 shrink-0 rounded-md border border-[#cfd8e3] bg-white px-3 text-xs font-semibold text-[#2d3745] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:text-[#9aa6b2]"
              disabled={isSelected}
              onClick={() => onAdd(recipient)}
              type="button"
            >
              {isSelected ? "Added" : "Add"}
            </button>
          </article>
        );
      })}
    </div>
  );
}

function SelectedRecipients({
  onClear,
  onRemove,
  recipients,
}: {
  onClear: () => void;
  onRemove: (recipientId: string) => void;
  recipients: Recipient[];
}) {
  return (
    <div className="rounded-md border border-[#dfe5ec] bg-[#f8fafc] p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#2d3745]">
          Selected recipients
        </p>
        <div className="flex items-center gap-3 text-xs font-semibold text-[#657386]">
          <span>{recipients.length}</span>
          {recipients.length > 1 ? (
            <button className="min-h-8 rounded px-1 text-[#1d4ed8] hover:underline" onClick={onClear} type="button">
              Clear all
            </button>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {recipients.map((recipient) => (
          <span
            className="inline-flex min-h-9 max-w-full items-center gap-1 break-all rounded-md border border-[#cfd8e3] bg-white pl-2.5 pr-1 text-xs font-semibold text-[#2d3745]"
            key={recipient.id}
          >
            {recipient.name === "Custom number"
              ? recipient.phoneNumber
              : `${recipient.name || "Recipient"} · ${recipient.phoneNumber}`}
            <button
              aria-label={`Remove ${recipient.name || recipient.phoneNumber}`}
              className="flex size-8 shrink-0 items-center justify-center rounded text-[#657386] transition hover:text-[#b91c1c]"
              onClick={() => onRemove(recipient.id)}
              type="button"
            >
              <X aria-hidden="true" size={14} />
            </button>
          </span>
        ))}
        {recipients.length === 0 ? (
          <span className="text-sm text-[#657386]">No selected recipients</span>
        ) : null}
      </div>
    </div>
  );
}

function plural(count: number, word: string) {
  return `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;
}

/** Why sending is switched off, or an empty string when it is not. */
function sendingUnavailableReason(
  management: SmsManagementData | null | undefined,
  reporting: SmsReportingData | null | undefined,
) {
  if (management?.account?.status === "suspended") return "SMS sending is suspended for this account.";
  if (management?.account?.status !== "active") return "SMS is not active for this account yet.";
  if (!management.activeSender) return "Sending starts after a sender ID is approved.";
  if (!reporting || reporting.current.remainingUnits <= 0) return "No SMS units are left this month.";
  return "";
}

function phoneIdentity(value: string) {
  return value.replace(/\D/g, "");
}

function StatusBanner({ count, message, phone, status }: SmsWorkbenchProps) {
  if (status === "sent") {
    return (
      <div className="rounded-md border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm font-medium text-[#166534]" role="status">
        Sent {count || "1"} SMS{count === "1" ? "" : " messages"}
        {phone ? `, first to ${phone}` : ""}.
      </div>
    );
  }

  if (status === "partial") {
    return (
      <div className="rounded-md border border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm font-medium text-[#9a3412]">
        Sent {count || "some"} SMS messages. Some numbers failed.
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#991b1b]" role="alert">
        {message || "SMS could not be sent."}
      </div>
    );
  }

  return null;
}
