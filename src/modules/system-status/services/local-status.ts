import "server-only";
import path from "node:path";
import { lstat, readFile, readdir } from "node:fs/promises";
import { safeTimestamp, type BackupState } from "../lib/status-values";

export async function readSmallJson(
  file: string,
): Promise<Record<string, unknown> | null> {
  try {
    const info = await lstat(file);
    if (!info.isFile() || info.size > 131072) return null;
    const result: unknown = JSON.parse(await readFile(file, "utf8"));
    return typeof result === "object" &&
      result !== null &&
      !Array.isArray(result)
      ? (result as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export async function getBackupStatus(root: string): Promise<BackupState> {
  const empty = { createdAt: null };
  const directory = path.join(root, "backups");
  try {
    const files = (await readdir(directory)).filter((name) =>
      /^planner-[\w.-]+\.dump\.json$/.test(name),
    );
    let latest: BackupState = empty;
    for (const file of files) {
      const manifest = await readSmallJson(path.join(directory, file));
      const at = safeTimestamp(manifest?.createdAt);
      if (
        !at ||
        typeof manifest?.planner !== "string" ||
        !/^planner-[\w.-]+\.dump$/.test(manifest.planner)
      )
        continue;
      const names = [manifest.planner];
      const complete = await Promise.all(
        names.map(async (name) => {
          try {
            const stat = await lstat(path.join(directory, name));
            return stat.isFile() && stat.size > 0;
          } catch {
            return false;
          }
        }),
      );
      if (
        complete.every(Boolean) &&
        (!latest.createdAt || at > latest.createdAt)
      )
        latest = { createdAt: at };
    }
    return latest;
  } catch {
    return empty;
  }
}
