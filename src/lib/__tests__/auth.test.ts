// @vitest-environment node
import { test, expect, vi, beforeEach, afterEach } from "vitest";
import { jwtVerify } from "jose";

vi.mock("server-only", () => ({}));

const cookieStore = {
  set: vi.fn(),
  get: vi.fn(),
  delete: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "development-secret-key"
);

beforeEach(() => {
  cookieStore.set.mockClear();
  cookieStore.get.mockClear();
  cookieStore.delete.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test("createSession sets an auth-token cookie", async () => {
  const { createSession } = await import("@/lib/auth");

  await createSession("user-123", "alice@example.com");

  expect(cookieStore.set).toHaveBeenCalledTimes(1);
  const [name, token, options] = cookieStore.set.mock.calls[0];
  expect(name).toBe("auth-token");
  expect(typeof token).toBe("string");
  expect(token.length).toBeGreaterThan(0);
  expect(options).toMatchObject({
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
});

test("createSession signs a JWT containing the userId and email", async () => {
  const { createSession } = await import("@/lib/auth");

  await createSession("user-123", "alice@example.com");

  const [, token] = cookieStore.set.mock.calls[0];
  const { payload } = await jwtVerify(token, JWT_SECRET);

  expect(payload.userId).toBe("user-123");
  expect(payload.email).toBe("alice@example.com");
});

test("createSession sets cookie expiry roughly 7 days in the future", async () => {
  const { createSession } = await import("@/lib/auth");

  const before = Date.now();
  await createSession("user-123", "alice@example.com");
  const after = Date.now();

  const options = cookieStore.set.mock.calls[0][2];
  const expires = options.expires as Date;
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  expect(expires).toBeInstanceOf(Date);
  expect(expires.getTime()).toBeGreaterThanOrEqual(before + sevenDaysMs - 1000);
  expect(expires.getTime()).toBeLessThanOrEqual(after + sevenDaysMs + 1000);
});

test("createSession encodes a JWT expiration matching the cookie expiry", async () => {
  const { createSession } = await import("@/lib/auth");

  await createSession("user-123", "alice@example.com");

  const [, token, options] = cookieStore.set.mock.calls[0];
  const { payload } = await jwtVerify(token, JWT_SECRET);

  expect(payload.exp).toBeDefined();
  const cookieExpiresSeconds = Math.floor(
    (options.expires as Date).getTime() / 1000
  );
  expect(Math.abs((payload.exp as number) - cookieExpiresSeconds)).toBeLessThanOrEqual(2);
});

test("createSession marks the cookie secure only in production", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.resetModules();
  const { createSession: createDev } = await import("@/lib/auth");
  await createDev("user-123", "alice@example.com");
  expect(cookieStore.set.mock.calls[0][2].secure).toBe(false);

  cookieStore.set.mockClear();

  vi.stubEnv("NODE_ENV", "production");
  vi.resetModules();
  const { createSession: createProd } = await import("@/lib/auth");
  await createProd("user-123", "alice@example.com");
  expect(cookieStore.set.mock.calls[0][2].secure).toBe(true);
});

test("createSession encodes payload that getSession can read back", async () => {
  const { createSession, getSession } = await import("@/lib/auth");

  await createSession("user-456", "bob@example.com");
  const token = cookieStore.set.mock.calls[0][1] as string;
  cookieStore.get.mockReturnValue({ value: token });

  const session = await getSession();

  expect(session?.userId).toBe("user-456");
  expect(session?.email).toBe("bob@example.com");
});
