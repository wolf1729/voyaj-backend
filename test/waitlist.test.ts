import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import type { NextFunction, Request, Response } from "express";
import { Resend } from "resend";
import Waitlist, { type WaitlistDocument } from "../src/models/Waitlist.js";
import { joinWaitlist } from "../src/modules/waitlist/waitlist.controller.js";

process.env.RESEND_API_KEY = "re_test";

/** The part of Resend's HTTP result that emails.send reads. */
interface ResendResult {
  data: { id: string } | null;
  error: { name: string } | null;
}

function setup(t: TestContext) {
  const post = t.mock.method(Resend.prototype, "post", (): Promise<ResendResult> =>
    Promise.resolve({ data: { id: "mail-1" }, error: null })
  );
  const find = t.mock.method(Waitlist, "findOne", (): Promise<WaitlistDocument | null> => Promise.resolve(null));
  const create = t.mock.method(Waitlist, "create", async (fields: object): Promise<WaitlistDocument> => {
    const entry = new Waitlist(fields);
    await entry.validate();
    return entry;
  });
  return { post, find, create };
}

/** Records what the controller sends, in place of an Express response. */
interface FakeResponse {
  code?: number;
  body?: unknown;
  status(code: number): FakeResponse;
  json(body: unknown): void;
}

async function submit(email: string, destination?: string): Promise<FakeResponse> {
  const res: FakeResponse = {
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; },
  };
  await joinWaitlist(
    { body: { email, destination } } as Request,
    res as unknown as Response,
    assert.fail as NextFunction,
  );
  return res;
}

test("sends the boarding pass to the saved address", async (t) => {
  const { post, create } = setup(t);
  const { code, body } = await submit(" Passenger+1@Example.travel ", " Lisbon ");
  assert.equal(code, 200);
  assert.deepEqual(body, { success: true, message: "You are on the waitlist." });
  const entry = (await create.mock.calls[0].result) as WaitlistDocument;
  assert.equal(entry.destination, "Lisbon");
  assert.equal(post.mock.callCount(), 1);
  const [path, payload, options] = post.mock.calls[0].arguments as [string, Record<string, string>, Record<string, string>];
  assert.equal(path, "/emails");
  assert.equal(payload.from, "Voyaj <hello@voyaj.xyz>");
  assert.equal(payload.to, "passenger+1@example.travel");
  assert.equal(options.idempotencyKey, "waitlist-confirmation/" + entry._id);
  assert.match(payload.html, /BOARDING PASS/);
  assert.match(payload.html, /mailto:support@voyaj\.xyz/);
  assert.doesNotMatch(payload.html, /\[[A-Z ]+\]/);
});

test("invalid and duplicate submissions never trigger an email", async (t) => {
  const { post, find, create } = setup(t);
  assert.equal((await submit("bad-address")).code, 400);
  find.mock.mockImplementationOnce(() => Promise.resolve(new Waitlist({ email: "existing@example.com" })));
  const existing = await submit("existing@example.com");
  assert.equal(existing.code, 200);
  assert.deepEqual(existing.body, { success: true, message: "You are on the waitlist." });
  create.mock.mockImplementationOnce(() => Promise.reject(Object.assign(new Error("duplicate"), { code: 11000 })));
  assert.deepEqual((await submit("simultaneous@example.com")).body, existing.body);
  assert.equal(post.mock.callCount(), 0);
});

test("a rejected confirmation leaves the signup successful", async (t) => {
  const { post } = setup(t);
  t.mock.method(console, "error", () => {});
  post.mock.mockImplementationOnce(() => Promise.resolve({ data: null, error: { name: "rate_limit_exceeded" } }));
  const { code, body } = await submit("saved@example.com");
  assert.equal(code, 200);
  assert.equal(post.mock.callCount(), 1);
  assert.deepEqual(body, { success: true, message: "You are on the waitlist." });
});
