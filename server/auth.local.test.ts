import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { hashPassword, verifyPassword } from "./_core/password";

const mocks = vi.hoisted(() => {
  process.env.JWT_SECRET =
    "local-auth-test-secret-that-is-at-least-thirty-two-bytes";
  return {
    createUser: vi.fn(),
    getUserByEmail: vi.fn(),
    updateUserLastSignedIn: vi.fn(),
  };
});

vi.mock("./db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./db")>();
  return {
    ...actual,
    ...mocks,
  };
});

const publicUser = {
  id: 7,
  name: "Test User",
  email: "test@example.com",
  role: "user" as const,
  nationalId: "12345678",
  phoneNumber: "+263712345678",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createContext() {
  const cookies: Array<{ name: string; value: string }> = [];
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "http",
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: (name: string, value: string) => {
        cookies.push({ name, value });
      },
    } as TrpcContext["res"],
  };
  return { ctx, cookies };
}

describe("local authentication", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a user with a password hash and starts a session", async () => {
    mocks.getUserByEmail.mockResolvedValue(undefined);
    mocks.createUser.mockResolvedValue(publicUser);
    const { ctx, cookies } = createContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        name: "Test User",
        email: "TEST@example.com",
        password: "correct-horse-battery",
        nationalId: "12345678",
        phoneNumber: "+263712345678",
      })
    ).resolves.toEqual({ success: true });

    const insertedUser = mocks.createUser.mock.calls[0]?.[0];
    expect(insertedUser.email).toBe("test@example.com");
    expect(insertedUser.passwordHash).not.toBe("correct-horse-battery");
    await expect(
      verifyPassword("correct-horse-battery", insertedUser.passwordHash)
    ).resolves.toBe(true);
    expect(cookies).toHaveLength(1);
  });

  it("authenticates with the stored hash and rejects an incorrect password", async () => {
    const passwordHash = await hashPassword("correct-horse-battery");
    mocks.getUserByEmail.mockResolvedValue({
      ...publicUser,
      passwordHash,
    });
    const { ctx, cookies } = createContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({
        email: "TEST@example.com",
        password: "correct-horse-battery",
      })
    ).resolves.toEqual({ success: true });
    expect(mocks.getUserByEmail).toHaveBeenCalledWith("test@example.com");
    expect(cookies).toHaveLength(1);

    const failedContext = createContext();
    await expect(
      appRouter.createCaller(failedContext.ctx).auth.login({
        email: "test@example.com",
        password: "incorrect-password",
      })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(failedContext.cookies).toHaveLength(0);
  });
});
