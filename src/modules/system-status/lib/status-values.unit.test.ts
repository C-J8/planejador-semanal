import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildStatusSnapshot,
  safeTimestamp,
  statusSnapshotSchema,
  type PlannerState,
} from "./status-values";

const planner: PlannerState = {
  database: true,
  chessAvailable: true,
  chess: {
    lastSyncedAt: "2026-10-10T12:00:00.000Z",
    lastSyncStatus: "SUCCESS",
  },
};
afterEach(() => vi.useRealTimers());
describe("operational status presentation", () => {
  it("reports only Planner services without exporting private fields", () => {
    const status = buildStatusSnapshot(planner, {
      createdAt: new Date().toISOString(),
    });
    expect(statusSnapshotSchema.safeParse(status).success).toBe(true);
    expect(status.cards.map((card) => card.id)).toEqual([
      "database",
      "chess",
      "backups",
    ]);
    expect(JSON.stringify(status)).not.toMatch(
      /DATABASE_URL|control_port|Bearer|raw_content|pid/,
    );
  });
  it("preserves the last successful Chess timestamp after a failed update", () => {
    const card = buildStatusSnapshot(
      { ...planner, chess: { ...planner.chess!, lastSyncStatus: "ERROR" } },
      { createdAt: null },
    ).cards.find((c) => c.id === "chess")!;
    expect(card.level).toBe("warning");
    expect(card.facts[0].at).toBe(planner.chess!.lastSyncedAt);
  });
  it("keeps backup status available when the database is down", () => {
    const cards = buildStatusSnapshot(
      { database: false, chessAvailable: false, chess: null },
      { createdAt: new Date().toISOString() },
    ).cards;
    expect(cards[0].level).toBe("error");
    expect(cards.find((c) => c.id === "backups")?.level).toBe("ok");
  });
  it("flags backups older than seven days without deleting them", () => {
    vi.useFakeTimers().setSystemTime(new Date("2026-10-11T12:00:00Z"));
    expect(
      buildStatusSnapshot(planner, {
        createdAt: "2026-10-01T12:00:00Z",
      }).cards.find((c) => c.id === "backups")?.level,
    ).toBe("warning");
  });
  it.each([
    null,
    "",
    "invalid",
    "2026-99-99T12:00:00Z",
    "2999-01-01T00:00:00Z",
  ])("rejects malformed or future timestamps %s", (value) => {
    expect(safeTimestamp(value)).toBeNull();
  });
});
