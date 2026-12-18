const ITERATIONS = 600_000;
const SALT_BYTES = 16;
const DIGEST_BYTES = 32;

export interface LocalCredential {
  version: 1;
  iterations: typeof ITERATIONS;
  salt: string;
  digest: string;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}

function fromHex(value: string): Uint8Array {
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (pair) =>
    Number.parseInt(pair, 16)
  );
}

function validatePassword(password: string): void {
  if (password.length < 8 || password.length > 128) {
    throw new Error("A senha local deve ter entre 8 e 128 caracteres");
  }
}

async function derive(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new Uint8Array(salt),
      iterations: ITERATIONS,
      hash: "SHA-256"
    },
    key,
    DIGEST_BYTES * 8
  );
  return new Uint8Array(bits);
}

export function parseLocalCredential(value: unknown): LocalCredential {
  if (!value || typeof value !== "object") {
    throw new Error("Credencial local inválida");
  }

  const candidate = value as Record<string, unknown>;
  if (
    candidate.version !== 1 ||
    candidate.iterations !== ITERATIONS ||
    typeof candidate.salt !== "string" ||
    !/^[0-9a-f]{32}$/.test(candidate.salt) ||
    typeof candidate.digest !== "string" ||
    !/^[0-9a-f]{64}$/.test(candidate.digest)
  ) {
    throw new Error("Formato de credencial local incompatível");
  }

  return candidate as unknown as LocalCredential;
}

export async function createLocalCredential(
  password: string
): Promise<LocalCredential> {
  validatePassword(password);
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const digest = await derive(password, salt);

  return {
    version: 1,
    iterations: ITERATIONS,
    salt: toHex(salt),
    digest: toHex(digest)
  };
}

export async function verifyLocalCredential(
  password: string,
  value: unknown
): Promise<boolean> {
  const credential = parseLocalCredential(value);
  if (password.length < 8 || password.length > 128) return false;

  const actual = await derive(password, fromHex(credential.salt));
  const expected = fromHex(credential.digest);
  let difference = 0;

  for (let index = 0; index < DIGEST_BYTES; index++) {
    difference |= actual[index] ^ expected[index];
  }

  return difference === 0;
}
