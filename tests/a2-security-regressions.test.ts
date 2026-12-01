/**
 * A2 — regression tests for the security findings in docs/AUDIT_A1_2026-12-01.md.
 * P0-1: /api/auth/session must not accept browser-supplied Google ID token claims.
 * P0-2: GET /api/google/workspace must be staff-only and must not leak user rows or tokens.
 * P1-1: session cookies must never be signed with the public fallback key in production.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  getSessionSecret,
  signSessionToken,
  verifySessionToken,
  type SessionTokenPayload,
} from "../src/lib/session-token";

const root = path.resolve(__dirname, "..");
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");

/** Returns the body of `export async function <name>(` up to the next top-level export. */
function handlerSource(source: string, name: string): string {
  const start = source.indexOf(`export async function ${name}(`);
  assert.ok(start >= 0, `handler ${name} not found`);
  const next = source.indexOf("\nexport ", start + 1);
  return next === -1 ? source.slice(start) : source.slice(start, next);
}

describe("P0-1 — /api/auth/session rejects unsigned Google claims", () => {
  const source = read("src/app/api/auth/session/route.ts");

  it("has no GOOGLE_ID_TOKEN login branch", () => {
    assert.doesNotMatch(source, /mode\s*===\s*["']GOOGLE_ID_TOKEN["']/);
  });

  it("never reads idTokenClaims from the request body", () => {
    assert.doesNotMatch(source, /idTokenClaims/);
  });

  it("does not call the Google user binder from this route", () => {
    assert.doesNotMatch(source, /authenticateVerifiedGoogleUser/);
  });

  it("still verifies Google sign-in server-side in the OAuth callback", () => {
    const callback = read("src/app/api/auth/google/callback/route.ts");
    assert.match(callback, /oauth2\.googleapis\.com\/tokeninfo/);
  });
});

describe("P0-2 — GET /api/google/workspace is staff-only and minimal", () => {
  const source = read("src/app/api/google/workspace/route.ts");
  const getHandler = handlerSource(source, "GET");

  it("checks the staff role before running any query", () => {
    const roleCheck = getHandler.indexOf("WORKSPACE_STAFF_ROLES.has(session.role)");
    const firstQuery = getHandler.indexOf("prisma.");
    assert.ok(roleCheck > 0, "role check missing");
    assert.ok(firstQuery > roleCheck, "a query runs before the role check");
    assert.match(getHandler, /status:\s*403/);
  });

  it("staff roles are exactly teacher, school admin and super admin", () => {
    const match = source.match(/WORKSPACE_STAFF_ROLES[^=]*=\s*new Set\(\[([^\]]*)\]/);
    assert.ok(match, "WORKSPACE_STAFF_ROLES not found");
    const roles = [...match![1].matchAll(/"([A-Z_]+)"/g)].map((m) => m[1]).sort();
    assert.deepEqual(roles, ["SCHOOL_ADMIN", "SUPER_ADMIN", "TEACHER"]);
  });

  it("does not return full user rows or submissions", () => {
    assert.doesNotMatch(getHandler, /user:\s*true/);
    assert.doesNotMatch(getHandler, /submissions:\s*true/);
  });

  it("does not fall back to another user's Google connection", () => {
    assert.doesNotMatch(getHandler, /googleConnection\s*\.\s*findFirst/);
    assert.doesNotMatch(getHandler, /fallbackConnection/);
  });

  it("never returns stored OAuth token fields", () => {
    assert.doesNotMatch(getHandler, /accessTokenHash|refreshTokenHash/);
  });
});

describe("P1-1 — session signing key", () => {
  it("throws in production when NEXTAUTH_SECRET is missing or blank", () => {
    assert.throws(() => getSessionSecret({ NODE_ENV: "production" }), /MISSING_NEXTAUTH_SECRET/);
    assert.throws(
      () => getSessionSecret({ NODE_ENV: "production", NEXTAUTH_SECRET: "   " }),
      /MISSING_NEXTAUTH_SECRET/
    );
  });

  it("uses the configured secret when present", () => {
    assert.equal(
      getSessionSecret({ NODE_ENV: "production", NEXTAUTH_SECRET: "configured-secret" }),
      "configured-secret"
    );
  });

  it("keeps a fallback for local dev and tests only", () => {
    assert.ok(getSessionSecret({ NODE_ENV: "development" }).length > 0);
    assert.ok(getSessionSecret({ NODE_ENV: "test" }).length > 0);
  });

  it("a cookie signed with the public fallback key is rejected once a real secret is set", async () => {
    const payload: SessionTokenPayload = {
      sessionId: "s-1",
      userId: "u-1",
      email: "attacker@example.com",
      fullName: "Attacker",
      role: "SUPER_ADMIN",
      activeViewRole: "ADMIN",
      csrfToken: "csrf",
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    const saved = process.env.NEXTAUTH_SECRET;
    try {
      delete process.env.NEXTAUTH_SECRET;
      const forged = await signSessionToken(payload);

      process.env.NEXTAUTH_SECRET = "real-deployment-secret";
      assert.equal(await verifySessionToken(forged), null);

      const genuine = await signSessionToken(payload);
      assert.equal((await verifySessionToken(genuine))?.userId, "u-1");
    } finally {
      if (saved === undefined) delete process.env.NEXTAUTH_SECRET;
      else process.env.NEXTAUTH_SECRET = saved;
    }
  });
});
