import { webcrypto } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  createLocalCredential,
  parseLocalCredential,
  verifyLocalCredential
} from "../../src/system/lock/credential";

beforeAll(() => {
  vi.stubGlobal("crypto", webcrypto);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("credencial visual local", () => {
  it("usa sal diferente e não armazena a senha em texto puro", async () => {
    const password = "senha local de teste";
    const first = await createLocalCredential(password);
    const second = await createLocalCredential(password);

    expect(first.salt).not.toBe(second.salt);
    expect(first.digest).not.toBe(second.digest);
    expect(JSON.stringify(first)).not.toContain(password);
    expect(await verifyLocalCredential(password, first)).toBe(true);
    expect(await verifyLocalCredential("senha incorreta", first)).toBe(false);
  });

  it("rejeita senha curta e dados persistidos incompatíveis", async () => {
    await expect(createLocalCredential("curta")).rejects.toThrow();
    expect(() =>
      parseLocalCredential({
        version: 1,
        iterations: 1,
        salt: "00".repeat(16),
        digest: "00".repeat(32)
      })
    ).toThrow();
  });
});
