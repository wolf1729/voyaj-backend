import assert from "node:assert/strict";
import { test } from "node:test";
import { Resend } from "resend";
import Waitlist from "../src/models/Waitlist.js";
import { joinWaitlist } from "../src/modules/waitlist/waitlist.controller.js";

process.env.RESEND_API_KEY = "re_test";

function setup(t) {
  const post = t.mock.method(Resend.prototype, "post", () =>
    Promise.resolve({ data: { id: "mail-1" }, error: null })
  );
  const find = t.mock.method(Waitlist, "findOne", () => Promise.resolve(null));
  const create = t.mock.method(Waitlist, "create", async (fields) => {
    const entry = new Waitlist(fields);
    await entry.validate();
    return entry;
  });
  return { post, find, create };
}

async function submit(email, destination) {
  const res = {
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; },
  };
  await joinWaitlist({ body: { email, destination } }, res, assert.fail);
  return res;
}

test("sends the boarding pass to the saved address", async (t) => {
  const { post, create } = setup(t);
  const { code, body } = await submit(" Passenger+1@Example.travel ", " Lisbon ");
  assert.equal(code, 200);
  assert.deepEqual(body, { success: true, message: "You are on the waitlist." });
  const entry = await create.mock.calls[0].result;
  assert.equal(entry.destination, "Lisbon");
  assert.equal(post.mock.callCount(), 1);
  const [path, payload, options] = post.mock.calls[0].arguments;
  assert.equal(path, "/emails");
  assert.equal(payload.from, "Voyaj <hello@updates.voyaj.xyz>");
  assert.equal(payload.to, "passenger+1@example.travel");
  assert.equal(options.idempotencyKey, "waitlist-confirmation/" + entry._id);
  assert.match(payload.html, /BOARDING PASS/);
  assert.match(payload.html, /mailto:voyaj20@gmail\.com/);
  assert.doesNotMatch(payload.html, /\[[A-Z ]+\]/);
});

test("invalid and duplicate submissions never trigger an email", async (t) => {
  const { post, find, create } = setup(t);
  assert.equal((await submit("bad-address")).code, 400);
  find.mock.mockImplementationOnce(() => Promise.resolve({}));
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
  post.mock.mockImplementationOnce(() => Promise.resolve({ error: { name: "rate_limit_exceeded" } }));
  const { code, body } = await submit("saved@example.com");
  assert.equal(code, 200);
  assert.equal(post.mock.callCount(), 1);
  assert.deepEqual(body, { success: true, message: "You are on the waitlist." });
});
