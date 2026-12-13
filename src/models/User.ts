import mongoose, { type HydratedDocumentFromSchema } from "mongoose";

const userSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: [true, 'Firebase UID is required'],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
  },
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
  },
  img: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

export type UserDocument = HydratedDocumentFromSchema<typeof userSchema>;

const User = mongoose.model('User', userSchema);

export default User;
