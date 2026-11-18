import type { Pool } from "pg";
import { ConflictError } from "../errors/app-error";
import { parseRole } from "../models/profile";
import type {
  AuthUser,
  CredentialRecord,
  EmailTokenRecord,
  EmailTokenType,
  NewUser,
  RefreshTokenRecord,
  UserStatus,
} from "../models/auth";
import type { AuthRepository } from "./auth-repository";

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  status: string;
  email_verified: boolean;
}

interface CredentialRow {
  user_id: string;
  password_hash: string;
  failed_login_attempts: number;
  locked_until: Date | null;
}

interface RefreshRow {
  id: string;
  user_id: string;
  family_id: string;
  token_hash: string;
  expires_at: Date;
  revoked_at: Date | null;
}

interface EmailTokenRow {
  id: string;
  user_id: string;
  type: string;
  token_hash: string;
  expires_at: Date;
  used_at: Date | null;
}

function mapUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: parseRole(row.role),
    status: row.status as UserStatus,
    emailVerified: row.email_verified,
  };
}

function mapCredentials(row: CredentialRow): CredentialRecord {
  return {
    userId: row.user_id,
    passwordHash: row.password_hash,
    failedLoginAttempts: row.failed_login_attempts,
    lockedUntil: row.locked_until,
  };
}

function mapRefresh(row: RefreshRow): RefreshTokenRecord {
  return {
    id: row.id,
    userId: row.user_id,
    familyId: row.family_id,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

function mapEmailToken(row: EmailTokenRow): EmailTokenRecord {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type as EmailTokenType,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
  };
}

const userColumns = "id, email, full_name, role, status, email_verified";

export class PgAuthRepository implements AuthRepository {
  constructor(private readonly pool: Pool) {}

  async findUserByEmail(email: string): Promise<AuthUser | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT ${userColumns} FROM identity.users WHERE lower(email) = lower($1)`,
      [email],
    );
    const row = result.rows[0];
    return row ? mapUser(row) : null;
  }

  async findUserById(userId: string): Promise<AuthUser | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT ${userColumns} FROM identity.users WHERE id = $1`,
      [userId],
    );
    const row = result.rows[0];
    return row ? mapUser(row) : null;
  }

  async findCredentials(userId: string): Promise<CredentialRecord | null> {
    const result = await this.pool.query<CredentialRow>(
      `SELECT user_id, password_hash, failed_login_attempts, locked_until
       FROM identity.credentials WHERE user_id = $1`,
      [userId],
    );
    const row = result.rows[0];
    return row ? mapCredentials(row) : null;
  }

  async createUser(input: NewUser): Promise<AuthUser> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query<UserRow>(
        `INSERT INTO identity.users (email, full_name, role)
         VALUES ($1, $2, $3)
         RETURNING ${userColumns}`,
        [input.email.toLowerCase(), input.fullName, input.role],
      );
      const user = result.rows[0];
      if (!user) {
        throw new Error("User insert returned no row");
      }
      await client.query(
        `INSERT INTO identity.credentials (user_id, password_hash) VALUES ($1, $2)`,
        [user.id, input.passwordHash],
      );
      await client.query(`INSERT INTO identity.profiles (user_id) VALUES ($1)`, [user.id]);
      await client.query(`INSERT INTO identity.settings (user_id) VALUES ($1)`, [user.id]);
      await client.query("COMMIT");
      return mapUser(user);
    } catch (error) {
      await client.query("ROLLBACK");
      if (isUniqueViolation(error)) {
        throw new ConflictError("Email is already registered");
      }
      throw error;
    } finally {
      client.release();
    }
  }

  async setPassword(userId: string, passwordHash: string): Promise<void> {
    await this.pool.query(
      `UPDATE identity.credentials
       SET password_hash = $2, password_updated_at = now(), failed_login_attempts = 0, locked_until = NULL
       WHERE user_id = $1`,
      [userId, passwordHash],
    );
  }

  async recordFailedLogin(
    userId: string,
    attempts: number,
    lockedUntil: Date | null,
  ): Promise<void> {
    await this.pool.query(
      `UPDATE identity.credentials SET failed_login_attempts = $2, locked_until = $3 WHERE user_id = $1`,
      [userId, attempts, lockedUntil],
    );
  }

  async markEmailVerified(userId: string): Promise<void> {
    await this.pool.query(
      `UPDATE identity.users SET email_verified = true, updated_at = now() WHERE id = $1`,
      [userId],
    );
  }

  async createRefreshToken(record: Omit<RefreshTokenRecord, "id" | "revokedAt">): Promise<void> {
    await this.pool.query(
      `INSERT INTO identity.refresh_tokens (user_id, family_id, token_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [record.userId, record.familyId, record.tokenHash, record.expiresAt],
    );
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const result = await this.pool.query<RefreshRow>(
      `SELECT id, user_id, family_id, token_hash, expires_at, revoked_at
       FROM identity.refresh_tokens WHERE token_hash = $1`,
      [tokenHash],
    );
    const row = result.rows[0];
    return row ? mapRefresh(row) : null;
  }

  async revokeRefreshToken(id: string): Promise<void> {
    await this.pool.query(`UPDATE identity.refresh_tokens SET revoked_at = now() WHERE id = $1`, [
      id,
    ]);
  }

  async revokeRefreshFamily(familyId: string): Promise<void> {
    await this.pool.query(
      `UPDATE identity.refresh_tokens SET revoked_at = now() WHERE family_id = $1`,
      [familyId],
    );
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    await this.pool.query(
      `UPDATE identity.refresh_tokens SET revoked_at = now() WHERE user_id = $1`,
      [userId],
    );
  }

  async createEmailToken(record: Omit<EmailTokenRecord, "id" | "usedAt">): Promise<void> {
    await this.pool.query(
      `INSERT INTO identity.email_tokens (user_id, token_hash, type, expires_at) VALUES ($1, $2, $3, $4)`,
      [record.userId, record.tokenHash, record.type, record.expiresAt],
    );
  }

  async consumeEmailToken(tokenHash: string, type: EmailTokenType): Promise<string | null> {
    const result = await this.pool.query<{ user_id: string }>(
      `UPDATE identity.email_tokens SET used_at = now()
       WHERE token_hash = $1 AND type = $2 AND used_at IS NULL AND expires_at > now()
       RETURNING user_id`,
      [tokenHash, type],
    );
    return result.rows[0]?.user_id ?? null;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}
