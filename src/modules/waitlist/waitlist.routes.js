import express from "express";
import * as waitlistController from "./waitlist.controller.js";

const router = express.Router();

router.post('/', waitlistController.joinWaitlist);

export default router;
