import type { Request, Response } from "express";
import User from "../../models/User.js";
import * as tripService from "./trip.service.js";
import { errorMessage } from "../../utils/errors.js";

const createTrip = async(req: Request, res: Response): Promise<void> => {
    const { uid, destination, startDate, noOfDays, budget, visibility, members } = req.body

    if (!uid || !destination || !destination.name || !budget || !visibility || !noOfDays) {
        res.status(400).json({
            success: false,
            message: "uid, destination.name, budget, number of days, and visibility are required",
        })
        return
    }

    if (Number(noOfDays) < 1) {
        res.status(400).json({
            success: false,
            message: "number of days must be at least 1",
        })
        return
    }

    if (members && !Array.isArray(members)) {
        res.status(400).json({
            success: false,
            message: "members must be an array of user IDs",
        })
        return
    }

    try {
        const user = await User.findOne({ uid })
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            })
            return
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

        res.status(200).json({
            success: true,
            message: "Trip created successfully",
            data: trip,
        })
    }
    catch(err) {
        console.error(err)

        if (err instanceof Error && (err.name === "ValidationError" || err.name === "CastError")) {
            res.status(400).json({
                success: false,
                message: err.message,
            })
            return
        }

        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: errorMessage(err),
        })
    }
}

export { createTrip }
