import "server-only";

import { Query } from "@/server/appwrite/server-client";
import { getPrimaryLender } from "@/server/services/lender-service";
import { listTenantDocuments } from "@/server/services/tenant-data-service";

export type SetupProgress = {
  borrower: boolean;
  loan: boolean;
  collector: boolean;
  payment: boolean;
};

/** Which first-time setup steps this lender has completed. Reads existence only. */
export async function getSetupProgress(): Promise<SetupProgress | null> {
  const lender = await getPrimaryLender();
  if (!lender) return null;

  const exists = async (collection: "borrowers" | "loans" | "collectors" | "payments") =>
    (await listTenantDocuments(collection, lender.id, [Query.limit(1), Query.select(["$id"])])).total > 0;
  const [borrower, loan, collector, payment] = await Promise.all([
    exists("borrowers"),
    exists("loans"),
    exists("collectors"),
    exists("payments"),
  ]);

  return { borrower, loan, collector, payment };
}
