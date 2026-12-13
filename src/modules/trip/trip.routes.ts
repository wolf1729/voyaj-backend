import express from "express";
import * as tripController from "./trip.controller.js";
import { protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create-trip", protect, tripController.createTrip)

export default router;