import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { eq } from "drizzle-orm";
import { app, createUser, request, resetDb } from "./fixtures";
import { postJson } from "./testApp";
import { getTestDb } from "./testDb";
import { usersTable } from "../identity/infra/persistence/schema";

const SIGNUP = { privacyAccepted: true, privacyVersion: "2026-12-08", password: "password123" };

describe("ceremony presence acknowledgement", () => {
  beforeAll(resetDb);
  afterAll(resetDb);

  it("signup without the acknowledgement is refused with 400 and creates no account", async () => {
    const email = `no-ack-${crypto.randomUUID()}@example.com`;
    const res = await postJson(app, "/auth/register", { ...SIGNUP, email, ceremonyPresenceAck: false });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ code: "CEREMONY_ACK_REQUIRED" });
    const missing = await postJson(app, "/auth/register", { ...SIGNUP, email });
    expect(missing.status).toBe(400);
    expect(await getTestDb().select().from(usersTable).where(eq(usersTable.email, email))).toHaveLength(0);
  });

  it("signup with the acknowledgement stores its timestamp", async () => {
    const email = `ack-${crypto.randomUUID()}@example.com`;
    const res = await postJson(app, "/auth/register", { ...SIGNUP, email, ceremonyPresenceAck: true });
    expect(res.status).toBe(200);
    const { id } = await res.json() as { id: string };
    const [row] = await getTestDb().select().from(usersTable).where(eq(usersTable.id, id as any));
    expect(row.ceremonyPresenceAckAt).toBeInstanceOf(Date);
  });

  it("printing the enrollment card without the acknowledgement answers 409, and accepting it unlocks the print", async () => {
    const user = await createUser("user");
    await getTestDb().update(usersTable).set({ ceremonyPresenceAckAt: null }).where(eq(usersTable.id, user.id as any));

    const blocked = await request("GET", "/exports/model-card/pdf", user.token);
    expect(blocked.status).toBe(409);
    expect(blocked.json).toMatchObject({ code: "CEREMONY_ACK_REQUIRED" });

    const ack = await request("POST", "/users/ceremony-presence-ack", user.token);
    expect(ack.status).toBe(200);
    const [first] = await getTestDb().select().from(usersTable).where(eq(usersTable.id, user.id as any));
    const firstAt = first.ceremonyPresenceAckAt;
    expect(firstAt).toBeInstanceOf(Date);

    // Idempotent: a second acceptance keeps the first timestamp.
    await request("POST", "/users/ceremony-presence-ack", user.token);
    const [again] = await getTestDb().select().from(usersTable).where(eq(usersTable.id, user.id as any));
    expect(again.ceremonyPresenceAckAt?.getTime()).toBe(firstAt?.getTime());

    const allowed = await request("GET", "/exports/model-card/pdf", user.token);
    expect(allowed.status).toBe(200);
  });

  it("the acknowledgement endpoint requires a logged-in user", async () => {
    const res = await request("POST", "/users/ceremony-presence-ack");
    expect(res.status).toBe(401);
  });
});
