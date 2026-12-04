import { z } from "zod";

export const statusSnapshotSchema = z.object({
  checkedAt: z.string().datetime(),
  cards: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      level: z.enum(["ok", "warning", "error", "neutral"]),
      label: z.string(),
      detail: z.string(),
      facts: z.array(
        z.object({ label: z.string(), at: z.string().datetime().nullable() }),
      ),
    }),
  ),
});

export type StatusSnapshot = z.infer<typeof statusSnapshotSchema>;
export type StatusCard = StatusSnapshot["cards"][number];

export function safeTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(value))
    return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) &&
    date.getTime() <= Date.now() + 300000
    ? date.toISOString()
    : null;
}

export type PlannerState = {
  database: boolean;
  chessAvailable: boolean;
  chess: { lastSyncedAt: string | null; lastSyncStatus: string } | null;
};
export type BackupState = { createdAt: string | null };

export function buildStatusSnapshot(
  planner: PlannerState,
  backup: BackupState,
): StatusSnapshot {
  const fact = (label: string, at: string | null) => ({ label, at });
  const cards: StatusCard[] = [
    {
      id: "database",
      title: "Planner e banco",
      level: planner.database ? "ok" : "error",
      label: planner.database ? "Conectado" : "Indisponível",
      detail: planner.database
        ? "O Planner consegue consultar seu banco."
        : "Confira o Docker e a configuração do banco. Os outros cartões continuam disponíveis.",
      facts: [],
    },
  ];
  const chess = planner.chess;
  cards.push({
    id: "chess",
    title: "Chess.com",
    level: !planner.chessAvailable
      ? "error"
      : !chess
        ? "neutral"
        : chess.lastSyncStatus === "ERROR"
          ? "warning"
          : chess.lastSyncedAt
            ? "ok"
            : "neutral",
    label: !planner.chessAvailable
      ? "Consulta indisponível"
      : !chess
        ? "Não conectado"
        : chess.lastSyncStatus === "ERROR"
          ? "Última atualização falhou"
          : chess.lastSyncedAt
            ? "Histórico atualizado"
            : "Ainda não atualizado",
    detail: !planner.chessAvailable
      ? "Não foi possível consultar o histórico salvo."
      : chess?.lastSyncStatus === "ERROR"
        ? "Os dados anteriores foram preservados. Confira a página de Xadrez."
        : "Esta consulta não busca partidas novas. A atualização continua na página de Xadrez.",
    facts: [
      fact("Última atualização bem-sucedida", chess?.lastSyncedAt ?? null),
    ],
  });
  const oldBackup =
    backup.createdAt !== null &&
    Date.now() - new Date(backup.createdAt).getTime() > 7 * 86400000;
  cards.push({
    id: "backups",
    title: "Backups",
    level: !backup.createdAt || oldBackup ? "warning" : "ok",
    label: !backup.createdAt
      ? "Cópia completa não encontrada"
      : oldBackup
        ? "Cópia registrada há mais de 7 dias"
        : "Cópia do Planner registrada",
    detail: !backup.createdAt
      ? "Não foi encontrado um manifesto com todos os arquivos necessários. Use npm.cmd run backup para uma cópia extra."
      : "O manifesto e os arquivos foram conferidos. Esta tela não restaura, cria nem remove backups.",
    facts: [fact("Último backup completo pelo Planner", backup.createdAt)],
  });
  return { checkedAt: new Date().toISOString(), cards };
}
