import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./config/db.js";
import authRoutes from "./modules/auth/auth.routes.js";
import waitlistRoutes from "./modules/waitlist/waitlist.routes.js";
import tripRoutes from "./modules/trip/trip.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to Database
connectDB();

const allowedOrigins = [
  "http://localhost:3000",
  "https://voyaj.xyz",
  "https://www.voyaj.xyz",
  "https://app.voyaj.xyz"
]

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: allowedOrigins
}));
app.use(express.json())

// Request Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Voyaj Auth API' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/waitlist', waitlistRoutes);
app.use('/api/v1/trip', tripRoutes)

// Listen only if not on Vercel
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
}

export default app;
