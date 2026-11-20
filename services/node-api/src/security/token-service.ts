import { createHash, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { parseDuration, type Env } from "../config/env";
import { ROLES, type Role } from "../models/profile";
import type { KeyProvider } from "./keys";

export interface AccessClaims {
  userId: string;
  roles: Role[];
  email: string;
}

export interface IssuedToken {
  token: string;
  expiresIn: number;
}

type TokenEnv = Pick<
  Env,
  | "JWT_ISSUER"
  | "JWT_AUDIENCE"
  | "JWT_ACCESS_TTL"
  | "JWT_REFRESH_TTL"
  | "DEV_RETURN_EMAIL_TOKENS"
  | "NODE_ENV"
>;

export class TokenService {
  constructor(
    private readonly env: TokenEnv,
    private readonly keys: KeyProvider,
  ) {}

  async signAccessToken(claims: AccessClaims): Promise<IssuedToken> {
    const keySet = await this.keys.getKeys();
    const expiresIn = parseDuration(this.env.JWT_ACCESS_TTL);
    const token = await new SignJWT({
      email: claims.email,
      roles: claims.roles,
    })
      .setProtectedHeader({ alg: "RS256", kid: keySet.kid, typ: "JWT" })
      .setSubject(claims.userId)
      .setIssuer(this.env.JWT_ISSUER)
      .setAudience(this.env.JWT_AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(`${expiresIn}s`)
      .setJti(randomUUID())
      .sign(keySet.privateKey);

    return { token, expiresIn };
  }

  async verifyAccessToken(token: string): Promise<AccessClaims> {
    const keySet = await this.keys.getKeys();
    const { payload } = await jwtVerify(token, keySet.publicKey, {
      issuer: this.env.JWT_ISSUER,
      audience: this.env.JWT_AUDIENCE,
      algorithms: ["RS256"],
    });

    return {
      userId: requireSubject(payload),
      email: typeof payload.email === "string" ? payload.email : "",
      roles: parseRoles(payload.roles),
    };
  }

  hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  newOpaqueToken(): string {
    return randomBytes(32).toString("base64url");
  }

  refreshTokenLifetimeSeconds(): number {
    return parseDuration(this.env.JWT_REFRESH_TTL);
  }

  emailTokenLifetimeSeconds(): number {
    return 60 * 60;
  }

  mayReturnEmailTokens(): boolean {
    return this.env.NODE_ENV !== "production" && this.env.DEV_RETURN_EMAIL_TOKENS === "true";
  }

  async jwks(): Promise<{ keys: Array<Record<string, unknown>> }> {
    return (await this.keys.getKeys()).jwks;
  }
}

function requireSubject(payload: JWTPayload): string {
  if (typeof payload.sub !== "string" || payload.sub.length === 0) {
    throw new Error("Access token is missing its subject");
  }
  return payload.sub;
}

function parseRoles(value: JWTPayload["roles"]): Role[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return [
    ...new Set(value.filter((role): role is Role => ROLES.some((candidate) => candidate === role))),
  ];
}

function randomUUID(): string {
  return randomBytes(16).toString("hex");
}
