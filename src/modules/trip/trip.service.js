import Trip from "../../models/Trips.js";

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

export { createTrip }