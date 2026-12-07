import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { applyServerPage } from "./use-server-page";

const key = ["borrowers", "infinite", { query: "" }] as const;

describe("applyServerPage", () => {
  it("replaces cached pages with the newly rendered server page", () => {
    const client = new QueryClient();
    client.setQueryData(key, { pageParams: [1, 2], pages: ["old-1", "old-2"] });

    applyServerPage(client, key, "new-1", true);

    expect(client.getQueryData(key)).toEqual({ pageParams: [1], pages: ["new-1"] });
  });

  it("keeps filtered results and marks them stale instead of overwriting them", () => {
    const client = new QueryClient();
    client.setQueryData(key, { pageParams: [1], pages: ["filtered"] });

    applyServerPage(client, key, "unfiltered", false);

    expect(client.getQueryData(key)).toEqual({ pageParams: [1], pages: ["filtered"] });
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
  });
});
