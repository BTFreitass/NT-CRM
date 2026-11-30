import { afterEach, describe, expect, it, vi } from "vitest";
import { segredoAuth } from "./auth-secret";

afterEach(() => vi.unstubAllEnvs());

describe("segredoAuth", () => {
  it("prefere AUTH_SECRET", () => {
    vi.stubEnv("AUTH_SECRET", "abc");
    vi.stubEnv("SUPABASE_JWT_SECRET", "xyz");
    expect(segredoAuth()).toBe("abc");
  });
  it("deriva do segredo do Supabase de forma estável e sem expor o original", () => {
    vi.stubEnv("AUTH_SECRET", "");
    vi.stubEnv("SUPABASE_JWT_SECRET", "segredo-supabase");
    const a = segredoAuth();
    expect(a).toBe(segredoAuth());
    expect(a).not.toContain("segredo-supabase");
    expect(a!.length).toBeGreaterThan(30);
  });
});
