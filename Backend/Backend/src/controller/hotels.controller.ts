import { type Request, type Response } from "express";
import { prisma } from '../utils/db.ts'
import { hotelUpdateValidation, hotelValidation, roomUpdateValidation, roomValidation } from "../utils/validation.user.ts";
import { ApiError } from "../utils/ApiError.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import type { hotelQueryType } from "../utils/type";
import { asyncHandler } from "../utils/asyncHandler.ts";

const createHotel = asyncHandler(async (req: Request, res: Response) => {

    const owner = req.user;
    if (!owner) {
        return res
            .status(401)
            .json(new ApiError(401, "UNAUTHORIZED"));
    }

    const validation = await hotelValidation.safeParseAsync(req.body);

    if (!validation.success) {
        return res
            .status(400)
            .json(new ApiError(400, "INVALID_REQUEST"));
    }

    const { name, description, city, country, amenities } = validation.data;

    const hotel = await prisma.hotel.create({
        data: {
            name,
            description,
            city,
            country,
            amenities,
            ownerId: owner.id
        }
    });

    const createdHotel = await prisma.hotel.findUnique({
        where: {
            id: hotel.id
        },
    });

    if (!createdHotel) {
        return res
            .status(400)
            .json(new ApiError(400, "INVALID_REQUEST"));
    }

    return res.
        status(201).
        json(new ApiResponse(201, createdHotel))
});


