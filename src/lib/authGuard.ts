import { prisma } from "@/lib/prisma";

/**
 * OTP brute-force / rate-limit protection, backed by SQLite (the `AuthGuard`
 * table). No Redis or in-memory cache — safe for single-instance and
 * multi-instance deployments backed by the same SQLite file.
 *
 * Counters are keyed by an arbitrary `scope` ("phone:<digits>" or "ip:<ip>")
 * plus a `kind` ("otp_request" | "otp_verify"), so the same primitives protect
 * both per-phone and per-IP limits.
 *
 * Limits are configurable via env (with safe production defaults).
 */

type GuardKind = "otp_request" | "otp_verify";

const TEN_MIN = 10 * 60 * 1000;

// ---- Configurable limits (env overrides, sane defaults) ----
const REQUEST_MAX_PER_PHONE = Number(process.env.OTP_REQ_MAX_PER_PHONE ?? 5);
const REQUEST_WINDOW_MS = TEN_MIN;
const REQUEST_COOLDOWN_MS = Number(process.env.OTP_REQ_COOLDOWN_MS ?? 60_000); // 60s between requests
const REQUEST_MAX_PER_IP = Number(process.env.OTP_REQ_MAX_PER_IP ?? 50);

const VERIFY_MAX_FAILURES_PER_PHONE = Number(process.env.OTP_VERIFY_MAX_FAILURES ?? 5);
const VERIFY_LOCK_MS = Number(process.env.OTP_VERIFY_LOCK_MS ?? 15 * 60 * 1000); // 15min lockout
const VERIFY_MAX_PER_IP = Number(process.env.OTP_VERIFY_MAX_PER_IP ?? 20);

export interface AllowResult {
  allowed: boolean;
  retryAfterSec?: number;
}

// ---------------------------------------------------------------------------
// Low-level primitives
// ---------------------------------------------------------------------------

function nowMs() {
  return Date.now();
}

async function getRow(scope: string, kind: GuardKind) {
  return prisma.authGuard.findUnique({
    where: { scope_kind: { scope, kind } },
  });
}

/**
 * Increment a counter and enforce a sliding window + optional per-attempt
 * cooldown. Used for OTP *requests* (each attempt counts).
 */
async function touch(
  scope: string,
  kind: GuardKind,
  opts: { windowMs: number; cooldownMs?: number; max: number },
): Promise<AllowResult> {
  const now = new Date();
  const t = nowMs();
  const row = await prisma.authGuard.upsert({
    where: { scope_kind: { scope, kind } },
    create: { scope, kind, attempts: 0, windowStart: now, lastAttemptAt: now, lockedUntil: null },
    update: {},
  });

  const prevLast = row.lastAttemptAt.getTime();

  // Per-attempt cooldown (skip on the very first attempt for this scope).
  if (opts.cooldownMs && row.attempts > 0 && t - prevLast < opts.cooldownMs) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((opts.cooldownMs - (t - prevLast)) / 1000)),
    };
  }

  // Sliding window reset if the window has fully elapsed.
  let attempts = row.attempts;
  let windowStart = row.windowStart.getTime();
  if (t - windowStart > opts.windowMs) {
    const u = await prisma.authGuard.update({
      where: { scope_kind: { scope, kind } },
      data: { attempts: 1, windowStart: now, lastAttemptAt: now },
    });
    attempts = 1;
    windowStart = u.windowStart.getTime();
  } else {
    const u = await prisma.authGuard.update({
      where: { scope_kind: { scope, kind } },
      data: { attempts: { increment: 1 }, lastAttemptAt: now },
    });
    attempts = u.attempts;
  }

  if (attempts > opts.max) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((opts.windowMs - (t - windowStart)) / 1000)),
    };
  }
  return { allowed: true };
}

/** Read-only: is this scope currently over its count limit? (no increment) */
async function peekBlocked(
  scope: string,
  kind: GuardKind,
  opts: { windowMs: number; max: number },
): Promise<{ retryAfterSec: number } | null> {
  const row = await getRow(scope, kind);
  if (!row) return null;
  if (nowMs() - row.windowStart.getTime() > opts.windowMs) return null; // window expired
  if (row.attempts > opts.max) {
    return {
      retryAfterSec: Math.max(
        1,
        Math.ceil((opts.windowMs - (nowMs() - row.windowStart.getTime())) / 1000),
      ),
    };
  }
  return null;
}

