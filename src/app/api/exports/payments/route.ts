import { getPaymentsExportData } from "@/server/services/lending-service";
import { formatMoney } from "@/server/lib/currency";
import { escapeCsvCell } from "@/server/lib/csv";

type CsvValue = string | number | boolean | null | undefined;
type CsvRow = Record<string, CsvValue>;

export const dynamic = "force-dynamic";

// The same ceiling the export query uses.
const EXPORT_LIMIT = 5000;

/** Exports the authenticated lender's filtered payments as a CSV download. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const startDate = normalizeDateParam(url.searchParams.get("start"));
  const endDate = normalizeDateParam(url.searchParams.get("end"));
  const requestedCollectorId = url.searchParams.get("collector");
  const collectorId = normalizeDocumentId(requestedCollectorId);

  if (!startDate || !endDate) {
    return new Response("Start date and end date are required.", {
      status: 400,
    });
  }

  if (requestedCollectorId && !collectorId) {
    return new Response("Collector filter is invalid.", { status: 400 });
  }

  const { lender, payments } = await getPaymentsExportData({
    collectorId,
    startDate,
    endDate,
  });
  if (!lender) {
    return new Response("Sign in to export payments.", {
      headers: { "Cache-Control": "private, no-store" },
      status: 401,
    });
  }

  const rows = payments.map((payment) => ({
    payment_id: payment.id,
    date: payment.rawDate,
    collected_at: payment.recordedAt,
    borrower: payment.borrowerName,
    loan_id: payment.loanId,
    collector: payment.collectorName,
    amount: payment.amount,
    method: payment.method,
  }));
  const totalAmount = payments.reduce(
    (total, payment) => total + payment.amountValue,
    0,
  );
  const rowsWithTotal =
    rows.length > 0
      ? [
          ...rows,
          {
            payment_id: payments.length >= EXPORT_LIMIT ? "PARTIAL TOTAL" : "TOTAL",
            date: "",
            collected_at: "",
            borrower:
              payments.length >= EXPORT_LIMIT
                ? `Only the newest ${EXPORT_LIMIT} payments are included. Choose a shorter date range.`
                : `${payments.length} payments`,
            loan_id: "",
            collector: "",
            amount: formatMoney(totalAmount, lender.currency),
            method: "",
          },
        ]
      : rows;
  const filename = `mortgagepro_payments_${startDate || "start"}_to_${endDate || "end"}.csv`;

  return new Response(toCsv(rowsWithTotal), {
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}

/** Accepts only date-only values suitable for server-side range filtering. */
function normalizeDateParam(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  return value;
}

/** Validates an optional Appwrite document identifier from a query string. */
function normalizeDocumentId(value: string | null) {
  if (!value) return undefined;
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,35}$/.test(value)
    ? value
    : undefined;
}

/** Serializes payment rows using the application's CSV escaping rules. */
function toCsv(rows: CsvRow[]) {
  const headers = [
    "payment_id",
    "date",
    "collected_at",
    "borrower",
    "loan_id",
    "collector",
    "amount",
    "method",
  ];
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCsvCell(row[header])).join(","),
    ),
  ];

  return lines.join("\n");
}
