import { Router } from "express";
import { role, verifyJWT } from "../middleware/auth.middleware.ts";
import { getOwnerBookings } from "../controller/booking.controller.ts";

const router = Router();

router.route("/bookings").get(verifyJWT, role("owner"), getOwnerBookings);

export default router;