/** Returns remaining lock seconds (>0) if locked, else 0. */
async function lockRemainingSec(scope: string, kind: GuardKind): Promise<number> {
  const row = await getRow(scope, kind);
  if (row?.lockedUntil && row.lockedUntil.getTime() > nowMs()) {
    return Math.ceil((row.lockedUntil.getTime() - nowMs()) / 1000);
  }
  return 0;
}

/** Increment a failure counter; lock the scope once the threshold is reached. */
async function incrementFailure(
  scope: string,
  kind: GuardKind,
  opts: { maxFailures: number; lockMs: number },
): Promise<boolean> {
  const now = new Date();
  const row = await prisma.authGuard.upsert({
    where: { scope_kind: { scope, kind } },
    create: { scope, kind, attempts: 1, windowStart: now, lastAttemptAt: now, lockedUntil: null },
    update: { attempts: { increment: 1 }, lastAttemptAt: now },
  });
  if (row.attempts >= opts.maxFailures) {
    await prisma.authGuard.update({
      where: { scope_kind: { scope, kind } },
      data: { lockedUntil: new Date(nowMs() + opts.lockMs), attempts: 0 },
    });
    return true;
  }
  return false;
}

async function resetScope(scope: string, kind: GuardKind) {
  await prisma.authGuard.upsert({
    where: { scope_kind: { scope, kind } },
    create: { scope, kind, attempts: 0, windowStart: new Date(), lastAttemptAt: new Date(), lockedUntil: null },
    update: { attempts: 0, lockedUntil: null, windowStart: new Date(), lastAttemptAt: new Date() },
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Rate-limit an OTP *request* (per phone + per IP). */
export async function checkOtpRequest(phone: string, ip: string): Promise<AllowResult> {
  if (ip !== "unknown") {
    const ipRes = await touch(`ip:${ip}`, "otp_request", {
      windowMs: REQUEST_WINDOW_MS,
      max: REQUEST_MAX_PER_IP,
    });
    if (!ipRes.allowed) return ipRes;
  }
  return touch(`phone:${phone}`, "otp_request", {
    windowMs: REQUEST_WINDOW_MS,
    cooldownMs: REQUEST_COOLDOWN_MS,
    max: REQUEST_MAX_PER_PHONE,
  });
}

/** Read-only check before verifying an OTP (lockout + per-IP limit). */
export async function checkOtpVerify(phone: string, ip: string): Promise<AllowResult> {
  const lock = await lockRemainingSec(`phone:${phone}`, "otp_verify");
  if (lock > 0) return { allowed: false, retryAfterSec: lock };
  if (ip !== "unknown") {
    const blocked = await peekBlocked(`ip:${ip}`, "otp_verify", {
      windowMs: REQUEST_WINDOW_MS,
      max: VERIFY_MAX_PER_IP,
    });
    if (blocked) return { allowed: false, retryAfterSec: blocked.retryAfterSec };
  }
  return { allowed: true };
}

/** Record a failed OTP verification (may trigger per-phone lockout). */
export async function recordOtpVerifyFailure(phone: string, ip: string): Promise<{ locked: boolean }> {
  let locked = false;
  if (ip !== "unknown") {
    await incrementFailure(`ip:${ip}`, "otp_verify", { maxFailures: VERIFY_MAX_PER_IP, lockMs: 0 });
  }
  locked = await incrementFailure(`phone:${phone}`, "otp_verify", {
    maxFailures: VERIFY_MAX_FAILURES_PER_PHONE,
    lockMs: VERIFY_LOCK_MS,
  });
  return { locked };
}

/** Reset failure counters after a successful login. */
export async function resetOtpVerify(phone: string, ip: string): Promise<void> {
  await resetScope(`phone:${phone}`, "otp_verify");
  if (ip !== "unknown") await resetScope(`ip:${ip}`, "otp_verify");
}

/** Extract the client IP from a Request/Headers (proxy-aware). */
export function getIp(request?: Request | Headers | null): string {
  if (!request) return "unknown";

  const headers =
    "headers" in request && request.headers
      ? request.headers
      : (request as Headers);

  const get = (k: string): string | null => {
    if (headers && typeof headers.get === "function") {
      return headers.get(k);
    }
    const h = headers as unknown as Record<string, string | string[]> | null;
    if (!h) return null;
    const v = h[k.toLowerCase()] ?? h[k];
    return Array.isArray(v) ? v[0] ?? null : v ?? null;
  };

  const xff = get("x-forwarded-for");
  if (xff) {
    const first = String(xff).split(",")[0]?.trim();
    if (first) return first;
  }
  const real = get("x-real-ip");
  if (real) return String(real).trim();
  return "unknown";
}
