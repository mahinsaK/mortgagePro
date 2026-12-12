import { requireActiveCollectorPrincipal } from "@/server/services/collector-auth-service";
import { getTenantDocument, listTenantDocuments } from "@/server/services/tenant-data-service";
import { Query } from "@/server/appwrite/server-client";
import { colomboToday } from "@/shared/loan-dates";
import { recordSecurityEvent } from "@/server/services/security-event-service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireActiveCollectorPrincipal();

  if (!session) {
    return Response.json({ error: "Collector login is required." }, { status: 401 });
  }

  const url = new URL(request.url);
  const loanId = String(url.searchParams.get("loanId") ?? "").trim();

  if (!loanId) {
    return Response.json({ error: "A loan reference is required." }, { status: 400 });
  }

  const loan = await getTenantDocument("loans", session.lenderId, loanId, [
    "$id",
    "borrower_id",
    "remaining_amount",
    "daily_payment",
  ]);

  if (!loan) {
    await recordSecurityEvent({
      eventType: "collector_loan_access_denied",
      outcome: "denied",
      principalType: "collector",
      principalIdentifier: session.collectorId,
      lenderId: session.lenderId,
      headers: request.headers,
      reasonCode: "loan_not_found_for_tenant",
    });
    return Response.json({ error: "That QR code is not a valid loan." }, { status: 404 });
  }

  const borrower = await getTenantDocument(
    "borrowers",
    session.lenderId,
    String(loan.borrower_id ?? ""),
    ["$id", "name"],
  );

  const collectedToday = await getCollectedToday(session.lenderId, loan.$id);

  return Response.json({
    loan: {
      id: loan.$id,
      borrowerName: String(borrower?.name ?? "Unknown borrower"),
      remainingAmount: Number(loan.remaining_amount ?? 0),
      dailyPayment: Number(loan.daily_payment ?? 0),
      // Sent only when there is something to warn about.
      ...(collectedToday > 0 ? { collectedToday } : {}),
    },
  });
}

/**
 * What was already taken on this loan since midnight in Sri Lanka, for a warning
 * only. Uses the save time, so it does not depend on the stored payment date.
 */
async function getCollectedToday(lenderId: string, loanId: string) {
  try {
    const midnight = new Date(`${colomboToday()}T00:00:00+05:30`).toISOString();
    const payments = await listTenantDocuments("payments", lenderId, [
      Query.equal("loan_id", loanId),
      Query.greaterThanEqual("$createdAt", midnight),
      Query.limit(100),
      Query.select(["amount"]),
    ]);
    return payments.documents.reduce((total, payment) => total + Number(payment.amount ?? 0), 0);
  } catch {
    // The warning is optional; collecting must still work without it.
    return 0;
  }
}
