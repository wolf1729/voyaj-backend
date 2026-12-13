import Waitlist, { type WaitlistDocument } from "../../models/Waitlist.js";

const DUPLICATE_KEY_ERROR = 11000;

/** A new entry, or what is already on the list for that email (null only if it was deleted in between). */
type AddResult =
  | { entry: WaitlistDocument; created: true }
  | { entry: WaitlistDocument | null; created: false };

/** True for MongoDB's error when a unique index rejects a write. */
function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === DUPLICATE_KEY_ERROR;
}

/**
 * Adds an email to the waitlist. An email that is already on the list is left as it is.
 * @param email - The normalized email to add
 * @param destination - The first destination the person wants to visit
 * @returns The waitlist entry, and whether it is new
 */
const addToWaitlist = async (email: string, destination?: string): Promise<AddResult> => {
  const existingEntry = await Waitlist.findOne({ email });
  if (existingEntry) {
    return { entry: existingEntry, created: false };
  }

  try {
    const entry = await Waitlist.create({ email, destination });
    return { entry, created: true };
  } catch (error) {
    // Two requests for the same email at the same time: the unique index rejects the second one.
    if (isDuplicateKeyError(error)) {
      const entry = await Waitlist.findOne({ email });
      return { entry, created: false };
    }
    throw error;
  }
};

export {
  addToWaitlist,
};
