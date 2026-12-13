import mongoose, { type HydratedDocumentFromSchema } from "mongoose";

const WaitlistSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      // Accepts any top-level domain length, so addresses such as name@agency.travel are valid.
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Please add a valid email'],
    },
    destination: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export type WaitlistDocument = HydratedDocumentFromSchema<typeof WaitlistSchema>;

export default mongoose.model('Waitlist', WaitlistSchema);
