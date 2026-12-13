const Trip = require("../../models/Trips")

const createTrip = async(uid, destination, startDate, noOfDays, budget, visibility, members) => {
    const trip = await Trip.create({
        uid: uid,
        destination : destination,
        startDate : startDate,
        noOfDays : noOfDays,
        budget : budget,
        visibility : visibility,
        members : members,
    })

    return trip;
}

module.exports = { createTrip }