import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { getBackupStatus, readSmallJson } from "./local-status";
let root: string;
beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), "planner-status-test-"));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});
async function manifest(
  planner = "planner-test.dump",
  createdAt = "2026-10-01T12:00:00Z",
  gym: string | null = null,
) {
  await mkdir(path.join(root, "backups"), { recursive: true });
  await writeFile(
    path.join(root, "backups/planner-test.dump.json"),
    JSON.stringify({ planner, createdAt, gym }),
  );
}
describe("complete Planner backup manifests", () => {
  it("requires a completed nonempty Planner dump", async () => {
    await manifest();
    expect((await getBackupStatus(root)).createdAt).toBeNull();
    await writeFile(
      path.join(root, "backups/planner-test.dump.partial"),
      "partial",
    );
    expect((await getBackupStatus(root)).createdAt).toBeNull();
    await writeFile(path.join(root, "backups/planner-test.dump"), "");
    expect((await getBackupStatus(root)).createdAt).toBeNull();
    await writeFile(path.join(root, "backups/planner-test.dump"), "archive");
    expect(await getBackupStatus(root)).toEqual({
      createdAt: "2026-10-01T12:00:00.000Z",
    });
  });
  it("accepts the Planner portion of historical joint manifests independently", async () => {
    await manifest(
      "planner-test.dump",
      "2026-10-01T12:00:00Z",
      "gym-missing.dump",
    );
    await writeFile(path.join(root, "backups/planner-test.dump"), "archive");
    expect((await getBackupStatus(root)).createdAt).not.toBeNull();
  });
  it("rejects manifest path traversal", async () => {
    await writeFile(path.join(root, "private.dump"), "private");
    await manifest("../private.dump");
    expect((await getBackupStatus(root)).createdAt).toBeNull();
  });
  it("ignores oversized and malformed JSON", async () => {
    await writeFile(path.join(root, "large.json"), " ".repeat(131073));
    await writeFile(path.join(root, "bad.json"), "{broken");
    expect(await readSmallJson(path.join(root, "large.json"))).toBeNull();
    expect(await readSmallJson(path.join(root, "bad.json"))).toBeNull();
  });
});