const createRoom = asyncHandler(async (req: Request, res: Response) => {
    const owner = req.user;
    if (!owner) {
        return res
            .status(401)
            .json(new ApiError(401, "UNAUTHORIZED"));
    }
    const validation = await roomValidation.safeParseAsync(req.body);
    if (!validation.success) {
        return res
            .status(400)
            .json(new ApiError(400, "INVALID_REQUEST"));
    }
    const { roomNumber, roomType, pricePerNight, maxOccupancy } = validation.data;
    const hotelId = req?.params?.hotelId as string;

    const hotel = await prisma.hotel.findUnique({
        where: {
            id: hotelId
        }
    });

    if (!hotel) {
        return res.
            status(404).
            json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    if (hotel.ownerId !== owner.id) {
        return res
            .status(403)
            .json(new ApiError(403, "FORBIDDEN"));
    }

    const existingRoom = await prisma.room.findFirst({
        where: {
            hotelId,
            roomNumber
        }
    });
    // console.log(existingRoom);

    if (existingRoom) {
        return res.
            status(400).
            json(new ApiError(400, "ROOM_ALREADY_EXISTS"));
    }

    const room = await prisma.room.create({
        data: {
            roomNumber,
            roomType,
            pricePerNight,
            maxOccupancy,
            hotelId
        }
    });

    const createdRoom = await prisma.room.findUnique({
        where: {
            id: room.id
        }
    });

    if (!createdRoom) {
        return res
            .status(400)
            .json(new ApiError(400, "INVALID_REQUEST"));
    }

    return res.
        status(201)
        .json(new ApiResponse(201, createdRoom));

});

const updateHotel = asyncHandler(async (req: Request<{ hotelId: string }>, res: Response) => {
    const owner = req.user;
    if (!owner) {
        return res
            .status(401)
            .json(new ApiError(401, "UNAUTHORIZED"));
    }

    const hotelId = req.params?.hotelId;
    if (!hotelId) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    const validation = await hotelUpdateValidation.safeParseAsync(req.body);
    if (!validation.success) {
        return res
            .status(400)
            .json(new ApiError(400, "INVALID_REQUEST"));
    }

    const hotel = await prisma.hotel.findUnique({
        where: {
            id: hotelId
        }
    });

    if (!hotel) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    if (hotel.ownerId !== owner.id) {
        return res
            .status(403)
            .json(new ApiError(403, "FORBIDDEN"));
    }

    const updatedHotel = await prisma.hotel.update({
        where: {
            id: hotelId
        },
        data: validation.data
    });

    return res
        .status(200)
        .json(new ApiResponse(200, updatedHotel));
});

const deleteHotel = asyncHandler(async (req: Request<{ hotelId: string }>, res: Response) => {
    const owner = req.user;
    if (!owner) {
        return res
            .status(401)
            .json(new ApiError(401, "UNAUTHORIZED"));
    }

    const hotelId = req.params?.hotelId;
    if (!hotelId) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    const hotel = await prisma.hotel.findUnique({
        where: {
            id: hotelId
        }
    });

    if (!hotel) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    if (hotel.ownerId !== owner.id) {
        return res
            .status(403)
            .json(new ApiError(403, "FORBIDDEN"));
    }

    const existingBooking = await prisma.booking.findFirst({
        where: {
            hotelId
        }
    });

    if (existingBooking) {
        return res
            .status(400)
            .json(new ApiError(400, "HOTEL_HAS_BOOKINGS"));
    }

    await prisma.hotel.delete({
        where: {
            id: hotelId
        }
    });

    return res
        .status(200)
        .json(new ApiResponse(200, { id: hotelId, deleted: true }));
});

const updateRoom = asyncHandler(async (req: Request<{ hotelId: string; roomId: string }>, res: Response) => {
    const owner = req.user;
    if (!owner) {
        return res
            .status(401)
            .json(new ApiError(401, "UNAUTHORIZED"));
    }

    const { hotelId, roomId } = req.params;

    const validation = await roomUpdateValidation.safeParseAsync(req.body);
    if (!validation.success) {
        return res
            .status(400)
            .json(new ApiError(400, "INVALID_REQUEST"));
    }

    const hotel = await prisma.hotel.findUnique({
        where: {
            id: hotelId
        }
    });

    if (!hotel) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    if (hotel.ownerId !== owner.id) {
        return res
            .status(403)
            .json(new ApiError(403, "FORBIDDEN"));
    }

    const room = await prisma.room.findFirst({
        where: {
            id: roomId,
            hotelId
        }
    });

    if (!room) {
        return res
            .status(404)
            .json(new ApiError(404, "ROOM_NOT_FOUND"));
    }

    if (validation.data.roomNumber && validation.data.roomNumber !== room.roomNumber) {
        const existingRoom = await prisma.room.findFirst({
            where: {
                hotelId,
                roomNumber: validation.data.roomNumber,
                id: {
                    not: roomId
                }
            }
        });

        if (existingRoom) {
            return res
                .status(400)
                .json(new ApiError(400, "ROOM_ALREADY_EXISTS"));
        }
    }

    const updatedRoom = await prisma.room.update({
        where: {
            id: roomId
        },
        data: validation.data
    });

    return res
        .status(200)
        .json(new ApiResponse(200, updatedRoom));
});

const deleteRoom = asyncHandler(async (req: Request<{ hotelId: string; roomId: string }>, res: Response) => {
    const owner = req.user;
    if (!owner) {
        return res
            .status(401)
            .json(new ApiError(401, "UNAUTHORIZED"));
    }

    const { hotelId, roomId } = req.params;

    const hotel = await prisma.hotel.findUnique({
        where: {
            id: hotelId
        }
    });

    if (!hotel) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    if (hotel.ownerId !== owner.id) {
        return res
            .status(403)
            .json(new ApiError(403, "FORBIDDEN"));
    }

    const room = await prisma.room.findFirst({
        where: {
            id: roomId,
            hotelId
        }
    });

    if (!room) {
        return res
            .status(404)
            .json(new ApiError(404, "ROOM_NOT_FOUND"));
    }

    const existingBooking = await prisma.booking.findFirst({
        where: {
            roomId
        }
    });

    if (existingBooking) {
        return res
            .status(400)
            .json(new ApiError(400, "ROOM_HAS_BOOKINGS"));
    }

    await prisma.room.delete({
        where: {
            id: roomId
        }
    });

    return res
        .status(200)
        .json(new ApiResponse(200, { id: roomId, deleted: true }));
});

const getHotels = asyncHandler(async (req: Request<{}, {}, {}, hotelQueryType>, res: Response) => {

    const { city, country, minPrice, maxPrice, minRating } = req.query;

    const minP = minPrice ? Number(minPrice) : undefined;
    const maxP = maxPrice ? Number(maxPrice) : undefined;
    const minR = minRating ? Number(minRating) : undefined;
    const hasPriceFilter = minP !== undefined || maxP !== undefined;

    // const pricePerNightFilter: any = {};
    // if (minP !== undefined) pricePerNightFilter.gte = minP;
    // if (maxP !== undefined) pricePerNightFilter.lte = maxP;

    // const priceRoomFilter =
    //     Object.keys(pricePerNightFilter).length > 0
    //         ? { pricePerNight: pricePerNightFilter }
    //         : {};

    const hotels = await prisma.hotel.findMany({
        where: { 
            ...(city && {
                city: { equals: city, mode: "insensitive" }
            }),

            ...(country && {
                country: { equals: country, mode: "insensitive" }
            }),

            ...(minR && {
                rating: { gte: minR }
            }), 

            ...(hasPriceFilter && {
                rooms: {
                    some: {
                        pricePerNight: {
                            ...(minP !== undefined && { gte: minP }),
                            ...(maxP !== undefined && { lte: maxP }),
                        }
                    }
                }
            })
        },

        select: {
            id: true,
            name: true,
            description: true,
            city: true,
            country: true,
            amenities: true,
            rating: true,
            totalReviews: true,
            ownerId: true,

            rooms: {
                where: {
                    pricePerNight: {
                        ...(minP !== undefined && { gte: minP }),
                        ...(maxP !== undefined && { lte: maxP }),
                    }
                },
                select: {
                    pricePerNight: true
                }
            }
        }
    });


    const data = hotels.map(hotel => ({
        id: hotel.id,
        name: hotel.name,
        description: hotel.description,
        city: hotel.city,
        country: hotel.country,
        amenities: hotel.amenities,
        rating: hotel.rating,
        totalReviews: hotel.totalReviews,
        ownerId: hotel.ownerId,
        minPricePerNight: hotel.rooms.length > 0
            ? Math.min(...hotel.rooms.map(room => room.pricePerNight))
            : undefined
    }));

    return res.status(200).json(new ApiResponse(200, data));

});

const getHotelById = asyncHandler(async (req: Request<{ hotelId: string }>, res: Response) => {
    const hotelId = req?.params?.hotelId;
    if (!hotelId) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    const hotel = await prisma.hotel.findUnique({
        where: {
            id: hotelId
        },
        omit: {
            createdAt: true
        }
    });
    if (!hotel) {
        return res
            .status(404)
            .json(new ApiError(404, "HOTEL_NOT_FOUND"));
    }

    const rooms = await prisma.room.findMany({
        where: {
            hotelId: hotelId
        },
        omit: {
            hotelId: true,
            createdAt: true
        }
    })


    return res.
        status(200)
        .json(new ApiResponse(200, {
            ...hotel,
            rooms
        }));
});


export { createHotel, createRoom, updateHotel, deleteHotel, updateRoom, deleteRoom, getHotelById, getHotels };

