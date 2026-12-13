import Waitlist from "../../models/Waitlist.js";

const DUPLICATE_KEY_ERROR = 11000;

/**
 * Adds an email to the waitlist. An email that is already on the list is left as it is.
 * @param {string} email - The normalized email to add
 * @param {string} [destination] - The first destination the person wants to visit
 * @returns {Promise<{entry: Object, created: boolean}>} The waitlist entry, and whether it is new
 */
const addToWaitlist = async (email, destination) => {
  const existingEntry = await Waitlist.findOne({ email });
  if (existingEntry) {
    return { entry: existingEntry, created: false };
  }

  try {
    const entry = await Waitlist.create({ email, destination });
    return { entry, created: true };
  } catch (error) {
    // Two requests for the same email at the same time: the unique index rejects the second one.
    if (error.code === DUPLICATE_KEY_ERROR) {
      const entry = await Waitlist.findOne({ email });
      return { entry, created: false };
    }
    throw error;
  }
};

export {
  addToWaitlist,
};
