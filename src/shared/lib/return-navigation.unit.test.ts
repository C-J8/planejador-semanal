import { describe, expect, it } from "vitest";
import { safeReturnTo } from "@/shared/lib/return-navigation";

describe("return navigation", () => {
  it("preserva caminhos internos com consulta", () => {
    expect(safeReturnTo("/dia?date=2026-08-04", "/semana")).toBe(
      "/dia?date=2026-08-04",
    );
  });
  it.each([
    "https://example.com",
    "//example.com",
    "//planner.invalid",
    "/\\example.com",
    "/\n/example.com",
    "/\t/example.com",
    "dia",
    undefined,
  ])("rejeita retorno externo ou inválido", (value) => {
    expect(safeReturnTo(value, "/semana")).toBe("/semana");
  });
  it("keeps an internal path internal after normalizing dot segments", () => {
    const result = safeReturnTo("/a/..//example.com", "/semana");
    expect(new URL(result, "http://localhost:3000").origin).toBe(
      "http://localhost:3000",
    );
  });
});
