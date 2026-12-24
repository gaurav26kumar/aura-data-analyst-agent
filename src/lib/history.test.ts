import { expect, it, vi } from "vitest";
import { deleteHistoryEntry, fetchHistory, saveHistoryEntry } from "./history";

vi.mock("./supabase", () => {
  const failure = { error: new Error("offline") };
  const query = {
    select: () => query, delete: () => query, eq: () => query, order: () => query,
    single: async () => failure, limit: async () => failure, insert: async () => failure,
  };
  return { supabase: { from: () => query } };
});

it("distinguishes a failed history read from an empty account", async () => {
  await expect(fetchHistory("test")).rejects.toThrow("offline");
});
it("surfaces rejected deletes and saves", async () => {
  await expect(deleteHistoryEntry("id")).rejects.toThrow("offline");
  await expect(saveHistoryEntry({
    userId: "test", datasetName: "sales", question: "Count rows",
    engine: "sql", code: null, resultSummary: "10", answerSummary: null,
  })).rejects.toThrow("offline");
});
