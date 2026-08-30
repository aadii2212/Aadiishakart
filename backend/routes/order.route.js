import express from "express";
import { getAllOrders, updateOrder } from "../controllers/order.controller.js";
import { protectRoute, adminRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protectRoute, adminRoute, getAllOrders);
router.patch("/:id", protectRoute, adminRoute, updateOrder);

export default router;
