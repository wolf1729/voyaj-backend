import { readFile } from "node:fs/promises";
import { Resend } from "resend";
import type { WaitlistDocument } from "../models/Waitlist.js";

export async function sendWaitlistConfirmation(entry: WaitlistDocument): Promise<void> {
  const resend = new Resend(process.env.RESEND_API_KEY);
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- Fixed module-relative template URL.
  const html = await readFile(
    new URL("../templates/voyaj-waitlist-email.html", import.meta.url),
    "utf8"
  );

  const { error } = await resend.emails.send({
    from: "Voyaj <hello@voyaj.xyz>",
    to: entry.email,
    subject: "You are on the Voyaj waitlist",
    html,
  }, {
    idempotencyKey: `waitlist-confirmation/${entry._id}`,
    signal: AbortSignal.timeout(5000),
  });

  if (error) {
    throw new Error(`Resend failed: ${error.name}`);
  }
}
