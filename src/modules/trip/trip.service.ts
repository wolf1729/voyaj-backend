import Trip, { type TripFields } from "../../models/Trips.js";

const createTrip = async(
    uid: TripFields["uid"],
    destination: TripFields["destination"],
    startDate: TripFields["startDate"],
    noOfDays: TripFields["noOfDays"],
    budget: TripFields["budget"],
    visibility: TripFields["visibility"],
    members: TripFields["members"] | undefined,
) => {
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
