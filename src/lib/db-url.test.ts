import { describe, expect, it } from "vitest";
import { compatibilizarSsl } from "./db-url";

describe("compatibilizarSsl", () => {
  it("acrescenta uselibpqcompat quando há sslmode=require", () => {
    expect(compatibilizarSsl("postgres://u:p@h:6543/db?sslmode=require")).toBe(
      "postgres://u:p@h:6543/db?sslmode=require&uselibpqcompat=true",
    );
  });
  it("não mexe em URLs locais", () => {
    expect(compatibilizarSsl("postgres://u:p@localhost/db")).toBe("postgres://u:p@localhost/db");
  });
});
