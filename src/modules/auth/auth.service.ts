import type { DecodedIdToken } from "firebase-admin/auth";
import admin from "../../config/firebase.js";
import User from "../../models/User.js";
import { signToken } from "../../utils/jwt.js";

interface NewUser {
  uid: string;
  /** Missing when the Firebase account has no email; the User model then rejects it. */
  email: string | undefined;
  username: string;
  img?: string;
}

/**
 * Verify Firebase ID Token and extract user info
 * @returns decoded token info
 */
const verifyFirebaseToken = async (idToken: string): Promise<DecodedIdToken> => {
  try {
    return await admin.auth().verifyIdToken(idToken);
  } catch {
    throw new Error('Invalid Firebase token');
  }
};

/**
 * Register a new user in the database
 * @returns created user and token
 */
const registerUser = async (userData: NewUser) => {
  const { uid, email, username, img } = userData;

  // Check if user already exists in DB
  const userExists = await User.findOne({ uid });
  if (userExists) {
    throw new Error('User already exists');
  }

  const user = await User.create({
    uid,
    email,
    username,
    img,
  });

  if (!user) {
    throw new Error('Invalid user data');
  }

  return {
    user: {
      uid: user.uid,
      email: user.email,
      username: user.username,
      img: user.img,
    },
    token: signToken({ uid: user.uid }),
  };
};

/**
 * Login user by verifying Firebase token and checking DB record
 * @returns user and token
 */
const loginUser = async (uid: string) => {
  const user = await User.findOne({ uid });

  if (!user) {
    throw new Error('User record not found in database. Please register.');
  }

  return {
    user: {
      uid: user.uid,
      email: user.email,
      username: user.username,
      img: user.img,
    },
    token: signToken({ uid: user.uid }),
  };
};

export {
  verifyFirebaseToken,
  registerUser,
  loginUser,
};
