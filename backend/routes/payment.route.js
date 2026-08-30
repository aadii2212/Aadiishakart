import express from "express";
import { createCheckoutSession, checkoutSuccess, createCodOrder } from "../controllers/payment.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/create-checkout-session", protectRoute, createCheckoutSession);
router.post("/checkout-success", protectRoute, checkoutSuccess);
router.post("/cod-order", protectRoute, createCodOrder);

export default router;
