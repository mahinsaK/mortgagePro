import {
  updateLenderProfileAction,
} from "@/features/settings/server/lender-settings-actions";
import { logoutAllLenderDevicesAction } from "@/features/auth/server/auth-actions";
import { currencyOptions } from "@/server/lib/currency";
import { getPrimaryLender } from "@/server/services/lender-service";
import { PhoneInput } from "@/components/forms/phone-input";
import { LenderPasswordForm } from "@/features/settings/components/lender-password-form";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";
import { ThemeSettings } from "@/features/settings/components/theme-settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const lender = await getPrimaryLender();
  const contact = parseContactInfo(lender?.contactInfo ?? "");

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <p className="text-sm font-medium text-[#657386]">Settings</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">Lender profile</h1>
      </div>

      <section className="portal-card max-w-3xl p-4 sm:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-[#657386]">Business details</p>
          <h2 className="mt-1 text-lg font-semibold">Update profile</h2>
        </div>

        <form action={updateLenderProfileAction} className="grid gap-4 sm:grid-cols-2">
          <Field
            defaultValue={lender?.companyName ?? ""}
            label="Company name"
            name="company_name"
            required
          />
          <ReadOnlyField label="Email" value={lender?.email || "Not set"} />
          <label className="text-sm font-medium text-[#2d3745]">
            Phone
            <PhoneInput
              className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
              defaultValue={contact.phone}
              name="phone"
            />
          </label>
          <Field
            defaultValue={contact.address}
            label="Address"
            name="address"
          />
          <ReadOnlyField
            label="Status"
            value={formatStatus(lender?.status)}
          />
          <label className="text-sm font-medium text-[#2d3745]">
            App currency
            <select
              className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] bg-white px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
              defaultValue={lender?.currency ?? "USD"}
              name="currency"
            >
              {currencyOptions.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <PendingSubmitButton
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#15191f] px-4 text-sm font-semibold text-white transition hover:bg-[#2d3745] disabled:cursor-wait disabled:opacity-70"
              pendingLabel="Saving…"
            >
              Save profile
            </PendingSubmitButton>
          </div>
        </form>
      </section>

      <section className="portal-card mt-5 max-w-3xl p-4 sm:mt-6 sm:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-[#657386]">Security</p>
          <h2 className="mt-1 text-lg font-semibold">Change password</h2>
          <p className="mt-2 text-sm text-[#657386]">
            Changing your password signs this account out on every device.
          </p>
        </div>

        <LenderPasswordForm />
      </section>

      <section className="portal-card mt-5 max-w-3xl p-4 sm:mt-6 sm:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-[#657386]">Appearance</p>
          <h2 className="mt-1 text-lg font-semibold">Theme</h2>
          <p className="mt-2 text-sm text-[#657386]">
            Saved on this device. System follows your device setting.
          </p>
        </div>

        <ThemeSettings />
      </section>

      <section className="portal-card mt-5 max-w-3xl p-4 sm:mt-6 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#657386]">Device sessions</p>
            <h2 className="mt-1 text-lg font-semibold">Log out everywhere</h2>
            <p className="mt-2 text-sm text-[#657386]">
              Close your lender session on this device and every other device.
            </p>
          </div>
          <form action={logoutAllLenderDevicesAction}>
            <PendingSubmitButton
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#dc2626] px-4 text-sm font-semibold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
              pendingLabel="Signing out…"
            >
              Log out all devices
            </PendingSubmitButton>
          </form>
        </div>
      </section>
    </div>
  );
}

function Field({
  defaultValue,
  label,
  name,
  required,
  type = "text",
}: {
  defaultValue: string;
  label: string;
  name: string;
  required?: boolean;
  type?: "email" | "password" | "text";
}) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        defaultValue={defaultValue}
        name={name}
        required={required}
        type={type}
      />
    </label>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-sm font-medium text-[#2d3745]">
      <p>{label}</p>
      <p className="mt-2 flex min-h-10 items-center rounded-md border border-[#dfe5ec] bg-[#f6f7f9] px-3 text-sm text-[#657386]">
        {value}
      </p>
    </div>
  );
}

function formatStatus(status: string | undefined) {
  if (!status) {
    return "Unknown";
  }

  return `${status.charAt(0).toUpperCase()}${status.slice(1)}`;
}

function parseContactInfo(value: string) {
  if (!value) {
    return { phone: "", address: "" };
  }

  try {
    const parsed = JSON.parse(value) as Record<string, string>;
    return {
      phone: parsed.phone ?? "",
      address: parsed.address ?? parsed.area ?? "",
    };
  } catch {
    return { phone: value, address: "" };
  }
}
