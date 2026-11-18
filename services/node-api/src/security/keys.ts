import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import {
  calculateJwkThumbprint,
  exportJWK,
  exportPKCS8,
  exportSPKI,
  generateKeyPair,
  importPKCS8,
  importSPKI,
  type KeyLike,
} from "jose";

export interface SigningKeys {
  privateKey: KeyLike;
  publicKey: KeyLike;
  jwks: { keys: Array<Record<string, unknown>> };
  kid: string;
}

export interface KeyProvider {
  getKeys(): Promise<SigningKeys>;
}

async function describePublicKey(publicKey: KeyLike): Promise<Pick<SigningKeys, "jwks" | "kid">> {
  const jwk = await exportJWK(publicKey);
  const kid = await calculateJwkThumbprint(jwk, "sha256");
  return { kid, jwks: { keys: [{ ...jwk, kid, alg: "RS256", use: "sig" }] } };
}

export async function createSigningKeys(): Promise<SigningKeys> {
  const generated = await generateKeyPair("RS256", { extractable: true });
  return {
    privateKey: generated.privateKey,
    publicKey: generated.publicKey,
    ...(await describePublicKey(generated.publicKey)),
  };
}

export class GeneratedKeyProvider implements KeyProvider {
  private keys: SigningKeys | undefined;

  async getKeys(): Promise<SigningKeys> {
    this.keys ??= await createSigningKeys();
    return this.keys;
  }
}

export class FileKeyProvider implements KeyProvider {
  private keys: SigningKeys | undefined;

  constructor(
    private readonly privateKeyPath: string,
    private readonly publicKeyPath: string,
  ) {}

  async getKeys(): Promise<SigningKeys> {
    if (this.keys) {
      return this.keys;
    }

    let privatePem: string;
    let publicPem: string;
    try {
      [privatePem, publicPem] = await Promise.all([
        readFile(this.privateKeyPath, "utf8"),
        readFile(this.publicKeyPath, "utf8"),
      ]);
    } catch {
      const generated = await createSigningKeys();
      [privatePem, publicPem] = await Promise.all([
        exportPKCS8(generated.privateKey),
        exportSPKI(generated.publicKey),
      ]);
      await mkdir(dirname(this.privateKeyPath), { recursive: true, mode: 0o700 });
      await mkdir(dirname(this.publicKeyPath), { recursive: true, mode: 0o700 });
      await writeFile(this.privateKeyPath, privatePem, { mode: 0o600, flag: "wx" });
      await writeFile(this.publicKeyPath, publicPem, { mode: 0o644, flag: "wx" });
    }

    const publicKey = await importSPKI(publicPem, "RS256");
    this.keys = {
      privateKey: await importPKCS8(privatePem, "RS256"),
      publicKey,
      ...(await describePublicKey(publicKey)),
    };
    return this.keys;
  }
}
