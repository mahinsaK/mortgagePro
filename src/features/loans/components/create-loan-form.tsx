"use client";

import { showToast } from "@/components/ui/toast";
import * as Dialog from "@radix-ui/react-dialog";
import { Calculator, Check, ChevronDown, LoaderCircle, Plus, X } from "lucide-react";
import { useActionState, useMemo, useRef, useState } from "react";
import {
  createLoanForBorrowerFormAction,
  type CreateLoanActionState,
} from "@/features/loans/server/loan-actions";
import {
  addDateOnlyDays,
  calculateLoanPlan,
  type LoanInterestMethod,
  type LoanPlan,
} from "@/features/loans/lib/loan-calculator";
import { LoanDatePicker } from "./loan-date-picker";
import { Select } from "@/components/ui/select";

const INITIAL_ACTION_STATE: CreateLoanActionState = {
  status: "idle",
  message: "",
};

export function CreateLoanForm({
  borrowerId,
  currency,
  defaultStartDate,
}: {
  borrowerId: string;
  currency: string;
  defaultStartDate: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog.Root onOpenChange={setIsOpen} open={isOpen}>
      <Dialog.Trigger asChild>
        <button
          className="flex h-10 items-center gap-2 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)]"
          type="button"
        >
          <Plus aria-hidden="true" size={17} />
          Create loan
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45" />
        <Dialog.Content className="app-modal form-sheet fixed inset-x-0 bottom-0 z-50 max-h-[calc(100dvh-0.5rem)] overflow-y-auto rounded-t-2xl border border-[#dfe5ec] bg-white text-[#15191f] shadow-xl sm:left-1/2 sm:top-1/2 sm:bottom-auto sm:max-h-[calc(100dvh-2rem)] sm:w-[min(1040px,calc(100vw-32px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl sm:pb-6">
          <div className="form-sheet-header flex items-center justify-between gap-4 sm:items-start">
            <div>
              <Dialog.Title className="text-lg font-semibold">
                Create loan
              </Dialog.Title>
              <Dialog.Description className="sr-only mt-1 text-sm text-[#657386] sm:not-sr-only">
                Calculate a repayment plan, review it, and create the loan.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                aria-label="Close"
                className="flex size-11 shrink-0 items-center justify-center rounded-md border border-[#dfe5ec] text-[#657386] transition hover:bg-[#f8fafc] sm:size-10"
                type="button"
              >
                <X aria-hidden="true" size={17} />
              </button>
            </Dialog.Close>
          </div>

          <CreateLoanActionForm
            borrowerId={borrowerId}
            currency={currency}
            defaultStartDate={defaultStartDate}
            onSuccess={() => setIsOpen(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CreateLoanActionForm({
  borrowerId,
  currency,
  defaultStartDate,
  onSuccess,
}: {
  borrowerId: string;
  currency: string;
  defaultStartDate: string;
  onSuccess: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [amount, setAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [dailyPayment, setDailyPayment] = useState("");
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState("");
  const [clientError, setClientError] = useState("");
  // Phones keep the calculator closed so the loan fields come first.
  const [showCalculator, setShowCalculator] = useState(false);
  const calculatorToggle = useRef<HTMLButtonElement>(null);

  function resetForm() {
    setAmount("");
    setInterestRate("");
    setDailyPayment("");
    setStartDate(defaultStartDate);
    setEndDate("");
    setClientError("");
  }

  const [actionState, formAction, isPending] = useActionState(
    async (previousState: CreateLoanActionState, formData: FormData) => {
      const result = await createLoanForBorrowerFormAction(
        previousState,
        formData,
      );

      if (result.status === "success") {
        formRef.current?.reset();
        resetForm();
        showToast("Loan created.");
        onSuccess();
      }

      return result;
    },
    INITIAL_ACTION_STATE,
  );

  function applyPlan(plan: LoanPlan, rate: number) {
    setAmount(toInputNumber(plan.totalRepayable));
    setInterestRate(toInputNumber(rate));
    setDailyPayment(toInputNumber(plan.suggestedDailyPayment));
    setEndDate(plan.endDate);
    setClientError("");
  }

  function changeStartDate(nextDate: string) {
    setStartDate(nextDate);
    if (endDate && endDate <= nextDate) {
      setEndDate(addDateOnlyDays(nextDate, 1));
    }
  }

  const errorMessage =
    clientError || (actionState.status === "error" ? actionState.message : "");

  return (
    <div className="grid gap-3 sm:gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
      <button
        aria-controls="loan-calculator"
        aria-expanded={showCalculator}
        className="flex h-11 items-center gap-2 rounded-xl border border-[#cfd8e3] px-3 text-sm font-semibold text-[#2d3745] sm:hidden"
        onClick={() => setShowCalculator((open) => !open)}
        ref={calculatorToggle}
        type="button"
      >
        <Calculator aria-hidden="true" size={17} />
        Repayment calculator
        <ChevronDown
          aria-hidden="true"
          className={`ml-auto transition-transform ${showCalculator ? "rotate-180" : ""}`}
          size={17}
        />
      </button>
      <div className={showCalculator ? "grid" : "grid max-sm:hidden"} id="loan-calculator">
        <LoanCalculator
          currency={currency}
          onApply={(plan, rate) => {
            applyPlan(plan, rate);
            setShowCalculator(false);
            calculatorToggle.current?.focus();
          }}
          startDate={startDate}
        />
      </div>

      <form
        action={formAction}
        className="grid grid-cols-2 content-start gap-3 sm:gap-4 sm:rounded-xl sm:border sm:border-[var(--mp-border)] sm:bg-[var(--mp-surface-muted)] sm:p-5"
        onSubmit={(event) => {
          if (!endDate) {
            event.preventDefault();
            setClientError("Choose an end date before creating the loan.");
          } else if (endDate <= startDate) {
            event.preventDefault();
            setClientError("The end date must be after the start date.");
          } else {
            setClientError("");
          }
        }}
        ref={formRef}
      >
        <div className="col-span-2 max-sm:hidden">
          <p className="text-sm font-semibold text-[#15191f]">Loan details</p>
        </div>
        <input name="borrower_id" type="hidden" value={borrowerId} />
        <NumberField
          className="col-span-2 sm:col-span-1"
          label="Total repayable amount"
          min="1"
          name="amount"
          onChange={setAmount}
          placeholder="50000"
          value={amount}
        />
        <NumberField
          label="Interest rate (%)"
          min="0"
          name="interest_rate"
          onChange={setInterestRate}
          placeholder="12"
          value={interestRate}
        />
        <NumberField
          label="Daily payment"
          min="0.01"
          name="daily_payment"
          onChange={setDailyPayment}
          placeholder="500"
          value={dailyPayment}
        />
        <div className="hidden sm:block" />
        <LoanDatePicker
          label="Start date"
          name="start_date"
          onChange={changeStartDate}
          value={startDate}
        />
        <LoanDatePicker
          label="End date"
          min={addDateOnlyDays(startDate, 1)}
          name="end_date"
          onChange={(value) => {
            setEndDate(value);
            setClientError("");
          }}
          value={endDate}
        />
        <RepaymentPreview
          amount={Number(amount)}
          currency={currency}
          dailyPayment={Number(dailyPayment)}
          endDate={endDate}
          startDate={startDate}
        />
        {errorMessage ? (
          <p
            aria-live="polite"
            className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#b91c1c] col-span-2"
            role="alert"
          >
            {errorMessage}
          </p>
        ) : null}
        <div className="form-sheet-footer col-span-2 flex items-end sm:static! sm:bg-transparent! sm:p-0!">
          <button
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? (
              <>
                <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                Creating loan…
              </>
            ) : "Create loan"}
          </button>
        </div>
      </form>
    </div>
  );
}

/** Reads the typed figures back. Display only: nothing here changes what is saved. */
function RepaymentPreview({
  amount,
  currency,
  dailyPayment,
  endDate,
  startDate,
}: {
  amount: number;
  currency: string;
  dailyPayment: number;
  endDate: string;
  startDate: string;
}) {
  if (!(amount > 0) || !(dailyPayment > 0)) return null;

  const payments = Math.ceil(amount / dailyPayment - 1e-9);
  const days = endDate > startDate ? Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) : 0;
  const unpaid = days ? amount - dailyPayment * days : 0;

  return (
    <div aria-live="polite" className="col-span-2 rounded-md border border-[var(--mp-border)] bg-[var(--mp-surface)] px-3 py-2.5 text-sm">
      <p>
        <strong className="tabular-nums">{formatMoney(amount, currency)}</strong> repaid at{" "}
        <strong className="tabular-nums">{formatMoney(dailyPayment, currency)}</strong> a day takes{" "}
        <strong>{payments.toLocaleString("en-US")} daily payment{payments === 1 ? "" : "s"}</strong>.
      </p>
      {/* Under one unit of currency is rounding, not a shortfall. */}
      {unpaid >= 1 ? (
        <p className="status-warning-text mt-1 font-medium">
          By the end date ({days} days), {formatMoney(unpaid, currency)} would still be unpaid.
        </p>
      ) : null}
    </div>
  );
}

function LoanCalculator({
  currency,
  onApply,
  startDate,
}: {
  currency: string;
  onApply: (plan: LoanPlan, rate: number) => void;
  startDate: string;
}) {
  const [capital, setCapital] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [termDays, setTermDays] = useState("30");
  const [method, setMethod] = useState<LoanInterestMethod>("flat");
  const numericRate = Number(interestRate);
  const plan = useMemo(
    () =>
      calculateLoanPlan({
        capital: Number(capital),
        interestRate: numericRate,
        method,
        startDate,
        termDays: Number(termDays),
      }),
    [capital, method, numericRate, startDate, termDays],
  );

  return (
    <section className="rounded-xl bg-[#172033] p-4 text-white shadow-sm sm:p-5">
      <div className="flex items-center gap-3 max-sm:hidden">
        <span className="flex size-10 items-center justify-center rounded-lg bg-white/10 text-[#93c5fd]">
          <Calculator aria-hidden="true" size={20} />
        </span>
        <div>
          <h2 className="font-semibold">Repayment calculator</h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:mt-5 lg:grid-cols-1">
        <CalculatorField
          label="Capital"
          min="1"
          onChange={setCapital}
          placeholder="100000"
          value={capital}
        />
        <CalculatorField
          label="Interest rate (%)"
          min="0"
          onChange={setInterestRate}
          placeholder="12"
          value={interestRate}
        />
        <Select
          className="col-span-2 sm:col-span-1"
          label="Interest method"
          onValueChange={(next) => setMethod(next as LoanInterestMethod)}
          options={[
            { value: "flat", label: "Flat rate for the term" },
            { value: "annual", label: "Annual simple interest" },
          ]}
          tone="inverse"
          value={method}
        />
        <CalculatorField
          label="Repayment term (days)"
          max="3650"
          min="1"
          onChange={setTermDays}
          placeholder="30"
          step="1"
          value={termDays}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap" aria-label="Common repayment terms">
        {[7, 14, 30, 60, 90].map((days) => (
          <button
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              termDays === String(days)
                ? "bg-[#2563eb] text-white"
                : "bg-white/10 text-[#d7e0ee] hover:bg-white/15"
            }`}
            key={days}
            onClick={() => setTermDays(String(days))}
            type="button"
          >
            {days} days
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/15 p-4">
        {plan ? (
          <dl className="space-y-2.5 text-sm">
            <CalculatorResult label="Capital" value={formatMoney(plan.capital, currency)} />
            <CalculatorResult
              label="Interest"
              value={formatMoney(plan.interestAmount, currency)}
            />
            <CalculatorResult
              emphasized
              label="Total repayable"
              value={formatMoney(plan.totalRepayable, currency)}
            />
            <CalculatorResult
              label="Suggested daily payment"
              value={formatMoney(plan.suggestedDailyPayment, currency)}
            />
            <CalculatorResult label="Estimated end date" value={formatDate(plan.endDate)} />
          </dl>
        ) : (
          <p className="py-4 text-center text-sm leading-6 text-[#b9c7dc]">
            Enter the capital, interest rate, and repayment term to see the plan.
          </p>
        )}
      </div>

      <button
        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#e8f0ff] text-sm font-semibold text-[#172033] transition hover:bg-[#dbeafe] disabled:cursor-not-allowed disabled:opacity-45"
        disabled={!plan}
        onClick={() => {
          if (plan) onApply(plan, numericRate);
        }}
        type="button"
      >
        <Check aria-hidden="true" size={16} />
        Use this calculation
      </button>
      <p className="mt-3 text-xs leading-5 text-[#9eabc0]">
        This is an estimate. Confirm the agreed rate and repayment period before creating the loan.
      </p>
    </section>
  );
}

function NumberField({
  className = "",
  label,
  min,
  name,
  onChange,
  placeholder,
  value,
}: {
  className?: string;
  label: string;
  min: string;
  name: string;
  onChange: (value: string) => void;
  placeholder: string;
  value: string;
}) {
  return (
    <label className={`text-sm font-medium text-[#2d3745] ${className}`}>
      {label}
      <input
        className="mt-2 h-11 w-full rounded-md border border-[#cfd8e3] bg-white px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        inputMode="decimal"
        min={min}
        name={name}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required
        step="0.01"
        type="number"
        value={value}
      />
    </label>
  );
}

function CalculatorField({
  label,
  max,
  min,
  onChange,
  placeholder,
  step = "0.01",
  value,
}: {
  label: string;
  max?: string;
  min: string;
  onChange: (value: string) => void;
  placeholder: string;
  step?: string;
  value: string;
}) {
  return (
    <label className="text-xs font-semibold text-[#d7e0ee]">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border border-white/15 bg-white/10 px-3 text-sm text-white outline-none placeholder:text-[#8290a6] focus:border-[#93c5fd] focus:ring-2 focus:ring-[#1d4ed8]"
        inputMode="decimal"
        max={max}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        step={step}
        type="number"
        value={value}
      />
    </label>
  );
}

function CalculatorResult({
  emphasized = false,
  label,
  value,
}: {
  emphasized?: boolean;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-[#b9c7dc]">{label}</dt>
      <dd className={emphasized ? "font-semibold text-[#93c5fd]" : "font-medium text-white"}>
        {value}
      </dd>
    </div>
  );
}

function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      currency,
      maximumFractionDigits: 2,
      style: "currency",
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function toInputNumber(value: number) {
  return value.toFixed(2).replace(/\.00$/, "");
}
