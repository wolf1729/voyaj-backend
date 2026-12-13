const express = require('express');
const router = express.Router();
const tripController = require("./trip.controller")
const { protect } = require('../../middleware/authMiddleware');

router.post("/create-trip", protect, tripController.createTrip)

module.exports = router;