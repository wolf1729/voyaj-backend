import mongoose from "mongoose";
import { requireEnv } from "./env.js";
import { errorMessage } from "../utils/errors.js";

/**
 * Establishes a connection to the MongoDB database using Mongoose.
 * Exits the process with code 1 if the connection fails.
 */
const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(requireEnv("MONGODB_URI"));
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${errorMessage(error)}`);
    process.exit(1);
  }
};

export default connectDB;
