const User = require("../../models/User")
const tripService = require("./trip.service")

const createTrip = async(req, res) => {
    const { uid, destination, startDate, noOfDays, budget, visibility, members } = req.body

    if (!uid || !destination || !destination.name || !budget || !visibility || !noOfDays) {
        return res.status(400).json({
            success: false,
            message: "uid, destination.name, budget, number of days, and visibility are required",
        })
    }

    if (Number(noOfDays) < 1) {
        return res.status(400).json({
            success: false,
            message: "number of days must be at least 1",
        })
    }

    if (members && !Array.isArray(members)) {
        return res.status(400).json({
            success: false,
            message: "members must be an array of user IDs",
        })
    }

    try {
        const user = await User.findOne({ uid })
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            })
        }

        const trip = await tripService.createTrip(
            uid,
            destination,
            startDate,
            noOfDays,
            budget,
            visibility,
            members
        )

        return res.status(200).json({
            success: true,
            message: "Trip created successfully",
            data: trip,
        })
    }
    catch(err) {
        console.error(err)

        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: err.message,
            })
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message || err,
        })
    }
}

module.exports = { createTrip }